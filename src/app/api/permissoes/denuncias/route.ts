// Denúncias: só a conta principal resolve. Apaga a mensagem denunciada, limpa
// o nome e o apelido da pessoa, ou só marca como resolvida.
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/access/viewer";
import { isReportAction, resolveReport } from "@/lib/friends/report";

export async function POST(req: Request) {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!viewer.isMaster) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body.id !== "string" || !isReportAction(body.action)) {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }
  if (!(await resolveReport(body.id, body.action))) return NextResponse.json({ error: "Denúncia não encontrada." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
