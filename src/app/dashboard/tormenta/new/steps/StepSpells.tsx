"use client";

import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { CLASS_SPELL_ACCESS, maxSpellCircle } from "@/lib/tormenta/spells";
import { availableStartingSpells, startingSpellCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { ACCENT_LIGHT, ACCENT_DIM, ACCENT_BORD } from "../CharacterWizard";
import { Intro } from "./Intro";

interface Props {
  classId: string | null;
  pathId: string | null;
  schoolsChosen: string[];
  selectedSpells: string[];
  onChange: (p: Partial<WizardData>) => void;
}

export function StepSpells({ classId, pathId, schoolsChosen, selectedSpells, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const acc = classId ? CLASS_SPELL_ACCESS[classId] : undefined;

  if (!cls?.spellcasting || !acc) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
        <Intro title="Magias" text="Sua classe não lança magias." />
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-xl)", padding: "40px 24px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.86rem" }}>
          Nenhuma magia disponível para esta classe. Avance para o próximo passo.
        </div>
      </div>
    );
  }

  const spells = availableStartingSpells(cls.id, schoolsChosen);
  const need = startingSpellCount(cls.id, pathId);
  const circle = maxSpellCircle(cls.id, 1);

  function toggle(id: string) {
    const sel = selectedSpells.includes(id);
    if (sel) onChange({ selectedSpells: selectedSpells.filter((s) => s !== id) });
    else if (selectedSpells.length < need) onChange({ selectedSpells: [...selectedSpells, id] });
  }

  const tradLabel = acc.tradicao === "arcana" ? "arcanas" : "divinas";
  const scope = acc.escolasEscolhidas > 0 ? ` das escolas ${schoolsChosen.join(", ")}` : "";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Intro title="Magias" text={`Escolha ${need} magias ${tradLabel} até o ${circle}º círculo${scope} (${selectedSpells.length}/${need}). São ${spells.length} opções.`} />

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {spells.map((sp) => {
          const sel = selectedSpells.includes(sp.id);
          const maxed = !sel && selectedSpells.length >= need;
          return (
            <button key={sp.id} onClick={() => toggle(sp.id)} disabled={maxed}
              style={{ textAlign: "left", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "4px 12px", padding: "12px 16px", background: sel ? ACCENT_DIM : "var(--surface)", border: `1px solid ${sel ? ACCENT_BORD : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: maxed ? "not-allowed" : "pointer", opacity: maxed ? 0.45 : 1, minWidth: 0 }}>
              <div style={{ flex: "1 1 200px", minWidth: 0 }}>
                <p style={{ fontSize: "0.86rem", fontWeight: 700, color: sel ? ACCENT_LIGHT : "var(--text)" }}>{sp.name}</p>
                <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{sp.description}</p>
                <p style={{ fontSize: "0.7rem", color: "var(--text-subtle)", marginTop: 2 }}>{sp.execution} · {sp.range} · {sp.duration}</p>
              </div>
              <span style={{ fontSize: "0.68rem", color: "var(--text-subtle)", alignSelf: "flex-start" }}>{sp.school} · {sp.circle}º</span>
            </button>
          );
        })}
        {spells.length === 0 && (
          <p style={{ fontSize: "0.84rem", color: "var(--text-subtle)" }}>Escolha as escolas de magia no passo Classe para ver as opções.</p>
        )}
      </div>
    </div>
  );
}
