// ─── Tabuleiro da mesa 2D ────────────────────────────────────────────────────
// Dados e contas puras do Mapa. Posições e tamanhos são em quadrados da grade.

import { MAX_SIDE, objectId } from "./objects";

export const TERRAINS = {
  masmorra: "Masmorra", madeira: "Madeira", grama: "Grama", terra: "Terra",
  areia: "Areia", agua: "Água", asfalto: "Asfalto", metal: "Metal",
  calcada: "Calçada", ladrilho: "Ladrilho", neve: "Neve", pantano: "Pântano",
} as const;
export type Terrain = keyof typeof TERRAINS;

/** Cores das peças e dos traços. */
export const COLORS = ["#e8b84b", "#f87171", "#60a5fa", "#4ade80", "#c084fc", "#eef2f7"] as const;

export const KINDS = ["hero", "npc", "beast", "item", "clue", "marker", "object"] as const;
export type TokenKind = (typeof KINDS)[number];

export interface Point { x: number; y: number }

export interface MapToken extends Point {
  id: string;
  kind: TokenKind;
  /** De onde a peça veio, ex.: "npc:<id>". Liga a peça à ficha viva. */
  ref: string;
  name: string;
  detail: string;
  /** Largura; a altura só difere nos objetos. */
  size: number;
  h: number;
  /** Quartos de volta, de 0 a 3. */
  turn: number;
  /** Graus além do quarto de volta, de -45 a 45. */
  tilt: number;
  color: string;
  hp: number | null;
  hpMax: number | null;
}

export interface MapStroke { id: string; color: string; points: number[] }

export interface Area extends Point { w: number; h: number }

/** Pedaço de chão com um fundo diferente do resto da cena. */
export interface MapFloor extends Area { id: string; terrain: Terrain }

export const WALL_STYLES = { pedra: "Pedra", madeira: "Madeira", metal: "Metal", porta: "Porta" } as const;
export type WallStyle = keyof typeof WALL_STYLES;

/** Parede reta na borda dos quadrados: um dos lados é sempre zero. */
export interface MapWall extends Area { id: string; style: WallStyle }

/** Quadrado ou círculo pintado no chão; o círculo ocupa a caixa inteira. */
export interface MapShape extends Area { id: string; kind: "square" | "circle"; color: string; filled: boolean }

export interface InitiativeEntry { token: string; value: number }

/** Ordem de turno da cena. Só entram peças que estão no mapa; a peça que sai, sai da lista. */
export interface Initiative {
  round: number;
  /** Peça da vez; null antes de começar. */
  turn: string | null;
  list: InitiativeEntry[];
}

export interface MapBoard {
  cols: number;
  rows: number;
  terrain: Terrain;
  grid: boolean;
  tokens: MapToken[];
  strokes: MapStroke[];
  shapes: MapShape[];
  floors: MapFloor[];
  walls: MapWall[];
  initiative: Initiative;
}

export const SIDE = { min: 5, max: 80 } as const;
export const MAX_TOKENS = 300;
const MAX_STROKES = 400;
const MAX_SHAPES = 1000;
const MAX_FLOORS = 400;
const MAX_WALLS = 1000;
export const MAX_POINTS = 800;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Bag = Record<string, unknown>;
const bag = (v: unknown): Bag => (v && typeof v === "object" ? (v as Bag) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown, min: number, max: number, or: number) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, min, max) : or;
const life = (v: unknown) => (typeof v === "number" ? Math.round(num(v, -9999, 99999, 0)) : null);
const terrain = (v: unknown): Terrain => (typeof v === "string" && Object.hasOwn(TERRAINS, v) ? (v as Terrain) : "masmorra");
/** Área inteira, cortada no tamanho do mapa. */
function area(v: Bag, { cols, rows }: Sides): Area {
  const x = Math.round(num(v.x, 0, cols, 0)), y = Math.round(num(v.y, 0, rows, 0));
  return { x, y, w: Math.round(num(v.w, 0, cols - x, 0)), h: Math.round(num(v.h, 0, rows - y, 0)) };
}
const color = (v: unknown) => (COLORS as readonly unknown[]).includes(v) ? (v as string) : COLORS[0];

/** Iniciativa limpa: sem repetidos, só com peças (não objetos) que estão no mapa. */
export function cleanInitiative(raw: unknown, tokens: MapToken[]): Initiative {
  const v = bag(raw);
  const onMap = new Set(tokens.filter((t) => t.kind !== "object").map((t) => t.id));
  const seen = new Set<string>();
  const entries = list(v.list).map(bag).flatMap((e) => {
    const token = text(e.token, 40);
    if (!onMap.has(token) || seen.has(token)) return [];
    seen.add(token);
    return [{ token, value: Math.round(num(e.value, -99, 999, 0)) }];
  });
  const turn = typeof v.turn === "string" && seen.has(v.turn) ? v.turn : null;
  return { round: Math.round(num(v.round, 1, 9999, 1)), turn, list: entries };
}

/** Tabuleiro sempre completo e dentro dos limites, venha do banco ou do pedido. */
export function cleanBoard(raw: unknown): MapBoard {
  const b = bag(raw);
  const cols = Math.round(num(b.cols, SIDE.min, SIDE.max, 24));
  const rows = Math.round(num(b.rows, SIDE.min, SIDE.max, 16));
  const tokens = cleanTokens(b.tokens, { cols, rows });
  return {
    cols, rows,
    terrain: terrain(b.terrain),
    grid: b.grid !== false,
    tokens,
    strokes: list(b.strokes).slice(-MAX_STROKES).map((raw) => {
      const s = bag(raw);
      return {
        id: text(s.id, 40), color: color(s.color),
        points: list(s.points).slice(0, MAX_POINTS).map((p) => num(p, -1, SIDE.max + 1, 0)),
      };
    }),
    shapes: list(b.shapes).slice(-MAX_SHAPES).map((raw) => {
      const s = bag(raw);
      return {
        id: text(s.id, 40), kind: s.kind === "circle" ? "circle" : "square", color: color(s.color), filled: s.filled !== false,
        x: num(s.x, -SIDE.max, SIDE.max, 0), y: num(s.y, -SIDE.max, SIDE.max, 0),
        w: num(s.w, 1, SIDE.max * 2, 1), h: num(s.h, 1, SIDE.max * 2, 1),
      };
    }),
    floors: list(b.floors).slice(-MAX_FLOORS).map(bag)
      .map((v) => ({ id: text(v.id, 40), terrain: terrain(v.terrain), ...area(v, { cols, rows }) })).filter((v) => v.w && v.h),
    walls: list(b.walls).slice(-MAX_WALLS).map(bag)
      .map((v) => ({
        id: text(v.id, 40), style: (Object.keys(WALL_STYLES) as WallStyle[]).find((s) => s === v.style) ?? "pedra", ...area(v, { cols, rows }),
      })).filter((v) => !v.w !== !v.h),
    initiative: cleanInitiative(b.initiative, tokens),
  };
}

function cleanTokens(raw: unknown, sides: Sides): MapToken[] {
  return list(raw).slice(0, MAX_TOKENS).map((raw) => {
    const t = bag(raw);
    const ref = text(t.ref, 80);
    const object = t.kind === "object" && objectId(ref) !== null;
    const size = Math.round(num(t.size, 1, object ? MAX_SIDE : 6, 1));
    const h = object ? Math.round(num(t.h, 1, MAX_SIDE, size)) : size;
    return {
      id: text(t.id, 40), ref,
      kind: KINDS.find((k) => k === t.kind && (k !== "object" || object)) ?? "marker",
      name: text(t.name, 80), detail: text(t.detail, 200),
      ...inside({ x: num(t.x, 0, SIDE.max, 0), y: num(t.y, 0, SIDE.max, 0) }, size, sides, h),
      size, h, turn: object ? Math.round(num(t.turn, 0, 3, 0)) : 0, tilt: object ? Math.round(num(t.tilt, -45, 45, 0)) : 0, color: color(t.color), hp: life(t.hp), hpMax: life(t.hpMax),
    };
  });
}

type Sides = Pick<MapBoard, "cols" | "rows">;

/** Encaixa a peça no quadrado mais próximo, sem sair do mapa. */
export const inside = (p: Point, size: number, { cols, rows }: Sides, h = size): Point => ({
  x: clamp(Math.round(p.x), 0, Math.max(0, cols - size)),
  y: clamp(Math.round(p.y), 0, Math.max(0, rows - h)),
});

/** Todos os quadrados da grade entre os dois pontos; um toque só pinta um. */
export function squareArea(a: Point, b: Point, { cols, rows }: Sides): Area {
  const span = (p: number, q: number, max: number) => {
    const from = clamp(Math.floor(Math.min(p, q)), 0, max - 1);
    return [from, clamp(Math.floor(Math.max(p, q)), 0, max - 1) + 1 - from];
  };
  const [x, w] = span(a.x, b.x, cols);
  const [y, h] = span(a.y, b.y, rows);
  return { x, y, w, h };
}

/** Os quatro lados de um retângulo. */
export const around = ({ x, y, w, h }: Area): Area[] =>
  [{ x, y, w, h: 0 }, { x, y: y + h, w, h: 0 }, { x, y, w: 0, h }, { x: x + w, y, w: 0, h }];

/**
 * Paredes do gesto, presas às linhas da grade: um toque ergue a borda mais perto,
 * arrastar reto faz uma parede e arrastar na diagonal fecha uma sala. Porta é
 * sempre um trecho reto.
 */
export function wallAreas(a: Point, b: Point, { cols, rows }: Sides, straight: boolean): Area[] {
  const snap = (p: Point) => ({ x: clamp(Math.round(p.x), 0, cols), y: clamp(Math.round(p.y), 0, rows) });
  const [p, q] = [snap(a), snap(b)];
  if (p.x === q.x && p.y === q.y) {
    const x = clamp(Math.floor(a.x), 0, cols - 1), y = clamp(Math.floor(a.y), 0, rows - 1);
    const gap = (s: Area) => (s.w ? Math.abs(a.y - s.y) : Math.abs(a.x - s.x));
    return [around({ x, y, w: 1, h: 1 }).reduce((best, s) => (gap(s) < gap(best) ? s : best))];
  }
  if (straight) {
    if (Math.abs(q.x - p.x) >= Math.abs(q.y - p.y)) q.y = p.y;
    else q.x = p.x;
  }
  const all = { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), w: Math.abs(q.x - p.x), h: Math.abs(q.y - p.y) };
  return all.w && all.h ? around(all) : [all];
}

/** Ergue as paredes; refazer a mesma troca o material. Porta convive com a parede onde está. */
export function addWalls(board: MapBoard, areas: Area[], style: WallStyle): MapBoard {
  const same = (w: MapWall) => (w.style === "porta") === (style === "porta")
    && areas.some((a) => a.x === w.x && a.y === w.y && a.w === w.w && a.h === w.h);
  return { ...board, walls: [...board.walls.filter((w) => !same(w)), ...areas.map((a) => ({ id: crypto.randomUUID(), style, ...a }))] };
}

/** Círculo do centro até o ponto, com centro e raio em meios quadrados. */
export function circleArea(center: Point, edge: Point, { cols, rows }: Sides): Area {
  const half = (n: number) => Math.round(n * 2) / 2;
  const x = clamp(half(center.x), 0, cols);
  const y = clamp(half(center.y), 0, rows);
  const r = clamp(half(Math.hypot(edge.x - x, edge.y - y)), 0.5, SIDE.max);
  return { x: x - r, y: y - r, w: r * 2, h: r * 2 };
}

/** Quadrado livre mais perto do ponto pedido; cheio em volta, fica no próprio ponto. */
export function freeSpot(board: MapBoard, near: Point, size: number, h = size): Point {
  const taken = (p: Point) => board.tokens.some((t) =>
    p.x < t.x + t.size && t.x < p.x + size && p.y < t.y + t.h && t.y < p.y + h);
  const start = inside(near, size, board, h);
  for (let ring = 0; ring <= 12; ring++) {
    for (let dy = -ring; dy <= ring; dy++) {
      for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const spot = { x: start.x + dx, y: start.y + dy };
        const fits = spot.x >= 0 && spot.y >= 0 && spot.x + size <= board.cols && spot.y + h <= board.rows;
        if (fits && !taken(spot)) return spot;
      }
    }
  }
  return start;
}

/** "Goblin", depois "Goblin 2", "Goblin 3"… */
export function uniqueName(board: MapBoard, name: string): string {
  const names = new Set(board.tokens.map((t) => t.name));
  if (!names.has(name)) return name;
  const base = name.replace(/ \d+$/, "");
  let n = 2;
  while (names.has(`${base} ${n}`)) n++;
  return `${base} ${n}`;
}

/** Distância em linha reta: "4 quadrados · 6 m". */
export function distanceLabel(a: Point, b: Point, metersPerSquare: number): string {
  const squares = Math.round(Math.hypot(a.x - b.x, a.y - b.y) * 2) / 2;
  const n = (v: number) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  return `${n(squares)} ${squares === 1 ? "quadrado" : "quadrados"} · ${n(squares * metersPerSquare)} m`;
}
