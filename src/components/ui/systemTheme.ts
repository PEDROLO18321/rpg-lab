import type { CSSProperties } from "react";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";

// Mesmas custom properties que o PlayShell projeta, mais --on-accent. Aqui a
// subárvore das telas públicas/listas ganha a cor do sistema sem prop nem contexto.
// Tormenta é a única cujo accent escuro pede texto branco; nas demais o escuro
// #14110a passa de 4,5:1 sobre o accent.
const ON_ACCENT: Partial<Record<PlaySystem, string>> = { tormenta: "#ffffff" };

export function systemVars(system: PlaySystem): CSSProperties {
  const t = PLAY_THEME[system];
  return {
    "--accent": t.accent,
    "--accent-light": t.accentLight,
    "--accent-dim": t.accentDim,
    "--border-accent": t.accentBorder,
    "--accent-glow": "transparent",
    "--on-accent": ON_ACCENT[system] ?? "#14110a",
  } as CSSProperties;
}
