"use client";

import "./sheet.css";

// ─── Primitivos de conteúdo da ficha ─────────────────────────────────────────
// Um cartão só, no lugar dos quatro que existiam: `ViewSection` (D&D),
// `Section` (Tormenta), `Panel` (Ordem e Star Wars, duplicado byte a byte) e
// `Section` do Cthulhu, que tinha faixa de cabeçalho e não parecia com nenhum
// dos outros.
//
// O visual é o do D&D, que é a base pedida: superfície com borda discreta e
// título em sans caixa-alta com barra do accent (classe `.sheet-card__title`).
// A cor sai de `var(--accent)`, que o SheetHeader já projeta — cada sistema
// se colore sozinho.

interface SectionProps {
  title: string;
  /** Botão ou contador à direita do título. */
  action?: React.ReactNode;
  /** Realce da borda: usado no bloco principal de cada ficha. */
  accent?: boolean;
  children: React.ReactNode;
}

export function SheetSection({ title, action, accent, children }: SectionProps) {
  return (
    <section
      className={`sheet-card${accent ? " sheet-card--accent" : ""}`}
      style={{ display: "flex", flexDirection: "column", gap: 14 }}
    >
      <div className="sheet-card__head">
        <h2 className="sheet-card__title">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Rótulo de seção. Exportado porque sub-blocos internos repetem o mesmo tom. */
export const sheetLabelStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  fontWeight: 700,
  color: "var(--text-muted)",
  textTransform: "uppercase",
  letterSpacing: "0.06em",
};

/**
 * Cartão de valor derivado — CA, Iniciativa, Deslocamento, Bônus de Proficiência.
 * Mesmo ladrilho do `StatChip` das áreas de Jogar: Ficha e Jogar mostram o
 * mesmo número com a mesma cara.
 */
export function SheetStat({
  label, value, accent,
}: {
  label: string;
  value: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div className={`sheet-tile${accent ? " sheet-tile--accent" : ""}`}>
      <p className="sheet-tile__label">{label}</p>
      <p className="sheet-tile__value">{value}</p>
    </div>
  );
}

/** Chip da faixa de derivados: o mesmo ladrilho do SheetStat. */
export function SheetChip({
  label, value, warn,
}: {
  label: string;
  value: React.ReactNode;
  /** Destaque laranja: sobrecarregado, sem munição, limite estourado — mesmo
   *  contrato do `warn` do `StatChip` (áreas de Jogar). */
  warn?: boolean;
}) {
  return (
    <div className={`sheet-tile${warn ? " sheet-tile--warn" : ""}`}>
      <p className="sheet-tile__label">{label}</p>
      <p className="sheet-tile__value">{value}</p>
    </div>
  );
}
