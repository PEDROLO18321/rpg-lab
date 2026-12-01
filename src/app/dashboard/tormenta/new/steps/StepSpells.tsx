"use client";

import { Icon } from "@/components/ui/Icon";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { CLASS_SPELL_ACCESS, maxSpellCircle } from "@/lib/tormenta/spells";
import { availableStartingSpells, startingSpellCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Intro } from "./Intro";
import "./tormenta-steps.css";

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
      <div className="wz-stack">
        <Intro title="Magias" text="Sua classe não lança magias." />
        <div className="wz-card" style={{ padding: "40px 24px", textAlign: "center" }}>
          <p className="tm-text">Nenhuma magia disponível para esta classe. Avance para o próximo passo.</p>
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
    <div className="wz-stack">
      <Intro title="Magias" text={`Escolha ${need} magias ${tradLabel} até o ${circle}º círculo${scope} (${selectedSpells.length}/${need}). São ${spells.length} opções.`} />

      <div className="tm-col">
        {spells.map((sp) => {
          const sel = selectedSpells.includes(sp.id);
          const maxed = !sel && selectedSpells.length >= need;
          return (
            <button key={sp.id} onClick={() => toggle(sp.id)} disabled={maxed} aria-pressed={sel}
              className="wz-choice tm-opt tm-opt--compact" style={{ height: "auto", padding: "12px 44px 12px 16px" }}>
              <span className="wz-choice__check"><Icon name="check" size={16} /></span>
              <span className="wz-choice__title">{sp.name}</span>
              <span className="wz-choice__desc">{sp.description}</span>
              <span className="tm-spell-meta">
                <span className="wz-tag wz-tag--accent">{sp.school} · {sp.circle}º</span>
                <span className="wz-choice__meta">{sp.execution} · {sp.range} · {sp.duration}</span>
              </span>
            </button>
          );
        })}
        {spells.length === 0 && (
          <p className="tm-text tm-text--subtle">Escolha as escolas de magia no passo Classe para ver as opções.</p>
        )}
      </div>
    </div>
  );
}
