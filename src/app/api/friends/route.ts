// Amigos da conta: lista, pedidos, código e link (GET); pedir, aceitar,
// recusar, desfazer, trocar o link e aceitar por link (POST).
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { registraTentativa } from "@/lib/rateLimit";
import * as friends from "@/lib/friends/service";

async function me() {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function GET() {
  const userId = await me();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const [invite, lists] = await Promise.all([friends.myInvite(userId), friends.friendsOf(userId)]);
  return NextResponse.json({ code: friends.showCode(invite.code), token: invite.token, ...lists });
}

const str = (v: unknown) => (typeof v === "string" && v.length <= 80 ? v : undefined);

export async function POST(req: Request) {
  const userId = await me();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const other = str(body.userId);
  const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

  switch (body.action) {
    case "request": {
      const limit = await registraTentativa(`amizade:${userId}`, { max: 30, janelaSeg: 3600 });
      if (!limit.permitido) return fail("Muitos pedidos seguidos. Tente mais tarde.", 429);
      const r = await friends.request(userId, { userId: other, code: str(body.code) });
      return r.ok ? NextResponse.json({ status: r.value }) : fail(r.error, r.status);
    }
    case "accept": {
      if (!other) return fail("Pedido inválido.", 400);
      const r = await friends.accept(userId, other);
      return r.ok ? NextResponse.json({ status: r.value }) : fail(r.error, r.status);
    }
    case "remove":
      if (!other) return fail("Pedido inválido.", 400);
      return NextResponse.json({ status: await friends.remove(userId, other) });
    case "regenerate": {
      const invite = await friends.myInvite(userId, true);
      return NextResponse.json({ code: friends.showCode(invite.code), token: invite.token });
    }
    case "link": {
      const token = str(body.token);
      if (!token) return fail("Link inválido.", 400);
      const r = await friends.acceptLink(userId, token);
      return r.ok ? NextResponse.json({ friend: r.value }) : fail(r.error, r.status);
    }
    default:
      return fail("Ação desconhecida.", 400);
  }
}
