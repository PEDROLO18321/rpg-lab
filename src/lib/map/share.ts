// Links do Mapa: o dono compartilha a mesa inteira ou uma cena só, para ver ou
// para editar. Quem recebe precisa estar logado e mandar o token em cada pedido;
// regerar troca o token e o link antigo para de valer na hora.
import { randomUUID } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { Feature } from "@/lib/access/features";
import type { SystemKey } from "@/lib/campaign/registry";
import { KEY_BY_SLUG } from "@/lib/party/service";
import { NO_MAP } from "./rules";
import { FREE_TABLE, mapSheets, type MapTable } from "./service";

export type MapRole = "owner" | "edit" | "view";
export type ShareScope = "table" | "scene";

export interface SceneAccess {
  role: MapRole;
  sceneId: string;
  ownerId: string;
  campaignId: string | null;
  /** Até onde o link vai; a dona vê a mesa toda. */
  scope: ShareScope;
}

export interface ShareLink { token: string; canEdit: boolean }

const tableTarget = (campaignId: string | null) => `table:${campaignId ?? FREE_TABLE}`;
const sceneTarget = (sceneId: string) => `scene:${sceneId}`;

/** Sistema da campanha, se ele entra no Mapa para esta conta. */
const systemOf = (slug: string | undefined, allowed: Feature[]): SystemKey | null => {
  const key = slug ? KEY_BY_SLUG[slug] : undefined;
  return key && !NO_MAP.has(key) && allowed.includes(key) ? key : null;
};

/**
 * O que esta conta pode fazer na cena: dona, editar ou ver pelo link, ou nada
 * (null, como se a cena não existisse). Cena de sistema sem Mapa nunca abre.
 */
export async function sceneAccess(sceneId: string, userId: string, allowed: Feature[], token?: string | null): Promise<SceneAccess | null> {
  const row = await prisma.mapScene.findUnique({
    where: { id: sceneId },
    select: { ownerId: true, campaignId: true, campaign: { select: { system: { select: { slug: true } } } } },
  });
  if (!row) return null;
  const base = { sceneId, ownerId: row.ownerId, campaignId: row.campaignId };
  const slug = row.campaign?.system.slug;
  if (slug && NO_MAP.has(KEY_BY_SLUG[slug])) return null;
  if (row.ownerId === userId) return { ...base, role: "owner", scope: "table" };
  if (!token || (slug && !systemOf(slug, allowed))) return null;

  const share = await prisma.mapShare.findUnique({ where: { token }, select: { ownerId: true, target: true, canEdit: true } });
  if (!share || share.ownerId !== row.ownerId) return null;
  const scope: ShareScope | null = share.target === tableTarget(row.campaignId) ? "table" : share.target === sceneTarget(sceneId) ? "scene" : null;
  return scope ? { ...base, role: share.canEdit ? "edit" : "view", scope } : null;
}

export interface SharedTable extends MapTable {
  role: Exclude<MapRole, "owner">;
  scope: ShareScope;
  token: string;
  ownerId: string;
  ownerName: string;
}

/**
 * A mesa como o convidado a vê: só as cenas do link e as fichas dele. Entrar
 * deixa a pessoa anotada como convidada do link, o que abre o chat com o mestre.
 */
export async function sharedTable(token: string, userId: string, allowed: Feature[]): Promise<SharedTable | null> {
  const share = await prisma.mapShare.findUnique({
    where: { token },
    select: {
      id: true, ownerId: true, canEdit: true, sceneId: true, campaignId: true,
      owner: { select: { name: true } },
    },
  });
  if (!share) return null;

  const scope: ShareScope = share.sceneId ? "scene" : "table";
  const scenes = await prisma.mapScene.findMany({
    where: share.sceneId ? { id: share.sceneId } : { ownerId: share.ownerId, campaignId: share.campaignId },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, campaignId: true, campaign: { select: { name: true, systemId: true, system: { select: { slug: true } } } } },
  });
  const campaign = scenes[0]?.campaign ?? null;
  const sceneSystem = campaign ? systemOf(campaign.system.slug, allowed) : null;
  if (campaign && !sceneSystem) return null;
  if (share.ownerId !== userId) {
    await prisma.mapGuest.upsert({ where: { shareId_userId: { shareId: share.id, userId } }, create: { shareId: share.id, userId }, update: {} });
  }

  return {
    id: scenes[0]?.campaignId ?? share.campaignId ?? FREE_TABLE,
    name: campaign?.name ?? "Mesa livre",
    system: sceneSystem,
    scenes: scenes.map(({ id, name }) => ({ id, name })),
    current: scenes[0]?.id ?? null,
    sheets: await mapSheets(userId, campaign?.systemId ?? null, allowed),
    role: share.canEdit ? "edit" : "view",
    scope, token, ownerId: share.ownerId,
    ownerName: share.owner.name ?? "Mestre",
  };
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string; status: number };

/** Alvo do link, conferido contra o dono. */
async function resolveTarget(ownerId: string, scope: ShareScope, table: string, sceneId: string): Promise<Result<{ target: string; campaignId: string | null; sceneId: string | null }>> {
  if (scope === "scene") {
    const scene = await prisma.mapScene.findFirst({ where: { id: sceneId, ownerId }, select: { id: true, campaignId: true } });
    return scene ? { ok: true, value: { target: sceneTarget(scene.id), campaignId: scene.campaignId, sceneId: scene.id } } : { ok: false, error: "Cena não encontrada.", status: 404 };
  }
  if (table === FREE_TABLE) return { ok: true, value: { target: tableTarget(null), campaignId: null, sceneId: null } };
  const campaign = await prisma.campaign.findFirst({ where: { id: table, ownerId }, select: { id: true } });
  return campaign ? { ok: true, value: { target: tableTarget(campaign.id), campaignId: campaign.id, sceneId: null } } : { ok: false, error: "Mesa não encontrada.", status: 404 };
}

/** Os dois links que valem para esta mesa e esta cena. */
export async function shareLinks(ownerId: string, table: string, sceneId: string | null) {
  const targets = [tableTarget(table === FREE_TABLE ? null : table), ...(sceneId ? [sceneTarget(sceneId)] : [])];
  const rows = await prisma.mapShare.findMany({ where: { ownerId, target: { in: targets } }, select: { target: true, token: true, canEdit: true } });
  const pick = (target: string): ShareLink | null => {
    const r = rows.find((x) => x.target === target);
    return r ? { token: r.token, canEdit: r.canEdit } : null;
  };
  return { table: pick(targets[0]), scene: sceneId ? pick(sceneTarget(sceneId)) : null };
}

export async function enableShare(ownerId: string, scope: ShareScope, table: string, sceneId: string, canEdit: boolean, regenerate: boolean): Promise<Result<ShareLink>> {
  const t = await resolveTarget(ownerId, scope, table, sceneId);
  if (!t.ok) return t;
  const row = await prisma.mapShare.upsert({
    where: { ownerId_target: { ownerId, target: t.value.target } },
    create: { ownerId, ...t.value, canEdit },
    update: { canEdit, ...(regenerate && { token: randomUUID() }) },
    select: { token: true, canEdit: true },
  });
  return { ok: true, value: row };
}

export async function disableShare(ownerId: string, scope: ShareScope, table: string, sceneId: string): Promise<Result<null>> {
  const t = await resolveTarget(ownerId, scope, table, sceneId);
  if (!t.ok) return t;
  await prisma.mapShare.deleteMany({ where: { ownerId, target: t.value.target } });
  return { ok: true, value: null };
}
