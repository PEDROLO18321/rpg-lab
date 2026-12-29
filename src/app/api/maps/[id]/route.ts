import { NextRequest, NextResponse } from "next/server";
import { deleteScene, getScene, updateScene } from "@/lib/map/service";
import { guardMap, guardScene } from "../guard";

type Params = { params: Promise<{ id: string }> };

const notFound = () => NextResponse.json({ error: "Cena não encontrada." }, { status: 404 });

export async function GET(req: NextRequest, { params }: Params) {
  const g = await guardScene(req, (await params).id);
  if (!g.ok) return g.response;
  const scene = await getScene(g.access.sceneId);
  return scene ? NextResponse.json({ scene, role: g.access.role }) : notFound();
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const g = await guardMap();
  if (!g.ok) return g.response;
  const result = await updateScene((await params).id, g.userId, (await req.json().catch(() => null)) ?? {});
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const g = await guardMap();
  if (!g.ok) return g.response;
  return (await deleteScene((await params).id, g.userId)) ? NextResponse.json({ ok: true }) : notFound();
}
