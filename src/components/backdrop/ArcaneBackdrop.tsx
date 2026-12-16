"use client";

import type { CSSProperties } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import "./backdrop.css";

// Fundo de todas as telas: uma névoa na cor do sistema (--tint) com objetos do tema
// flutuando. A criação de personagem tem fundo próprio, e o início (/) põe o dele na
// página, porque muda com o login. As cenas são carregadas depois da tela.
const CreationBackdrop = dynamic(() => import("./CreationBackdrop").then((m) => m.CreationBackdrop), { ssr: false });
const SkyBackdrop = dynamic(() => import("./SkyBackdrop").then((m) => m.SkyBackdrop), { ssr: false });

export function ArcaneBackdrop() {
  const path = usePathname();
  const system = path.match(/^\/(?:dashboard|system)\/(dnd5?|tormenta|cthulhu|ordem|starwars|cyberpunk)(?:\/|$)/)?.[1] as PlaySystem | undefined;
  const style = { "--tint": system ? PLAY_THEME[system].accent : "#f5a524" } as CSSProperties;
  return (
    <>
      <div className="arcane-backdrop no-print" aria-hidden style={style} />
      {system && path.endsWith("/new")
        ? <CreationBackdrop color={PLAY_THEME[system].accent} />
        : path !== "/" && <SkyBackdrop key={system ?? "all"} system={system ?? "all"} />}
    </>
  );
}
