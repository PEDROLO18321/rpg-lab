// Contorno dos dados de RPG vistos de frente, num quadro de 800×800, no mesmo traço
// fino: fundo do início e da entrada, enfeites da rolagem e balão de espera.
// `rings` põe o dado dentro de dois círculos; `dotted` acrescenta o anel pontilhado
// do topo. Todo traço tem pathLength=1, para o CSS poder "desenhar" a linha.

export type Die = "d4" | "d6" | "d8" | "d10" | "d12" | "d20";
type P = readonly [number, number];

const at = (deg: number, r: number): P => {
  const a = (deg * Math.PI) / 180;
  return [400 + r * Math.cos(a), 400 + r * Math.sin(a)];
};
const ring = (n: number, r: number, from = -90) => Array.from({ length: n }, (_, i) => at(from + (360 / n) * i, r));
const C: P = [400, 400];

interface Shape { outline: P[]; inner?: P[]; edges: (readonly [P, P])[] }

const SHAPES: Record<Die, () => Shape> = {
  // Hexágono e um triângulo pequeno no meio; cada ponta liga a três vértices.
  d20: () => {
    const hex = ring(6, 300);
    const tri = ring(3, 150);
    return { outline: hex, inner: tri, edges: tri.flatMap((t, j) => [-1, 0, 1].map((d) => [t, hex[(2 * j + d + 6) % 6]] as const)) };
  },
  // Hexágono com o triângulo ligando vértices alternados (octaedro pela ponta).
  d8: () => {
    const hex = ring(6, 300);
    return { outline: hex, inner: [hex[0], hex[2], hex[4]], edges: [] };
  },
  // Cubo em perspectiva: hexágono e um "Y" partindo do centro.
  d6: () => {
    const hex = ring(6, 290);
    return { outline: hex, edges: [[C, hex[1]], [C, hex[3]], [C, hex[5]]] };
  },
  // Triângulo com as três arestas descendo de um ponto um pouco abaixo do centro.
  d4: () => {
    const tri = ring(3, 310);
    const top: P = [400, 440];
    return { outline: tri, edges: tri.map((v) => [top, v] as const) };
  },
  // Pentágono no meio, decágono por fora e os raios entre eles.
  d12: () => {
    const outer = ring(10, 300);
    const inner = ring(5, 160);
    return { outline: outer, inner, edges: inner.map((v, j) => [v, outer[2 * j]] as const) };
  },
  // Losango alto com o ziguezague do meio e as arestas que sobem até a ponta.
  d10: () => {
    const top: P = [400, 90];
    const bottom: P = [400, 710];
    const left: P = [110, 410];
    const right: P = [690, 410];
    const mid: P[] = [[245, 470], [400, 430], [555, 470]];
    return {
      outline: [top, right, bottom, left],
      edges: [[left, mid[0]], [mid[0], mid[1]], [mid[1], mid[2]], [mid[2], right], [mid[0], bottom], [mid[2], bottom], ...mid.map((m) => [top, m] as const)],
    };
  },
};

const pts = (p: P[]) => p.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** x, y, width e height posicionam o desenho dentro de outro SVG. */
export function DieOutline({ die = "d20", className, rings = false, dotted = false, ...box }: { die?: Die; className?: string; rings?: boolean; dotted?: boolean; x?: number; y?: number; width?: number; height?: number }) {
  const s = SHAPES[die]();
  return (
    <svg className={className} {...box} viewBox="0 0 800 800" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden>
      {rings && (
        <g className="die-rings">
          <circle cx="400" cy="400" r="388" strokeWidth="1" pathLength={1} />
          {dotted && <circle cx="400" cy="400" r="372" strokeWidth="0.6" strokeDasharray="2 10" />}
          <circle cx="400" cy="400" r="330" strokeWidth="0.6" pathLength={1} />
        </g>
      )}
      <g className="d20-spin">
        <polygon points={pts(s.outline)} strokeWidth="1.2" pathLength={1} />
        {s.inner && <polygon points={pts(s.inner)} strokeWidth="1.2" pathLength={1} />}
        {s.edges.map(([a, b], i) => <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} strokeWidth="0.8" pathLength={1} />)}
      </g>
    </svg>
  );
}
