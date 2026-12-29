// Perfil de outra conta como esta conta o vê: nome, foto e a situação da amizade.
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { profile } from "@/lib/friends/service";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const p = await profile(session.user.id, (await params).id);
  return p ? NextResponse.json({ ...p, me: session.user.id }) : NextResponse.json({ error: "Conta não encontrada." }, { status: 404 });
}
