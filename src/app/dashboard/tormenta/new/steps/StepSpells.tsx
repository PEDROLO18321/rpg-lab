"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, CodexEmpty } from "@/components/creation/Codex";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { CLASS_SPELL_ACCESS, maxSpellCircle, type Spell } from "@/lib/tormenta/spells";
import { availableStartingSpells, startingSpellCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import "./tormenta-steps.css";

interface Props {
  classId: string | null;
  pathId: string | null;
  schoolsChosen: string[];
  selectedSpells: string[];
  onChange: (p: Partial<WizardData>) => void;
}

const KICKER = "Passo 6 · Magias";

export function StepSpells({ classId, pathId, schoolsChosen, selectedSpells, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const acc = classId ? CLASS_SPELL_ACCESS[classId] : undefined;

  if (!cls?.spellcasting || !acc) {
    return (
      <div className="wz-stack">
        <StepHeading kicker={KICKER} title={<>Suas <em>Magias</em></>} lead="Sua classe não lança magias." />
        <CodexEmpty glyph="spellbook" title="Nenhuma magia para esta classe">
          <p>Nenhuma magia disponível para esta classe. Avance para o próximo passo.</p>
        </CodexEmpty>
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
      <StepHeading
        kicker={KICKER}
        title={<>Escolha suas <em>Magias</em></>}
        lead={`Escolha ${need} magias ${tradLabel} até o ${circle}º círculo${scope}. São ${spells.length} opções.`}
      />

      <CodexSection
        act
        title="Magias iniciais"
        badge="Obrigatório"
        aside={<span className="wz-counter" data-done={selectedSpells.length === need ? "" : undefined}>{selectedSpells.length}/{need} selecionadas</span>}
      >
        {spells.length === 0 ? (
          <div className="tsp-none">Escolha as escolas de magia no passo Classe para ver as opções.</div>
        ) : (
          <div className="tsp-grid">
            {spells.map((sp) => {
              const sel = selectedSpells.includes(sp.id);
              return <SpellCard key={sp.id} spell={sp} selected={sel} disabled={!sel && selectedSpells.length >= need} onToggle={() => toggle(sp.id)} />;
            })}
          </div>
        )}
      </CodexSection>
    </div>
  );
}

function SpellCard({ spell, selected, disabled, onToggle }: { spell: Spell; selected: boolean; disabled: boolean; onToggle: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="tsp-card" data-selected={selected ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      <button type="button" className="tsp-card__main" aria-pressed={selected} onClick={onToggle} disabled={disabled}>
        <span className="tsp-card__text">
          <span className="tsp-card__name">{spell.name}</span>
          <span className="wz-tag wz-tag--accent">{spell.school} · {spell.circle}º</span>
          <span className="tsp-card__meta">
            <span>{spell.execution}</span>
            <i aria-hidden>·</i>
            <span>{spell.range}</span>
          </span>
        </span>
        <span className="tsp-card__mark" aria-hidden><Icon name="check" size={16} /></span>
      </button>

      <button type="button" className="tsp-card__more" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
        <Icon name="chevronDown" size={16} />
        Detalhes
      </button>

      {expanded && (
        <div className="tsp-card__body">
          <p>{spell.description}</p>
          <p><strong>Duração:</strong> {spell.duration}</p>
        </div>
      )}
    </div>
  );
}
