// Silhueta de dado em SVG, usada nos seletores e como reserva quando o 3D está
// desligado. As cores vêm do tema; cada face ganha linhas internas para dar
// volume sem precisar de gradiente (que exigiria id único por instância).

export const DICE_SIDES = [4, 6, 8, 10, 12, 20, 100] as const;
export type DieSides = (typeof DICE_SIDES)[number];

/** Rolagem única. Devolve 1..sides. */
export function rollDie(sides: number): number {
  return Math.floor(Math.random() * sides) + 1;
}

interface Props {
  sides: number;
  size?: number;
  active?: boolean;
  /** Resultado a exibir no lugar do rótulo "d20". */
  result?: number | null;
  /** Cor da borda quando ativo. */
  accent?: string;
  /** Cor do texto quando ativo e do resultado máximo. */
  accentLight?: string;
  /** Tamanho do rótulo "d20" sem resultado; os seletores pequenos pedem maior para ler. */
  labelSize?: number;
  /** Preenchimento quando ativo. */
  accentDim?: string;
}

// Contorno de cada dado e as arestas internas que sugerem as faces.
const SHAPE: Record<number, { outline: string; facets: string }> = {
  4: { outline: "50,8 92,87 8,87", facets: "M50 8 L50 87 M50 52 L8 87 M50 52 L92 87" },
  6: { outline: "", facets: "M10 28 L50 40 L90 28 M50 40 L50 90" },
  8: { outline: "50,5 95,50 50,95 5,50", facets: "M5 50 L95 50 M50 5 L50 95" },
  10: { outline: "50,5 93,40 76,90 24,90 7,40", facets: "M50 5 L50 62 M7 40 L50 62 L93 40 M24 90 L50 62 L76 90" },
  12: { outline: "50,5 93,32 78,88 22,88 7,32", facets: "M50 5 L50 30 M93 32 L70 48 M7 32 L30 48 M78 88 L62 70 M22 88 L38 70 M30 48 L38 70 L62 70 L70 48 L50 30 Z" },
  20: { outline: "50,5 93,27 93,73 50,95 7,73 7,27", facets: "M50 5 L28 40 L72 40 Z M7 27 L28 40 M93 27 L72 40 M28 40 L50 95 L72 40 M7 73 L28 40 M93 73 L72 40" },
  100: { outline: "", facets: "M10 50 Q50 28 90 50 M10 50 Q50 72 90 50" },
};

export function DieSvg({
  sides, size = 44, active = false, result, labelSize,
  accent = "var(--accent)",
  accentLight = "var(--accent-light)",
  accentDim = "var(--accent-dim)",
}: Props) {
  const stroke = active ? accent : "var(--border-hover)";
  const fill = active ? accentDim : "var(--surface-2)";
  const shape = SHAPE[sides] ?? SHAPE[20];
  const centerY = sides === 4 ? 66 : 57;
  const fontSize = result != null
    ? (result >= 100 ? 20 : result >= 10 ? 24 : 28)
    : (labelSize ? (sides === 100 ? labelSize - 4 : labelSize) : (sides === 100 ? 16 : 18));
  const text = result != null ? String(result) : (sides === 100 ? "d%" : `d${sides}`);
  const textFill = result != null
    ? (result === sides ? accentLight : result === 1 && sides === 20 ? "#ff6b6b" : "var(--text)")
    : (active ? accentLight : "var(--text-muted)");

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: "block", overflow: "visible" }} aria-hidden>
      {sides === 6 && <rect x="10" y="10" width="80" height="80" rx="14" fill={fill} stroke={stroke} strokeWidth="3" />}
      {sides === 100 && <circle cx="50" cy="50" r="44" fill={fill} stroke={stroke} strokeWidth="3" />}
      {shape.outline && <polygon points={shape.outline} fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />}
      <path d={shape.facets} fill="none" stroke={stroke} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity={active ? 0.45 : 0.3} />
      <text
        x="50" y={centerY}
        textAnchor="middle"
        fontSize={fontSize}
        fontWeight="800"
        fill={textFill}
        fontFamily="var(--font-title), sans-serif"
        paintOrder="stroke"
        stroke="rgba(8,5,23,0.55)"
        strokeWidth="3"
        style={{ userSelect: "none" }}
      >
        {text}
      </text>
    </svg>
  );
}
