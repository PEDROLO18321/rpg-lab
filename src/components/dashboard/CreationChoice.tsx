"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { Icon } from "@/components/ui/Icon";
import "./dashboard-ui.css";

export interface CreationMode<T extends string> {
  id: T;
  label: string;
  subtitle: string;
  desc: string;
  cta: string;
  icon: ReactNode;
}

// "Como você quer criar?" dos seis sistemas: três cartões lado a lado (criar,
// gerar, importar). Antes eram seis cópias com hover em JS; aqui o hover é CSS
// e a cor sai das variáveis do sistema.
export function CreationChoice<T extends string>({
  system, eyebrow, title, modes, onPick,
}: {
  system: PlaySystem;
  eyebrow: string;
  title: ReactNode;
  modes: readonly CreationMode<T>[];
  onPick: (id: T) => void;
}) {
  return (
    <main id="conteudo" className="cr-main" style={systemVars(system)}>
      <div className="cr-art" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="100vw" className="cr-art__img" />
      </div>
      <header className="cr-head">
        <p className="cr-eyebrow">{eyebrow}</p>
        <h1 className="cr-title">{title}</h1>
      </header>

      <div className="cr-grid">
        {modes.map((m, i) => (
          <button key={m.id} type="button" className="cr-card" onClick={() => onPick(m.id)}>
            <span className="cr-card__num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
            <span className="cr-card__icon">{m.icon}</span>
            <span className="cr-card__sub">{m.subtitle}</span>
            <span className="cr-card__label">{m.label}</span>
            <span className="cr-card__desc">{m.desc}</span>
            <span className="cr-card__cta">{m.cta}<Icon name="arrowRight" size={16} /></span>
          </button>
        ))}
      </div>
    </main>
  );
}
