// As duas formas de que tudo é feito. Corpo roliço: anéis em volta de um eixo
// (braço, tronco, focinho, lâmina). Pele: uma malha solta (asa, capa, página).
import { add, cross, dot, norm, size, spline, sub, times, type V3 } from "./space";

export interface Loft { c: V3[]; t: V3[]; e1: V3[]; e2: V3[]; r1: number[]; r2: number[]; open: boolean; plain: boolean }
export interface Skin { grid: V3[][]; edges: V3[][] }
export interface Line { points: V3[]; alpha: number; thin: boolean }
export interface Forms { lofts: Loft[]; skins: Skin[]; lines: Line[] }

/** Raio igual em volta, ou um para a frente e outro para o lado. */
export type Radius = number | readonly [number, number];

interface LoftOptions {
  /** Pedaços entre um ponto e outro; 1 não arredonda a curva. */
  cuts?: number;
  /** Boca aberta, como a barra de um manto, em vez de ponta redonda. */
  open?: boolean;
  /** Contorno só de linha fina, para peças miúdas. */
  plain?: boolean;
}

const CAP = [[0.9, 0.43], [0.5, 0.87]] as const;

export function loft(path: V3[], radii: Radius[], front: V3, { open = false, plain = false, cuts = plain ? 1 : 3 }: LoftOptions): Loft {
  const rows = spline(path.map((p, i) => { const r = radii[i]; return [...p, ...(typeof r === "number" ? [r, r] : r)]; }), cuts);
  const out: Loft = { c: [], t: [], e1: [], e2: [], r1: [], r2: [], open, plain };
  const at = (i: number): V3 => [rows[i][0], rows[i][1], rows[i][2]];
  const push = (c: V3, t: V3, r1: number, r2: number) => {
    let e1 = add(front, t, -dot(front, t));
    if (size(e1) < 0.05) e1 = cross(t, [t[1], t[2], t[0]]);
    e1 = norm(e1);
    out.c.push(c); out.t.push(t); out.e1.push(e1); out.e2.push(cross(t, e1)); out.r1.push(Math.max(0.001, r1)); out.r2.push(Math.max(0.001, r2));
  };
  const cap = (i: number, way: 1 | -1) => {
    const t = norm(way < 0 ? sub(at(1), at(0)) : sub(at(i), at(i - 1))), [, , , r1, r2] = rows[i], r = Math.min(r1, r2);
    const rings = CAP.map(([k, d]) => () => push(add(at(i), t, r * d * way), t, r1 * k, r2 * k));
    (way < 0 ? rings.reverse() : rings).forEach((make) => make());
  };
  if (!open) cap(0, -1);
  rows.forEach((row, i) => push(at(i), norm(sub(at(Math.min(rows.length - 1, i + 1)), at(Math.max(0, i - 1)))), row[3], row[4]));
  if (!open) cap(rows.length - 1, 1);
  return out;
}

/** Um corpo com lugar, rumo e tamanho próprios: as peças são dadas nas medidas dele. */
export class Rig implements Forms {
  lofts: Loft[] = [];
  skins: Skin[] = [];
  lines: Line[] = [];
  constructor(private readonly origin: V3, private readonly f: V3, private readonly u: V3, private readonly s: V3, readonly k: number) {}

  /** Para a frente, para cima, para a direita. */
  dir = ([f, u, s]: V3): V3 => [this.f[0] * f + this.u[0] * u + this.s[0] * s, this.f[1] * f + this.u[1] * u + this.s[1] * s, this.f[2] * f + this.u[2] * u + this.s[2] * s];
  at = (p: V3): V3 => add(this.origin, this.dir(p), this.k);

  loft(path: V3[], radii: Radius[], front: V3 = [1, 0, 0], options: LoftOptions = {}) {
    const { k } = this;
    this.lofts.push(loft(path.map(this.at), radii.map((r): Radius => (typeof r === "number" ? r * k : [r[0] * k, r[1] * k])), norm(this.dir(front)), options));
  }
  skin(grid: V3[][], edges: V3[][]) { this.skins.push({ grid: grid.map((row) => row.map(this.at)), edges: edges.map((e) => e.map(this.at)) }); }
  line(points: V3[], alpha = 0.8, thin = false) { this.lines.push({ points: points.map(this.at), alpha, thin }); }
}

/** Volta inteira da beirada de uma malha. */
export const border = (grid: V3[][]): V3[] => {
  const last = grid.length - 1, end = grid[0].length - 1;
  return [...grid[0], ...times(last, (i) => grid[i + 1][end]), ...grid[last].slice(0, end).reverse(), ...times(last, (i) => grid[last - 1 - i][0])];
};
