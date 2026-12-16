// Os cinco lutadores. As poses dizem onde ficam mãos e pés; o corpo é montado em volta
// delas, em 3D. Medidas em centésimos da altura, com o chão em zero: para a frente,
// para cima e para a direita de quem luta.
import type { PlaySystem } from "@/components/play/theme";
import { border, Rig, type Radius } from "./forms";
import { add, clamp, cross, ease, lerp, mix as blend, norm, reach, sub, times, type V3 } from "./space";

type Pt = readonly [number, number];

interface Pose {
  /** Passo à frente e altura do salto. */
  x: number; y: number;
  lean: number; crouch: number;
  /** Mãos, a partir do ombro (frente, baixo): a direita (arma) e a esquerda (escudo, livro, guarda). */
  near: Pt; far: Pt;
  /** Pés, a partir do quadril. */
  front: number; back: number;
  /** Ângulo da arma: 0 aponta para a frente, negativo sobe. */
  aim: number;
}

const STAND: Pose = { x: 0, y: 0, lean: 0.06, crouch: 3, near: [8, 12], far: [16, 4], front: 13, back: -14, aim: -1 };

type Key = readonly [at: number, pose: Partial<Pose>];

export interface FighterSpec {
  system: PlaySystem;
  /** Altura em relação aos outros. */
  tall: number;
  /** Grossura do corpo. */
  bulk: number;
  /** Segundos do ciclo, que começa e termina na guarda. */
  cycle: number;
  /** Adianta o ciclo, para não atacarem todos juntos. */
  shift: number;
  guard: Partial<Pose>;
  /** O que muda quando o dragão mergulha em cima dele. */
  defend: Partial<Pose>;
  keys: Key[];
  /** Instantes do ciclo em que o golpe acerta. */
  strikes: number[];
  attack: "melee" | "shoot" | "cast";
}

export const FIGHTERS: FighterSpec[] = [
  {
    system: "dnd", tall: 1, bulk: 0.95, cycle: 5.2, shift: 0, attack: "melee",
    guard: { near: [6, 15], far: [19, 5], aim: -1.1 },
    defend: { crouch: 12, far: [13, -25], near: [-4, 14], aim: -0.5, lean: -0.05 },
    keys: [
      [1.2, {}],
      [1.6, { x: -5, lean: -0.16, near: [-13, -17], aim: -2.5 }],
      [1.85, { x: 12, lean: 0.26, near: [27, -3], aim: 0.3, front: 20, crouch: 6 }],
      [2.15, { x: 13, lean: 0.3, near: [15, 17], aim: 1.15, front: 20, crouch: 7 }],
      [2.6, { x: 6, lean: -0.04, near: [-9, 5], aim: -0.95, crouch: 9 }],
      [2.85, { x: 14, y: 9, lean: 0.14, near: [23, -22], aim: -1.05, front: 17, back: -20, crouch: 0 }],
      [3.2, { x: 14, y: 2, lean: 0.12, near: [22, -18], aim: -1, front: 17, back: -18 }],
      [3.9, {}],
    ],
    strikes: [1.85, 2.85],
  },
  {
    system: "cthulhu", tall: 1, bulk: 1, cycle: 4.6, shift: 1.1, attack: "shoot",
    guard: { front: 15, back: -16, lean: 0.1, crouch: 5 },
    defend: { crouch: 15, lean: -0.1, front: 18, back: -19 },
    keys: [[1, {}], [1.3, { crouch: 8, lean: 0.04 }], [3.2, { crouch: 8, lean: 0.04 }], [3.7, {}]],
    strikes: times(12, (i) => 1.4 + i * 0.15),
  },
  {
    system: "tormenta", tall: 1.12, bulk: 1.5, cycle: 5.8, shift: 2.6, attack: "melee",
    guard: { near: [10, 13], aim: -1.15, lean: 0.2, front: 16, back: -17, crouch: 6 },
    defend: { near: [12, -10], aim: -0.1, crouch: 13, lean: 0.02 },
    keys: [
      [1.3, {}],
      [1.9, { x: -6, lean: -0.22, near: [-5, -23], aim: -2.45, crouch: 2 }],
      [2.1, { x: 2, y: 10, lean: -0.1, near: [2, -27], aim: -2, crouch: 0 }],
      [2.35, { x: 15, lean: 0.48, near: [25, 5], aim: 0.45, front: 23, crouch: 13 }],
      [2.9, { x: 15, lean: 0.48, near: [24, 7], aim: 0.5, front: 23, crouch: 13 }],
      [3.35, { x: 12, lean: -0.08, near: [23, -18], aim: -1.25, front: 20 }],
      [4.2, {}],
    ],
    strikes: [2.35, 3.3],
  },
  {
    system: "ordem", tall: 1, bulk: 1, cycle: 5, shift: 0.5, attack: "cast",
    guard: { near: [11, 9], far: [18, 2], lean: 0.02 },
    defend: { near: [22, -21], far: [12, 4], lean: -0.14, crouch: 8 },
    keys: [
      [1, {}],
      [1.6, { near: [7, -29], far: [18, -2], lean: -0.1 }],
      [2.5, { near: [9, -30], far: [18, -3], lean: -0.12, y: 3 }],
      [2.75, { near: [28, -17], far: [16, 0], lean: 0.18, x: 6, front: 18 }],
      [3.2, { near: [28, -16], far: [16, 0], lean: 0.16, x: 6, front: 18 }],
      [3.9, {}],
    ],
    strikes: [2.75, 2.9, 3.05],
  },
  {
    system: "cyberpunk", tall: 0.98, bulk: 1.02, cycle: 4.4, shift: 3, attack: "melee",
    guard: { near: [12, -3], far: [17, -7], lean: 0.12, crouch: 6 },
    defend: { near: [11, -17], far: [13, -19], crouch: 12, lean: -0.12 },
    keys: [
      [0.8, {}],
      [0.95, { x: 6, far: [33, -11], lean: 0.18, front: 17 }],
      [1.15, { x: 5, near: [4, -2], far: [16, -8] }],
      [1.35, { x: 14, near: [33, -13], lean: 0.32, front: 20, back: -19 }],
      [1.7, { x: 12, near: [3, 14], far: [17, -8], crouch: 16, lean: 0.25, front: 16 }],
      [1.95, { x: 17, y: 24, near: [13, -31], far: [8, 8], crouch: 0, lean: -0.1, front: 9, back: -7 }],
      [2.3, { x: 17, y: 14, near: [12, -30], far: [10, 4], crouch: 0, lean: -0.06, front: 10, back: -9 }],
      [2.55, { x: 13, crouch: 14, lean: 0.2 }],
      [3.1, {}],
    ],
    strikes: [0.95, 1.35, 1.95],
  },
];

const mix = (a: Pose, b: Pose, k: number): Pose => ({
  x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), lean: lerp(a.lean, b.lean, k), crouch: lerp(a.crouch, b.crouch, k),
  near: [lerp(a.near[0], b.near[0], k), lerp(a.near[1], b.near[1], k)], far: [lerp(a.far[0], b.far[0], k), lerp(a.far[1], b.far[1], k)],
  front: lerp(a.front, b.front, k), back: lerp(a.back, b.back, k), aim: lerp(a.aim, b.aim, k),
});

/** Pose do instante `t` do ciclo, já com respiração e defesa. */
export function poseAt(spec: FighterSpec, t: number, defend: number): Pose {
  const guard = { ...STAND, ...spec.guard };
  const keys: [number, Pose][] = [[0, guard], ...spec.keys.map(([at, p]): [number, Pose] => [at, { ...guard, ...p }]), [spec.cycle, guard]];
  const i = keys.findIndex(([at]) => at > t);
  const [from, to] = i < 1 ? [keys[keys.length - 1], keys[keys.length - 1]] : [keys[i - 1], keys[i]];
  const pose = mix(from[1], to[1], to[0] > from[0] ? ease((t - from[0]) / (to[0] - from[0])) : 0);
  const breath = Math.sin((t / spec.cycle) * Math.PI * 6);
  const alive = { ...pose, crouch: pose.crouch + breath * 0.8, near: [pose.near[0], pose.near[1] + breath * 0.9] as Pt, far: [pose.far[0], pose.far[1] - breath * 0.7] as Pt };
  return defend > 0 ? mix(alive, { ...guard, ...spec.defend }, defend) : alive;
}

export interface Drawn {
  rig: Rig;
  /** No mundo: ponta da arma, boca do fuzil ou mão que conjura. */
  tip: V3;
  head: V3;
}

/** Lugar do lutador: posição no chão, rumo e tamanho. */
export interface Stance { at: V3; turn: number; scale: number }

/** Monta o lutador na pose. `target` é onde está o dragão, no mundo. */
export function buildFighter(spec: FighterSpec, pose: Pose, { at, turn, scale }: Stance, target: V3, time: number, kick: number): Drawn {
  const b = spec.bulk, thick = Math.sqrt(b), kind = spec.system;
  const forward: V3 = [Math.cos(turn), 0, Math.sin(turn)], side: V3 = [-Math.sin(turn), 0, Math.cos(turn)];
  const rig = new Rig(at, forward, [0, 1, 0], side, scale);
  const sway = Math.sin(time * 2.1) * 2.2 - pose.x * 0.3;

  const hip: V3 = [pose.x, 46 - pose.crouch + pose.y, 0];
  // Rumo ao dragão, nas medidas do lutador.
  const away = sub(target, add(at, [0, 78 * scale, 0]));
  const look = norm([Math.max(0.2, away[0] * forward[0] + away[2] * forward[2]), away[1], away[0] * side[0] + away[2] * side[2]]);

  const shoots = spec.attack === "shoot";
  const twist = shoots ? -0.45 : clamp((pose.near[0] - pose.far[0]) * 0.016, -0.6, 0.6);
  const [ls, lc] = [Math.sin(pose.lean), Math.cos(pose.lean)];
  /** Ponto do tronco a partir do quadril, já com a inclinação e o giro dos ombros. */
  const T = (f: number, u: number, s = 0): V3 => {
    const w = twist * clamp(u / 34, 0, 1), x = f * Math.cos(w) + s * Math.sin(w);
    return [hip[0] + x * lc + u * ls, hip[1] - x * ls + u * lc, s * Math.cos(w) - f * Math.sin(w)];
  };
  const tube = (path: V3[], radii: Radius[], front?: V3, options?: Parameters<Rig["loft"]>[3]) => rig.loft(path, radii, front, options);

  // Tronco e cabeça.
  const orc = kind === "tormenta", robed = kind === "ordem";
  tube(
    [T(0, -3), T(0, 4), T(0.4, 12), T(0.8, 22), T(0.6, 29), T(0, 34), T(0.6, 39)],
    [[5.6, 7.6], [6, 8], [5, 6.8], [6.6, 9.4], [6.4, 9.8], [4.2, 7.6], [2.9, 3]].map(([f, l]): Radius => [f * b, l * b]),
  );
  const hf = norm([1, clamp(look[1] * 0.55, -0.25, 0.45) - pose.lean * 0.3, clamp(look[2] * 0.6, -0.5, 0.5)]);
  const hs = norm(cross(hf, [0, 1, 0])), hu = cross(hs, hf);
  const neck = orc ? T(5, 37) : T(1, 39.5);
  const H = (f: number, u: number, s = 0): V3 => add(add(add(neck, hf, f), hu, u), hs, s);
  const skull: Radius[] = orc ? [[3.4, 3.8], [6, 5.6], [6.6, 5.8], [6, 5.4], [4, 3.8]] : [[1.9, 1.8], [4.3, 3.7], [6, 4.9], [6.4, 5.2], [4.4, 3.9]];
  tube([H(orc ? 4 : 3, 0.5), H(orc ? 2.6 : 2.2, 3.4), H(1, 7.2), H(0, 11), H(-0.8, 14.2)], skull, hf);
  if (!robed) tube([H(6.6, 7.6), H(8.2, 5.4)], [0.7, 1.1], hf, { plain: true });

  // Pernas, com os pés presos ao chão até o salto.
  const leg = (step: number, s: 1 | -1) => {
    const root = T(0, -1, 4.4 * b * s);
    const { joint, end } = reach(root, [pose.x * 0.55 + step, 4.5 + pose.y, 6.2 * b * s], 23, 22, [1, 0.1, 0.25 * s]);
    if (!robed) tube([root, blend(root, joint, 0.45), joint, blend(joint, end, 0.35), end], [6.2, 5.8, 4.2, 4.4, 2.7].map((r) => r * thick * 1.02), [1, 0, 0]);
    const toe = (f: number, u: number): V3 => [end[0] + f, end[1] + u, end[2] + f * 0.16 * s];
    tube([toe(-2.4, -1.8), toe(2, -1), toe(6.5, -2.4), toe(9.5, -3)], [[2.6, 2.6], [3.3, 2.9], [2, 2.8], [1.2, 2]].map(([u, l]): Radius => [u * thick, l * thick]), [0, 1, 0]);
    return { joint, end };
  };
  leg(pose.front, -1);
  const rear = leg(pose.back, 1);

  // Braços.
  const limb = (s: 1 | -1, to: V3) => {
    const root = T(-0.5, 30.5, (9.6 * b + 1) * s);
    const { joint, end } = reach(root, to, 17, 16.5, [-0.45, -1, 0.75 * s]);
    const r = orc ? [5.6, 5.4, 4.2, 5, 3.2] : [4.1, 3.9, 2.9, 3.3, 2.2];
    tube([root, blend(root, joint, 0.5), joint, blend(joint, end, 0.4), end], r, [0, 0, 1]);
    return { root, joint, end, way: norm(sub(end, joint)) };
  };
  const fist = (p: V3, way: V3, r = 2.7 * thick) => tube([add(p, way, 0.5), add(p, way, 3.6)], [[r, r * 0.9], [r * 1.05, r]], [0, 1, 0]);

  const dir: V3 = shoots ? norm([Math.max(0.35, look[0]), clamp(look[1], -0.1, 0.9), look[2] * 0.8]) : norm([Math.cos(pose.aim), -Math.sin(pose.aim), -0.18]);
  const nearRoot = T(-0.5, 30.5, 9.6 * b + 1), farRoot = T(-0.5, 30.5, -(9.6 * b + 1));
  const inward = clamp(1 - pose.near[0] * 0.02, 0.35, 1.05);
  const nearTo: V3 = shoots
    ? add(T(6, 27, 5), dir, 5 - kick * 3)
    : [nearRoot[0] + pose.near[0], nearRoot[1] - pose.near[1], nearRoot[2] * inward + 3];
  const right = limb(1, nearTo), hand = add(right.end, right.way, 2);
  const under = norm(cross(cross(dir, [0, 1, 0]), dir)), across = norm(cross(dir, under));
  /** Ponto da arma: ao longo dela, para cima e para o lado. */
  const W = (l: number, u: number, s = 0): V3 => add(add(add(hand, dir, l), under, u), across, s);
  const farTo: V3 = shoots ? W(19, -1.5) : orc ? W(16, 0, 0) : [farRoot[0] + pose.far[0], farRoot[1] - pose.far[1], farRoot[2] * clamp(1 - pose.far[0] * 0.02, 0.4, 1)];
  const left = limb(-1, farTo);
  const big = kind === "cyberpunk" ? 3.7 : undefined;
  fist(right.end, right.way, big);
  fist(left.end, left.way, big);
  let tip = hand;

  if (kind === "dnd") {
    // Elfo: orelhas compridas, cabelo solto, ombreiras, capa, espada e escudo.
    for (const s of [1, -1] as const) {
      tube([H(0, 8, 4.8 * s), H(-3.4, 11, 7 * s), H(-7.5, 15, 8.4 * s)], [[1.9, 0.8], [1.4, 0.5], [0.2, 0.2]], hu, { plain: true });
      tube([T(0, 33.5, 8 * s), T(0, 32.5, 12.6 * s), T(0, 28.5, 14.6 * s)], [[4.4, 3.6], [4.8, 3.2], [4.2, 1]], [1, 0, 0]);
    }
    tube([H(2.4, 14.6), H(-3.4, 14), H(-6.4, 8), H(-7.2 + sway * 0.1, 0), H(-8 + sway * 0.4, -9), H(-7.6 + sway * 0.7, -15)], [[1.8, 3], [3, 5], [2.8, 5.6], [2.2, 5.2], [1.6, 4], [0.4, 1]], hs);
    const cape = times(8, (i) => times(6, (j): V3 => {
      const d = i / 7, s = (j / 5 - 0.5) * 2, p = T(-5.4, 33 - d * 4, s * (8.4 + d * 4));
      return [p[0] - d * (9 - sway * 1.6) - Math.cos(s * 4 + time * 1.6) * d * 1.8, p[1] - d * 50, p[2] + Math.sin(time * 1.3 + d * 3) * d * 2];
    }));
    rig.skin(cape, [border(cape)]);
    tube([W(4.6, 0), W(20, 0), W(38, 0), W(47, 0)], [[2, 0.55], [1.9, 0.5], [1.5, 0.4], [0.15, 0.15]], under);
    tube([W(3.6, -7.4), W(4.2, 0), W(3.6, 7.4)], [0.8, 1.1, 0.8], dir, { plain: true });
    tube([W(-5.4, 0), W(3, 0)], [0.9, 0.9], under, { plain: true });
    rig.line([W(6, 0, 0.8), W(40, 0, 0.6)], 0.5, true);
    const c = add(left.end, [3.4, 0, -1]);
    // Escudo em gota, abaulado para a frente.
    const shield = times(9, (i) => times(7, (j): V3 => {
      const v = i / 8, s = (j / 6 - 0.5) * 2, wide = 10.5 * (v < 0.42 ? 0.86 + Math.sin((v / 0.42) * Math.PI / 2) * 0.14 : Math.cos(((v - 0.42) / 0.58) * Math.PI / 2) ** 0.75);
      return [c[0] + 3.4 * (1 - s * s) * (wide / 10.5), c[1] + 15 - v * 32 + (v < 0.01 ? 1.6 * (1 - s * s) : 0), c[2] + s * wide];
    }));
    rig.skin(shield, [border(shield), shield.map((r) => r[3]), shield[3]]);
    tip = W(47, 0);
  } else if (kind === "cthulhu") {
    // Investigador: chapéu de aba, sobretudo e fuzil.
    const brim = times(3, (i) => times(21, (j): V3 => { const a = (j / 20) * Math.PI * 2, r = 5.6 + i * 2.9; return H(Math.cos(a) * r * 1.12 - 0.3, 11.6 - i * 0.35 + Math.cos(a) * 0.3 * i, Math.sin(a) * r); }));
    rig.skin(brim, [brim[2]]);
    tube([H(-0.4, 11.4), H(-0.5, 14.6), H(-0.6, 18.6)], [[6.6, 5.6], [6, 5], [5, 3.6]], hf);
    rig.line(times(21, (j) => { const a = (j / 20) * Math.PI * 2; return H(Math.cos(a) * 6.7 - 0.4, 13, Math.sin(a) * 5.7); }), 0.7, true);
    const tail = (u: number, r: Radius, back = 0): [V3, Radius] => [[hip[0] - back, hip[1] + u, 0], r];
    const coat = [tail(9, [6.2, 8]), tail(-2, [7.4, 9.4]), tail(-14, [9.6, 11.4], 1 - sway * 0.2), tail(-26, [12.6, 13], 2.6 - sway * 0.6)];
    tube(coat.map((c) => c[0]), coat.map((c) => c[1]), [1, 0, 0], { open: true });
    rig.line([T(6.6, 32, 3.4), T(7.2, 20, 0.4), T(6, 8, 0)], 0.8, true);
    rig.line([T(6.6, 32, -3.4), T(7.2, 20, 0.4)], 0.8, true);
    tube([W(-17, -2.4), W(-9, -1.4), W(-2, 0.6)], [[3.6, 1.1], [2.6, 1.2], [1.8, 1.2]], under);
    tube([W(-3, 1), W(8, 1.2), W(20, 1.2)], [[2.2, 1.5], [2.4, 1.6], [1.7, 1.3]], under);
    tube([W(18, 1.4), W(48, 1.4)], [0.85, 0.75], under, { plain: true });
    tube([W(46, 1.4), W(52, 1.4)], [1.3, 1.2], under, { plain: true });
    tube([W(8, -1), W(9.6, -9)], [[1.5, 1], [1.4, 1]], dir, { plain: true });
    tube([W(2, 4.6), W(13, 4.6)], [1.3, 1.5], under, { plain: true });
    tip = W(53, 1.4);
  } else if (orc) {
    // Orc: presas, coque, ombreiras com espinhos, cinturão e machado de lâmina larga.
    tube([H(-2, 14), H(-5, 18), H(-10, 19 + sway * 0.3), H(-14, 14 + sway * 0.6)], [2.2, 1.8, 2.2, 0.4], hu);
    for (const s of [1, -1] as const) {
      tube([H(7.4, 2, 2.6 * s), H(9, 3.4, 3.2 * s), H(9.2, 6.4, 3.4 * s)], [0.9, 0.8, 0.15], hf, { plain: true });
      tube([H(0, 7, 5.4 * s), H(-4.4, 9.6, 9.4 * s)], [[1.8, 0.8], [0.2, 0.2]], hu, { plain: true });
      rig.line([H(6.4, 9.4, 1 * s), H(4.8, 9, 4.4 * s)], 1, true);
      const pad = (f: number, u: number, o: number) => T(f, u, (12.6 + o) * s);
      tube([pad(0, 37, -2), pad(0, 35.6, 4.4), pad(0, 29, 7.6)], [[6.6, 4], [7, 4.4], [6, 1.2]], [1, 0, 0]);
      for (const f of [-4, 0, 4]) tube([pad(f, 38, 2), pad(f * 1.4, 45 - Math.abs(f) * 0.5, 5)], [1.6, 0.15], [1, 0, 0], { plain: true });
    }
    rig.line(times(21, (j) => { const a = (j / 20) * Math.PI * 2; return T(Math.cos(a) * 9.2, 3.5, Math.sin(a) * 12.2); }), 1, true);
    const cloth = times(5, (i) => times(4, (j): V3 => { const d = i / 4; return [hip[0] + 8.4 + Math.sin(time * 2 + d * 2) * d * 1.6, hip[1] + 2 - d * 24, (j / 3 - 0.5) * (12 - d * 3)]; }));
    rig.skin(cloth, [border(cloth)]);
    tube([W(-15, 0), W(50, 0)], [1.15, 1.15], under, { plain: true });
    // Lâmina em meia-lua: do cabo até o fio, mais fina na ponta.
    const blade = (z: number) => times(6, (i) => times(9, (j): V3 => {
      const d = i / 5, a = (j / 8 - 0.5) * 2;
      return W(38 + a * (5 + d * d * 11), -1 - d * 19 + a * a * d * 5.4, z * (1 - d));
    }));
    rig.skin(blade(1), [border(blade(1))]);
    rig.skin(blade(-1), []);
    tube([W(38, 1), W(38, 12)], [[3.4, 0.9], [0.2, 0.2]], dir);
    tip = W(38, -20);
  } else if (robed) {
    // Ocultista: capuz, manto longo e o livro aberto flutuando sobre a mão.
    tube([H(5.6, 15), H(0, 17.6), H(-6, 15), H(-8.6, 7), H(-7.4, -1), H(-5, -6)], [[1.6, 4.6], [2.6, 6.6], [3.2, 7.4], [3.4, 7.8], [3.2, 8], [2, 8.4]], hs);
    rig.line(times(17, (j) => { const a = (j / 16) * Math.PI * 2; return H(6.6 - Math.abs(Math.cos(a)) * 0.6, 7.6 + Math.cos(a) * 8.2, Math.sin(a) * 6.2); }), 0.9);
    const hem = (u: number, r: Radius, back: number): [V3, Radius] => [[hip[0] - back, hip[1] + u, 0], r];
    const robe = [hem(10, [6, 7.8], 0), hem(-4, [7.6, 9.4], 0), hem(-20, [10.6, 11.8], 1 - sway * 0.3), hem(-41 + pose.crouch * 0.9, [15, 15], 2 - sway * 0.8)];
    tube(robe.map((r) => r[0]), robe.map((r) => r[1]), [1, 0, 0], { open: true });
    for (const s of [1, -1] as const) {
      const arm = s > 0 ? right : left;
      tube([blend(arm.root, arm.joint, 0.6), arm.joint, blend(arm.joint, arm.end, 0.75)], [[4.2, 4.2], [5, 4.4], [7.4, 4.6]], [0, 1, 0], { open: true });
    }
    rig.line([T(6.6, 33, 0), T(7.4, 18, 0), T(6.4, 8, 0)], 0.7, true);
    const c = add(left.end, [4, 7 + Math.sin(time * 1.7) * 1.4, 1]);
    // De quina para quem olha, para dar para ver as duas páginas abertas.
    const page = (s: 1 | -1) => times(5, (i) => times(6, (j): V3 => {
      const d = j / 5, v = (i / 4 - 0.5) * 2;
      const curve = Math.sin(d * Math.PI) * 1.6 + d * 3;
      return [c[0] + v * 2.6 - s * d * 10.5 * Math.cos(turn) + curve * 0.6, c[1] + v * 9.5 + Math.sin(d * Math.PI * 0.8) * 2, c[2] + s * d * 9.5 + curve * 0.6];
    }));
    for (const s of [1, -1] as const) {
      const p = page(s);
      rig.skin(p, [border(p)]);
      for (const i of [1, 2, 3]) rig.line(p[i].slice(1, 5), 0.8, true);
    }
    tip = add(right.end, right.way, 7);
  } else {
    // Cyberpunk: moicano, visor, gola alta, coluna aparente e juntas de máquina.
    const crest = times(3, (i) => times(8, (j): V3 => { const a = lerp(0.5, 2.9, j / 7), r = 7 + i * (j % 2 ? 2 : 3.4); return H(Math.cos(a) * r - 0.4, 9 + Math.sin(a) * r * 1.02, 0); }));
    rig.skin(crest, [border(crest)]);
    for (const u of [7.6, 9.6]) rig.line(times(9, (j) => { const a = (j / 8 - 0.5) * 2.7; return H(Math.cos(a) * 6.9 + 0.5, u, Math.sin(a) * 5.7); }), 1, true);
    tube([T(0, 34.5), T(-0.6, 40)], [[5, 7.4], [6.2, 7]], [1, 0, 0], { open: true });
    const joint = (p: V3, r: number, way: V3) => tube([add(p, way, -2.6), add(p, way, 2.6)], [r, r], way, { plain: true });
    for (const arm of [right, left]) {
      joint(arm.joint, 3.6, [0, 0, 1]);
      joint(arm.root, 4.8, [0, 0, 1]);
      for (const k of [0.35, 0.55, 0.75]) {
        const p = blend(arm.joint, arm.end, k), e = norm(cross(arm.way, [0, 0, 1])), g = cross(arm.way, e);
        rig.line(times(13, (j) => add(add(p, e, Math.cos(j * Math.PI / 6) * 3.7), g, Math.sin(j * Math.PI / 6) * 3.7)), 0.9, true);
      }
    }
    joint(rear.joint, 4.6, [0, 0, 1]);
    rig.line([T(7.2, 30, 5), T(7.6, 22, 0), T(7.2, 30, -5)], 0.9, true);
    rig.line([T(7.6, 22, 0), T(5.8, 6, 0)], 0.9, true);
    tip = pose.far[0] > pose.near[0] ? add(left.end, left.way, 6) : add(right.end, right.way, 6);
  }
  return { rig, tip: rig.at(tip), head: rig.at(H(0, 8)) };
}
