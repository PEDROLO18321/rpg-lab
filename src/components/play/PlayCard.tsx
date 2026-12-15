"use client";

// Bloco das áreas de Jogar: Panel do kit; com `collapsible` o título vira o
// botão que dobra o conteúdo (h2 > button, o padrão de acordeão).

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Panel } from "@/components/kit";
import { activateOnKey } from "@/lib/a11y";
import "@/components/sheet/sheet.css";

/** Rótulo de subseção dentro de um bloco. */
export const playLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontWeight: 800,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.1em",
  marginBottom: 8,
};

interface Props {
  title?: string;
  /** Botão à direita do título: "Adicionar", "Limpar". */
  action?: React.ReactNode;
  /** Halo no accent do sistema — para o bloco principal da coluna. */
  accent?: boolean;
  /** Título vira botão que dobra o conteúdo. */
  collapsible?: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

export function PlayCard({
  title, action, accent, collapsible, defaultOpen = true, children,
}: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const showBody = !collapsible || open;

  const heading = collapsible && title ? (
    <button type="button" className="sheet-fold" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
      <span className="sheet-card__title">{title}</span>
      <span aria-hidden className="sheet-card__chev" data-open={open}><ChevronDown size={16} /></span>
    </button>
  ) : title;

  return (
    <Panel title={heading} actions={action} tone={accent ? "glow" : "plain"} pad="tight">
      {showBody && <div className="sheet-block">{children}</div>}
    </Panel>
  );
}

/**
 * Cabeçalho clicável dentro de um bloco. Painéis que já contêm botões não
 * podem virar <button> (markup inválido), então seguem o padrão role/tabIndex.
 */
export function PlaySubHeader({
  label, open, onToggle,
}: {
  label: string; open: boolean; onToggle: () => void;
}) {
  return (
    <div
      className="sheet-sub"
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={onToggle}
      onKeyDown={activateOnKey(onToggle)}
    >
      <p style={{ ...playLabelStyle, marginBottom: 0 }}>{label}</p>
      <span aria-hidden className="sheet-card__chev" data-open={open}><ChevronDown size={16} /></span>
    </div>
  );
}
