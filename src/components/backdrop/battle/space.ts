// Contas de espaço da batalha. Mundo: x para a direita, y para cima, z para quem olha.

export type V3 = readonly [number, number, number];

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** Arranca e para devagar. */
export const ease = (k: number) => { const x = clamp(k, 0, 1); return x * x * (3 - 2 * x); };
export const times = <T,>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i));

export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const size = (a: V3) => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]);
export const norm = (a: V3): V3 => { const l = size(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const mix = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** Cotovelo ou joelho entre dois pontos, dobrado para o lado de `hint`. */
export function reach(from: V3, to: V3, upper: number, lower: number, hint: V3): { joint: V3; end: V3 } {
  const way = norm(sub(to, from));
  const d = clamp(size(sub(to, from)), Math.abs(upper - lower) + 0.01, upper + lower - 0.05);
  const along = (upper * upper + d * d - lower * lower) / (2 * d);
  const bend = norm(add(hint, way, -dot(hint, way)));
  return { joint: add(add(from, way, along), bend, Math.sqrt(Math.max(0, upper * upper - along * along))), end: add(from, way, d) };
}

/** Curva suave que passa por todos os pontos. */
export function spline(points: readonly (readonly number[])[], cuts: number): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)], b = points[i], c = points[i + 1], d = points[Math.min(points.length - 1, i + 2)];
    for (let k = 0; k < cuts; k++) {
      const t = k / cuts, t2 = t * t, t3 = t2 * t;
      out.push(b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t2 + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t3)));
    }
  }
  return [...out, [...points[points.length - 1]]];
}
