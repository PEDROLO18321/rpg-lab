// A cena: põe dragão e lutadores na janela, move a câmera, resolve quem ataca quem e
// cuida dos riscos de luz que voam (tiros, magia, faíscas e o sopro do dragão).
import { PLAY_THEME } from "@/components/play/theme";
import { Dragon } from "./dragon";
import { buildFighter, FIGHTERS, poseAt, type Drawn } from "./fighters";
import { Ink, type Pen } from "./ink";
import { add, clamp, cross, ease, mix, norm, size, sub, times, type V3 } from "./space";

interface Spark { at: V3; speed: V3; age: number; life: number; pen: Pen; /** Persegue o dragão e estoura nele. */ chase: boolean }

const MAX_SPARKS = 240;
const scatter = (): V3 => norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);

export class BattleScene {
  private readonly ink: Ink;
  private readonly dragon = new Dragon();
  private w = 1;
  private h = 1;
  /** Pixels por medida do mundo, e a janela nessas medidas. */
  private unit = 1;
  private wide = 1;
  private high = 1;
  private time = 2;
  private dragonPen!: Pen;
  private pens: Pen[] = [];
  private sparks: Spark[] = [];
  private pointer: readonly [number, number] = [0, 0];
  private gaze: readonly [number, number] = [0, 0];
  private readonly crew = FIGHTERS.map((spec, i) => ({ spec, turn: i < 3 ? 0.5 : Math.PI - 0.5, side: i < 3 ? 1 : -1, defend: 0, kick: 0, trail: [] as V3[], head: [0, 0, 0] as V3 }));

  constructor(private readonly canvas: HTMLCanvasElement) {
    this.ink = new Ink(canvas);
  }

  resize(w: number, h: number) {
    // Nitidez acima de 1,5 não aparece num fundo apagado e custa o dobro.
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    const tall = Math.min(h * 0.37, (w / FIGHTERS.length) * 1.3);
    this.unit = tall / 108;
    this.wide = w / this.unit;
    this.high = h / this.unit;
    this.ink.resize(scale);
    const width = clamp(tall * 0.0055, 1.1, 2.2);
    this.dragonPen = this.ink.pen(PLAY_THEME.starwars.accent, width * 1.15);
    this.pens = FIGHTERS.map((f) => this.ink.pen(PLAY_THEME[f.system].accent, width));
    this.sparks = [];
    this.dragon.resize(this.wide, this.high);
    this.crew.forEach((c, i) => { c.head = add(this.slot(i), [0, 95, 0]); c.trail = []; });
    // O dragão já entra no meio do voo.
    for (let i = 0; i < 60; i++) this.step(1 / 30);
  }

  /** De -1 a 1 em cada eixo: a câmera acompanha um pouco o mouse. */
  point(x: number, y: number) { this.pointer = [x, y]; }

  /** Lugar de cada um: em linha, num arco leve com o do meio à frente. */
  private slot = (i: number): V3 => [((i - 2) * this.wide * 0.97) / FIGHTERS.length, 0, [0, 7, 11, 7, 0][i]];

  private emit(at: V3, way: V3, speed: number, life: number, pen: Pen, chase = false) {
    if (this.sparks.length < MAX_SPARKS) this.sparks.push({ at, speed: [way[0] * speed, way[1] * speed, way[2] * speed], age: 0, life, pen, chase });
  }

  private burst(at: V3, pen: Pen, n: number, force: number) {
    for (let i = 0; i < n; i++) this.emit(at, scatter(), force * (0.4 + Math.random()), 0.35 + Math.random() * 0.4, pen);
  }

  step(dt: number) {
    const before = this.time;
    this.time += dt;
    const { dragon, high } = this;
    dragon.step(dt, this.time, this.crew.map((c) => c.head));
    this.gaze = [0, 1].map((k) => this.gaze[k] + (this.pointer[k] - this.gaze[k]) * Math.min(1, dt * 2.5)) as unknown as readonly [number, number];

    if (dragon.breathing) {
      const { from, way } = dragon.breath();
      for (let i = 0; i < 3; i++) this.emit(from, norm(add(way, scatter(), 0.2)), high * (0.4 + Math.random() * 0.3), 0.5 + Math.random() * 0.4, this.dragonPen);
    }

    const fast = high * 0.95;
    this.sparks = this.sparks.filter((s) => {
      s.age += dt;
      if (s.chase) {
        const gap = sub(dragon.chest, s.at), way = norm(gap);
        s.speed = mix(s.speed, [way[0] * fast, way[1] * fast, way[2] * fast], Math.min(1, dt * 7));
        if (size(gap) < 14) { dragon.hit(); this.burst(s.at, s.pen, 3, high * 0.2); return false; }
      }
      s.at = add(s.at, s.speed, dt);
      return s.age < s.life;
    });

    this.crew.forEach((c, i) => {
      const { spec } = c;
      // Só se vira quando o dragão passou mesmo para o outro lado, e gira de frente para quem olha.
      const away = dragon.chest[0] - this.slot(i)[0];
      if (Math.abs(away) > 30) c.side = Math.sign(away);
      c.turn += clamp((c.side > 0 ? 0.5 : Math.PI - 0.5) - c.turn, -dt * 5, dt * 5);
      c.defend = clamp(c.defend + (dragon.prey === i && dragon.dive > 0.35 ? 1 : -1) * dt * 4, 0, 1);
      c.kick = Math.max(0, c.kick - dt * 9);

      const t = (this.time + spec.shift) % spec.cycle, was = (before + spec.shift) % spec.cycle;
      if (c.defend < 0.3 && spec.strikes.some((s) => was < s && t >= s)) {
        const { tip } = this.figure(i);
        if (spec.attack === "melee") this.burst(tip, this.pens[i], 8, high * 0.2);
        else this.emit(tip, norm(add(norm(sub(dragon.chest, tip)), scatter(), spec.attack === "cast" ? 1.2 : 0.02)), fast, 2.2, this.pens[i], true);
        c.kick = 1;
      }
    });
  }

  private figure(i: number): Drawn {
    const c = this.crew[i], { spec } = c;
    return buildFighter(spec, poseAt(spec, (this.time + spec.shift) % spec.cycle, ease(c.defend)), { at: this.slot(i), turn: c.turn, scale: spec.tall }, this.dragon.chest, this.time + i, c.kick);
  }

  draw() {
    const { ink, time, dragon, high } = this;
    ink.begin({
      w: this.w, h: this.h, unit: this.unit, far: high * 1.55, center: [0, high * 0.44, 0],
      yaw: Math.sin(time * 0.13) * 0.16 + this.gaze[0] * 0.14, pitch: 0.05 + Math.sin(time * 0.09) * 0.02 - this.gaze[1] * 0.05,
    });
    ink.draw(dragon.build(time), this.dragonPen);

    this.crew.forEach((c, i) => {
      const pen = this.pens[i], { rig, tip, head } = this.figure(i);
      c.head = head;
      ink.draw(rig, pen);

      const t = (time + c.spec.shift) % c.spec.cycle;
      if (c.spec.attack === "melee") {
        // Rastro do golpe: por onde a ponta da arma acabou de passar.
        const last = c.trail[c.trail.length - 1];
        const swift = last && size(sub(tip, last)) > 4;
        c.trail = [...(swift ? c.trail : c.trail.slice(2)), tip].slice(-9);
        if (c.trail.length > 3) ink.trace(pen, c.trail, 0.55, false, true);
      }
      if (c.spec.attack === "cast") {
        // Círculo de conjuração, virado para o dragão, que cresce até a magia sair.
        const charge = t > 1.5 && t < 2.8 ? ease((t - 1.5) / 0.7) * (1 - c.defend) : 0;
        if (charge > 0.05) {
          const way = norm(sub(dragon.chest, tip)), e = norm(cross(way, [0, 1, 0])), g = cross(e, way), spin = time * 0.8;
          const ring = (r: number, n: number, jump: number) => times(n + 1, (k) => { const a = (k * jump * Math.PI * 2) / n + spin; return add(add(tip, e, Math.cos(a) * r * charge), g, Math.sin(a) * r * charge); });
          ink.trace(pen, ring(21, 36, 1), charge * 0.95);
          ink.trace(pen, ring(14, 30, 1), charge * 0.6, true);
          ink.trace(pen, ring(21, 5, 2), charge * 0.7, true);
        }
      }
    });

    for (const s of this.sparks) ink.trace(s.pen, [add(s.at, s.speed, -0.035), s.at], clamp((1 - s.age / s.life) * 1.6, 0, 1));
    ink.flush();
  }
}
