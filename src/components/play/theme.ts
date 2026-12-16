// ─── Tema das áreas de Jogar ─────────────────────────────────────────────────
// Cada sistema tem sua paleta. Os valores saem das constantes ACCENT* que já
// viviam espalhadas em cada ficha — aqui viram uma fonte única.
//
// Por que TS e não só CSS: o dado 3D repassa a cor direto para o material do
// three.js (components/three/Dice3D.tsx), e `new THREE.Color("var(--accent)")`
// não funciona. Então este objeto é a fonte de verdade, e o PlayShell projeta
// os mesmos valores como custom properties para o CSS inline consumir.

/** Todos os sistemas, na ordem de exibição. `dnd5` depende de liberação (lib/access). */
export const ALL_SYSTEMS = ["dnd", "dnd5", "cthulhu", "ordem", "tormenta", "cyberpunk", "starwars"] as const;
export type PlaySystem = (typeof ALL_SYSTEMS)[number];

export interface PlayTheme {
  /** Cor principal: bordas ativas, botões de ação. */
  accent: string;
  /** Variante clara: texto sobre fundo escuro, resultado em destaque. */
  accentLight: string;
  /** Preenchimento translúcido de elemento ativo. */
  accentDim: string;
  /** Borda translúcida de cartão em destaque. */
  accentBorder: string;
  /** Halo de `box-shadow`. */
  glow: string;
  /** Brilho interno do dado 3D. */
  dieEmissive: string;
  /** Cor do número no dado 3D, quando a do tema não contrasta (Ordem é branca). */
  dieResult?: string;
  /** Pontos temporários. */
  temp: string;
}

// Âmbar vibrante: combina com o violeta do fundo sem cair no dourado fosco.
const DND_THEME: PlayTheme = {
  accent: "#f5a524",
  accentLight: "#ffcf6b",
  accentDim: "rgba(245,165,36,0.14)",
  accentBorder: "rgba(245,165,36,0.36)",
  glow: "rgba(245,165,36,0.32)",
  dieEmissive: "#3a2506",
  temp: "#4fc3f7",
};

export const PLAY_THEME: Record<PlaySystem, PlayTheme> = {
  dnd: DND_THEME,
  dnd5: DND_THEME,
  tormenta: {
    accent: "#d92b34",
    accentLight: "#ff7b80",
    accentDim: "rgba(217,43,52,0.14)",
    accentBorder: "rgba(217,43,52,0.36)",
    glow: "rgba(217,43,52,0.32)",
    dieEmissive: "#2a0606",
    temp: "#4fc3f7",
  },
  // Branco puro: o tema "noite/sigilo" da Ordem. O número do dado precisa ser
  // escuro, senão some no dado branco.
  ordem: {
    accent: "#ffffff",
    accentLight: "#ffffff",
    accentDim: "rgba(255,255,255,0.14)",
    accentBorder: "rgba(255,255,255,0.32)",
    glow: "rgba(255,255,255,0.18)",
    dieEmissive: "#2a2a30",
    dieResult: "#1a1a22",
    temp: "#ffffff",
  },
  starwars: {
    accent: "#4fb0ff",
    accentLight: "#9bd2ff",
    accentDim: "rgba(79,176,255,0.14)",
    accentBorder: "rgba(79,176,255,0.38)",
    glow: "rgba(79,176,255,0.32)",
    dieEmissive: "#12202e",
    temp: "#5ec8e8",
  },
  cthulhu: {
    accent: "#8fd14f",
    accentLight: "#b6e37e",
    accentDim: "rgba(143,209,79,0.14)",
    accentBorder: "rgba(143,209,79,0.34)",
    glow: "rgba(143,209,79,0.3)",
    dieEmissive: "#1a2010",
    temp: "#4fc3f7",
  },
  // Roxo neon de Night City. A variante clara (#c084fc) é a que carrega texto
  // sobre fundo escuro; o #a855f7 puro fica para borda e botão.
  cyberpunk: {
    accent: "#a855f7",
    accentLight: "#c084fc",
    accentDim: "rgba(168,85,247,0.14)",
    accentBorder: "rgba(168,85,247,0.34)",
    glow: "rgba(168,85,247,0.28)",
    dieEmissive: "#1e1033",
    temp: "#e879f9",
  },
};

/**
 * Cor semântica de PV pela fração restante — única para Ficha e Jogar de todos
 * os sistemas. São tons claros de propósito: os antigos #2d8b2d e #8b0000 davam
 * 4,3:1 e 1,9:1 sobre o cartão escuro, abaixo dos 4,5:1 do WCAG AA para o número.
 */
export function hpColor(cur: number, max: number): string {
  const pct = max > 0 ? Math.max(0, cur) / max : 0;
  return pct > 0.5 ? "#4ade80" : pct > 0.25 ? "#fbbf24" : "#f87171";
}
