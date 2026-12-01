import Image from "next/image";
import type { ReactNode } from "react";
import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_ART } from "./systemArt";
import { systemVars } from "./systemTheme";
import "./system-hero.css";

interface Props {
  system: PlaySystem;
  eyebrow: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Botões à direita do título. */
  actions?: ReactNode;
  /** Faixa abaixo do título (abas da campanha). */
  children?: ReactNode;
}

// Cabeçalho das listas, do Painel do Mestre e da campanha: a arte do sistema
// entra pela direita e se dissolve no fundo, com o halo do accent por cima.
// Mesma moldura nos seis sistemas; a cor vem só das variáveis.
export function SystemHero({ system, eyebrow, title, subtitle, actions, children }: Props) {
  return (
    <header className="sys-hero" style={systemVars(system)}>
      <div className="sys-hero__art" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="(max-width: 900px) 100vw, 640px" className="sys-hero__img" />
      </div>
      <div className="sys-hero__glow" aria-hidden />
      <div className="sys-hero__body">
        <div className="sys-hero__text">
          <div className="sys-hero__eyebrow">{eyebrow}</div>
          <h1 className="sys-hero__title">{title}</h1>
          {subtitle && <p className="sys-hero__sub">{subtitle}</p>}
        </div>
        {actions && <div className="sys-hero__actions">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
