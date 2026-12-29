// Perfil de outra conta como esta conta o vê: nome, apelido, amigos em comum,
// online (só amigos) e a situação da amizade. Quem bloqueou esta conta não aparece.
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getT } from "@/lib/i18n/server";
import { profile } from "@/lib/friends/service";
import { FRIEND_ERROR, GENERIC } from "@/lib/friends/messages";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  const t = await getT();
  if (!session?.user?.id) return NextResponse.json({ error: t(GENERIC.unauthorized) }, { status: 401 });
  const p = await profile(session.user.id, (await params).id);
  return p ? NextResponse.json({ ...p, me: session.user.id }) : NextResponse.json({ error: t(FRIEND_ERROR["user-not-found"]) }, { status: 404 });
}
