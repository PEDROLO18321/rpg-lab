import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { deleteScene, getScene, updateScene } from "@/lib/map/service";

type Params = { params: Promise<{ id: string }> };

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const notFound = () => NextResponse.json({ error: "Cena não encontrada." }, { status: 404 });

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const scene = await getScene((await params).id, session.user.id);
  return scene ? NextResponse.json({ scene }) : notFound();
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  const result = await updateScene((await params).id, session.user.id, (await req.json().catch(() => null)) ?? {});
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) return unauthorized();
  return (await deleteScene((await params).id, session.user.id)) ? NextResponse.json({ ok: true }) : notFound();
}
