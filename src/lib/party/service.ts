// ─── Vinculação de ficha à campanha, via link ────────────────────────────────
// O jogador liga o compartilhamento da própria ficha e recebe um link. Quem
// abrir o link, estando logado, pode anexar aquela ficha a uma campanha *sua*
// do *mesmo sistema*, como visualizador ou editor, conforme o jogador escolheu.
// Nada neste módulo escreve na ficha: quem pode gravar está em `access.ts`.
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { CAMPAIGNS, type SystemKey } from "@/lib/campaign/registry";
import { ownedCampaign } from "@/lib/campaign/ownership";
import { BLOCKED_MESSAGE, canUseSystemOf } from "@/lib/access/viewer";
import { toPartySheet, partyInclude, sheetTable, type PartySheet } from "@/lib/party/summary";

export const OTHER_SYSTEM_MESSAGE =
  "Esta ficha pertence a outro sistema e não pode ser visualizada aqui.";

/** slug do System no banco → chave usada nas rotas e no registro. */
export const KEY_BY_SLUG: Record<string, SystemKey> = Object.fromEntries(
  (Object.keys(CAMPAIGNS) as SystemKey[]).map((key) => [CAMPAIGNS[key].slug, key]),
);

export type PartyResult<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

const fail = (error: string, status: number) => ({ ok: false as const, error, status });

// ── Lado do jogador ──────────────────────────────────────────────────────────

/**
 * Liga o compartilhamento e devolve o token do link. Com `regenerate`, ou ao
 * trocar a permissão, sorteia um token novo — o link anterior deixa de resolver,
 * e quem o tinha não herda a permissão nova. Os vínculos já criados continuam
 * valendo: o link concede o acesso, não o mantém.
 */
export async function enableShare(characterId: string, canEdit: boolean, regenerate: boolean): Promise<string> {
  const current = await prisma.character.findUniqueOrThrow({
    where: { id: characterId },
    select: { shareCanEdit: true },
  });
  const row = await prisma.character.update({
    where: { id: characterId },
    data: {
      isPublic: true,
      shareCanEdit: canEdit,
      ...(regenerate || canEdit !== current.shareCanEdit ? { shareToken: randomUUID() } : {}),
    },
    select: { shareToken: true },
  });
  return row.shareToken;
}

/**
 * Muda ou retira o acesso de uma campanha já vinculada. Ao reduzir, o link
 * também é trocado: com o antigo, o mestre recuperaria o acesso sozinho.
 */
export async function setCampaignAccess(
  characterId: string,
  campaignId: string,
  access: "viewer" | "editor" | "none",
): Promise<void> {
  const link = { characterId, campaignId };
  await prisma.$transaction([
    ...(access === "editor" ? [] : [prisma.character.update({ where: { id: characterId }, data: { shareToken: randomUUID() } })]),
    access === "none"
      ? prisma.campaignCharacter.deleteMany({ where: link })
      : prisma.campaignCharacter.updateMany({ where: link, data: { canEdit: access === "editor" } }),
  ]);
}

/** Desliga o compartilhamento: o link para de resolver. Vínculos existentes ficam. */
export async function disableShare(characterId: string): Promise<void> {
  await prisma.character.update({ where: { id: characterId }, data: { isPublic: false } });
}

/** Estado do compartilhamento para exibir na ficha do jogador. */
export async function shareState(characterId: string) {
  const row = await prisma.character.findUnique({
    where: { id: characterId },
    select: {
      isPublic: true,
      shareToken: true,
      shareCanEdit: true,
      campaignCharacters: {
        orderBy: { linkedAt: "asc" },
        select: { canEdit: true, campaign: { select: { id: true, name: true, owner: { select: { name: true } } } } },
      },
    },
  });
  return row && {
    enabled: row.isPublic,
    token: row.isPublic ? row.shareToken : null,
    canEdit: row.shareCanEdit,
    campaigns: row.campaignCharacters.map(({ canEdit, campaign }) => ({
      id: campaign.id, name: campaign.name, master: campaign.owner.name ?? "sem nome", canEdit,
    })),
  };
}

// ── Lado do mestre ───────────────────────────────────────────────────────────

export interface ShareTarget {
  character: { id: string; name: string; portraitUrl: string | null; ownerName: string };
  system: SystemKey;
  systemLabel: string;
  /** O link concede edição, não só leitura. */
  canEdit: boolean;
  /** Campanhas do visitante naquele sistema, com o vínculo já existente marcado. */
  campaigns: { id: string; name: string; linked: boolean }[];
}

/**
 * Resolve o link para o visitante logado: qual ficha é, de qual sistema, e em
 * quais campanhas dele ela cabe. Um token que não resolve devolve 404 — não
 * revelamos se a ficha existe e está fechada ou se nunca existiu.
 */
export async function resolveShare(token: string, viewerId: string): Promise<PartyResult<ShareTarget>> {
  const character = await prisma.character.findUnique({
    where: { shareToken: token },
    select: {
      id: true, name: true, portraitUrl: true, isPublic: true, shareCanEdit: true, systemId: true,
      system: { select: { slug: true } },
      user: { select: { name: true } },
    },
  });
  if (!character || !character.isPublic) return fail("Link inválido ou desativado.", 404);
  if (!(await canUseSystemOf(character.id, viewerId))) return fail(BLOCKED_MESSAGE, 403);

  const system = KEY_BY_SLUG[character.system.slug];
  if (!system) return fail("Sistema não reconhecido.", 500);

  const campaigns = await prisma.campaign.findMany({
    where: { ownerId: viewerId, systemId: character.systemId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, name: true,
      characters: { where: { characterId: character.id }, select: { id: true } },
    },
  });

  return {
    ok: true,
    value: {
      character: {
        id: character.id,
        name: character.name,
        portraitUrl: character.portraitUrl,
        // Nunca o e-mail: quem abre o link não é da mesa ainda.
        ownerName: character.user.name ?? "sem nome",
      },
      system,
      systemLabel: CAMPAIGNS[system].label,
      canEdit: character.shareCanEdit,
      campaigns: campaigns.map((c) => ({
        id: c.id,
        name: c.name,
        linked: c.characters.length > 0,
      })),
    },
  };
}

/**
 * Anexa a ficha à campanha escolhida. Recusa se a campanha não for do visitante
 * ou se for de outro sistema — a checagem de sistema é feita aqui no servidor,
 * não só na tela que lista as campanhas.
 */
export async function linkToCampaign(
  token: string,
  campaignId: string,
  viewerId: string,
): Promise<PartyResult<{ campaignId: string; system: SystemKey }>> {
  const character = await prisma.character.findUnique({
    where: { shareToken: token },
    select: { id: true, isPublic: true, shareCanEdit: true, systemId: true, system: { select: { slug: true } } },
  });
  if (!character || !character.isPublic) return fail("Link inválido ou desativado.", 404);
  if (!(await canUseSystemOf(character.id, viewerId))) return fail(BLOCKED_MESSAGE, 403);

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: { id: true, ownerId: true, systemId: true },
  });
  if (!campaign || campaign.ownerId !== viewerId) return fail("Campanha não encontrada.", 404);
  if (campaign.systemId !== character.systemId) return fail(OTHER_SYSTEM_MESSAGE, 409);

  const system = KEY_BY_SLUG[character.system.slug];
  if (!system) return fail("Sistema não reconhecido.", 500);

  // Reabrir o mesmo link não duplica a ficha na campanha. Um link de editor
  // promove o vínculo; um de visualizador não rebaixa quem já edita.
  await prisma.campaignCharacter.upsert({
    where: { campaignId_characterId: { campaignId, characterId: character.id } },
    create: { campaignId, characterId: character.id, canEdit: character.shareCanEdit },
    update: character.shareCanEdit ? { canEdit: true } : {},
  });

  return { ok: true, value: { campaignId, system } };
}

/**
 * Fichas vinculadas à campanha, já normalizadas para a aba do mestre. A aba
 * pergunta a cada instante se algo mudou: `revs` traz a revisão de cada ficha, e
 * `party` só as que o mestre ainda não tem (`seen`). A revisão é o `xmin` do
 * Postgres, que troca a cada gravação da linha, venha de onde vier.
 */
export async function listParty(
  system: SystemKey,
  campaignId: string,
  userId: string,
  seen: string[],
): Promise<PartyResult<{ revs: Record<string, string>; party: (PartySheet & { canEdit: boolean })[] }>> {
  if (!(await ownedCampaign(campaignId, userId))) return fail("Campanha não encontrada.", 404);

  const rows = await prisma.$queryRawUnsafe<{ id: string; rev: string }[]>(
    `SELECT c."id", concat_ws('.', c."id", l.xmin, c.xmin, s.xmin) AS rev
     FROM "CampaignCharacter" l
     JOIN "Character" c ON c."id" = l."characterId"
     JOIN "${sheetTable(system)}" s ON s."id" = c."id"
     WHERE l."campaignId" = $1 ORDER BY l."linkedAt"`,
    campaignId,
  );
  const revs = Object.fromEntries(rows.map((r) => [r.id, r.rev]));
  const changed = rows.filter((r) => !seen.includes(r.rev)).map((r) => r.id);
  if (changed.length === 0) return { ok: true, value: { revs, party: [] } };

  const links = await prisma.campaignCharacter.findMany({
    where: { campaignId, characterId: { in: changed } },
    orderBy: { linkedAt: "asc" },
    include: { character: { include: partyInclude(system) as never } },
  });

  const sheets = links.flatMap((link) => {
    const sheet = toPartySheet(system, link.character, link.linkedAt);
    return sheet ? [{ ...sheet, canEdit: link.canEdit }] : [];
  });

  return { ok: true, value: { revs, party: sheets } };
}

/**
 * Tira a ficha da lista do mestre. Apaga só o vínculo — a ficha do jogador
 * permanece intacta.
 */
export async function unlinkFromCampaign(
  campaignId: string,
  characterId: string,
  userId: string,
): Promise<PartyResult<null>> {
  if (!(await ownedCampaign(campaignId, userId))) return fail("Campanha não encontrada.", 404);

  const deleted = await prisma.campaignCharacter.deleteMany({ where: { campaignId, characterId } });
  if (deleted.count === 0) return fail("Ficha não vinculada a esta campanha.", 404);

  return { ok: true, value: null };
}
