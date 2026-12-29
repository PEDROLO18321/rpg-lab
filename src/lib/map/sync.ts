// Sincronia da cena entre quem está nela. Um pedido só por volta: manda as
// mudanças e o sinal de presença, e traz o tabuleiro (se mudou) e quem mais
// está lá. Sem serviço de terceiros: tudo passa por este servidor e pelo banco.
import { prisma } from "@/lib/prisma";
import type { Prisma } from "../../../generated/prisma/client";
import { cleanBoard, clamp, SIDE, type MapBoard } from "./board";
import { applyOps, onlyMoves, parseOps, type BoardOp } from "./ops";
import type { SceneAccess } from "./share";

/** Sem sinal por mais que isso, a pessoa saiu da mesa. */
export const PRESENCE_TTL_MS = 8000;
const RETRIES = 4;

export const ACTIONS = ["", "move", "spin", "draw", "floor", "wall", "square", "circle", "erase", "measure", "select"] as const;
export type MapAction = (typeof ACTIONS)[number];

export interface Presence {
  userId: string;
  name: string;
  owner: boolean;
  /** Cursor, em quadrados. */
  x: number | null;
  y: number | null;
  action: MapAction;
  tokenId: string | null;
  /** Onde a peça arrastada está agora, antes de soltar. */
  drag: { x: number; y: number } | null;
}

export interface SyncReply {
  version: number;
  imageAt: string | null;
  board?: MapBoard;
  /** Dono de cada personagem na mesa: ref "hero:<ficha>" → nome do jogador. */
  players?: Record<string, string>;
  /** Refs dos personagens de quem pediu. */
  mine?: string[];
  presence: Presence[];
  /** Link da mesa inteira: as cenas e a que o dono está olhando agora. */
  table?: { scenes: { id: string; name: string }[]; ownerScene: string | null };
}

const coord = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? clamp(v, -SIDE.max, SIDE.max * 2) : null);

function readPresence(raw: unknown) {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const drag = (p.drag && typeof p.drag === "object" ? p.drag : {}) as Record<string, unknown>;
  const dragX = coord(drag.x), dragY = coord(drag.y);
  return {
    x: coord(p.x), y: coord(p.y),
    action: (ACTIONS as readonly unknown[]).includes(p.action) ? (p.action as MapAction) : "",
    tokenId: typeof p.tokenId === "string" ? p.tokenId.slice(0, 40) : null,
    dragX: dragX !== null && dragY !== null ? dragX : null,
    dragY: dragX !== null && dragY !== null ? dragY : null,
  };
}

const heroId = (ref: string) => (ref.startsWith("hero:") ? ref.slice(5) : null);

/** Grava as mudanças sem passar por cima de quem gravou no meio: compara a versão e tenta de novo. */
async function write(sceneId: string, ops: BoardOp[], filter: (ops: BoardOp[], board: MapBoard) => Promise<BoardOp[]>) {
  for (let i = 0; i < RETRIES; i++) {
    const row = await prisma.mapScene.findUnique({ where: { id: sceneId }, select: { board: true, version: true } });
    if (!row) return;
    const board = cleanBoard(row.board);
    const allowed = await filter(ops, board);
    if (allowed.length === 0) return;
    const next = applyOps(board, allowed);
    const { count } = await prisma.mapScene.updateMany({
      where: { id: sceneId, version: row.version },
      data: { board: next as unknown as Prisma.InputJsonValue, version: row.version + 1 },
    });
    if (count) return;
  }
  throw new Error("A cena mudou muitas vezes ao mesmo tempo. Tente de novo.");
}

export async function syncScene(access: SceneAccess, userId: string, body: Record<string, unknown>): Promise<SyncReply> {
  const { sceneId, role, ownerId, campaignId } = access;
  const ops = role === "owner" ? parseOps(body.ops) : parseOps(body.ops).filter((op) => !("set" in op));

  if (ops.length) {
    await write(sceneId, ops, async (list, board) => {
      if (role !== "view") return list;
      // Quem só vê pode arrastar os próprios personagens, e mais nada.
      const ids = board.tokens.flatMap((t) => heroId(t.ref) ?? []);
      const own = new Set((await prisma.character.findMany({ where: { id: { in: ids }, userId }, select: { id: true } })).map((c) => `hero:${c.id}`));
      return onlyMoves(list, board, (ref) => own.has(ref));
    });
  }

  const presence = readPresence(body.presence);
  const now = Date.now();
  await prisma.mapPresence.upsert({
    where: { sceneId_userId: { sceneId, userId } },
    create: { sceneId, userId, ...presence },
    update: presence,
  });
  // Faxina de vez em quando: linhas paradas há um minuto não servem a ninguém.
  if (Math.random() < 0.05) await prisma.mapPresence.deleteMany({ where: { sceneId, updatedAt: { lt: new Date(now - 60_000) } } });

  const since = typeof body.since === "number" ? body.since : -1;
  const [scene, others] = await Promise.all([
    prisma.mapScene.findUnique({ where: { id: sceneId }, select: { version: true, imageAt: true } }),
    prisma.mapPresence.findMany({
      where: { sceneId, userId: { not: userId }, updatedAt: { gt: new Date(now - PRESENCE_TTL_MS) } },
      select: { userId: true, x: true, y: true, action: true, tokenId: true, dragX: true, dragY: true, user: { select: { name: true } } },
      orderBy: { userId: "asc" },
    }),
  ]);
  if (!scene) throw new Error("Cena não encontrada.");

  const reply: SyncReply = {
    version: scene.version,
    imageAt: scene.imageAt?.toISOString() ?? null,
    presence: others.map((p) => ({
      userId: p.userId, name: p.user.name ?? "Jogador", owner: p.userId === ownerId,
      x: p.x, y: p.y, action: p.action as MapAction, tokenId: p.tokenId,
      drag: p.dragX !== null && p.dragY !== null ? { x: p.dragX, y: p.dragY } : null,
    })),
  };

  if (scene.version !== since) {
    const row = await prisma.mapScene.findUnique({ where: { id: sceneId }, select: { board: true, version: true } });
    if (row) {
      reply.version = row.version;
      reply.board = cleanBoard(row.board);
      const ids = [...new Set(reply.board.tokens.flatMap((t) => heroId(t.ref) ?? []))];
      const sheets = ids.length
        ? await prisma.character.findMany({ where: { id: { in: ids } }, select: { id: true, userId: true, user: { select: { name: true } } } })
        : [];
      reply.players = Object.fromEntries(sheets.map((c) => [`hero:${c.id}`, c.user.name ?? "Jogador"]));
      reply.mine = sheets.filter((c) => c.userId === userId).map((c) => `hero:${c.id}`);
    }
  }

  if (role !== "owner" && access.scope === "table") {
    const scenes = await prisma.mapScene.findMany({
      where: { ownerId, campaignId }, orderBy: { createdAt: "asc" }, select: { id: true, name: true },
    });
    const watching = await prisma.mapPresence.findFirst({
      where: { userId: ownerId, sceneId: { in: scenes.map((s) => s.id) }, updatedAt: { gt: new Date(now - PRESENCE_TTL_MS) } },
      orderBy: { updatedAt: "desc" }, select: { sceneId: true },
    });
    reply.table = { scenes, ownerScene: watching?.sceneId ?? null };
  }
  return reply;
}
