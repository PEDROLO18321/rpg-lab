import type { ReactNode } from "react";
import { DieOutline } from "./DieOutline";

// Emblema do fundo das páginas internas: um anel de astrolábio girando devagar e, no
// centro, um símbolo do tema, no mesmo traço fino dos dados do início. Desenhos
// próprios e genéricos; nenhum símbolo oficial de editora. Todo traço tem
// pathLength=1, para o CSS desenhá-lo ao abrir (backdrop.css, .pe).

export type EmblemTheme = "fantasia" | "epica" | "horror" | "ordem" | "cyber" | "espaco" | "mapa" | "oraculo" | "salao";

const rad = (d: number) => (d * Math.PI) / 180;
const pt = (deg: number, r: number) => [400 + r * Math.cos(rad(deg)), 400 + r * Math.sin(rad(deg))] as const;
const L = { pathLength: 1 } as const;

/** Anel externo com marcações: curtas a cada 5°, longas a cada 30°. */
function Frame() {
  return (
    <>
      <circle cx="400" cy="400" r="392" strokeWidth="1" {...L} />
      <g className="pe-spin">
        {Array.from({ length: 72 }, (_, i) => {
          const long = i % 6 === 0;
          const [x1, y1] = pt(i * 5, long ? 352 : 362);
          const [x2, y2] = pt(i * 5, 374);
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={long ? 1.2 : 0.7} {...L} />;
        })}
      </g>
      <circle cx="400" cy="400" r="336" strokeWidth="0.7" {...L} />
    </>
  );
}

const star = (n: number, outer: number, inner: number, from = -90) =>
  Array.from({ length: n * 2 }, (_, i) => pt(from + (180 / n) * i, i % 2 ? inner : outer)).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

const poly = (n: number, r: number, from = -90) =>
  Array.from({ length: n }, (_, i) => pt(from + (360 / n) * i, r)).map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Trilhas do chip: saem dos lados do hexágono e dobram em ângulo. */
const TRACES: { d: string; end: [number, number] }[] = [
  { d: "M400 270 L400 170 L470 120", end: [470, 120] },
  { d: "M513 335 L600 285 L600 190", end: [600, 190] },
  { d: "M513 465 L620 465 L660 520", end: [660, 520] },
  { d: "M400 530 L400 620 L330 660", end: [330, 660] },
  { d: "M287 465 L200 515 L200 610", end: [200, 610] },
  { d: "M287 335 L180 335 L140 280", end: [140, 280] },
];

const CENTER: Record<EmblemTheme, () => ReactNode> = {
  // Escudo com duas espadas cruzadas atrás.
  fantasia: () => (
    <>
      {[[-1, 1], [1, 1]].map(([sx], i) => (
        <g key={i} transform={`rotate(${sx * 38} 400 400)`}>
          <line x1="400" y1="130" x2="400" y2="640" strokeWidth="1.2" {...L} />
          <line x1="360" y1="560" x2="440" y2="560" strokeWidth="1.2" {...L} />
          <circle cx="400" cy="655" r="14" strokeWidth="1" {...L} />
        </g>
      ))}
      <path d="M400 250 L512 286 L504 420 Q488 510 400 556 Q312 510 296 420 L288 286 Z" strokeWidth="1.4" {...L} />
      <path d="M400 290 L478 316 L472 418 Q460 484 400 518 Q340 484 328 418 L322 316 Z" strokeWidth="0.8" {...L} />
    </>
  ),
  // Estrela de oito pontas sobre um círculo, como uma rosa de magia.
  epica: () => (
    <>
      <circle cx="400" cy="400" r="250" strokeWidth="0.8" strokeDasharray="0.004 0.012" {...L} />
      <polygon points={star(8, 280, 120)} strokeWidth="1.3" {...L} />
      <polygon points={star(8, 190, 80, -67.5)} strokeWidth="0.8" {...L} />
      <circle cx="400" cy="400" r="58" strokeWidth="1.2" {...L} />
    </>
  ),
  // Olho de pálpebras longas, pupila em fenda e raios finos em volta.
  horror: () => (
    <>
      <path d="M130 400 Q400 150 670 400 Q400 650 130 400 Z" strokeWidth="1.4" {...L} />
      <circle cx="400" cy="400" r="104" strokeWidth="1.1" {...L} />
      <ellipse cx="400" cy="400" rx="20" ry="84" strokeWidth="1.2" {...L} />
      {Array.from({ length: 11 }, (_, i) => {
        const [x1, y1] = pt(200 + i * 14, 300);
        const [x2, y2] = pt(200 + i * 14, 330);
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="0.8" {...L} />;
      })}
    </>
  ),
  // Lupa sobre uma impressão digital: investigação.
  ordem: () => (
    <>
      {[40, 72, 104, 136].map((r, i) => (
        <path key={r} d={`M${370 - r} ${372 + i * 4} A${r} ${r * 1.15} 0 0 1 ${370 + r} ${372 - i * 4}`} strokeWidth="0.8" {...L} />
      ))}
      <circle cx="370" cy="370" r="170" strokeWidth="1.4" {...L} />
      <circle cx="370" cy="370" r="186" strokeWidth="0.7" {...L} />
      <path d="M498 510 L620 632 L650 602 L528 480" strokeWidth="1.3" strokeLinejoin="round" {...L} />
    </>
  ),
  // Chip hexagonal com trilhas de circuito terminando em vias.
  cyber: () => (
    <>
      <polygon points={poly(6, 130)} strokeWidth="1.4" {...L} />
      <rect x="350" y="350" width="100" height="100" strokeWidth="1" {...L} />
      {TRACES.map(({ d, end: [x, y] }, i) => (
        <g key={i}>
          <path d={d} strokeWidth="1" strokeLinejoin="round" {...L} />
          <circle cx={x} cy={y} r="9" strokeWidth="1" {...L} />
        </g>
      ))}
    </>
  ),
  // Planeta com anel inclinado, duas órbitas e uma lua.
  espaco: () => (
    <>
      <ellipse cx="400" cy="400" rx="300" ry="120" transform="rotate(-18 400 400)" strokeWidth="0.7" strokeDasharray="0.004 0.01" {...L} />
      <ellipse cx="400" cy="400" rx="250" ry="250" strokeWidth="0.6" strokeDasharray="0.003 0.012" {...L} />
      <circle cx="400" cy="400" r="104" strokeWidth="1.4" {...L} />
      <ellipse cx="400" cy="400" rx="190" ry="46" transform="rotate(-18 400 400)" strokeWidth="1.2" {...L} />
      <circle cx="642" cy="320" r="22" strokeWidth="1" {...L} />
      {[[220, 210], [590, 590], [250, 600], [560, 180]].map(([x, y], i) => (
        <path key={i} d={`M${x - 10} ${y} L${x + 10} ${y} M${x} ${y - 10} L${x} ${y + 10}`} strokeWidth="1" {...L} />
      ))}
    </>
  ),
  // Rosa dos ventos com quatro pontas longas e quatro curtas.
  mapa: () => (
    <>
      <polygon points={star(4, 290, 46)} strokeWidth="1.4" {...L} />
      <polygon points={star(4, 170, 40, -45)} strokeWidth="0.9" {...L} />
      <circle cx="400" cy="400" r="210" strokeWidth="0.7" {...L} />
      <path d="M388 86 L388 58 L412 86 L412 58" strokeWidth="1.2" {...L} />
    </>
  ),
  // Bola de cristal no pedestal, com estrelas pequenas.
  oraculo: () => (
    <>
      <circle cx="400" cy="370" r="170" strokeWidth="1.4" {...L} />
      <path d="M330 340 Q352 282 412 262" strokeWidth="0.9" {...L} />
      <path d="M300 545 L500 545 L540 610 L260 610 Z" strokeWidth="1.2" strokeLinejoin="round" {...L} />
      {[[400, 370, 26], [470, 330, 14], [350, 420, 10]].map(([x, y, s], i) => (
        <path key={i} d={`M${x} ${y - s} L${x + s * 0.25} ${y - s * 0.25} L${x + s} ${y} L${x + s * 0.25} ${y + s * 0.25} L${x} ${y + s} L${x - s * 0.25} ${y + s * 0.25} L${x - s} ${y} L${x - s * 0.25} ${y - s * 0.25} Z`} strokeWidth="1" {...L} />
      ))}
    </>
  ),
  // Salão e demais: o d20 do início.
  salao: () => <DieOutline die="d20" x={150} y={150} width={500} height={500} />,
};

export function PageEmblem({ theme }: { theme: EmblemTheme }) {
  return (
    <svg className="pe__art" viewBox="0 0 800 800" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden>
      <Frame />
      <g className="pe-center">{CENTER[theme]()}</g>
    </svg>
  );
}
