"use client";

import { useState } from "react";
import { placeInInitiative, type InitiativeApi } from "./initiative";
import "./party.css";

interface Props {
  api: InitiativeApi;
  field: "initiative" | "init" | "dex";
  combatant: { id: string; name: string; initiative?: number; init?: number; dex?: number };
}

/** Número da iniciativa na lista: trocar o valor muda a posição de quem age. */
export function InitiativeValue({ api, field, combatant }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const current = combatant[field] ?? 0;

  function commit() {
    const value = Math.trunc(Number(draft));
    setDraft(null);
    if (draft && value !== current && Math.abs(value) < 1000) placeInInitiative(api, field, combatant.id, value);
  }

  return (
    <input
      className="pt-initval"
      type="number"
      aria-label={`Iniciativa de ${combatant.name}`}
      title="Alterar o valor reordena quem age primeiro"
      value={draft ?? current}
      onFocus={(e) => e.currentTarget.select()}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
        if (e.key === "Escape") setDraft(null);
      }}
    />
  );
}
