// ─── Mudanças do tabuleiro, peça a peça ──────────────────────────────────────
// Com várias pessoas na mesma cena, ninguém grava o tabuleiro inteiro: cada um
// manda só o que mudou (esta peça, este traço, a iniciativa) e o servidor junta.
// Duas pessoas mexendo em peças diferentes não se atrapalham; na mesma peça,
// vale a última.

import { cleanBoard, type Initiative, type MapBoard } from "./board";

export const LISTS = ["tokens", "strokes", "shapes", "floors", "walls"] as const;
export type ListKey = (typeof LISTS)[number];
type Item = MapBoard[ListKey][number];
type Settings = Pick<MapBoard, "cols" | "rows" | "terrain" | "grid">;
const SETTINGS = ["cols", "rows", "terrain", "grid"] as const;

export type BoardOp =
  | { list: ListKey; put: Item }
  | { list: ListKey; del: string }
  | { set: Partial<Settings> }
  | { initiative: Initiative };

export const MAX_OPS = 400;

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** O que leva `from` até `to`. */
export function diffBoard(from: MapBoard, to: MapBoard): BoardOp[] {
  const ops: BoardOp[] = [];
  for (const list of LISTS) {
    const before = new Map<string, Item>(from[list].map((x) => [x.id, x]));
    const after = new Set(to[list].map((x) => x.id));
    for (const item of to[list]) if (!same(before.get(item.id), item)) ops.push({ list, put: item });
    for (const id of before.keys()) if (!after.has(id)) ops.push({ list, del: id });
  }
  const set: Partial<Settings> = {};
  for (const key of SETTINGS) if (from[key] !== to[key]) Object.assign(set, { [key]: to[key] });
  if (Object.keys(set).length) ops.push({ set });
  if (!same(from.initiative, to.initiative)) ops.push({ initiative: to.initiative });
  return ops;
}

/** Aplica as mudanças sobre o tabuleiro atual; o que veio torto é limpo no fim. */
export function applyOps(board: MapBoard, ops: readonly BoardOp[]): MapBoard {
  const next: MapBoard = { ...board };
  for (const op of ops) {
    if ("set" in op) Object.assign(next, op.set);
    else if ("initiative" in op) next.initiative = op.initiative;
    else if ("del" in op) next[op.list] = (next[op.list] as Item[]).filter((x) => x.id !== op.del) as never;
    else {
      const items = next[op.list] as Item[];
      const at = items.findIndex((x) => x.id === op.put.id);
      next[op.list] = (at < 0 ? [...items, op.put] : items.map((x, i) => (i === at ? op.put : x))) as never;
    }
  }
  return cleanBoard(next);
}

/** Lê as mudanças de um pedido; formato errado vira lista vazia, nunca exceção. */
export function parseOps(raw: unknown): BoardOp[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, MAX_OPS).flatMap((v): BoardOp[] => {
    if (!v || typeof v !== "object") return [];
    const op = v as Record<string, unknown>;
    if (op.set && typeof op.set === "object") {
      const set = Object.fromEntries(SETTINGS.filter((k) => k in (op.set as object)).map((k) => [k, (op.set as Record<string, unknown>)[k]]));
      return [{ set: set as Partial<Settings> }];
    }
    if (op.initiative && typeof op.initiative === "object") return [{ initiative: op.initiative as Initiative }];
    if (!(LISTS as readonly unknown[]).includes(op.list)) return [];
    const list = op.list as ListKey;
    if (typeof op.del === "string") return [{ list, del: op.del.slice(0, 40) }];
    if (op.put && typeof op.put === "object" && typeof (op.put as { id?: unknown }).id === "string") return [{ list, put: op.put as Item }];
    return [];
  });
}

/** Só arrastar as próprias peças: o resto da mudança é descartado. */
export function onlyMoves(ops: readonly BoardOp[], board: MapBoard, movable: (ref: string) => boolean): BoardOp[] {
  return ops.flatMap((op): BoardOp[] => {
    if (!("put" in op) || op.list !== "tokens") return [];
    const now = board.tokens.find((t) => t.id === op.put.id);
    if (!now || !movable(now.ref)) return [];
    const { x, y } = op.put as { x?: unknown; y?: unknown };
    return typeof x === "number" && typeof y === "number" ? [{ list: "tokens", put: { ...now, x, y } }] : [];
  });
}
