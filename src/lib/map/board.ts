// ─── Tabuleiro da mesa 2D ────────────────────────────────────────────────────
// Dados e contas puras do Mapa. Posições e tamanhos são em quadrados da grade.

export const TERRAINS = {
  masmorra: "Masmorra", madeira: "Madeira", grama: "Grama", terra: "Terra",
  areia: "Areia", agua: "Água", asfalto: "Asfalto", metal: "Metal",
} as const;
export type Terrain = keyof typeof TERRAINS;

/** Cores das peças e dos traços. */
export const COLORS = ["#e8b84b", "#f87171", "#60a5fa", "#4ade80", "#c084fc", "#eef2f7"] as const;

export const KINDS = ["hero", "npc", "beast", "item", "clue", "marker"] as const;
export type TokenKind = (typeof KINDS)[number];

export interface Point { x: number; y: number }

export interface MapToken extends Point {
  id: string;
  kind: TokenKind;
  /** De onde a peça veio, ex.: "npc:<id>". Liga a peça à ficha viva. */
  ref: string;
  name: string;
  detail: string;
  size: number;
  color: string;
  hp: number | null;
  hpMax: number | null;
}

export interface MapStroke { id: string; color: string; points: number[] }

export interface MapBoard {
  cols: number;
  rows: number;
  terrain: Terrain;
  grid: boolean;
  tokens: MapToken[];
  strokes: MapStroke[];
}

export const SIDE = { min: 5, max: 80 } as const;
export const MAX_TOKENS = 300;
const MAX_STROKES = 400;
export const MAX_POINTS = 800;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

type Bag = Record<string, unknown>;
const bag = (v: unknown): Bag => (v && typeof v === "object" ? (v as Bag) : {});
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
const num = (v: unknown, min: number, max: number, or: number) =>
  typeof v === "number" && Number.isFinite(v) ? clamp(v, min, max) : or;
const life = (v: unknown) => (typeof v === "number" ? Math.round(num(v, -9999, 99999, 0)) : null);
const color = (v: unknown) => (COLORS as readonly unknown[]).includes(v) ? (v as string) : COLORS[0];

/** Tabuleiro sempre completo e dentro dos limites, venha do banco ou do pedido. */
export function cleanBoard(raw: unknown): MapBoard {
  const b = bag(raw);
  const cols = Math.round(num(b.cols, SIDE.min, SIDE.max, 24));
  const rows = Math.round(num(b.rows, SIDE.min, SIDE.max, 16));
  return {
    cols, rows,
    terrain: typeof b.terrain === "string" && Object.hasOwn(TERRAINS, b.terrain) ? (b.terrain as Terrain) : "masmorra",
    grid: b.grid !== false,
    tokens: list(b.tokens).slice(0, MAX_TOKENS).map((raw) => {
      const t = bag(raw);
      const size = Math.round(num(t.size, 1, 6, 1));
      return {
        id: text(t.id, 40), ref: text(t.ref, 80),
        kind: KINDS.find((k) => k === t.kind) ?? "marker",
        name: text(t.name, 80), detail: text(t.detail, 200),
        ...inside({ x: num(t.x, 0, SIDE.max, 0), y: num(t.y, 0, SIDE.max, 0) }, size, { cols, rows }),
        size, color: color(t.color), hp: life(t.hp), hpMax: life(t.hpMax),
      };
    }),
    strokes: list(b.strokes).slice(-MAX_STROKES).map((raw) => {
      const s = bag(raw);
      return {
        id: text(s.id, 40), color: color(s.color),
        points: list(s.points).slice(0, MAX_POINTS).map((p) => num(p, -1, SIDE.max + 1, 0)),
      };
    }),
  };
}

type Sides = Pick<MapBoard, "cols" | "rows">;

/** Encaixa a peça no quadrado mais próximo, sem sair do mapa. */
export const inside = (p: Point, size: number, { cols, rows }: Sides): Point => ({
  x: clamp(Math.round(p.x), 0, Math.max(0, cols - size)),
  y: clamp(Math.round(p.y), 0, Math.max(0, rows - size)),
});

/** Quadrado livre mais perto do ponto pedido; cheio em volta, fica no próprio ponto. */
export function freeSpot(board: MapBoard, near: Point, size: number): Point {
  const taken = (p: Point) => board.tokens.some((t) =>
    p.x < t.x + t.size && t.x < p.x + size && p.y < t.y + t.size && t.y < p.y + size);
  const start = inside(near, size, board);
  for (let ring = 0; ring <= 12; ring++) {
    for (let dy = -ring; dy <= ring; dy++) {
      for (let dx = -ring; dx <= ring; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== ring) continue;
        const spot = { x: start.x + dx, y: start.y + dy };
        const fits = spot.x >= 0 && spot.y >= 0 && spot.x + size <= board.cols && spot.y + size <= board.rows;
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
