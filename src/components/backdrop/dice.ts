// Os dados de RPG como pontos e arestas, usados pelos fundos animados.
type V3 = readonly [number, number, number];
export interface Solid { points: V3[]; edges: [number, number][] }

const TAU = Math.PI * 2;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

/** Liga os vértices vizinhos: num sólido regular, são os pares mais próximos. */
function solid(raw: V3[]): Solid {
  const r = Math.hypot(...raw[0]);
  const points = raw.map(([x, y, z]): V3 => [x / r, y / r, z / r]);
  const gap = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const pairs = points.flatMap((_, i) => range(i).map((j): [number, number] => [j, i]));
  const least = Math.min(...pairs.map(([a, b]) => gap(points[a], points[b])));
  return { points, edges: pairs.filter(([a, b]) => gap(points[a], points[b]) < least * 1.05) };
}

const signs = [-1, 1];
const G = (1 + Math.sqrt(5)) / 2;
const cube = signs.flatMap((x) => signs.flatMap((y) => signs.map((z): V3 => [x, y, z])));
const spin = (a: number, b: number): V3[] => signs.flatMap((s) => signs.flatMap((t): V3[] => [[0, s * a, t * b], [s * a, t * b, 0], [t * b, 0, s * a]]));

/** O d10 não é regular: duas pontas e um zigue-zague de dez vértices no meio. */
const d10: Solid = {
  points: [[0, 1, 0], [0, -1, 0], ...range(10).map((i): V3 => [Math.cos((i / 10) * TAU) * 0.94, i % 2 ? -0.1 : 0.1, Math.sin((i / 10) * TAU) * 0.94])],
  edges: range(10).flatMap((i): [number, number][] => [[2 + i, 2 + ((i + 1) % 10)], [i % 2 ? 1 : 0, 2 + i]]),
};

/** d4, d6, d8, d10, d12 e d20, na ordem em que aparecem. */
export const DICE: Solid[] = [
  solid([[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]]),
  solid(cube),
  solid([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]),
  d10,
  solid([...cube, ...spin(1 / G, G)]),
  solid(spin(1, G)),
];
