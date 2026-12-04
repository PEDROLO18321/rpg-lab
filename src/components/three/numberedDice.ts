import * as THREE from "three";

/**
 * Dados numerados da vitrine: cada face é uma placa de esmalte rebaixada numa
 * moldura de metal, com o número gravado por cima. Tudo procedural, sem assets.
 */

export type DieKind = "d20" | "d10" | "tens" | "units";

export interface DieModel {
  frame: THREE.BufferGeometry;
  enamel: THREE.BufferGeometry;
  numbers: THREE.BufferGeometry;
  /** Giro que põe cada valor de frente para a câmera, com o número em pé. */
  pose: Map<number, THREE.Quaternion>;
  /** Número e placa de um valor só, para acender a face sorteada. */
  lit: (value: number) => { number: THREE.BufferGeometry; plate: THREE.BufferGeometry };
}

/** Placa do dado. O número fica em pé na direção do primeiro vértice. */
interface Face { points: THREE.Vector3[]; value: number }

const PHI = (1 + Math.sqrt(5)) / 2;
const ICO = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0], [0, -1, PHI], [0, 1, PHI],
  [0, -1, -PHI], [0, 1, -PHI], [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
];
// Faces de 1 a 20 na ordem de um d20 de verdade: os lados opostos somam 21.
const D20 = [
  [2, 6, 3], [0, 1, 7], [2, 4, 11], [1, 9, 8], [6, 7, 8], [4, 9, 5], [2, 10, 6], [0, 11, 5], [3, 9, 4], [0, 10, 11],
  [3, 8, 9], [0, 7, 10], [3, 6, 8], [1, 5, 9], [6, 10, 7], [4, 5, 11], [2, 11, 10], [1, 8, 7], [2, 3, 4], [0, 5, 1],
];

function d20Faces(): Face[] {
  const v = ICO.map((p) => new THREE.Vector3(...p).normalize());
  return D20.map((f, i) => ({ points: f.map((k) => v[k]), value: i + 1 }));
}

/** Trapezoedro pentagonal: dez pipas, com os lados opostos somando 9. */
function d10Faces(): Face[] {
  const ring = Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5;
    return new THREE.Vector3(Math.cos(a), i % 2 ? -0.105 : 0.105, -Math.sin(a));
  });
  const faces: Face[] = [];
  [0, 6, 4, 2, 8].forEach((value, k) => {
    const at = (i: number) => ring[(2 * k + i) % 10];
    faces.push({ points: [new THREE.Vector3(0, 0.995, 0), at(0), at(1), at(2)], value });
    faces.push({ points: [new THREE.Vector3(0, -0.995, 0), at(7), at(6), at(5)], value: 9 - value });
  });
  return faces;
}

/** Encolhe o polígono para dentro, mantendo a distância `t` de cada lado. */
function inset(points: THREE.Vector3[], t: number): THREE.Vector3[] {
  return points.map((p, i) => {
    const a = points[(i + points.length - 1) % points.length].clone().sub(p).normalize();
    const b = points[(i + 1) % points.length].clone().sub(p).normalize();
    const mid = a.clone().add(b).normalize();
    return p.clone().addScaledVector(mid, t / a.cross(mid).length());
  });
}

class Builder {
  private pos: number[] = [];
  private nor: number[] = [];
  private uv: number[] = [];

  tri(p: THREE.Vector3[], n: THREE.Vector3[], uv: number[][] = [[0, 0], [0, 0], [0, 0]]) {
    // Ordem dos vértices corrigida pela normal, para quem chama não se preocupar.
    const out = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).dot(n[0]) > 0 ? [0, 1, 2] : [0, 2, 1];
    for (const i of out) {
      this.pos.push(...p[i].toArray());
      this.nor.push(...n[i].toArray());
      this.uv.push(...uv[i]);
    }
  }

  quad(p: THREE.Vector3[], n: THREE.Vector3[], uv?: number[][]) {
    for (const t of [[0, 1, 2], [0, 2, 3]]) this.tri(t.map((i) => p[i]), t.map((i) => n[i]), uv && t.map((i) => uv[i]));
  }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    return g;
  }
}

const COLS = 5;
const ROWS = 4;

export function makeDie(kind: DieKind): DieModel {
  const d20 = kind === "d20";
  const faces = d20 ? d20Faces() : d10Faces();
  const BEVEL = 0.028;
  const RIM = d20 ? 0.04 : 0.05;
  const DEPTH = 0.022;
  const LABEL = d20 ? 0.63 : 0.7;

  const frame = new Builder();
  const enamel = new Builder();
  const numbers = new Builder();
  const pose = new Map<number, THREE.Quaternion>();
  // Para arredondar as quinas: cada vértice e cada aresta lembra as placas que encosta.
  const key = (p: THREE.Vector3) => p.toArray().map((x) => Math.round(x * 1e3) + 0).join();
  const corners = new Map<string, { at: THREE.Vector3; p: THREE.Vector3; n: THREE.Vector3 }[]>();
  const edges = new Map<string, { p: [THREE.Vector3, THREE.Vector3]; n: THREE.Vector3 }>();

  faces.forEach(({ points, value }, f) => {
    const centre = points.reduce((s, p) => s.add(p), new THREE.Vector3()).divideScalar(points.length);
    const n = points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
    if (n.dot(centre) < 0) n.negate();

    const outer = inset(points, BEVEL);
    const inner = inset(points, BEVEL + RIM);
    const floor = inset(points, BEVEL + RIM + DEPTH).map((p) => p.addScaledVector(n, -DEPTH));
    const mid = centre.clone().addScaledVector(n, -DEPTH);

    points.forEach((p, i) => {
      const j = (i + 1) % points.length;
      frame.quad([outer[i], outer[j], inner[j], inner[i]], [n, n, n, n]);
      const toMid = mid.clone().sub(inner[i].clone().add(inner[j]).multiplyScalar(0.5)).normalize();
      const wall = n.clone().add(toMid).normalize();
      frame.quad([inner[i], inner[j], floor[j], floor[i]], [wall, wall, wall, wall]);
      // Esmalte levemente abaulado: o reflexo corre pela placa quando o dado gira.
      const dome = (q: THREE.Vector3) => n.clone().addScaledVector(q.clone().sub(mid).normalize(), 0.2).normalize();
      enamel.tri([mid, floor[i], floor[j]], [n, dome(floor[i]), dome(floor[j])]);

      corners.set(key(p), [...(corners.get(key(p)) ?? []), { at: p, p: outer[i], n }]);
      const q = points[j];
      const flip = key(p) > key(q);
      const id = flip ? key(q) + key(p) : key(p) + key(q);
      const side: [THREE.Vector3, THREE.Vector3] = flip ? [outer[j], outer[i]] : [outer[i], outer[j]];
      const other = edges.get(id);
      if (other) frame.quad([...side, other.p[1], other.p[0]], [n, n, other.n, other.n]);
      else edges.set(id, { p: side, n });
    });

    const up = points[0].clone().sub(centre).normalize();
    const right = up.clone().cross(n);
    const at = (x: number, y: number) =>
      mid.clone().addScaledVector(n, 0.004).addScaledVector(right, (x * LABEL) / 2).addScaledVector(up, (y * LABEL) / 2 - (d20 ? 0.03 : 0));
    const cell = (x: number, y: number) => [((f % COLS) + (x + 1) / 2) / COLS, 1 - (Math.floor(f / COLS) + (1 - y) / 2) / ROWS];
    const square = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    numbers.quad(square.map(([x, y]) => at(x, y)), [n, n, n, n], square.map(([x, y]) => cell(x, y)));

    pose.set(value, new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, n)).invert());
  });

  for (const around of corners.values()) {
    const out = around[0].at.clone().normalize();
    const tip = around.reduce((s, c) => s.add(c.p), new THREE.Vector3()).divideScalar(around.length).addScaledVector(out, 0.004);
    // Placas em volta da quina, em ordem de ângulo.
    const x = around[0].p.clone().sub(tip).projectOnPlane(out).normalize();
    const y = out.clone().cross(x);
    const angle = (p: THREE.Vector3) => Math.atan2(p.clone().sub(tip).dot(y), p.clone().sub(tip).dot(x));
    const sorted = [...around].sort((a, b) => angle(a.p) - angle(b.p));
    sorted.forEach((c, i) => {
      const d = sorted[(i + 1) % sorted.length];
      frame.tri([tip, c.p, d.p], [out, c.n, d.n]);
    });
  }

  const plates = enamel.build();
  const digits = numbers.build();
  const part = (g: THREE.BufferGeometry, f: number) => {
    const size = g.getAttribute("position").count / faces.length;
    const p = new THREE.BufferGeometry();
    for (const name of ["position", "normal", "uv"]) p.setAttribute(name, g.getAttribute(name));
    p.setDrawRange(f * size, size);
    return p;
  };
  return {
    frame: frame.build(), enamel: plates, numbers: digits, pose,
    lit: (value) => {
      const f = faces.findIndex((x) => x.value === value);
      return { number: part(digits, f), plate: part(plates, f) };
    },
  };
}

function label(kind: DieKind, value: number) {
  if (kind === "tens") return `${value}0`;
  if (kind === "d10" && value === 0) return "10";
  return String(value);
}

/** Números do dado em branco sobre preto, uma célula por face. */
export function makeNumberTexture(kind: DieKind, family: string): THREE.CanvasTexture {
  const CELL = 256;
  const canvas = document.createElement("canvas");
  canvas.width = CELL * COLS;
  canvas.height = CELL * ROWS;
  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;

  const draw = () => {
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#fff";
    ctx.textAlign = "center";
    (kind === "d20" ? d20Faces() : d10Faces()).forEach(({ value }, f) => {
      const text = label(kind, value);
      // Traço embaixo do 6 e do 9, como nos dados de verdade.
      const mark = text === "6" || text === "9";
      ctx.font = `700 ${text.length > 1 || mark ? 150 : 176}px ${family}`;
      const m = ctx.measureText(text);
      const cx = ((f % COLS) + 0.5) * CELL;
      const cy = (Math.floor(f / COLS) + 0.5) * CELL - (mark ? 14 : 0);
      const half = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      ctx.fillText(text, cx, cy + half);
      if (mark) ctx.fillRect(cx - 34, cy + half + 14, 68, 11);
    });
    texture.needsUpdate = true;
  };
  draw();
  // A fonte do site pode ainda não ter chegado: redesenha quando chegar.
  document.fonts.load(`700 150px ${family}`, "0123456789").then(draw, () => {});
  return texture;
}
