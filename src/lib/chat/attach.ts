// Cartões que vão junto da mensagem: uma ficha (o link de ficha de sempre,
// para quem recebe pôr numa campanha dele) ou o convite para uma mesa do Mapa
// (o link da mesa inteira). Quem manda precisa ser o dono do que manda.
import { prisma } from "@/lib/prisma";
import { canUseSystemOf } from "@/lib/access/viewer";
import type { Feature } from "@/lib/access/features";
import { KEY_BY_SLUG, enableShare as shareSheet } from "@/lib/party/service";
import { enableShare as shareTable, shareLinks } from "@/lib/map/share";
import { NO_MAP } from "@/lib/map/rules";
import { FREE_TABLE } from "@/lib/map/service";

export type Attachment =
  | { kind: "sheet"; token: string; name: string }
  | { kind: "table"; token: string; name: string; canEdit: boolean };

type Result<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

/** O que esta conta pode anexar: as fichas dela e as mesas dela que têm Mapa. */
export async function attachables(userId: string, allowed: Feature[]) {
  const [sheets, campaigns] = await Promise.all([
    prisma.character.findMany({ where: { userId }, orderBy: { updatedAt: "desc" }, select: { id: true, name: true } }),
    allowed.includes("mapa")
      ? prisma.campaign.findMany({ where: { ownerId: userId }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, system: { select: { slug: true } } } })
      : Promise.resolve([]),
  ]);
  const withMap = campaigns.filter((c) => {
    const key = KEY_BY_SLUG[c.system.slug];
    return key && !NO_MAP.has(key) && allowed.includes(key);
  });
  return {
    sheets,
    tables: allowed.includes("mapa") ? [...withMap.map(({ id, name }) => ({ id, name })), { id: FREE_TABLE, name: "Mesa livre" }] : [],
  };
}

export async function buildAttachment(userId: string, allowed: Feature[], raw: unknown): Promise<Result<Attachment>> {
  const a = raw as { kind?: unknown; id?: unknown; canEdit?: unknown } | null;
  const id = typeof a?.id === "string" && a.id.length <= 64 ? a.id : null;
  if (!id) return { ok: false, error: "Anexo inválido.", status: 400 };

  if (a?.kind === "sheet") {
    const c = await prisma.character.findFirst({ where: { id, userId }, select: { name: true, isPublic: true, shareToken: true } });
    if (!c || !(await canUseSystemOf(id, userId))) return { ok: false, error: "Ficha não encontrada.", status: 404 };
    // Ficha já compartilhada: manda o mesmo link, sem mexer no que o mestre já recebeu.
    const token = c.isPublic && c.shareToken ? c.shareToken : await shareSheet(id, false, false);
    return { ok: true, value: { kind: "sheet", token, name: c.name } };
  }

  if (a?.kind === "table") {
    if (!(await attachables(userId, allowed)).tables.some((t) => t.id === id)) return { ok: false, error: "Mesa não encontrada.", status: 404 };
    const name = id === FREE_TABLE ? "Mesa livre" : (await prisma.campaign.findUnique({ where: { id }, select: { name: true } }))?.name ?? "Mesa";
    // Link que já existe vale como está: mudar a permissão mudaria a de quem já entrou.
    const current = (await shareLinks(userId, id, null)).table;
    if (current) return { ok: true, value: { kind: "table", token: current.token, name, canEdit: current.canEdit } };
    const made = await shareTable(userId, "table", id, "", a.canEdit === true, false);
    if (!made.ok) return made;
    return { ok: true, value: { kind: "table", token: made.value.token, name, canEdit: made.value.canEdit } };
  }
  return { ok: false, error: "Anexo inválido.", status: 400 };
}

/** Lê o anexo gravado, descartando o que não tem a forma certa. */
export function readAttachment(raw: unknown): Attachment | null {
  const a = raw as Partial<Attachment> | null;
  if (!a || typeof a.token !== "string" || typeof a.name !== "string") return null;
  if (a.kind === "sheet") return { kind: "sheet", token: a.token, name: a.name };
  if (a.kind === "table") return { kind: "table", token: a.token, name: a.name, canEdit: a.canEdit === true };
  return null;
}

export const attachmentLabel = (a: Attachment) => (a.kind === "sheet" ? `Ficha: ${a.name}` : `Convite para a mesa ${a.name}`);
