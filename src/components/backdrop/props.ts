// Objetos de RPG que flutuam nos fundos, montados com as mesmas peças da batalha.
// Medidas do próprio objeto, com mais ou menos 1 do centro até a ponta: para a
// frente, para cima e para a direita dele.
import type { PlaySystem } from "@/components/play/theme";
import { border, type Rig } from "./battle/forms";
import { add, times, type V3 } from "./battle/space";
import { DICE, type Solid } from "./dice";

type Draw = (rig: Rig, time: number) => void;

const TAU = Math.PI * 2;
/** Volta deitada, na altura `y`. */
const ring = (r: number, y = 0, n = 28): V3[] => times(n + 1, (i) => [Math.cos((i / n) * TAU) * r, y, Math.sin((i / n) * TAU) * r]);
/** Volta em pé, de frente para quem olha o objeto. */
const hoop = (r: number, y = 0, n = 28, f = 0): V3[] => times(n + 1, (i) => [f, y + Math.sin((i / n) * TAU) * r, Math.cos((i / n) * TAU) * r]);

/** Cilindro de tampa reta: a peça comum termina em ponta redonda. */
const drum = (rig: Rig, y0: number, y1: number, r: number, top = r) => rig.loft([[0, y0 - 0.01, 0], [0, y0, 0], [0, y1, 0], [0, y1 + 0.01, 0]], [0.01, r, top, 0.01], [1, 0, 0], { cuts: 1 });

const die = ({ points, edges }: Solid): Draw => (rig) => {
  // Aresta do lado de lá mais fraca: dá para ler o volume sem esconder nada.
  for (const [i, j] of edges) rig.line([points[i], points[j]], 0.62 + (rig.dir(points[i])[2] + rig.dir(points[j])[2]) * 0.19);
};

const blade = (len: number): Draw => (rig) => {
  rig.loft([[0, -0.3, 0], [0, len - 0.25, 0], [0, len, 0]], [[0.03, 0.11], [0.026, 0.085], [0.004, 0.004]], [1, 0, 0], { cuts: 1 });
  rig.line([[0.035, -0.25, 0], [0.03, len * 0.7, 0]], 0.6, true);
  rig.loft([[0, -0.36, -0.34], [0, -0.32, 0], [0, -0.36, 0.34]], [0.035, 0.055, 0.035], [1, 0, 0], {});
  rig.loft([[0, -0.4, 0], [0, -0.78, 0]], [0.05, 0.045], [1, 0, 0], { cuts: 1 });
  rig.loft([[0, -0.84, 0], [0, -0.88, 0]], [0.08, 0.08], [1, 0, 0], { cuts: 1 });
};

const saber: Draw = (rig) => {
  rig.loft([[0, -0.95, 0], [0, -0.4, 0]], [0.075, 0.075], [1, 0, 0], { cuts: 1 });
  for (const y of [-0.85, -0.75, -0.5]) rig.line(ring(0.085, y, 12), 0.8, true);
  rig.loft([[0, -0.32, 0], [0, 1, 0]], [0.045, 0.04], [1, 0, 0], { cuts: 1 });
};

const shield: Draw = (rig) => {
  const grid = times(7, (i) => times(7, (j): V3 => {
    const v = i / 6, u = (j - 3) / 3, w = v < 0.45 ? 0.72 : 0.72 * Math.sqrt(Math.max(0, 1 - ((v - 0.45) / 0.55) ** 2));
    return [0.22 * (1 - u * u) * (1 - v * 0.5), 0.85 - v * 1.75 + (v === 0 ? 0.08 * Math.abs(u) : 0), u * w];
  }));
  rig.skin(grid, [border(grid), grid.map((r) => r[3]), grid[2]]);
};

const potion: Draw = (rig, time) => {
  rig.loft([[0, -0.8, 0], [0, -0.78, 0], [0, -0.5, 0], [0, -0.12, 0], [0, 0.22, 0], [0, 0.42, 0], [0, 0.75, 0]], [0.01, 0.36, 0.58, 0.64, 0.4, 0.16, 0.17], [1, 0, 0], {});
  rig.loft([[0, 0.8, 0], [0, 0.96, 0]], [0.13, 0.15], [1, 0, 0], { cuts: 1, plain: true });
  rig.line(ring(0.65, -0.1), 0.8, true);
  // Bolhas que sobem do líquido.
  for (const i of [0, 1, 2]) { const k = (time * 0.25 + i / 3) % 1; rig.line(hoop(0.05, 1.05 + k * 0.7, 10).map((p) => add(p, [0, 0, Math.sin(k * 7 + i) * 0.12])), 1 - k, true); }
};

const book: Draw = (rig, time) => {
  const open = 0.28 + Math.sin(time * 0.7) * 0.06;
  for (const s of [1, -1]) {
    const page = times(5, (i) => times(5, (j): V3 => [Math.sin((j / 4) * Math.PI * 0.6) * open + (j / 4) * 0.1, 0.62 - i * 0.31, (j / 4) * 0.82 * s]));
    rig.skin(page, [border(page)]);
    for (const i of [1, 2, 3]) rig.line(page[i].slice(1, 4).map((p) => add(p, [0.02, 0, 0])), 0.6, true);
  }
};

const key: Draw = (rig) => {
  rig.line(hoop(0.3, 0.62), 1);
  rig.line(hoop(0.2, 0.62), 0.6, true);
  rig.loft([[0, 0.3, 0], [0, -0.9, 0]], [0.055, 0.05], [1, 0, 0], { cuts: 1 });
  rig.line([[0, -0.6, 0.05], [0, -0.6, 0.3], [0, -0.7, 0.3], [0, -0.7, 0.05]], 1);
  rig.line([[0, -0.8, 0.05], [0, -0.8, 0.24], [0, -0.9, 0.24], [0, -0.9, 0.05]], 1);
};

const coin: Draw = (rig) => {
  for (const f of [-0.06, 0.06]) { rig.line(hoop(0.6, 0, 32, f), 0.95); rig.line(hoop(0.44, 0, 24, f), 0.6, true); rig.line(hoop(0.3, 0, 4, f), 0.9, true); }
};

const crystal: Draw = (rig) => {
  const side = (r: number, y: number) => ring(r, y, 6), low = side(0.3, -0.45), high = side(0.38, 0.3);
  rig.line(low, 0.8);
  rig.line(high, 0.8);
  low.slice(0, 6).forEach((p, i) => rig.line([[0, -1, 0], p, high[i], [0, 0.95, 0]], 0.65 + rig.dir(p)[2] * 0.9));
};

const lantern: Draw = (rig, time) => {
  const lick = Math.sin(time * 5) * 0.03;
  drum(rig, -0.82, -0.7, 0.42);
  drum(rig, 0.38, 0.66, 0.46, 0.1);
  for (const p of ring(0.38, 0, 6).slice(0, 6)) rig.line([add(p, [0, -0.68, 0]), add(p, [0, 0.36, 0])], 0.8, true);
  rig.loft([[0, -0.5, 0], [0, -0.25, lick], [0, 0.12, -lick * 2]], [0.06, 0.14, 0.01], [1, 0, 0], {});
  rig.line(hoop(0.24, 0.84, 20), 0.9);
};

const tentacle: Draw = (rig, time) => {
  const path = times(11, (i): V3 => { const k = i / 10, a = k * 4.4 + Math.sin(time * 0.6 + k * 3) * 0.5, r = 0.62 * (1 - k * 0.75); return [Math.sin(time * 0.5 + k * 4) * 0.12, -0.95 + k * 1.5 + Math.sin(a) * r * 0.45, Math.cos(a) * r - 0.2]; });
  const thick = path.map((_, i) => 0.25 * (1 - i / 10.5) ** 0.9);
  rig.loft(path, thick, [1, 0, 0], { cuts: 2 });
  path.slice(1, 9).forEach((p, i) => rig.line(hoop(thick[i + 1] * 0.36, 0, 10, thick[i + 1] * 0.95).map((q) => add(p, q)), 0.8, true));
};

const planet: Draw = (rig) => {
  rig.loft(times(15, (i): V3 => [0, -Math.cos((i / 14) * Math.PI) * 0.55, 0]), times(15, (i) => Math.max(0.01, Math.sin((i / 14) * Math.PI) * 0.55)), [1, 0, 0], { cuts: 1 });
  rig.line(ring(0.85, 0, 44), 0.95);
  rig.line(ring(1.02, 0, 44), 0.6, true);
};

const ship: Draw = (rig) => {
  rig.loft([[1.1, 0, 0], [0.5, 0.02, 0], [0, 0.05, 0], [-0.55, 0.03, 0]], [0.01, [0.1, 0.12], [0.16, 0.2], [0.12, 0.16]], [0, 1, 0], {});
  rig.loft([[0.3, 0.12, 0], [0.02, 0.2, 0], [-0.25, 0.16, 0]], [0.02, 0.08, 0.02], [0, 1, 0], { plain: true, cuts: 2 });
  for (const s of [1, -1]) {
    const wing: V3[][] = [[[0.3, 0, 0.12 * s], [-0.5, 0, 0.12 * s]], [[-0.1, -0.05, 0.55 * s], [-0.6, -0.05, 0.55 * s]], [[-0.45, -0.1, 0.95 * s], [-0.7, -0.1, 0.95 * s]]];
    rig.skin(wing, [border(wing)]);
    rig.loft([[0.2, -0.1, 0.95 * s], [-0.75, -0.1, 0.95 * s]], [0.015, 0.035], [0, 1, 0], { plain: true });
    rig.loft([[-0.45, 0, 0.24 * s], [-0.8, 0, 0.24 * s]], [0.085, 0.06], [0, 1, 0], { cuts: 1 });
  }
};

const chip: Draw = (rig) => {
  const square = (r: number, f: number): V3[] => [[f, r, r], [f, r, -r], [f, -r, -r], [f, -r, r], [f, r, r]];
  rig.line(square(0.6, 0.06), 1);
  rig.line(square(0.6, -0.06), 0.5, true);
  rig.line(square(0.26, 0.06), 0.9);
  for (const a of [-0.4, -0.13, 0.13, 0.4]) for (const s of [1, -1]) {
    rig.line([[0, a, 0.6 * s], [0, a, 0.84 * s]], 0.9);
    rig.line([[0, 0.6 * s, a], [0, 0.84 * s, a]], 0.9);
    rig.line([[0.06, a, 0.6 * s], [0.06, a, 0.42 * s], [0.06, a * 0.5, 0.26 * s]], 0.7, true);
  }
};

const visor: Draw = (rig, time) => {
  const band = (y: number) => times(13, (i): V3 => { const a = (i / 12 - 0.5) * 2.5; return [Math.cos(a) * 0.75 - 0.3, y - Math.abs(a) * 0.06, Math.sin(a) * 0.85]; });
  const grid = [band(0.24), band(0), band(-0.24)];
  rig.skin(grid, [border(grid)]);
  const scan = Math.sin(time * 0.9) * 0.18;
  rig.line(band(scan).slice(1, 12).map((p) => add(p, [0.03, 0, 0])), 0.9, true);
};

/** Círculo com estrela, o mesmo que o ocultista abre na batalha. */
const sigil: Draw = (rig, time) => {
  const turn = time * 0.15, at = (i: number, r: number): V3 => [0, Math.cos((i / 5) * TAU + turn) * r, Math.sin((i / 5) * TAU + turn) * r];
  rig.line(hoop(0.95, 0, 40), 1);
  rig.line(hoop(0.8, 0, 40), 0.7, true);
  rig.line(times(6, (i) => at(i * 2, 0.8)), 0.9, true);
  for (const i of times(5, (n) => n)) rig.line([at(i + 0.5, 0.8), at(i + 0.5, 0.95)], 0.8, true);
};

const candle: Draw = (rig, time) => {
  const lick = Math.sin(time * 6) * 0.03;
  drum(rig, -0.84, 0.26, 0.25, 0.23);
  drum(rig, -0.92, -0.86, 0.46, 0.52);
  rig.loft([[0, 0.42, 0], [0, 0.6, lick], [0, 0.98, -lick * 2]], [0.05, 0.13, 0.01], [1, 0, 0], {});
  rig.line([[0, 0.28, 0], [0, 0.42, 0]], 0.9, true);
};

const d8 = die(DICE[2]), d20 = die(DICE[5]), d12 = die(DICE[4]), d6 = die(DICE[1]);
const sword = blade(1.05), dagger = blade(0.45);

const FANTASY = [d20, sword, potion, shield, book, key];
/** O que flutua dentro de cada sistema. */
export const PROPS: Record<PlaySystem, Draw[]> = {
  dnd: FANTASY,
  dnd5: FANTASY,
  tormenta: [sword, crystal, shield, d20, coin, potion],
  cthulhu: [tentacle, lantern, book, d20, key, candle],
  ordem: [sigil, candle, dagger, book, d20, d8],
  starwars: [planet, ship, saber, crystal, d12, d6],
  cyberpunk: [chip, visor, d6, dagger, d12, crystal],
};
/** Objetos sortidos, cada um na cor do seu sistema, para as páginas fora de um sistema. */
export const MIXED: [PlaySystem, Draw][] = [
  ["dnd", d20], ["cthulhu", tentacle], ["starwars", planet], ["ordem", sigil], ["cyberpunk", chip], ["tormenta", shield],
  ["dnd", potion], ["cthulhu", lantern], ["starwars", saber], ["ordem", candle], ["cyberpunk", visor], ["tormenta", sword],
];
export type { Draw };
