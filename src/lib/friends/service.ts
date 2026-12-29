// Amigos: pedido por código ou pelo nome (perfil), aceite, recusa e o link de
// amizade, que cria a amizade já aceita (quem compartilhou o link consentiu).
// Amigos conversam no canal "friend:<a>:<b>", com os ids em ordem.
import { randomInt, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { ALPHABET, normalizeCode } from "./rules";

export { friendChannel, normalizeCode, showCode } from "./rules";

const newCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

export type FriendStatus = "self" | "none" | "outgoing" | "incoming" | "friends";

export interface Person { id: string; name: string; image: string | null }

type Result<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

const person = (u: { id: string; name: string | null; image: string | null }): Person => ({ id: u.id, name: u.name ?? "Sem nome", image: u.image });
const pair = (a: string, b: string) => ({ OR: [{ fromId: a, toId: b }, { fromId: b, toId: a }] });

/** Código e link de amizade, criados na primeira vez. */
export async function myInvite(userId: string, regenerate = false): Promise<{ code: string; token: string }> {
  const u = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { friendCode: true, friendToken: true } });
  let code = u.friendCode;
  const token = u.friendToken;
  if (code && token && !regenerate) return { code, token };
  for (let i = 0; ; i++) {
    try {
      const next = { friendCode: code ?? newCode(), friendToken: !token || regenerate ? randomUUID() : token };
      await prisma.user.update({ where: { id: userId }, data: next });
      return { code: next.friendCode, token: next.friendToken };
    } catch (e) {
      // Código repetido (raro): sorteia outro.
      if (i >= 4) throw e;
      code = null;
    }
  }
}

export async function statusWith(me: string, other: string): Promise<FriendStatus> {
  if (me === other) return "self";
  const f = await prisma.friendship.findFirst({ where: pair(me, other), select: { fromId: true, accepted: true } });
  if (!f) return "none";
  if (f.accepted) return "friends";
  return f.fromId === me ? "outgoing" : "incoming";
}

export async function areFriends(a: string, b: string): Promise<boolean> {
  return a !== b && (await prisma.friendship.count({ where: { ...pair(a, b), accepted: true } })) > 0;
}

/** Perfil visível a quem está logado: nome, foto e desde quando usa o site. */
export async function profile(me: string, id: string) {
  const u = await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, image: true, createdAt: true } });
  if (!u) return null;
  return { ...person(u), since: u.createdAt.toISOString(), status: await statusWith(me, id) };
}

export async function friendsOf(userId: string) {
  const rows = await prisma.friendship.findMany({
    where: { OR: [{ fromId: userId }, { toId: userId }] },
    orderBy: { createdAt: "desc" },
    select: {
      fromId: true, accepted: true, createdAt: true,
      from: { select: { id: true, name: true, image: true } },
      to: { select: { id: true, name: true, image: true } },
    },
  });
  const other = (r: (typeof rows)[number]) => person(r.fromId === userId ? r.to : r.from);
  return {
    friends: rows.filter((r) => r.accepted).map(other).sort((a, b) => a.name.localeCompare(b.name)),
    incoming: rows.filter((r) => !r.accepted && r.fromId !== userId).map(other),
    outgoing: rows.filter((r) => !r.accepted && r.fromId === userId).map(other),
  };
}

export async function pendingCount(userId: string): Promise<number> {
  return prisma.friendship.count({ where: { toId: userId, accepted: false } });
}

/** Pede amizade. Se a outra pessoa já tinha pedido, vira amizade na hora. */
export async function request(me: string, target: { userId?: string; code?: string }): Promise<Result<FriendStatus>> {
  const other = target.code
    ? await prisma.user.findUnique({ where: { friendCode: normalizeCode(target.code) }, select: { id: true } })
    : target.userId ? await prisma.user.findUnique({ where: { id: target.userId }, select: { id: true } }) : null;
  if (!other) return { ok: false, error: target.code ? "Nenhuma conta com esse código." : "Conta não encontrada.", status: 404 };
  if (other.id === me) return { ok: false, error: "Esse código é o seu.", status: 400 };

  const status = await statusWith(me, other.id);
  if (status === "friends" || status === "outgoing") return { ok: true, value: status };
  if (status === "incoming") return accept(me, other.id);
  await prisma.friendship.create({ data: { fromId: me, toId: other.id } }).catch(() => null);
  return { ok: true, value: "outgoing" };
}

export async function accept(me: string, other: string): Promise<Result<FriendStatus>> {
  const { count } = await prisma.friendship.updateMany({ where: { fromId: other, toId: me, accepted: false }, data: { accepted: true, acceptedAt: new Date() } });
  return count ? { ok: true, value: "friends" } : { ok: false, error: "Esse pedido não existe mais.", status: 404 };
}

/** Recusar, cancelar o pedido ou desfazer a amizade: some a linha do par. */
export async function remove(me: string, other: string): Promise<FriendStatus> {
  await prisma.friendship.deleteMany({ where: pair(me, other) });
  return "none";
}

/** Quem é dono deste link de amizade. */
export async function linkOwner(token: string): Promise<Person | null> {
  const u = await prisma.user.findUnique({ where: { friendToken: token }, select: { id: true, name: true, image: true } });
  return u ? person(u) : null;
}

/** Abrir o link e confirmar: amizade aceita, mesmo que houvesse pedido pendente. */
export async function acceptLink(me: string, token: string): Promise<Result<Person>> {
  const owner = await linkOwner(token);
  if (!owner) return { ok: false, error: "Este link de amizade não vale mais.", status: 404 };
  if (owner.id === me) return { ok: false, error: "Este é o seu próprio link.", status: 400 };
  const existing = await prisma.friendship.findFirst({ where: pair(me, owner.id), select: { id: true, accepted: true } });
  if (existing && !existing.accepted) await prisma.friendship.update({ where: { id: existing.id }, data: { accepted: true, acceptedAt: new Date() } });
  if (!existing) await prisma.friendship.create({ data: { fromId: owner.id, toId: me, accepted: true, acceptedAt: new Date() } });
  return { ok: true, value: owner };
}
