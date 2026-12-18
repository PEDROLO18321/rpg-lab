"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { PageEmblem, type EmblemTheme } from "./PageEmblem";
import "./backdrop.css";

// Fundo de todas as telas: uma névoa na cor do sistema aberto (--tint), âmbar fora
// deles. Nas páginas internas entra também o emblema do tema no canto, com uma grade
// fina em volta. O início e a entrada têm o fundo próprio (HomeBackdrop).

const SYSTEM_EMBLEM: Record<PlaySystem, EmblemTheme> = {
  dnd: "fantasia",
  dnd5: "fantasia",
  tormenta: "epica",
  cthulhu: "horror",
  ordem: "ordem",
  cyberpunk: "cyber",
  starwars: "espaco",
};
const OWN_BACKDROP = new Set(["/", "/login", "/register"]);

function emblemFor(path: string, system: PlaySystem | undefined): EmblemTheme {
  if (system) return SYSTEM_EMBLEM[system];
  if (path.startsWith("/dashboard/mapa")) return "mapa";
  if (path.startsWith("/dashboard/ia")) return "oraculo";
  return "salao";
}

export function ArcaneBackdrop() {
  const path = usePathname();
  const system = path.match(/^\/(?:dashboard|system)\/(dnd5?|tormenta|cthulhu|ordem|starwars|cyberpunk)(?:\/|$)/)?.[1] as PlaySystem | undefined;
  const style = { "--tint": system ? PLAY_THEME[system].accent : "#f5a524" } as CSSProperties;
  const theme = emblemFor(path, system);
  return (
    <div className="arcane-backdrop no-print" aria-hidden style={style}>
      {!OWN_BACKDROP.has(path) && (
        <div className="pe">
          <div className="pe__grid" />
          {/* key: trocar de tema remonta o emblema, que se desenha de novo. */}
          <PageEmblem key={theme} theme={theme} />
        </div>
      )}
    </div>
  );
}
