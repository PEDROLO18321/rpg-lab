"use client";

import type { CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { PageEmblem, type EmblemTheme } from "./PageEmblem";
import "./backdrop.css";

// Fundo de todas as telas: uma névoa na cor do sistema aberto (--tint), âmbar fora
// deles. Nas páginas internas entra também o emblema do tema no canto, com uma grade
// fina em volta. O início e a entrada têm o fundo próprio (HomeBackdrop).
// Em todas as telas: poeira de estrelas nas bordas e arcos finos no canto de cima,
// fazendo par com o emblema de baixo.

const SYSTEM_EMBLEM: Record<PlaySystem, EmblemTheme> = {
  dnd: "fantasia",
  dnd5: "fantasia",
  tormenta: "epica",
  cthulhu: "horror",
  ordem: "ordem",
  cyberpunk: "cyber",
  starwars: "espaco",
};
const OWN_BACKDROP = new Set(["/", "/login", "/register", "/esqueci-senha"]);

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
      <div className="ab-dust" />
      <svg className="ab-corner" viewBox="0 0 600 600" fill="none" stroke="currentColor">
        <g className="ab-corner__spin">
          <circle cx="300" cy="300" r="290" strokeWidth="1" />
          <circle cx="300" cy="300" r="262" strokeWidth="1" strokeDasharray="2 10" />
          <circle cx="300" cy="300" r="200" strokeWidth="1" />
          <circle cx="300" cy="10" r="4" fill="currentColor" stroke="none" />
          <circle cx="505" cy="440" r="3" fill="currentColor" stroke="none" />
          <circle cx="100" cy="300" r="2.5" fill="currentColor" stroke="none" />
        </g>
      </svg>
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
