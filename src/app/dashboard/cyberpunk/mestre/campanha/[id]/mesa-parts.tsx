"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import "../../mesa.css";

// Peças locais da Mesa que o kit não tem: cabeçalho de ferramenta e bloco
// que abre e fecha.

export function ToolHead({ icon, title, lead, actions }: { icon: ReactNode; title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="cpm-toolhead">
      <div className="cpm-toolhead__title">
        <span className="cpm-toolhead__icon" aria-hidden>{icon}</span>
        <div className="cpm-toolhead__text">
          <h2 className="k-h2">{title}</h2>
          {lead && <p className="k-small">{lead}</p>}
        </div>
      </div>
      {actions && <div className="k-row">{actions}</div>}
    </header>
  );
}

/** `lead` e `aside` ficam fora do botão que abre, para poderem ter botões próprios. */
export function Fold({ open, onToggle, title, sub, lead, aside, children }: {
  open: boolean; onToggle: () => void; title: ReactNode; sub?: ReactNode; lead?: ReactNode; aside?: ReactNode; children?: ReactNode;
}) {
  const bodyId = useId();
  return (
    <div className="cpm-fold" data-open={open}>
      <div className="cpm-fold__bar">
        {lead}
        <button type="button" className="cpm-fold__head" aria-expanded={open} aria-controls={open ? bodyId : undefined} onClick={onToggle}>
          <span className="cpm-fold__main">
            <span className="cpm-fold__title">{title}</span>
            {sub && <span className="cpm-fold__sub">{sub}</span>}
          </span>
          <ChevronDown className="cpm-fold__chev" aria-hidden />
        </button>
        {aside && <div className="cpm-fold__aside">{aside}</div>}
      </div>
      {open && <div id={bodyId} className="cpm-fold__body">{children}</div>}
    </div>
  );
}
