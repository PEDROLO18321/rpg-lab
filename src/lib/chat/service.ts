// Chats: a lista de conversas de quem abriu (no Mapa, só as da mesa; no resto
// do site, amigos e mesas), as mensagens de uma conversa e o envio. Tudo pelo
// banco, por consulta periódica: sem serviço de terceiros.
import { prisma } from "@/lib/prisma";
import { sceneAccess } from "@/lib/map/share";
import { channelKey, contactsOf, inCampaign, type Viewer } from "./access";
import { MAX_CAMPAIGNS, type ChatContext } from "./rules";
import { attachmentLabel, readAttachment, type Attachment } from "./attach";
import { blockedEither, friendChannel } from "@/lib/friends/service";
import { isOnline } from "@/lib/friends/rules";

export const PAGE = 200;

export type ChatKind = "scene" | "campaign" | "dm" | "friend";

export interface ChatItem {
  channel: string;
  kind: ChatKind;
  title: string;
  /** A outra pessoa da conversa privada ou do amigo, para a cor, a inicial e o perfil. */
  who?: string;
  /** Do lado do jogador, a conversa é com o mestre. */
  master?: boolean;
  /** Só nos amigos: está no site agora. */
  online?: boolean;
  last: { author: string; body: string; at: string } | null;
  unread: number;
}

export interface ChatMessageView { id: string; authorId: string; author: string; body: string; at: string; attachment: Attachment | null }

type Slot = Omit<ChatItem, "last" | "unread">;

/** As conversas que esta pessoa vê aqui, já conferidas. */
export async function channelsFor(viewer: Viewer, ctx: ChatContext): Promise<Slot[]> {
  const slots: Slot[] = [];
  const dms: { master: string; player: string; mine: boolean }[] = [];

  const addCampaign = async (campaignId: string) => {
    const c = await prisma.campaign.findUnique({ where: { id: campaignId }, select: { ownerId: true, name: true } });
    if (!c) return;
    if (c.ownerId === viewer.id) {
      slots.push({ channel: `campaign:${campaignId}`, kind: "campaign", title: c.name });
      for (const p of await contactsOf(viewer.id, campaignId)) dms.push({ master: viewer.id, player: p, mine: true });
    } else if (await inCampaign(campaignId, viewer.id)) {
      slots.push({ channel: `campaign:${campaignId}`, kind: "campaign", title: c.name });
      dms.push({ master: c.ownerId, player: viewer.id, mine: false });
    }
  };

  if (ctx.scene && viewer.mapa) {
    const access = await sceneAccess(ctx.scene, viewer.id, viewer.allowed, ctx.share);
    if (access) {
      const scene = await prisma.mapScene.findUnique({ where: { id: ctx.scene }, select: { name: true } });
      slots.push({ channel: `scene:${ctx.scene}`, kind: "scene", title: `Cena · ${scene?.name ?? "sem nome"}` });
      if (access.campaignId) await addCampaign(access.campaignId);
      else if (access.role === "owner") {
        for (const p of await contactsOf(viewer.id, null)) dms.push({ master: viewer.id, player: p, mine: true });
      } else if (await prisma.mapGuest.count({ where: { userId: viewer.id, share: { ownerId: access.ownerId } } })) {
        dms.push({ master: access.ownerId, player: viewer.id, mine: false });
      }
    }
  }
  for (const id of (ctx.campaigns ?? []).slice(0, MAX_CAMPAIGNS)) await addCampaign(id);
  if (ctx.global) await addGlobal(viewer.id, slots, dms);

  // Com bloqueio de qualquer lado, o privado de mesa some para os dois.
  const cut = await blockedEither(viewer.id);
  const openDms = dms.filter((d) => !cut.has(d.mine ? d.player : d.master));
  const friendIds = slots.filter((s) => s.kind === "friend").map((s) => s.who!);
  const people = await peopleOf([...openDms.map((d) => (d.mine ? d.player : d.master)), ...friendIds]);
  for (const s of slots) {
    if (s.kind !== "friend") continue;
    const p = people.get(s.who!);
    s.title = p?.name ?? "Amigo";
    s.online = isOnline(p?.lastSeenAt);
  }
  for (const d of openDms) {
    const other = d.mine ? d.player : d.master;
    slots.push({ channel: channelKey({ kind: "dm", ...d }), kind: "dm", title: people.get(other)?.name ?? "Jogador", who: other, ...(!d.mine && { master: true }) });
  }
  const seen = new Set<string>();
  return slots.filter((s) => !seen.has(s.channel) && seen.add(s.channel));
}

/**
 * O chat de todo o site: amigos, as campanhas em que a pessoa é mestre ou
 * jogadora e os privados de mesa, numa leva de consultas só (sem uma por campanha).
 */
async function addGlobal(me: string, slots: Slot[], dms: { master: string; player: string; mine: boolean }[]) {
  const [owned, linked, guestOf, friends, myLinked, myGuests] = await Promise.all([
    prisma.campaign.findMany({ where: { ownerId: me }, select: { id: true, name: true } }),
    prisma.campaignCharacter.findMany({ where: { character: { userId: me } }, select: { campaign: { select: { id: true, name: true, ownerId: true } } } }),
    prisma.mapGuest.findMany({ where: { userId: me }, select: { share: { select: { ownerId: true, campaign: { select: { id: true, name: true } } } } } }),
    prisma.friendship.findMany({ where: { accepted: true, OR: [{ fromId: me }, { toId: me }] }, select: { fromId: true, toId: true } }),
    prisma.campaignCharacter.findMany({ where: { campaign: { ownerId: me } }, select: { character: { select: { userId: true } } } }),
    prisma.mapGuest.findMany({ where: { share: { ownerId: me } }, select: { userId: true } }),
  ]);
  for (const c of owned) slots.push({ channel: `campaign:${c.id}`, kind: "campaign", title: c.name });
  for (const { campaign: c } of linked) {
    if (c.ownerId === me) continue;
    slots.push({ channel: `campaign:${c.id}`, kind: "campaign", title: c.name });
    dms.push({ master: c.ownerId, player: me, mine: false });
  }
  for (const { share } of guestOf) {
    if (share.ownerId === me) continue;
    if (share.campaign) slots.push({ channel: `campaign:${share.campaign.id}`, kind: "campaign", title: share.campaign.name });
    dms.push({ master: share.ownerId, player: me, mine: false });
  }
  for (const p of new Set([...myLinked.map((l) => l.character.userId), ...myGuests.map((g) => g.userId)])) {
    if (p !== me) dms.push({ master: me, player: p, mine: true });
  }
  for (const f of friends) {
    const other = f.fromId === me ? f.toId : f.fromId;
    slots.push({ channel: friendChannel(me, other), kind: "friend", title: "", who: other });
  }
}

async function peopleOf(ids: string[]): Promise<Map<string, { name: string; lastSeenAt: Date | null }>> {
  if (!ids.length) return new Map();
  const users = await prisma.user.findMany({ where: { id: { in: [...new Set(ids)] } }, select: { id: true, name: true, lastSeenAt: true } });
  return new Map(users.map((u) => [u.id, { name: u.name ?? "Sem nome", lastSeenAt: u.lastSeenAt }]));
}

/** Última mensagem e não lidas de cada conversa, em duas consultas. `hide`: quem esta pessoa bloqueou. */
export async function inbox(viewerId: string, slots: Slot[], hide: string[]): Promise<ChatItem[]> {
  const keys = slots.map((s) => s.channel);
  if (!keys.length) return [];
  const [counts, lasts] = await Promise.all([
    prisma.$queryRaw<{ channel: string; unread: number }[]>`
      SELECT m."channel", COUNT(*)::int AS "unread"
      FROM "ChatMessage" m
      LEFT JOIN "ChatRead" r ON r."channel" = m."channel" AND r."userId" = ${viewerId}
      WHERE m."channel" = ANY(${keys}) AND m."authorId" <> ${viewerId} AND m."authorId" <> ALL(${hide}::text[])
        AND (r."readAt" IS NULL OR m."createdAt" > r."readAt")
      GROUP BY m."channel"`,
    prisma.$queryRaw<{ channel: string; body: string; attachment: unknown; createdAt: Date; author: string | null }[]>`
      SELECT DISTINCT ON (m."channel") m."channel", m."body", m."attachment", m."createdAt", u."name" AS "author"
      FROM "ChatMessage" m JOIN "User" u ON u."id" = m."authorId"
      WHERE m."channel" = ANY(${keys}) AND m."authorId" <> ALL(${hide}::text[])
      ORDER BY m."channel", m."createdAt" DESC`,
  ]);
  const unread = new Map(counts.map((c) => [c.channel, c.unread]));
  const preview = (l: (typeof lasts)[number]) => {
    const a = readAttachment(l.attachment);
    return (l.body || (a ? attachmentLabel(a) : "")).slice(0, 120);
  };
  const last = new Map(lasts.map((l) => [l.channel, { author: l.author ?? "Sem nome", body: preview(l), at: l.createdAt.toISOString() }]));
  return slots.map((s) => ({ ...s, last: last.get(s.channel) ?? null, unread: unread.get(s.channel) ?? 0 }));
}

/**
 * Mensagens de uma conversa, da mais antiga para a mais nova. Sem `after` nem
 * `before`: as últimas PAGE. `after` traz as novas (inclui o instante, o
 * cliente descarta as repetidas); `before`, a página anterior. `hide`: autores
 * que esta pessoa bloqueou, cujas mensagens não chegam a ela.
 */
export async function messages(channel: string, { after, before, hide = [] }: { after?: Date; before?: Date; hide?: string[] }) {
  const rows = await prisma.chatMessage.findMany({
    where: { channel, createdAt: after ? { gte: after } : before ? { lt: before } : undefined, ...(hide.length && { authorId: { notIn: hide } }) },
    orderBy: { createdAt: after ? "asc" : "desc" },
    take: PAGE,
    select: { id: true, authorId: true, body: true, attachment: true, createdAt: true, author: { select: { name: true } } },
  });
  const list: ChatMessageView[] = rows.map((r) => ({
    id: r.id, authorId: r.authorId, author: r.author.name ?? "Sem nome", body: r.body, at: r.createdAt.toISOString(), attachment: readAttachment(r.attachment),
  }));
  return { list: after ? list : list.reverse(), more: !after && rows.length === PAGE };
}

export async function send(channel: string, authorId: string, body: string, attachment?: Attachment) {
  await prisma.chatMessage.create({ data: { channel, authorId, body, ...(attachment && { attachment }) } });
}

export async function markRead(userId: string, channel: string) {
  const readAt = new Date();
  await prisma.chatRead.upsert({ where: { userId_channel: { userId, channel } }, create: { userId, channel, readAt }, update: { readAt } });
}
