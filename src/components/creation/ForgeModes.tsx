"use client";

import type { CSSProperties, ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import "./forge.css";

export interface ForgeMode<Id extends string> {
  id: Id;
  title: string;
  text: string;
  cta: string;
  icon: ReactNode;
}

// Os três cartões de entrada da Forja ("passo a passo / sortear / trazer ficha"),
// iguais nos seis sistemas: só o texto e o ícone mudam.
export function ForgeModes<Id extends string>({ modes, onPick }: { modes: ForgeMode<Id>[]; onPick: (id: Id) => void }) {
  return (
    <div className="k-grid k-grid--fit k-stagger" style={{ "--k-min": "260px" } as CSSProperties}>
      {modes.map((m, i) => (
        <button key={m.id} type="button" className="k-panel k-panel--pad k-panel--link fg-mode" style={{ "--i": i } as CSSProperties} onClick={() => onPick(m.id)}>
          <span className="fg-mode__icon" aria-hidden>{m.icon}</span>
          <h2 className="k-h2">{m.title}</h2>
          <p className="k-text">{m.text}</p>
          <span className="fg-mode__go">{m.cta}<ArrowRight aria-hidden /></span>
        </button>
      ))}
    </div>
  );
}
