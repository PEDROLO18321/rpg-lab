// Chat da mesa: um pedido só traz a lista de conversas, as mensagens da
// conversa aberta e, se vier `send`, grava a mensagem antes. Só abre canal que
// esteja na lista desta pessoa neste lugar (lib/chat/service.ts).
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/access/viewer";
import { registraTentativa } from "@/lib/rateLimit";
import { cleanBody, parseContext } from "@/lib/chat/rules";
import { buildAttachment, type Attachment } from "@/lib/chat/attach";
import { blockedBy, pendingCount, touchSeen } from "@/lib/friends/service";
import { reportMessage } from "@/lib/friends/report";
import { isReportReason } from "@/lib/friends/rules";
import { GENERIC } from "@/lib/friends/messages";
import { getT } from "@/lib/i18n/server";
import { channelsFor, inbox, markRead, messages, send, type ChatMessageView } from "@/lib/chat/service";

const date = (v: unknown) => {
  if (typeof v !== "string") return undefined;
  const d = new Date(v);
  return Number.isNaN(d.getTime()) ? undefined : d;
};

export async function POST(req: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = await req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });

  const me = { id: viewer.id, allowed: viewer.allowed, mapa: viewer.can("mapa") };
  const ctx = parseContext(body);
  // Cada consulta do chat conta como "está no site" (online para os amigos).
  const [slots, hide] = await Promise.all([channelsFor(me, ctx), blockedBy(viewer.id), touchSeen(viewer.id)]);
  const open = typeof body.open === "string" && slots.some((s) => s.channel === body.open) ? body.open : null;

  // Denúncia de uma mensagem da conversa aberta.
  if (body.report !== undefined) {
    const t = await getT();
    const r = body.report as Record<string, unknown> | null;
    if (!open || !r || typeof r.messageId !== "string" || !isReportReason(r.reason)) return NextResponse.json({ error: t(GENERIC.invalid) }, { status: 400 });
    const limit = await registraTentativa(`denuncia:${viewer.id}`, { max: 10, janelaSeg: 3600 });
    if (!limit.permitido) return NextResponse.json({ error: t(GENERIC.tooManyReports) }, { status: 429 });
    if (!(await reportMessage(viewer.id, open, r.messageId, r.reason, r.note))) return NextResponse.json({ error: t(GENERIC.invalid) }, { status: 404 });
    return NextResponse.json({ reported: true });
  }

  if (body.send !== undefined || body.attach !== undefined) {
    // Com cartão anexado, o texto pode ficar vazio.
    const text = body.attach !== undefined && (body.send === undefined || body.send === "") ? "" : cleanBody(body.send);
    if (!open) return NextResponse.json({ error: "Essa conversa não está mais disponível." }, { status: 404 });
    if (text === null) return NextResponse.json({ error: "Escreva até 1000 caracteres." }, { status: 400 });
    const limit = await registraTentativa(`chat:${viewer.id}`, { max: 30, janelaSeg: 60 });
    if (!limit.permitido) {
      return NextResponse.json({ error: "Muitas mensagens seguidas. Espere um pouco." }, { status: 429, headers: { "Retry-After": String(limit.esperaSeg) } });
    }
    let attachment: Attachment | undefined;
    if (body.attach !== undefined) {
      const built = await buildAttachment(viewer.id, viewer.allowed, body.attach);
      if (!built.ok) return NextResponse.json({ error: built.error }, { status: built.status });
      attachment = built.value;
    }
    await send(open, viewer.id, text, attachment);
  }

  let list: ChatMessageView[] | undefined;
  let more = false;
  if (open) {
    const after = date(body.after);
    const page = await messages(open, { after, before: date(body.before), hide });
    list = page.list;
    more = page.more;
    // Abriu agora ou chegou coisa nova: está lido. Página antiga não muda nada.
    if (!body.before && (!after || list.some((m) => new Date(m.at) > after))) await markRead(viewer.id, open);
  }

  const [items, requests] = await Promise.all([inbox(viewer.id, slots, hide), ctx.global ? pendingCount(viewer.id) : 0]);
  return NextResponse.json({ me: viewer.id, inbox: items, open, messages: list, more, requests });
}
