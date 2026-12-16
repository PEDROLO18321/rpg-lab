// A tinta da batalha, toda na placa de vídeo. Primeiro os corpos: não têm cor de
// preenchimento, só uma luz fina na borda e anéis leves, e servem para esconder o
// que está atrás. Depois a linha do contorno, por cima de cada corpo.
import type { Forms, Loft, Skin } from "./forms";
import { add, clamp, cross, norm, size, sub, times, type V3 } from "./space";

/** Cor e grossura do traço, em pixels. */
export interface Pen { rgb: [number, number, number]; width: number }
/** Câmera que gira em volta da cena. `unit` é quantos pixels vale uma medida do mundo. */
export interface Camera { w: number; h: number; unit: number; far: number; center: V3; yaw: number; pitch: number }

const BODY_VERTEX = `#version 300 es
layout(location=0) in vec3 at; layout(location=1) in vec4 look; layout(location=2) in vec4 color;
out vec4 v; out vec4 tint;
void main() { gl_Position = vec4(at, 1); v = look; tint = color; }`;
// look: quanto a face olha para a câmera, posição em volta, posição ao longo, força da borda.
const BODY_FRAGMENT = `#version 300 es
precision highp float;
in vec4 v; in vec4 tint; out vec4 ink;
void main() {
  vec2 wide = fwidth(v.yz);
  vec2 line = 1.0 - smoothstep(vec2(0.0), wide * 1.3, abs(fract(v.yz - 0.5) - 0.5));
  line *= 1.0 - smoothstep(0.12, 0.4, wide);
  float rim = pow(1.0 - clamp(abs(v.x), 0.0, 1.0), 2.5) * v.w;
  float a = (rim * 0.34 + line.y * 0.2 + line.x * 0.09) * tint.a;
  ink = vec4(tint.rgb * a, a);
}`;
// Cada trecho do contorno é uma cápsula: risco liso, pontas redondas e um brilho leve em volta.
const LINE_VERTEX = `#version 300 es
layout(location=0) in vec4 at; layout(location=1) in vec4 box; layout(location=2) in vec4 color;
uniform vec2 view;
out vec2 spot; flat out vec2 shape; out vec4 tint;
void main() {
  vec2 corner = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  float reach = box.w * 0.5 + 5.0;
  spot = corner * vec2(box.z * 0.5 + reach, reach); shape = box.zw * 0.5; tint = color;
  vec2 pos = at.xy + vec2(spot.x * box.x - spot.y * box.y, spot.x * box.y + spot.y * box.x);
  gl_Position = vec4(pos.x / view.x * 2.0 - 1.0, 1.0 - pos.y / view.y * 2.0, at.z + at.w * clamp(spot.x / box.z, -0.5, 0.5), 1);
}`;
const LINE_FRAGMENT = `#version 300 es
precision highp float;
in vec2 spot; flat in vec2 shape; in vec4 tint; uniform float soft; out vec4 ink;
void main() {
  float away = length(vec2(max(abs(spot.x) - shape.x, 0.0), spot.y)) - shape.y;
  float core = 1.0 - smoothstep(-soft, soft, away), halo = clamp(1.0 - away / 5.0, 0.0, 1.0);
  float a = max(core, halo * halo * 0.2) * tint.a;
  ink = vec4(mix(tint.rgb, vec3(1), core * 0.15) * a, a);
}`;

const circle = (n: number) => times(n + 1, (i) => [Math.cos((i / n) * Math.PI * 2), Math.sin((i / n) * Math.PI * 2)] as const);
/** Lados de cada anel: peça miúda não precisa de tantos. */
const ROUND = circle(10), COARSE = circle(5);
/** Por vértice: x, y, fundo; face, volta, comprimento, borda; r, g, b, opacidade. */
const VERTEX = 11;
/** Por trecho de linha: x, y, fundo, quanto o fundo muda; cosseno, seno, comprimento, grossura; r, g, b, opacidade. */
const STROKE = 12;
const MAX_VERTICES = 60000;
const MAX_STROKES = 20000;
/** Distância entre os anéis desenhados nos corpos, nas medidas do mundo. */
const RING_GAP = 5.5;

/** O que está longe da câmera escurece. */
const fog = (distance: number) => clamp(1.75 - distance * 0.85, 0.3, 1);

type Spot = [x: number, y: number, depth: number, scale: number, shade: number];

/** Mais leve que Math.hypot, que pesa quando roda milhares de vezes por quadro. */
const size2 = (x: number, y: number) => Math.sqrt(x * x + y * y);

/** Arredonda uma linha facetada passando pelos mesmos pontos; quina de verdade continua quina. */
function smooth(line: Spot[]): Spot[] {
  const path = line.filter((s, i) => !i || size2(s[0] - line[i - 1][0], s[1] - line[i - 1][1]) > 0.5);
  const ways = path.slice(1).map((s, i) => { const x = s[0] - path[i][0], y = s[1] - path[i][1], len = size2(x, y); return [x / len, y / len, len] as const; });
  const bend = (i: number) => (i > 0 && i < ways.length ? ways[i - 1][0] * ways[i][0] + ways[i - 1][1] * ways[i][1] : 1);
  /** Para onde a curva aponta no ponto `i`, vista do trecho `k`. */
  const aim = (i: number, k: number) => {
    const turn = bend(i), [x, y] = ways[k];
    if (i === 0 || i === ways.length || turn < 0.3) return [x, y];
    const sx = ways[i - 1][0] + ways[i][0], sy = ways[i - 1][1] + ways[i][1], n = size2(sx, sy);
    return [sx / n, sy / n];
  };
  const out = path.slice(0, 1);
  ways.forEach(([, , len], k) => {
    const a = path[k], b = path[k + 1];
    const steps = len < 5 || (bend(k) > 0.995 && bend(k + 1) > 0.995) ? 1 : 4;
    const [ux, uy] = aim(k, k), [vx, vy] = aim(k + 1, k);
    for (let j = 1; j < steps; j++) {
      const t = j / steps, q = 1 - t, h = t * q * q * len, g = t * t * q * len, m = t * t * (3 - 2 * t), n = 1 - m;
      out.push([a[0] * n + b[0] * m + ux * h - vx * g, a[1] * n + b[1] * m + uy * h - vy * g, a[2] * q + b[2] * t, a[3] * q + b[3] * t, a[4] * q + b[4] * t]);
    }
    out.push(b);
  });
  return out;
}

export class Ink {
  private readonly gl: WebGL2RenderingContext | null;
  private bodies: WebGLProgram | null = null;
  private lines: WebGLProgram | null = null;
  private bodyState: WebGLVertexArrayObject | null = null;
  private lineState: WebGLVertexArrayObject | null = null;
  private vertexBuffer: WebGLBuffer | null = null;
  private indexBuffer: WebGLBuffer | null = null;
  private strokeBuffer: WebGLBuffer | null = null;
  private readonly vertices = new Float32Array(MAX_VERTICES * VERTEX);
  private readonly indices = new Uint16Array(MAX_VERTICES * 6);
  private readonly strokes = new Float32Array(MAX_STROKES * STROKE);
  private vertexCount = 0;
  private indexCount = 0;
  private strokeCount = 0;
  private cam: Camera = { w: 1, h: 1, unit: 1, far: 1, center: [0, 0, 0], yaw: 0, pitch: 0 };
  private turn = [1, 0, 1, 0];
  private eye: V3 = [0, 0, 1];

  constructor(private readonly canvas: HTMLCanvasElement) {
    // Sem placa de vídeo disponível, o fundo fica só preto e a página segue normal.
    const gl = (this.gl = canvas.getContext("webgl2", { antialias: true }));
    if (!gl) return;
    const build = (sources: [string, string]) => {
      const program = gl.createProgram();
      sources.forEach((source, i) => {
        const shader = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      });
      gl.linkProgram(program);
      return program;
    };
    const layout = (sizes: number[], stride: number, each: number) => {
      let offset = 0;
      sizes.forEach((n, i) => {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, offset * 4);
        gl.vertexAttribDivisor(i, each);
        offset += n;
      });
    };
    this.bodies = build([BODY_VERTEX, BODY_FRAGMENT]);
    this.lines = build([LINE_VERTEX, LINE_FRAGMENT]);

    this.bodyState = gl.createVertexArray();
    gl.bindVertexArray(this.bodyState);
    gl.bindBuffer(gl.ARRAY_BUFFER, (this.vertexBuffer = gl.createBuffer()));
    gl.bufferData(gl.ARRAY_BUFFER, this.vertices.byteLength, gl.DYNAMIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, (this.indexBuffer = gl.createBuffer()));
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this.indices.byteLength, gl.DYNAMIC_DRAW);
    layout([3, 4, 4], VERTEX, 0);

    this.lineState = gl.createVertexArray();
    gl.bindVertexArray(this.lineState);
    gl.bindBuffer(gl.ARRAY_BUFFER, (this.strokeBuffer = gl.createBuffer()));
    gl.bufferData(gl.ARRAY_BUFFER, this.strokes.byteLength, gl.DYNAMIC_DRAW);
    layout([4, 4, 4], STROKE, 1);

    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    // Fica a cor mais forte: emendas e cruzamentos da linha não acendem mais que o resto.
    gl.blendEquation(gl.MAX);
  }

  resize(scale: number) {
    const { gl, lines, canvas } = this;
    if (!gl || !lines) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(lines);
    gl.uniform2f(gl.getUniformLocation(lines, "view"), canvas.width / scale, canvas.height / scale);
    gl.uniform1f(gl.getUniformLocation(lines, "soft"), 0.6 / scale);
  }

  pen(color: string, width: number): Pen {
    const n = parseInt(color.slice(1), 16);
    return { rgb: [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255], width };
  }

  begin(cam: Camera) {
    this.vertexCount = this.indexCount = this.strokeCount = 0;
    this.cam = cam;
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    this.turn = [cy, sy, cp, sp];
    this.eye = add(cam.center, [-sy * cp, sp, cy * cp], cam.far);
  }

  /** Do mundo para a tela. `lift` aproxima um pouco, para o traço não sumir dentro do próprio corpo. */
  private spot(p: V3, lift = 0): Spot {
    const { w, h, unit, far, center } = this.cam, [cy, sy, cp, sp] = this.turn;
    const x = p[0] - center[0], y = p[1] - center[1], z = p[2] - center[2];
    const rx = x * cy + z * sy, rz = z * cy - x * sy;
    const ry = y * cp - rz * sp, away = Math.max(1, far - (rz * cp + y * sp));
    const scale = far / away, near = far * 0.2;
    return [w / 2 + rx * unit * scale, h / 2 - ry * unit * scale, 1 - (2 * near) / Math.max(near, away - lift), scale, fog(away / far)];
  }

  // ── Corpos ─────────────────────────────────────────────────────────────────

  // Roda para cada vértice de cada quadro: recebe números soltos para não criar listas.
  private vertex(px: number, py: number, pz: number, nx: number, ny: number, nz: number, around: number, along: number, rim: number, { rgb }: Pen) {
    const { vertices, cam, turn, eye } = this, { center, far } = cam;
    const x = px - center[0], y = py - center[1], z = pz - center[2];
    const rx = x * turn[0] + z * turn[1], rz = z * turn[0] - x * turn[1];
    const away = Math.max(1, far - (rz * turn[2] + y * turn[3])), near = far * 0.2;
    const zoom = (far / away) * cam.unit * 2;
    const ex = eye[0] - px, ey = eye[1] - py, ez = eye[2] - pz;
    let o = this.vertexCount++ * VERTEX;
    vertices[o++] = (rx * zoom) / cam.w; vertices[o++] = ((y * turn[2] - rz * turn[3]) * zoom) / cam.h; vertices[o++] = 1 - (2 * near) / Math.max(near, away);
    vertices[o++] = (nx * ex + ny * ey + nz * ez) / Math.sqrt((ex * ex + ey * ey + ez * ez) * (nx * nx + ny * ny + nz * nz) || 1);
    vertices[o++] = around; vertices[o++] = along; vertices[o++] = rim;
    vertices[o++] = rgb[0]; vertices[o++] = rgb[1]; vertices[o++] = rgb[2]; vertices[o] = fog(away / far);
  }

  private weave(start: number, rows: number, cols: number) {
    const { indices } = this;
    let o = this.indexCount;
    for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
      const a = start + i * cols + j, b = a + cols;
      indices[o++] = a; indices[o++] = b; indices[o++] = a + 1;
      indices[o++] = a + 1; indices[o++] = b; indices[o++] = b + 1;
    }
    this.indexCount = o;
  }

  private solid({ c, e1, e2, r1, r2, plain }: Loft, pen: Pen) {
    const start = this.vertexCount, angles = plain ? COARSE : ROUND, sides = angles.length - 1;
    if (start + c.length * (sides + 1) > MAX_VERTICES) return;
    let along = 0;
    for (let i = 0; i < c.length; i++) {
      const p = c[i], f = e1[i], g = e2[i], a = r1[i], b = r2[i];
      if (i) along += size(sub(p, c[i - 1])) / RING_GAP;
      for (let j = 0; j <= sides; j++) {
        const cos = angles[j][0], sin = angles[j][1], x = cos * a, y = sin * b, m = cos / a, n = sin / b;
        this.vertex(
          p[0] + f[0] * x + g[0] * y, p[1] + f[1] * x + g[1] * y, p[2] + f[2] * x + g[2] * y,
          f[0] * m + g[0] * n, f[1] * m + g[1] * n, f[2] * m + g[2] * n, (j / sides) * 6, along, 1, pen,
        );
      }
    }
    this.weave(start, c.length, sides + 1);
  }

  private cloth({ grid }: Skin, pen: Pen) {
    const start = this.vertexCount, rows = grid.length, cols = grid[0].length;
    if (start + rows * cols > MAX_VERTICES) return;
    grid.forEach((row, i) => row.forEach((p, j) => {
      const across = sub(row[Math.min(cols - 1, j + 1)], row[Math.max(0, j - 1)]);
      const down = sub(grid[Math.min(rows - 1, i + 1)][j], grid[Math.max(0, i - 1)][j]);
      const n = cross(across, down);
      this.vertex(p[0], p[1], p[2], n[0], n[1], n[2], i / 2, j, 0.7, pen);
    }));
    this.weave(start, rows, cols);
  }

  // ── Linha ──────────────────────────────────────────────────────────────────

  /** Uma linha contínua por pontos do mundo. */
  trace({ rgb, width }: Pen, points: V3[], alpha = 1, thin = false, round = false) {
    const line = points.map((p) => this.spot(p, 3)), spots = round ? smooth(line) : line, { strokes } = this;
    for (let i = 1; i < spots.length && this.strokeCount < MAX_STROKES; i++) {
      const [ax, ay, az, scale, shade] = spots[i - 1], [bx, by, bz] = spots[i];
      const len = Math.sqrt((bx - ax) ** 2 + (by - ay) ** 2);
      if (len < 0.01) continue;
      let o = this.strokeCount++ * STROKE;
      strokes[o++] = (ax + bx) / 2; strokes[o++] = (ay + by) / 2; strokes[o++] = (az + bz) / 2; strokes[o++] = bz - az;
      strokes[o++] = (bx - ax) / len; strokes[o++] = (by - ay) / len; strokes[o++] = len; strokes[o++] = width * scale * (thin ? 0.55 : 1);
      strokes[o++] = rgb[0]; strokes[o++] = rgb[1]; strokes[o++] = rgb[2]; strokes[o] = alpha * shade * (thin ? 0.75 : 1);
    }
  }

  /** O contorno de um corpo roliço: os dois lados que a câmera vê de raspão. */
  private outline({ c, t, e1, e2, r1, r2, open, plain }: Loft, pen: Pen) {
    const left: V3[] = [], right: V3[] = [];
    // Afasta a linha meia grossura para fora, para ela não morder a forma.
    const out = plain ? 0 : (pen.width * 0.5) / this.cam.unit;
    let side: V3 = [0, 1, 0];
    c.forEach((center, i) => {
      const s = cross(t[i], norm(sub(this.eye, center)));
      if (size(s) > 0.15) side = norm(s);
      const a = r1[i] * r1[i] * (e1[i][0] * side[0] + e1[i][1] * side[1] + e1[i][2] * side[2]);
      const b = r2[i] * r2[i] * (e2[i][0] * side[0] + e2[i][1] * side[1] + e2[i][2] * side[2]);
      const l = Math.sqrt((a / r1[i]) ** 2 + (b / r2[i]) ** 2) || 1;
      const edge: V3 = add([e1[i][0] * a / l, e1[i][1] * a / l, e1[i][2] * a / l], e2[i], b / l);
      const far = 1 + out / Math.max(0.2, size(edge));
      left.push(add(center, edge, far));
      right.push(add(center, edge, -far));
    });
    if (!open) return this.trace(pen, [...left, ...right.reverse(), left[0]], 1, plain, !plain);
    this.trace(pen, left, 1, plain, !plain);
    this.trace(pen, right, 1, plain, !plain);
    const n = c.length - 1;
    this.trace(pen, ROUND.map(([cos, sin]) => add(add(c[n], e1[n], cos * r1[n]), e2[n], sin * r2[n])), 1, plain, true);
  }

  draw({ lofts, skins, lines }: Forms, pen: Pen) {
    lofts.forEach((l) => { this.solid(l, pen); this.outline(l, pen); });
    skins.forEach((s) => { this.cloth(s, pen); s.edges.forEach((e) => this.trace(pen, e)); });
    lines.forEach((l) => this.trace(pen, l.points, l.alpha, l.thin));
  }

  flush() {
    const { gl } = this;
    if (!gl) return;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(this.bodies);
    gl.bindVertexArray(this.bodyState);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.vertices, 0, this.vertexCount * VERTEX);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
    gl.bufferSubData(gl.ELEMENT_ARRAY_BUFFER, 0, this.indices, 0, this.indexCount);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.drawElements(gl.TRIANGLES, this.indexCount, gl.UNSIGNED_SHORT, 0);

    gl.useProgram(this.lines);
    gl.bindVertexArray(this.lineState);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.strokeBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.strokes, 0, this.strokeCount * STROKE);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.strokeCount);
    gl.depthMask(true);
  }
}
