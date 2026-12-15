"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import "./mesa.css";

/** Linha que abre: título à esquerda, selos e ações à direita, detalhe embaixo. */
export function Fold({ open, onToggle, lead, title, sub, meta, actions, tone, children }: {
  open: boolean; onToggle: () => void; lead?: ReactNode; title: ReactNode; sub?: ReactNode;
  meta?: ReactNode; actions?: ReactNode; tone?: "good"; children?: ReactNode;
}) {
  const bodyId = useId();
  return (
    <div className="mesa-fold" data-open={open} data-tone={tone}>
      <div className="mesa-fold__head">
        <button type="button" className="mesa-fold__btn" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
          {lead}
          <span className="mesa-fold__text">
            <span className="mesa-fold__title">{title}</span>
            {sub && <span className="mesa-fold__sub">{sub}</span>}
          </span>
          {meta && <span className="mesa-fold__meta">{meta}</span>}
          <ChevronDown className="mesa-fold__chev" aria-hidden />
        </button>
        {actions && <div className="mesa-fold__actions">{actions}</div>}
      </div>
      {open && <div id={bodyId} className="mesa-fold__body">{children}</div>}
    </div>
  );
}

/** Dado de ficha de criatura: rótulo pequeno e texto corrido. */
export function Fact({ k, tone, children }: { k: ReactNode; tone?: "bad" | "accent"; children: ReactNode }) {
  return (
    <div className="mesa-fact" data-tone={tone}>
      <span className="mesa-fact__k">{k}</span>
      <div className="mesa-fact__v">{children}</div>
    </div>
  );
}
