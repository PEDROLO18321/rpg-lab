"use client";

// Chip de valor derivado: Defesa, Deslocamento, NEX, Carga, CA, dinheiro.
// Usa o mesmo ladrilho do SheetChip/SheetStat (sheet.css), então a Ficha e o
// Jogar mostram o mesmo dado com a mesma cara.

import "@/components/sheet/sheet.css";

export function StatChip({
  label, value, warn, onClick, title,
}: {
  label: string;
  value: string | number;
  /** Destaque laranja: sobrecarregado, sem munição, limite estourado. */
  warn?: boolean;
  /** Quando clicável, o chip vira botão (ex.: Inspiração do D&D). */
  onClick?: () => void;
  title?: string;
}) {
  const body = (
    <>
      <span className="sheet-tile__label">{label}</span>
      <span className="sheet-tile__value">{value}</span>
    </>
  );
  const cls = `sheet-tile${warn ? " sheet-tile--warn" : ""}${onClick ? " sheet-tile--btn" : ""}`;

  if (!onClick) return <div className={cls} title={title}>{body}</div>;

  return (
    <button type="button" onClick={onClick} title={title} className={cls}>
      {body}
    </button>
  );
}
