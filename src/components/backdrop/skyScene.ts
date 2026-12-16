// Céu das páginas: objetos de RPG flutuando devagar, em várias distâncias, com uma
// poeira fina de luz. No início da conta, o dragão voa no meio deles.
import { Dragon } from "./battle/dragon";
import { Rig } from "./battle/forms";
import { Ink, type Pen } from "./battle/ink";
import { clamp, times, type V3 } from "./battle/space";
import type { Draw } from "./props";

/** Altura da janela nas medidas do mundo; a largura acompanha a proporção. */
const HIGH = 100;
const wrap = (n: number) => n - Math.floor(n);

export class SkyScene {
  private readonly ink: Ink;
  private readonly dragon: Dragon | null;
  private w = 1;
  private h = 1;
  private wide = 1;
  private time = 8;
  private pens: Pen[] = [];
  private dragonPen!: Pen;
  private pointer: readonly [number, number] = [0, 0];
  private gaze = [0, 0];

  constructor(private readonly canvas: HTMLCanvasElement, private readonly things: { color: string; draw: Draw }[], private readonly dragonColor?: string) {
    this.ink = new Ink(canvas);
    this.dragon = dragonColor ? new Dragon() : null;
  }

  resize(w: number, h: number) {
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    this.w = w;
    this.h = h;
    this.wide = (w / h) * HIGH;
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    this.ink.resize(scale);
    this.pens = this.things.map((t) => this.ink.pen(t.color, 1.3));
    if (!this.dragon) return;
    this.dragonPen = this.ink.pen(this.dragonColor!, clamp(h * 0.0024, 1.3, 2.4));
    this.dragon.resize(this.wide, HIGH);
    for (let i = 0; i < 60; i++) this.step(1 / 30);
  }

  point(x: number, y: number) { this.pointer = [x, y]; }

  step(dt: number) {
    this.time += dt;
    this.dragon?.step(dt, this.time, []);
    this.gaze = this.gaze.map((v, k) => v + (this.pointer[k] - v) * Math.min(1, dt * 2));
  }

  draw() {
    const { ink, time, wide, things, gaze } = this;
    ink.begin({ w: this.w, h: this.h, unit: this.h / HIGH, far: 170, center: [0, HIGH / 2, 0], yaw: gaze[0] * 0.07, pitch: -gaze[1] * 0.04 });
    if (this.dragon) ink.draw(this.dragon.build(time), this.dragonPen);

    // Poucos em tela estreita, para não amontoar.
    const n = clamp(Math.round(wide / 14), 5, 13);
    for (let i = 0; i < n; i++) {
      const deep = wrap(i * 0.73 + 0.2), size = 6.5 + wrap(i * 0.41) * 3.5;
      const z = -deep * 90, spread = (170 - z) / 170;
      // Empurra para as laterais: o meio costuma estar coberto pelo conteúdo.
      const across = (wrap(i * 0.618 + 0.06 + time * 0.0011 * (1.4 - deep)) - 0.5) * 2;
      const x = Math.sign(across) * Math.abs(across) ** 0.75 * wide * 0.56 * spread;
      const y = HIGH / 2 + (wrap(i * 0.381 + 0.14) - 0.5) * HIGH * 0.94 * spread + Math.sin(time * 0.35 + i * 1.9) * 2.5;
      const turn = time * 0.16 * (i % 2 ? 1 : -1) + i * 1.3, lean = Math.sin(time * 0.23 + i) * 0.2 + (i % 3 - 1) * 0.35;
      const c = Math.cos(turn), s = Math.sin(turn), cl = Math.cos(lean), sl = Math.sin(lean);
      const rig = new Rig([x, y, z], [c * cl, c * sl, s], [-sl, cl, 0], [-s * cl, -s * sl, c], size);
      const { draw } = things[i % things.length];
      draw(rig, time + i * 3);
      ink.draw(rig, this.pens[i % things.length]);
    }

    times(34, (i) => {
      const z = -wrap(i * 0.57) * 80, y = wrap(i * 0.327 + time * 0.004 * (1 + wrap(i * 0.9))) * 1.3 - 0.15;
      const at: V3 = [(wrap(i * 0.618 + Math.sin(time * 0.05 + i) * 0.01) - 0.5) * wide * 1.4, y * HIGH, z];
      ink.trace(this.pens[i % this.pens.length], [at, [at[0] + 0.12, at[1] + 0.12, z]], 0.35 + 0.35 * Math.sin(time * 0.8 + i * 2.4));
    });
    ink.flush();
  }
}
