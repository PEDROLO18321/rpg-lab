"use client";

// ─── Cartão das áreas de Jogar ───────────────────────────────────────────────
// Funde as três molduras que existiam: o PlayCard do D&D e do Tormenta (borda
// + raio grande), o Panel da Ordem e do Star Wars (título em Cinzel com
// hairline no accent) e a Section do Cthulhu.
//
// A moldura com borda venceu porque, na grade de duas colunas, cartões sem
// borda se fundem visualmente e o esqueleto comum some.

import { useState } from "react";
import { activateOnKey } from "@/lib/a11y";
import { Icon } from "@/components/ui/Icon";
import "@/components/sheet/sheet.css";

/** Rótulo de subseção dentro de um cartão. */
export const playLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontWeight: 700,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.07em",
  marginBottom: 8,
};

interface Props {
  title?: string;
  /** Botão à direita do título: "+ Adicionar", "limpar". */
  action?: React.ReactNode;
  /** Borda no accent do sistema — para o cartão principal da coluna. */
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

  return (
    <section className={`sheet-card${accent ? " sheet-card--accent" : ""}`}>
      {title && (
        <div className="sheet-card__head" style={{ marginBottom: showBody ? 12 : 0 }}>
          {collapsible ? (
            // Cabeçalho que dobra: precisa ser botão para o teclado alcançar.
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              className="sheet-card__toggle"
            >
              <h2 className="sheet-card__title">{title}</h2>
              <span aria-hidden className="sheet-card__chev" data-open={open}>
                <Icon name="chevronDown" size={16} />
              </span>
            </button>
          ) : (
            <h2 className="sheet-card__title">{title}</h2>
          )}
          {action}
        </div>
      )}
      {showBody && children}
    </section>
  );
}

/**
 * Cabeçalho clicável dentro de um cartão — painéis que já contêm botões não
 * podem virar `<button>` (markup inválido), então seguem o padrão role/tabIndex
 * de lib/a11y.ts.
 */
export function PlaySubHeader({
  label, open, onToggle,
}: {
  label: string; open: boolean; onToggle: () => void;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={open}
      onClick={onToggle}
      onKeyDown={activateOnKey(onToggle)}
      style={{ display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", userSelect: "none" }}
    >
      <p style={{ ...playLabelStyle, marginBottom: 0 }}>{label}</p>
      <span aria-hidden className="sheet-card__chev" data-open={open}>
        <Icon name="chevronDown" size={16} />
      </span>
    </div>
  );
}
