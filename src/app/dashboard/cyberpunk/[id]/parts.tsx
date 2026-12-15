"use client";

import type { CSSProperties, ReactNode } from "react";
import { Minus, Plus } from "lucide-react";
import { IconButton, Meter } from "@/components/kit";

/** Atalho para passar variáveis CSS do kit (--k-min, --k-gap) sem espalhar casts. */
export const vars = (o: Record<string, string>) => o as CSSProperties;

/** − valor + para contadores pequenos; `label` nomeia os dois botões. */
export function Nudge({ label, value, onMinus, onPlus, minDisabled, plusDisabled }: {
  label: string; value: ReactNode; onMinus: () => void; onPlus: () => void; minDisabled?: boolean; plusDisabled?: boolean;
}) {
  return (
    <span className="cpx-qty">
      <IconButton size="sm" label={`Diminuir ${label}`} onClick={onMinus} disabled={minDisabled}><Minus /></IconButton>
      <b>{value}</b>
      <IconButton size="sm" label={`Aumentar ${label}`} onClick={onPlus} disabled={plusDisabled}><Plus /></IconButton>
    </span>
  );
}

/** Medidor vital com botões de ajuste rápido (−5, −1, +1, +5). */
export function Vital({ label, cur, max, min = 0, tone, note, onDelta }: {
  label: string; cur: number; max: number; min?: number; tone: "good" | "warn" | "bad" | "accent" | "mana" | "auto";
  note?: ReactNode; onDelta: (d: number) => void;
}) {
  return (
    <div className="cpx-vital">
      <Meter label={label} value={Math.max(cur - min, 0)} max={max - min} tone={tone} display={`${cur} / ${max}`} />
      <div className="cpx-vital__ctl">
        {[-5, -1, 1, 5].map((d) => (
          <button key={d} type="button" className="k-btn k-btn--secondary k-btn--sm" onClick={() => onDelta(d)} aria-label={`${d > 0 ? "Somar" : "Tirar"} ${Math.abs(d)} de ${label}`}>
            {d > 0 ? `+${d}` : d}
          </button>
        ))}
        {note && <span className="k-small">{note}</span>}
      </div>
    </div>
  );
}
