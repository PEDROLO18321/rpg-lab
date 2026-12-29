// Links do Mapa, do lado do dono: ver, ligar, regerar e desligar o link da mesa
// inteira ou de uma cena. A dona vem da sessão, nunca do corpo.
import { NextRequest, NextResponse } from "next/server";
import { disableShare, enableShare, shareLinks, type ShareScope } from "@/lib/map/share";
import { guardMap } from "../guard";

const str = (v: unknown) => (typeof v === "string" ? v : "");
const scopeOf = (v: unknown): ShareScope | null => (v === "table" || v === "scene" ? v : null);

export async function GET(req: NextRequest) {
  const g = await guardMap();
  if (!g.ok) return g.response;
  const q = new URL(req.url).searchParams;
  return NextResponse.json(await shareLinks(g.userId, q.get("table") ?? "", q.get("scene") || null));
}

export async function POST(req: NextRequest) {
  const g = await guardMap();
  if (!g.ok) return g.response;
  const body = (await req.json().catch(() => null)) ?? {};
  const scope = scopeOf(body.scope);
  if (!scope) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const result = await enableShare(g.userId, scope, str(body.table), str(body.scene), body.canEdit === true, body.regenerate === true);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.value);
}

export async function DELETE(req: NextRequest) {
  const g = await guardMap();
  if (!g.ok) return g.response;
  const body = (await req.json().catch(() => null)) ?? {};
  const scope = scopeOf(body.scope);
  if (!scope) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const result = await disableShare(g.userId, scope, str(body.table), str(body.scene));
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
