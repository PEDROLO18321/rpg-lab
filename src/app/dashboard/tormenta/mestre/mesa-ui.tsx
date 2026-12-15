"use client";

import { useId, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Field, Input, Textarea } from "@/components/kit";
import "./mesa.css";

// Peças locais das telas de Mesa. Ficam fora do kit porque só a área do Mestre
// usa; a Mesa de 5ª Edição carrega uma cópia idêntica deste arquivo.

/** Cabeçalho de cada ferramenta da Mesa: ícone, título, uma linha de ajuda e ações. */
export function ToolHead({ icon, title, lead, actions }: { icon: ReactNode; title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mz-head">
      <div className="mz-head__text">
        <div className="mz-head__title">
          <span className="mz-tile" aria-hidden>{icon}</span>
          <h2 className="k-h2">{title}</h2>
        </div>
        {lead && <p className="k-text">{lead}</p>}
      </div>
      {actions && <div className="k-row">{actions}</div>}
    </div>
  );
}

/**
 * Linha que abre e fecha. `lead` e `trail` ficam fora do botão principal porque
 * botão dentro de botão não é HTML válido (marcar pista, excluir).
 */
export function Fold({ open, onToggle, lead, title, sub, aside, trail, children }: {
  open: boolean; onToggle: () => void; lead?: ReactNode; title: ReactNode; sub?: ReactNode; aside?: ReactNode; trail?: ReactNode; children?: ReactNode;
}) {
  const id = useId();
  return (
    <div className="mz-fold" data-open={open || undefined}>
      <div className="mz-fold__bar">
        {lead}
        <button type="button" className="mz-fold__btn" aria-expanded={open} aria-controls={id} onClick={onToggle}>
          <span className="mz-fold__main">
            <span className="mz-fold__title">{title}</span>
            {sub && <span className="mz-fold__sub">{sub}</span>}
          </span>
          {aside}
          <ChevronDown className="mz-fold__chev" aria-hidden />
        </button>
        {trail}
      </div>
      {open && <div id={id} className="mz-fold__body">{children}</div>}
    </div>
  );
}

/** Campo de texto já ligado ao rótulo; `onCommit` dispara ao sair do campo (autosave). */
export function TextField({ label, value, onChange, onCommit, area, rows, placeholder, type, hint, wide, className }: {
  label: ReactNode; value: string; onChange: (v: string) => void; onCommit?: (v: string) => void;
  area?: boolean; rows?: number; placeholder?: string; type?: string; hint?: ReactNode; wide?: boolean; className?: string;
}) {
  const id = useId();
  const common = {
    id, value, placeholder,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    onBlur: onCommit ? (e: { target: { value: string } }) => onCommit(e.target.value) : undefined,
  };
  return (
    <Field label={label} htmlFor={id} hint={hint} className={[wide ? "mz-span" : "", className ?? ""].join(" ").trim() || undefined}>
      {area ? <Textarea rows={rows} {...common} /> : <Input type={type} {...common} />}
    </Field>
  );
}
