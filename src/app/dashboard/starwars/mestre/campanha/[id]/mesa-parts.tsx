"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import "../../mesa.css";

// Bloco que abre e fecha da Mesa; o cabeçalho de ferramenta é o mesmo de todos os sistemas.
export { ToolHead } from "@/components/mesa/MesaFrame";

/** `lead` e `aside` ficam fora do botão que abre, para poderem ter botões próprios. */
export function Fold({ open, onToggle, title, sub, lead, aside, children }: {
  open: boolean; onToggle: () => void; title: ReactNode; sub?: ReactNode; lead?: ReactNode; aside?: ReactNode; children?: ReactNode;
}) {
  const bodyId = useId();
  return (
    <div className="swm-fold" data-open={open}>
      <div className="swm-fold__bar">
        {lead}
        <button type="button" className="swm-fold__head" aria-expanded={open} aria-controls={open ? bodyId : undefined} onClick={onToggle}>
          <span className="swm-fold__main">
            <span className="swm-fold__title">{title}</span>
            {sub && <span className="swm-fold__sub">{sub}</span>}
          </span>
          <ChevronDown className="swm-fold__chev" aria-hidden />
        </button>
        {aside && <div className="swm-fold__aside">{aside}</div>}
      </div>
      {open && <div id={bodyId} className="swm-fold__body">{children}</div>}
    </div>
  );
}
