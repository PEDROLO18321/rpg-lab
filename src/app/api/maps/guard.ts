// Sessão e permissão do Mapa tático, comuns às rotas de cena.
import { NextResponse } from "next/server";
import { BLOCKED_MESSAGE, getViewer } from "@/lib/access/viewer";

export async function guardMap(): Promise<{ ok: true; userId: string } | { ok: false; response: NextResponse }> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (!viewer.can("mapa")) return { ok: false, response: NextResponse.json({ error: BLOCKED_MESSAGE }, { status: 403 }) };
  return { ok: true, userId: viewer.id };
}
