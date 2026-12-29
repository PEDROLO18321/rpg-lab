// Sessão e permissão do Mapa tático, comuns às rotas de cena.
import { NextResponse } from "next/server";
import { BLOCKED_MESSAGE, getViewer } from "@/lib/access/viewer";
import type { Feature } from "@/lib/access/features";
import { sceneAccess, type SceneAccess } from "@/lib/map/share";

type Guard = { ok: true; userId: string; allowed: Feature[] } | { ok: false; response: NextResponse };

export async function guardMap(): Promise<Guard> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  if (!viewer.can("mapa")) return { ok: false, response: NextResponse.json({ error: BLOCKED_MESSAGE }, { status: 403 }) };
  return { ok: true, userId: viewer.id, allowed: viewer.allowed };
}

/** Sessão, permissão do Mapa e acesso à cena, pela posse ou pelo link (`?share=`). */
export async function guardScene(req: Request, sceneId: string): Promise<{ ok: true; userId: string; access: SceneAccess } | { ok: false; response: NextResponse }> {
  const g = await guardMap();
  if (!g.ok) return g;
  const token = new URL(req.url).searchParams.get("share");
  const access = await sceneAccess(sceneId, g.userId, g.allowed, token);
  if (!access) return { ok: false, response: NextResponse.json({ error: "Cena não encontrada." }, { status: 404 }) };
  return { ok: true, userId: g.userId, access };
}
