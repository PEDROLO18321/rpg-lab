// Fundo das telas de criação: a bancada de quem monta um personagem. De um lado, um
// mostrador com os dados de RPG em linhas finas, que se trocam um pelo outro; do outro,
// um gráfico de atributos que vai mudando de forma. Tudo na cor do sistema.
import { DICE, type Solid } from "./dice";

const TAU = Math.PI * 2;
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const ease = (k: number) => { const x = Math.min(1, Math.max(0, k)); return x * x * (3 - 2 * x); };

const FACES = [4, 6, 8, 10, 12, 20];
/** Segundos com cada dado, e quanto dura a troca. */
const STAY = 11;
const SWAP = 1.6;

export class CreationScene {
  private readonly ctx: CanvasRenderingContext2D;
  private w = 1;
  private h = 1;
  private time = STAY * 5 + 3; // começa no d20, o dado mais conhecido
  private pointer: readonly [number, number] = [0, 0];
  private lean = [0, 0];

  constructor(private readonly canvas: HTMLCanvasElement, private readonly color: string) {
    this.ctx = canvas.getContext("2d")!;
  }

  resize(w: number, h: number) {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * scale);
    this.canvas.height = Math.round(h * scale);
    this.ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }

  point(x: number, y: number) { this.pointer = [x, y]; }

  step(dt: number) {
    this.time += dt;
    this.lean = this.lean.map((v, k) => v + (this.pointer[k] - v) * Math.min(1, dt * 2));
  }

  private stroke(alpha: number, width = 1) {
    this.ctx.globalAlpha = alpha;
    this.ctx.lineWidth = width;
    this.ctx.stroke();
  }

  private ring(x: number, y: number, r: number, alpha: number, dash: number[] = [], shift = 0) {
    const { ctx } = this;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.setLineDash(dash);
    ctx.lineDashOffset = shift;
    this.stroke(alpha);
    ctx.setLineDash([]);
  }

  private ticks(x: number, y: number, r: number, n: number, every: number, turn: number, alpha: number) {
    const { ctx } = this;
    for (const big of [false, true]) {
      ctx.beginPath();
      for (const i of range(n)) {
        if ((i % every === 0) !== big) continue;
        const a = (i / n) * TAU + turn, out = r + (big ? 12 : 6);
        ctx.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
        ctx.lineTo(x + Math.cos(a) * out, y + Math.sin(a) * out);
      }
      this.stroke(big ? alpha : alpha * 0.55);
    }
  }

  /** Dado em linhas, com as arestas de trás mais fracas. `drawn` vai de 0 a 1 enquanto ele é traçado. */
  private die({ points, edges }: Solid, x: number, y: number, r: number, turn: number, tilt: number, drawn: number, alpha: number, dots: boolean) {
    const { ctx } = this;
    const [ct, st, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
    const at = points.map(([a, b, c]) => {
      const u = a * ct + c * st, v = c * ct - a * st, t = b * cp - v * sp, d = b * sp + v * cp, k = 3.4 / (3.4 - d);
      return [x + u * r * k, y - t * r * k, d] as const;
    });
    edges.forEach(([i, j], n) => {
      const k = ease(drawn * 1.8 - (n / edges.length) * 0.8);
      if (k <= 0) return;
      const a = at[i], b = at[j], depth = (a[2] + b[2]) / 2;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k);
      this.stroke(alpha * (0.5 + depth * 0.45), depth > 0 ? 1.4 : 1);
    });
    if (!dots) return;
    for (const [px, py, d] of at) {
      ctx.beginPath();
      ctx.arc(px, py, 2.2, 0, TAU);
      ctx.globalAlpha = alpha * drawn * (0.55 + d * 0.45);
      ctx.fill();
    }
  }

  /** Mostrador do dado: anéis com marcas, números em volta e o sólido no centro. */
  private dial(x: number, y: number, r: number) {
    const { ctx, time } = this, turn = time * 0.035;
    this.ring(x, y, r, 0.5);
    this.ring(x, y, r * 0.84, 0.28, [2, 9], -time * 6);
    this.ring(x, y, r * 0.62, 0.22);
    this.ticks(x, y, r, 120, 6, turn, 0.6);

    const cycle = time / STAY, now = Math.floor(cycle) % DICE.length, into = (cycle % 1) * STAY;
    const entry = ease(into / SWAP), exit = ease((into - STAY + SWAP * 0.6) / (SWAP * 0.6));
    const alpha = 1 - exit;

    // Só os números que o dado da vez tem ficam acesos.
    ctx.font = "600 12px ui-monospace, Consolas, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const i of range(20)) {
      const a = (i / 20) * TAU + turn - Math.PI / 2;
      ctx.globalAlpha = i < FACES[now] ? 0.25 + 0.5 * entry * alpha : 0.2;
      ctx.fillText(String(i + 1), x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92);
    }
    // Ponteiro que percorre o anel de dentro.
    const hand = time * 0.22;
    ctx.beginPath();
    ctx.arc(x, y, r * 0.62, hand, hand + 0.9);
    this.stroke(0.9, 2);

    const tilt = 0.42 + Math.sin(time * 0.23) * 0.2 - this.lean[1] * 0.25;
    this.die(DICE[now], x, y, r * 0.46 * (0.94 + 0.06 * entry), time * 0.28 + this.lean[0] * 0.5, tilt, entry, alpha, true);
  }

  /** Gráfico de atributos: seis eixos, e uma forma que passeia entre combinações. */
  private radar(x: number, y: number, r: number) {
    const { ctx, time } = this;
    const spoke = (i: number, k: number) => [x + Math.cos((i / 6) * TAU - Math.PI / 2) * r * k, y + Math.sin((i / 6) * TAU - Math.PI / 2) * r * k] as const;
    const loop = (k: (i: number) => number) => {
      ctx.beginPath();
      range(6).forEach((i) => { const [px, py] = spoke(i, k(i)); if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py); });
      ctx.closePath();
    };
    for (const k of [0.25, 0.5, 0.75, 1]) { loop(() => k); this.stroke(k === 1 ? 0.45 : 0.18); }
    ctx.beginPath();
    for (const i of range(6)) { ctx.moveTo(x, y); ctx.lineTo(...spoke(i, 1)); }
    this.stroke(0.18);
    this.ring(x, y, r * 1.14, 0.22, [1, 7], time * 4);
    this.ticks(x, y, r * 1.14, 72, 12, -time * 0.03, 0.4);

    const value = (i: number) => 0.6 + 0.2 * Math.sin(time * 0.31 + i * 2.1) + 0.14 * Math.sin(time * 0.19 + i * 4.7);
    loop(value);
    ctx.globalAlpha = 0.07;
    ctx.fill();
    this.stroke(0.85, 1.5);
    for (const i of range(6)) {
      ctx.beginPath();
      ctx.arc(...spoke(i, value(i)), 3, 0, TAU);
      ctx.globalAlpha = 0.95;
      ctx.fill();
    }
  }

  draw() {
    const { ctx, w, h, time, lean } = this;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = ctx.fillStyle = this.color;
    const dx = lean[0] * 14, dy = lean[1] * 10, narrow = w < 900;

    // Dados pequenos ao longe, em deriva lenta.
    range(narrow ? 4 : 8).forEach((i) => {
      const deep = 0.5 + ((i * 37) % 10) / 20;
      const x = (((i * 0.618 + 0.09 + time * 0.0016 * deep) % 1.1) - 0.05) * w - dx * deep;
      const y = h * (0.12 + ((i * 0.29) % 0.8)) + Math.sin(time * 0.2 + i * 2) * 14 - dy * deep;
      this.die(DICE[(i * 5 + 1) % DICE.length], x, y, 16 + deep * 20, time * 0.2 + i, 0.5 + i, 1, 0.3 * deep, false);
    });

    const r = Math.min(w * (narrow ? 0.46 : 0.25), h * 0.42);
    this.dial(w * (narrow ? 0.86 : 0.9) + dx, h * (narrow ? 0.3 : 0.46) + dy, r);
    this.radar(w * (narrow ? 0.1 : 0.07) + dx * 0.6, h * 0.74 + dy * 0.6, r * 0.62);
    ctx.globalAlpha = 1;
  }
}
