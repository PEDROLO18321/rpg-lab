// Denúncias: de uma pessoa (pelo perfil) ou de uma mensagem (pelo chat). A
// conta principal vê as abertas em Permissões e decide: apagar a mensagem,
// limpar o nome e o apelido, ou só marcar como resolvida.
import { prisma } from "@/lib/prisma";
import { cleanNote, type ReportReason } from "./rules";
import { ensureHandle } from "./service";

export async function reportPerson(me: string, targetId: string, reason: ReportReason, note: unknown): Promise<boolean> {
  if (me === targetId) return false;
  const u = await prisma.user.findUnique({ where: { id: targetId }, select: { name: true, handle: true } });
  if (!u) return false;
  const excerpt = `${u.name ?? "Sem nome"}${u.handle ? ` (@${u.handle})` : ""}`;
  await prisma.report.create({ data: { reporterId: me, targetId, reason, note: cleanNote(note), excerpt } });
  return true;
}

/** A mensagem tem de estar no canal que a pessoa abriu (já conferido pela rota) e ser de outra pessoa. */
export async function reportMessage(me: string, channel: string, messageId: string, reason: ReportReason, note: unknown): Promise<boolean> {
  const m = await prisma.chatMessage.findFirst({ where: { id: messageId, channel }, select: { authorId: true, body: true } });
  if (!m || m.authorId === me) return false;
  await prisma.report.create({ data: { reporterId: me, targetId: m.authorId, reason, note: cleanNote(note), messageId, excerpt: m.body.slice(0, 1000) } });
  return true;
}

const OPEN_SHOWN = 50;

export async function openReports() {
  const rows = await prisma.report.findMany({
    where: { status: "open" },
    orderBy: { createdAt: "desc" },
    take: OPEN_SHOWN,
    select: {
      id: true, reason: true, note: true, messageId: true, excerpt: true, createdAt: true,
      reporter: { select: { id: true, name: true, handle: true, email: true } },
      target: { select: { id: true, name: true, handle: true, email: true } },
    },
  });
  const ids = rows.flatMap((r) => (r.messageId ? [r.messageId] : []));
  const alive = new Set(ids.length ? (await prisma.chatMessage.findMany({ where: { id: { in: ids } }, select: { id: true } })).map((m) => m.id) : []);
  return rows.map((r) => ({ ...r, createdAt: r.createdAt.toISOString(), messageAlive: !!r.messageId && alive.has(r.messageId) }));
}

export type OpenReport = Awaited<ReturnType<typeof openReports>>[number];
export type ReportAction = "done" | "delete-message" | "clear-profile";
export const isReportAction = (v: unknown): v is ReportAction => v === "done" || v === "delete-message" || v === "clear-profile";

/**
 * Resolve a denúncia. "delete-message" apaga só a mensagem denunciada;
 * "clear-profile" tira o nome e troca o apelido por um automático.
 * As duas também fecham a denúncia.
 */
export async function resolveReport(id: string, action: ReportAction): Promise<boolean> {
  const r = await prisma.report.findUnique({ where: { id }, select: { messageId: true, targetId: true, status: true } });
  if (!r) return false;
  if (action === "delete-message" && r.messageId) await prisma.chatMessage.deleteMany({ where: { id: r.messageId } });
  if (action === "clear-profile") {
    const u = await prisma.user.update({ where: { id: r.targetId }, data: { name: null, handle: null }, select: { id: true, email: true } });
    await ensureHandle({ ...u, name: null, handle: null });
  }
  await prisma.report.update({ where: { id }, data: { status: "done", resolvedAt: new Date() } });
  return true;
}
