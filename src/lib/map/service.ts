// Mesas e cenas do Mapa no servidor. Tudo aqui é do próprio usuário: quem não é
// dono da cena ou da campanha recebe null, como se ela não existisse.
import { prisma } from "@/lib/prisma";
import type { Prisma } from "../../../generated/prisma/client";
import { ownedCampaign } from "@/lib/campaign/ownership";
import type { SystemKey } from "@/lib/campaign/registry";
import { KEY_BY_SLUG } from "@/lib/party/service";
import type { Feature } from "@/lib/access/features";
import { cleanBoard, type MapBoard } from "./board";
import { NO_MAP } from "./rules";

/** Endereço da mesa sem campanha. */
export const FREE_TABLE = "livre";
const MAX_SCENES = 40;
const MAX_IMAGE = 2_500_000;

/** O sistema entra no Mapa para esta conta? */
const mappable = (system: SystemKey | undefined, allowed: Feature[]): system is SystemKey =>
  !!system && !NO_MAP.has(system) && allowed.includes(system);

/** Cenas do dono que podem ser abertas: as livres e as de campanhas com Mapa. */
const noMapSlugs = Object.entries(KEY_BY_SLUG).flatMap(([slug, key]) => (NO_MAP.has(key) ? [slug] : []));
const openScene = (id: string, ownerId: string): Prisma.MapSceneWhereInput => ({
  id, ownerId, OR: [{ campaignId: null }, { campaign: { system: { slug: { notIn: noMapSlugs } } } }],
});

export interface SceneName { id: string; name: string }
export interface MapScene extends SceneName { board: MapBoard; image: string | null; version: number; imageAt: string | null }
/** Ficha do próprio usuário, que também pode ir para a mesa. */
export interface OwnSheet { id: string; name: string; portrait: string | null; system: SystemKey }

export interface MapTable {
  id: string;
  name: string;
  system: SystemKey | null;
  scenes: SceneName[];
  /** Cena mexida por último: é a que abre. */
  current: string | null;
  sheets: OwnSheet[];
}

/** Campanhas dos sistemas liberados e quantas cenas cada uma tem; "livre" é a mesa avulsa. */
export async function listTables(userId: string, allowed: Feature[]) {
  const [campaigns, free] = await Promise.all([
    prisma.campaign.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, system: { select: { slug: true } }, _count: { select: { mapScenes: true } } },
    }),
    prisma.mapScene.count({ where: { ownerId: userId, campaignId: null } }),
  ]);
  return {
    free,
    campaigns: campaigns.flatMap((c) => {
      const system = KEY_BY_SLUG[c.system.slug];
      return mappable(system, allowed) ? [{ id: c.id, name: c.name, system, scenes: c._count.mapScenes }] : [];
    }),
  };
}

export async function getTable(mesa: string, userId: string, allowed: Feature[]): Promise<MapTable | null> {
  const campaign = mesa === FREE_TABLE ? null : await prisma.campaign.findFirst({
    where: { id: mesa, ownerId: userId },
    select: { name: true, systemId: true, system: { select: { slug: true } } },
  });
  if (mesa !== FREE_TABLE && !(campaign && mappable(KEY_BY_SLUG[campaign.system.slug], allowed))) return null;

  const [scenes, sheets] = await Promise.all([
    prisma.mapScene.findMany({
      where: { ownerId: userId, campaignId: campaign ? mesa : null },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, updatedAt: true },
    }),
    mapSheets(userId, campaign?.systemId ?? null, allowed),
  ]);

  return {
    id: mesa,
    name: campaign?.name ?? "Mesa livre",
    system: campaign ? KEY_BY_SLUG[campaign.system.slug] ?? null : null,
    scenes: scenes.map(({ id, name }) => ({ id, name })),
    current: [...scenes].sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())[0]?.id ?? null,
    sheets,
  };
}

/** Fichas do usuário que podem ir para a mesa; com campanha, só as do sistema dela. */
export async function mapSheets(userId: string, systemId: string | null, allowed: Feature[]): Promise<OwnSheet[]> {
  const rows = await prisma.character.findMany({
    where: { userId, ...(systemId && { systemId }) },
    orderBy: { updatedAt: "desc" },
    take: 100,
    select: { id: true, name: true, portraitUrl: true, system: { select: { slug: true } } },
  });
  return rows.flatMap((s) => {
    const system = KEY_BY_SLUG[s.system.slug];
    return mappable(system, allowed) ? [{ id: s.id, name: s.name, portrait: s.portraitUrl, system }] : [];
  });
}

type SceneRow = { id: string; name: string; board: unknown; image: string | null; version: number; imageAt: Date | null };
const toScene = (row: SceneRow): MapScene =>
  ({ id: row.id, name: row.name, board: cleanBoard(row.board), image: row.image, version: row.version, imageAt: row.imageAt?.toISOString() ?? null });

/** A cena por id, para quem já passou pela conferência de acesso (lib/map/share.ts). */
export async function getScene(id: string): Promise<MapScene | null> {
  const row = await prisma.mapScene.findUnique({ where: { id } });
  return row && toScene(row);
}

type Result<T> = { ok: true; value: T } | { ok: false; error: string; status: number };
const fail = (error: string, status: number) => ({ ok: false as const, error, status });

const cleanName = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 80) : "");
const toJson = (board: unknown) => cleanBoard(board) as unknown as Prisma.InputJsonValue;

export async function createScene(userId: string, body: Record<string, unknown>): Promise<Result<MapScene>> {
  const table = typeof body.table === "string" ? body.table : "";
  if (table !== FREE_TABLE) {
    if (!(await ownedCampaign(table, userId))) return fail("Campanha não encontrada.", 404);
    const campaign = await prisma.campaign.findUnique({ where: { id: table }, select: { system: { select: { slug: true } } } });
    if (noMapSlugs.includes(campaign?.system.slug ?? "")) return fail("O Mapa não está disponível para este sistema.", 403);
  }
  if (await prisma.mapScene.count({ where: { ownerId: userId } }) >= MAX_SCENES) {
    return fail(`Você já tem ${MAX_SCENES} cenas. Exclua uma para criar outra.`, 409);
  }
  const row = await prisma.mapScene.create({
    data: {
      ownerId: userId, campaignId: table === FREE_TABLE ? null : table,
      name: cleanName(body.name) || "Nova cena", board: toJson(body.board),
    },
  });
  return { ok: true, value: toScene(row) };
}

export async function updateScene(id: string, userId: string, body: Record<string, unknown>): Promise<Result<null>> {
  const data: Prisma.MapSceneUpdateManyMutationInput = {};
  if (cleanName(body.name)) data.name = cleanName(body.name);
  if (body.board !== undefined) { data.board = toJson(body.board); data.version = { increment: 1 }; }
  if (body.image !== undefined) {
    // Só imagem embutida: um endereço externo contaria a terceiros quem abriu a mesa.
    const valid = typeof body.image === "string" && /^data:image\/(webp|jpeg|png);base64,/.test(body.image);
    if (body.image !== null && !valid) return fail("Imagem inválida.", 400);
    if (valid && (body.image as string).length > MAX_IMAGE) return fail("Imagem grande demais.", 413);
    data.image = body.image as string | null;
    data.imageAt = new Date();
  }
  const { count } = await prisma.mapScene.updateMany({ where: openScene(id, userId), data });
  return count ? { ok: true, value: null } : fail("Cena não encontrada.", 404);
}

export async function deleteScene(id: string, userId: string): Promise<boolean> {
  return (await prisma.mapScene.deleteMany({ where: { id, ownerId: userId } })).count > 0;
}
