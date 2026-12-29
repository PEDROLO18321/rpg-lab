// Amigos: pedido por código ou pelo nome (perfil), aceite, recusa e o link de
// amizade, que cria a amizade já aceita (quem compartilhou o link consentiu).
// Amigos conversam no canal "friend:<a>:<b>", com os ids em ordem.
// Bloquear desfaz a amizade e impede pedido dos dois lados; quem bloqueou não
// vê mais as mensagens da outra pessoa, e quem foi bloqueado não abre o perfil.
import { randomInt, randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { MASTER_LOGIN } from "@/lib/access/features";
import { ALPHABET, handleProblem, isOnline, normalizeCode, normalizeHandle, suggestHandle, type HandleProblem } from "./rules";

export { friendChannel, normalizeCode, showCode } from "./rules";

const newCode = () => Array.from({ length: 8 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

/** "blocked": eu bloqueei esta pessoa. Quem me bloqueou não aparece (o perfil some). */
export type FriendStatus = "self" | "none" | "outgoing" | "incoming" | "friends" | "blocked";

export interface Person { id: string; name: string; handle: string | null; image: string | null }
/** Amigo na lista: com "online" e a última vez que apareceu. */
export interface Friend extends Person { online: boolean; lastSeen: string | null }

/** Erros vêm como código; a rota traduz (lib/friends/messages.ts). */
export type FriendError =
  | "code-not-found" | "user-not-found" | "own-code" | "you-blocked" | "cannot-request"
  | "request-gone" | "link-gone" | "own-link";

type Result<T> = { ok: true; value: T } | { ok: false; error: FriendError; status: number };

const PERSON = { id: true, name: true, handle: true, image: true } as const;
const person = (u: { id: string; name: string | null; handle: string | null; image: string | null }): Person =>
  ({ id: u.id, name: u.name ?? "Sem nome", handle: u.handle, image: u.image });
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

// ─── Apelido ─────────────────────────────────────────────────────────────────

const taken = (e: unknown) => (e as { code?: string })?.code === "P2002";

/** Dá um apelido a quem ainda não tem: o nome sugerido e, se já existir, com números no fim. */
export async function ensureHandle(user: { id: string; name: string | null; email: string; handle: string | null }): Promise<string> {
  if (user.handle) return user.handle;
  const base = user.email === MASTER_LOGIN ? MASTER_LOGIN : suggestHandle(user.name);
  for (let i = 0; i < 8; i++) {
    const handle = i === 0 && base !== "jogador" ? base : `${base}${randomInt(1000, 10000)}`;
    try {
      const { count } = await prisma.user.updateMany({ where: { id: user.id, handle: null }, data: { handle } });
      if (count) return handle;
      break; // outro pedido deu o apelido antes
    } catch (e) {
      if (!taken(e)) throw e;
    }
  }
  return (await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { handle: true } })).handle ?? "";
}

/** Quem aparece sem apelido (conta antiga que ainda não voltou ao site) ganha um agora. */
async function fillHandles<T extends { id: string; handle: string | null }>(list: T[]): Promise<T[]> {
  const missing = list.filter((p) => !p.handle);
  if (!missing.length) return list;
  const users = await prisma.user.findMany({ where: { id: { in: missing.map((p) => p.id) } }, select: { id: true, name: true, email: true, handle: true } });
  const got = new Map(await Promise.all(users.map(async (u) => [u.id, await ensureHandle(u)] as const)));
  return list.map((p) => (p.handle ? p : { ...p, handle: got.get(p.id) ?? null }));
}

/** Troca o apelido. A conta principal pode usar as palavras reservadas. */
export async function setHandle(userId: string, raw: string, master = false): Promise<{ ok: true; handle: string } | { ok: false; problem: HandleProblem | "taken" }> {
  const handle = normalizeHandle(raw);
  const problem = handleProblem(handle);
  if (problem && !(master && problem === "reserved")) return { ok: false, problem };
  try {
    await prisma.user.update({ where: { id: userId }, data: { handle } });
    return { ok: true, handle };
  } catch (e) {
    if (taken(e)) return { ok: false, problem: "taken" };
    throw e;
  }
}

// ─── Bloqueio ────────────────────────────────────────────────────────────────
// Vale até desbloquear. Com allowRequests, quem foi bloqueado ainda abre o
// perfil de quem bloqueou e manda pedido de amizade; aceitar desfaz o bloqueio.

/** Quem eu bloqueei: as mensagens dessas pessoas somem para mim. */
export async function blockedBy(me: string): Promise<string[]> {
  return (await prisma.block.findMany({ where: { blockerId: me }, select: { blockedId: true } })).map((b) => b.blockedId);
}

/** Com quem há bloqueio, de qualquer lado: sem privado entre os dois. */
export async function blockedEither(me: string): Promise<Set<string>> {
  const rows = await prisma.block.findMany({ where: { OR: [{ blockerId: me }, { blockedId: me }] }, select: { blockerId: true, blockedId: true } });
  return new Set(rows.map((b) => (b.blockerId === me ? b.blockedId : b.blockerId)));
}

/** "mine": eu bloqueei; "theirs": me bloquearam sem deixar pedir; "theirs-open": me bloquearam, mas posso pedir. */
async function blockBetween(me: string, other: string): Promise<"mine" | "theirs" | "theirs-open" | null> {
  const rows = await prisma.block.findMany({
    where: { OR: [{ blockerId: me, blockedId: other }, { blockerId: other, blockedId: me }] },
    select: { blockerId: true, allowRequests: true },
  });
  if (rows.some((b) => b.blockerId === me)) return "mine";
  if (!rows.length) return null;
  return rows[0].allowRequests ? "theirs-open" : "theirs";
}

/** Meu bloqueio a esta pessoa: null sem bloqueio; senão, se ela ainda pode mandar pedido. */
export async function myBlock(me: string, other: string): Promise<{ allowRequests: boolean } | null> {
  return prisma.block.findUnique({ where: { blockerId_blockedId: { blockerId: me, blockedId: other } }, select: { allowRequests: true } });
}

export async function block(me: string, other: string, allowRequests: boolean): Promise<Result<FriendStatus>> {
  if (me === other) return { ok: false, error: "user-not-found", status: 400 };
  if (!(await prisma.user.count({ where: { id: other } }))) return { ok: false, error: "user-not-found", status: 404 };
  await prisma.$transaction([
    prisma.friendship.deleteMany({ where: pair(me, other) }),
    prisma.block.upsert({
      where: { blockerId_blockedId: { blockerId: me, blockedId: other } },
      create: { blockerId: me, blockedId: other, allowRequests },
      update: { allowRequests },
    }),
  ]);
  return { ok: true, value: "blocked" };
}

export async function unblock(me: string, other: string): Promise<FriendStatus> {
  await prisma.block.deleteMany({ where: { blockerId: me, blockedId: other } });
  return "none";
}

// ─── Amizade ─────────────────────────────────────────────────────────────────

export async function statusWith(me: string, other: string): Promise<FriendStatus> {
  if (me === other) return "self";
  const [blocked, f] = await Promise.all([
    blockBetween(me, other),
    prisma.friendship.findFirst({ where: pair(me, other), select: { fromId: true, accepted: true } }),
  ]);
  // Bloqueei, mas deixei pedir e chegou pedido: aparece para aceitar (o que desbloqueia).
  if (blocked === "mine") return f && !f.accepted && f.fromId === other ? "incoming" : "blocked";
  if (!f) return "none";
  if (f.accepted) return "friends";
  return f.fromId === me ? "outgoing" : "incoming";
}

export async function areFriends(a: string, b: string): Promise<boolean> {
  return a !== b && (await prisma.friendship.count({ where: { ...pair(a, b), accepted: true } })) > 0;
}

async function friendIds(userId: string): Promise<string[]> {
  const rows = await prisma.friendship.findMany({ where: { accepted: true, OR: [{ fromId: userId }, { toId: userId }] }, select: { fromId: true, toId: true } });
  return rows.map((r) => (r.fromId === userId ? r.toId : r.fromId));
}

const MUTUAL_SHOWN = 12;
const FRIENDS_SHOWN = 60;

/**
 * Perfil como esta conta o vê. Quem me bloqueou não aparece (null). Todos veem
 * os amigos em comum; a lista de amigos e o online, só os amigos e o próprio dono.
 */
export async function profile(me: string, id: string) {
  const found = await prisma.user.findUnique({ where: { id }, select: { ...PERSON, createdAt: true, lastSeenAt: true } });
  // Quem me bloqueou sem deixar pedir some; se deixou, o perfil abre para eu pedir.
  if (!found || (me !== id && (await blockBetween(me, id)) === "theirs")) return null;
  const [u] = await fillHandles([found]);
  const [status, mine, theirs, blocked] = await Promise.all([
    statusWith(me, id), me === id ? [] : friendIds(me), friendIds(id), me === id ? null : myBlock(me, id),
  ]);
  const close = status === "friends" || status === "self";
  const mineSet = new Set(mine);
  const mutualIds = theirs.filter((f) => mineSet.has(f));
  const shownIds = close ? theirs.slice(0, FRIENDS_SHOWN) : mutualIds.slice(0, MUTUAL_SHOWN);
  const shown = shownIds.length ? await prisma.user.findMany({ where: { id: { in: shownIds } }, select: PERSON }) : [];
  const people = (await fillHandles(shown.map(person))).sort((a, b) => a.name.localeCompare(b.name));
  return {
    ...person(u),
    since: u.createdAt.toISOString(),
    status,
    friendCount: theirs.length,
    mutualCount: mutualIds.length,
    mutual: people.filter((p) => mineSet.has(p.id)).slice(0, MUTUAL_SHOWN),
    friends: close ? people : null,
    online: status === "friends" ? isOnline(u.lastSeenAt) : null,
    lastSeen: status === "friends" ? u.lastSeenAt?.toISOString() ?? null : null,
    /** Só para quem vê: null sem bloqueio meu; senão, se a pessoa ainda pode me mandar pedido. */
    blockAllowsRequests: blocked ? blocked.allowRequests : null,
  };
}

export type Profile = NonNullable<Awaited<ReturnType<typeof profile>>>;

export async function friendsOf(userId: string) {
  const [rows, blocks] = await Promise.all([
    prisma.friendship.findMany({
      where: { OR: [{ fromId: userId }, { toId: userId }] },
      orderBy: { createdAt: "desc" },
      select: {
        fromId: true, accepted: true, createdAt: true,
        from: { select: { ...PERSON, lastSeenAt: true } },
        to: { select: { ...PERSON, lastSeenAt: true } },
      },
    }),
    prisma.block.findMany({ where: { blockerId: userId }, orderBy: { createdAt: "desc" }, select: { allowRequests: true, blocked: { select: PERSON } } }),
  ]);
  const otherRow = (r: (typeof rows)[number]) => (r.fromId === userId ? r.to : r.from);
  const friend = (r: (typeof rows)[number]): Friend => {
    const u = otherRow(r);
    return { ...person(u), online: isOnline(u.lastSeenAt), lastSeen: u.lastSeenAt?.toISOString() ?? null };
  };
  const [friends, incoming, outgoing, blocked] = await Promise.all([
    fillHandles(rows.filter((r) => r.accepted).map(friend)),
    fillHandles(rows.filter((r) => !r.accepted && r.fromId !== userId).map((r) => person(otherRow(r)))),
    fillHandles(rows.filter((r) => !r.accepted && r.fromId === userId).map((r) => person(otherRow(r)))),
    fillHandles(blocks.map((b) => ({ ...person(b.blocked), allowRequests: b.allowRequests }))),
  ]);
  // Online primeiro, depois pelo nome.
  friends.sort((a, b) => Number(b.online) - Number(a.online) || a.name.localeCompare(b.name));
  return { friends, incoming, outgoing, blocked };
}

export async function pendingCount(userId: string): Promise<number> {
  return prisma.friendship.count({ where: { toId: userId, accepted: false } });
}

/** Pede amizade. Se a outra pessoa já tinha pedido, vira amizade na hora. */
export async function request(me: string, target: { userId?: string; code?: string }): Promise<Result<FriendStatus>> {
  const other = target.code
    ? await prisma.user.findUnique({ where: { friendCode: normalizeCode(target.code) }, select: { id: true } })
    : target.userId ? await prisma.user.findUnique({ where: { id: target.userId }, select: { id: true } }) : null;
  if (!other) return { ok: false, error: target.code ? "code-not-found" : "user-not-found", status: 404 };
  if (other.id === me) return { ok: false, error: "own-code", status: 400 };
  const blocked = await blockBetween(me, other.id);
  if (blocked === "mine") return { ok: false, error: "you-blocked", status: 409 };
  // Quem foi bloqueado não fica sabendo: recebe só um "não deu". Se quem
  // bloqueou deixou pedir, o pedido vai normalmente.
  if (blocked === "theirs") return { ok: false, error: "cannot-request", status: 403 };

  const status = await statusWith(me, other.id);
  if (status === "friends" || status === "outgoing") return { ok: true, value: status };
  if (status === "incoming") return accept(me, other.id);
  await prisma.friendship.create({ data: { fromId: me, toId: other.id } }).catch(() => null);
  return { ok: true, value: "outgoing" };
}

/** Aceitar o pedido de quem eu bloqueei (e deixei pedir) desfaz o bloqueio. */
export async function accept(me: string, other: string): Promise<Result<FriendStatus>> {
  const { count } = await prisma.friendship.updateMany({ where: { fromId: other, toId: me, accepted: false }, data: { accepted: true, acceptedAt: new Date() } });
  if (!count) return { ok: false, error: "request-gone", status: 404 };
  await prisma.block.deleteMany({ where: { blockerId: me, blockedId: other } });
  return { ok: true, value: "friends" };
}

/** Recusar, cancelar o pedido ou desfazer a amizade: some a linha do par. */
export async function remove(me: string, other: string): Promise<FriendStatus> {
  await prisma.friendship.deleteMany({ where: pair(me, other) });
  return "none";
}

/** Quem é dono deste link de amizade. */
export async function linkOwner(token: string): Promise<Person | null> {
  const u = await prisma.user.findUnique({ where: { friendToken: token }, select: PERSON });
  return u ? (await fillHandles([person(u)]))[0] : null;
}

/** Abrir o link e confirmar: amizade aceita, mesmo que houvesse pedido pendente. */
export async function acceptLink(me: string, token: string): Promise<Result<Person>> {
  const owner = await linkOwner(token);
  if (!owner) return { ok: false, error: "link-gone", status: 404 };
  if (owner.id === me) return { ok: false, error: "own-link", status: 400 };
  const blocked = await blockBetween(me, owner.id);
  if (blocked === "mine") return { ok: false, error: "you-blocked", status: 409 };
  if (blocked) return { ok: false, error: "link-gone", status: 404 };
  const existing = await prisma.friendship.findFirst({ where: pair(me, owner.id), select: { id: true, accepted: true } });
  if (existing && !existing.accepted) await prisma.friendship.update({ where: { id: existing.id }, data: { accepted: true, acceptedAt: new Date() } });
  if (!existing) await prisma.friendship.create({ data: { fromId: owner.id, toId: me, accepted: true, acceptedAt: new Date() } });
  return { ok: true, value: owner };
}

/** Marca que a pessoa está no site. No máximo uma escrita por minuto por conta. */
export async function touchSeen(userId: string) {
  const now = new Date();
  await prisma.user.updateMany({
    where: { id: userId, OR: [{ lastSeenAt: null }, { lastSeenAt: { lt: new Date(now.getTime() - 60_000) } }] },
    data: { lastSeenAt: now },
  });
}
