// O dragão em 3D. Voa em volta da cena, por cima e por trás dos lutadores, inclina
// nas curvas e mergulha sobre um deles de cada vez. O corpo é montado a cada quadro em
// partes do comprimento: para a frente, para cima e para a direita dele.
import { Rig, type Radius } from "./forms";
import { add, clamp, cross, ease, lerp, mix, norm, spline, sub, times, type V3 } from "./space";

/** Segundos de uma volta e de um ciclo de ataque. */
const LAP = 26;
const HUNT = 8;
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Dragon {
  private pos: V3 = [0, 0, 0];
  private speed: V3 = [0, 0, 0];
  private length = 1;
  private w = 1;
  private h = 1;
  private yaw = 0;
  private pitch = 0;
  private roll = 0;
  private turning = 0;
  private hurt = 0;
  /** De que lado da presa ele chega, decidido antes do mergulho. */
  private side: 1 | -1 = 1;
  private target: V3 = [0, 0, 0];
  /** 0 voando, 1 no fundo do mergulho. */
  dive = 0;
  /** Lutador da vez. */
  prey = 0;

  /** Tamanho da janela, nas medidas do mundo. */
  resize(w: number, h: number) {
    this.w = w;
    this.h = h;
    this.length = Math.min(w * 0.64, h * 0.9);
    this.pos = [0, h * 0.64, -h * 0.3];
    this.speed = [0, 0, 0];
  }

  /** Centro do peito: onde os tiros acertam. */
  get chest(): V3 { return this.pos; }
  get breathing() { return this.dive > 0.6; }
  hit() { this.hurt = 1; }

  step(dt: number, time: number, preys: V3[]) {
    const { w, h, length: L } = this;
    const hunt = (time % HUNT) / HUNT;
    this.prey = [2, 0, 4, 1, 3][Math.floor(time / HUNT) % 5];
    this.dive = preys.length > 0 && hunt > 0.34 && hunt < 0.94 ? Math.sin(((hunt - 0.34) / 0.6) * Math.PI) ** 2 : 0;
    this.hurt = Math.max(0, this.hurt - dt * 3);

    const a = (time / LAP) * Math.PI * 2;
    const cruise: V3 = [w * 0.3 * Math.sin(a), h * (0.63 + 0.03 * Math.sin(a * 2 + 1)) - Math.sin(time * 3.4) * L * 0.012, h * (-0.3 + 0.2 * Math.cos(a))];
    this.target = preys[this.prey] ?? cruise;
    if (this.dive < 0.05) this.side = this.pos[0] < this.target[0] ? 1 : -1;
    // Para com a boca acima e um pouco atrás da presa, para cuspir em diagonal.
    const strike = add(this.target, [-this.side * L * 0.46, L * 0.22, -L * 0.2]);
    const goal = mix(cruise, strike, this.dive);
    const pull = 7, drag = 4.6;
    this.speed = add(this.speed, sub([goal[0] * pull, goal[1] * pull, goal[2] * pull], add([this.pos[0] * pull, this.pos[1] * pull, this.pos[2] * pull], this.speed, drag)), dt);
    this.pos = add(this.pos, this.speed, dt);

    // Na ronda olha para onde a volta segue; no bote, para a presa.
    const ahead: V3 = [Math.cos(a) * w * 0.3, 0, -Math.sin(a) * h * 0.2];
    const want = this.dive > 0.08 ? sub(this.target, this.pos) : ahead;
    const turn = clamp(wrap(Math.atan2(want[2], want[0]) - this.yaw) * 2.6, -1.9, 1.9);
    this.turning = lerp(this.turning, turn, Math.min(1, dt * 4));
    this.yaw = wrap(this.yaw + this.turning * dt);
    const climb = clamp(this.speed[1] / (L * 0.9), -0.4, 0.4) - this.dive * 0.16;
    this.pitch = lerp(this.pitch, climb, Math.min(1, dt * 4));
    this.roll = lerp(this.roll, clamp(this.turning * 0.38, -0.55, 0.55), Math.min(1, dt * 4));
  }

  private frame(): Rig {
    const cp = Math.cos(this.pitch);
    const f: V3 = [Math.cos(this.yaw) * cp, Math.sin(this.pitch), Math.sin(this.yaw) * cp];
    const flat = norm(cross(f, [0, 1, 0])), up = cross(flat, f);
    const s = add([flat[0] * Math.cos(this.roll), flat[1] * Math.cos(this.roll), flat[2] * Math.cos(this.roll)], up, -Math.sin(this.roll));
    return new Rig(this.pos, f, cross(s, f), s, this.length);
  }

  /** Base da cabeça: erguida no voo, esticada para a frente no bote. */
  private get nape(): V3 { return [0.31 + this.dive * 0.05 - this.hurt * 0.03, 0.15 - this.dive * 0.11 + this.hurt * 0.03, clamp(this.turning * 0.05, -0.06, 0.06)]; }

  /** Rumo da cabeça, nas medidas do corpo. */
  private gaze(rig: Rig): V3 {
    const aim = norm(sub(this.target, rig.at(this.nape))), x = rig.dir([1, 0, 0]), y = rig.dir([0, 1, 0]), z = rig.dir([0, 0, 1]);
    const at = (v: V3) => aim[0] * v[0] + aim[1] * v[1] + aim[2] * v[2];
    return norm(mix([1, -0.1, this.turning * 0.2], [Math.max(0.35, at(x)), clamp(at(y), -0.9, 0.2), clamp(at(z), -0.8, 0.8)], ease(this.dive * 1.5)));
  }

  /** Boca e direção do sopro, no mundo. */
  breath(): { from: V3; way: V3 } {
    const rig = this.frame(), gaze = this.gaze(rig);
    return { from: rig.at(add(this.nape, gaze, 0.12)), way: norm(sub(this.target, rig.at(this.nape))) };
  }

  build(time: number): Rig {
    const rig = this.frame(), nape = this.nape, beat = time * 3.3;

    // Coluna: pescoço em S, tronco e cauda que ondula com atraso até a ponta.
    const spine = spline([nape, [0.25, nape[1] * 0.75 - 0.005, nape[2] * 0.6], [0.19, 0.02, 0], [0.1, 0, 0], [0, 0.012, 0], [-0.1, 0.002, 0]], 4) as unknown as V3[];
    let up = -0.1, out = 0;
    for (let i = 1; i <= 22; i++) {
      up += Math.sin(time * 2 - i * 0.32) * 0.05 + 0.01;
      out += Math.sin(time * 1.5 - i * 0.28) * 0.05 - this.turning * 0.03;
      spine.push(add(spine[spine.length - 1], norm([-1, up, out]), 0.0255));
    }
    const last = spine.length - 1;
    const girth = (i: number) => (i < 12 ? lerp(0.021, 0.054, ease(i / 12)) : i <= 19 ? lerp(0.054, 0.04, ease((i - 12) / 7)) : lerp(0.04, 0.0035, ((i - 19) / (last - 19)) ** 0.75));
    rig.loft(spine, spine.map((_, i): Radius => [girth(i), girth(i) * 0.86]), [0, 1, 0], { cuts: 1 });
    // Linha da barriga e espinhos do dorso.
    rig.line(spine.slice(2, last - 6).map((p, i) => add(p, [0, -girth(i + 2) * 1.01, 0])), 0.5, true);
    for (let i = 1; i < last - 2; i += 2) {
      const p = spine[i], r = girth(i), tall = 0.016 + 0.02 * Math.sin(clamp(i / last, 0, 1) * Math.PI);
      rig.loft([add(p, [0.006, r * 0.8, 0]), add(p, [-0.016, r + tall, 0])], [[0.011, 0.004], [0.0008, 0.0008]], [1, 0, 0], { cuts: 2, plain: true });
    }
    const end = spine[last], back = norm(sub(end, spine[last - 2])), fin = cross(back, [0, 0, 1]);
    const spade = [[0.1, 0], [0.03, 0.028], [0, 0.004], [0, -0.004], [0.03, -0.028], [0.1, 0]].map(([l, o]) => add(add(end, back, l), fin, o));
    rig.line(spade, 1);

    this.head(rig, time);
    // Patas encolhidas no voo, com as garras armadas no mergulho.
    for (const s of [1, -1] as const) for (const [f, k, phase] of [[0.12, 0.86, 0], [-0.07, 1.15, 1]]) {
      const grab = this.dive, swing = Math.sin(beat + phase + s) * 0.006;
      const root: V3 = [f, -0.012, 0.03 * s], knee: V3 = [f + lerp(-0.045, 0.03, grab) * k, -0.07 * k + swing, 0.056 * s];
      const foot = add(knee, [lerp(-0.06, 0.045, grab) * k, lerp(-0.026, -0.052, grab) * k, 0.004 * s]);
      rig.loft([root, mix(root, knee, 0.5), knee, mix(knee, foot, 0.5), foot], [0.03, 0.026, 0.014, 0.013, 0.009].map((r) => r * k), [0, 0, 1], { cuts: 2 });
      for (const t of [-0.7, 0, 0.7]) {
        const way: V3 = norm([lerp(-0.6, 0.8, grab), -0.6, t]);
        rig.loft([foot, add(foot, way, 0.022 * k), add(add(foot, way, 0.036 * k), [0, -0.01 * k, 0])], [0.0075 * k, 0.005 * k, 0.0006], [0, 0, 1], { cuts: 2, plain: true });
      }
    }
    this.wing(rig, beat, 1);
    this.wing(rig, beat, -1);
    return rig;
  }

  private head(rig: Rig, time: number) {
    const K = 0.088, f = this.gaze(rig), s = norm(cross(f, [0, 1, 0])), u = cross(s, f);
    const gape = 0.13 + 0.04 * Math.sin(time * 2.3) + Math.max(ease(this.dive * 1.6) * 0.5, this.hurt * 0.35);
    const H = (x: number, y: number, z = 0): V3 => add(add(add(this.nape, f, x * K), u, y * K), s, z * K);
    const J = (x: number, y: number, z = 0) => H(x * Math.cos(gape) + y * Math.sin(gape), y * Math.cos(gape) - x * Math.sin(gape), z);
    const r = (a: number, b: number): Radius => [a * K, b * K];
    rig.loft([H(-0.5, 0.06), H(0, 0.2), H(0.42, 0.2), H(0.85, 0.1), H(1.3, 0.1), H(1.55, 0.04)], [r(0.28, 0.26), r(0.32, 0.36), r(0.25, 0.31), r(0.14, 0.2), r(0.15, 0.19), r(0.07, 0.1)], u);
    rig.loft([J(-0.2, -0.12), J(0.4, -0.2), J(0.95, -0.16), J(1.38, -0.1)], [r(0.14, 0.26), r(0.1, 0.24), r(0.07, 0.16), r(0.04, 0.08)], u);
    for (const z of [1, -1]) {
      rig.loft([H(0.02, 0.44, 0.2 * z), H(-0.5, 0.72, 0.34 * z), H(-1.1, 0.82, 0.46 * z), H(-1.65, 0.66, 0.5 * z)], [0.12, 0.1, 0.07, 0.012].map((n) => n * K), u);
      rig.loft([H(-0.25, 0.1, 0.3 * z), H(-0.75, 0.14, 0.52 * z), H(-1.15, 0.04, 0.6 * z)], [0.09, 0.06, 0.01].map((n) => n * K), u, { plain: true });
      // Olho, sobrancelha, narina e dentes.
      rig.line([H(0.3, 0.3, 0.31 * z), H(0.44, 0.36, 0.3 * z), H(0.6, 0.27, 0.27 * z), H(0.44, 0.25, 0.31 * z), H(0.3, 0.3, 0.31 * z)], 1, true);
      rig.line([H(0.12, 0.42, 0.32 * z), H(0.5, 0.44, 0.27 * z), H(0.8, 0.24, 0.2 * z)], 1, true);
      rig.line(times(11, (i) => H(0.5 + i * 0.1, (i % 2 ? -0.16 : 0) + 0.02, lerp(0.23, 0.11, i / 10) * z)), 0.9, true);
    }
  }

  /** Asa de morcego: braço, quatro dedos e a pele esticada entre eles. */
  private wing(rig: Rig, beat: number, s: 1 | -1) {
    // Cada trecho chega atrasado em relação ao anterior: é o que dá peso à batida.
    const lift = (lag: number) => 0.2 + (0.6 + this.dive * 0.1) * Math.sin(beat - lag) - this.roll * s * 0.12;
    const P = (from: V3, angle: number, out: number, back: number): V3 => add(from, [-back, Math.sin(angle) * out, Math.cos(angle) * out * s]);
    const root: V3 = [0.105, 0.03, 0.036 * s];
    const elbow = P(root, lift(0) + 0.25, 0.15, 0.05), wrist = P(elbow, lift(0.5), 0.16, -0.075);
    const tips = ([[0.36, 0.07], [0.31, 0.2], [0.215, 0.285], [0.09, 0.31]] as const).map(([out, back], i) => P(wrist, lift(1 + i * 0.12) - 0.1, out, back));
    const rays: [V3, V3][] = [...tips.map((t): [V3, V3] => [wrist, t]), [elbow, P(elbow, lift(0.7) - 0.25, 0.03, 0.25)], [root, [-0.15, 0.018, 0.026 * s]]];
    const CUTS = 4, DOWN = 6;
    const columns: V3[][] = [];
    rays.forEach(([from, to], i) => {
      const next = rays[i + 1];
      for (let c = 0; c < (next ? CUTS : 1); c++) {
        const k = c / CUTS, a = next ? mix(from, next[0], k) : from, b = next ? mix(to, next[1], k) : to;
        // Entre dois dedos a beirada recua em arco e a pele estufa um pouco.
        const slack = Math.sin(k * Math.PI), edge = mix(a, b, 1 - slack * 0.17);
        columns.push(times(DOWN + 1, (j) => { const d = j / DOWN; return add(mix(a, edge, d), [0, 1, 0], slack * Math.sin(d * Math.PI) * 0.016 - d * d * slack * 0.012); }));
      }
    });
    rig.skin(columns, [columns.map((c) => c[DOWN])]);
    rig.loft([root, mix(root, elbow, 0.5), elbow, mix(elbow, wrist, 0.5), wrist], [0.017, 0.014, 0.01, 0.009, 0.0075], [0, 1, 0], { cuts: 2 });
    tips.forEach((t, i) => (i ? rig.line([wrist, mix(wrist, t, 0.5), t], 0.75) : rig.loft([wrist, mix(wrist, t, 0.5), t], [0.006, 0.0045, 0.0012], [0, 1, 0], { cuts: 2 })));
    rig.line([elbow, rays[4][1]], 0.6, true);
    rig.loft([wrist, add(wrist, [0.034, 0.006, 0.006 * s])], [0.006, 0.0006], [0, 1, 0], { cuts: 2, plain: true });
  }

}
