"use client";

import { useState } from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { Badge, Button, Empty, Pick } from "@/components/kit";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { CLASS_SPELL_ACCESS, maxSpellCircle, type Spell } from "@/lib/tormenta/spells";
import { availableStartingSpells, startingSpellCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Etapa } from "../forja-ui";

interface Props {
  classId: string | null;
  pathId: string | null;
  schoolsChosen: string[];
  selectedSpells: string[];
  onChange: (p: Partial<WizardData>) => void;
}

const TITULO = <>Que <span className="k-hl">magias</span> ele conhece?</>;

export function StepSpells({ classId, pathId, schoolsChosen, selectedSpells, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const acc = classId ? CLASS_SPELL_ACCESS[classId] : undefined;

  if (!cls?.spellcasting || !acc) {
    return (
      <Etapa titulo={TITULO} lead="A sua classe não lança magias.">
        <Empty icon={<BookOpen />} title="Nada a escolher aqui">
          Sem grimório para esta classe. Siga para o equipamento.
        </Empty>
      </Etapa>
    );
  }

  const spells = availableStartingSpells(cls.id, schoolsChosen);
  const need = startingSpellCount(cls.id, pathId);
  const circle = maxSpellCircle(cls.id, 1);
  const tradLabel = acc.tradicao === "arcana" ? "arcanas" : "divinas";
  const scope = acc.escolasEscolhidas > 0 ? ` das escolas ${schoolsChosen.join(", ")}` : "";

  function toggle(id: string) {
    if (selectedSpells.includes(id)) onChange({ selectedSpells: selectedSpells.filter((s) => s !== id) });
    else if (selectedSpells.length < need) onChange({ selectedSpells: [...selectedSpells, id] });
  }

  return (
    <Etapa titulo={TITULO} lead={`Escolha ${need} magias ${tradLabel} até o ${circle}º círculo${scope}. Há ${spells.length} opções.`}>
      <Bloco titulo="Magias iniciais" atual={selectedSpells.length} total={need}>
        {spells.length === 0 ? (
          <p className="k-text">Defina as escolas de magia na etapa de Classe para ver as opções.</p>
        ) : (
          <div className="tf-spells">
            {spells.map((sp) => {
              const sel = selectedSpells.includes(sp.id);
              return <SpellCard key={sp.id} spell={sp} selected={sel} disabled={!sel && selectedSpells.length >= need} onToggle={() => toggle(sp.id)} />;
            })}
          </div>
        )}
      </Bloco>
    </Etapa>
  );
}

function SpellCard({ spell, selected, disabled, onToggle }: { spell: Spell; selected: boolean; disabled: boolean; onToggle: () => void }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="tf-spell">
      <Pick selected={selected} disabled={disabled} onClick={onToggle} className="tf-opt">
        <span className="tf-opt__title">{spell.name}</span>
        <span><Badge tone="accent">{spell.school} · {spell.circle}º círculo</Badge></span>
        <span className="tf-opt__text">{spell.execution} · {spell.range}</span>
      </Pick>
      <Button size="sm" variant="ghost" className="tf-spell__more" aria-expanded={expanded} iconEnd={<ChevronDown />} onClick={() => setExpanded((v) => !v)}>
        {expanded ? "Ocultar texto" : "Ler a magia"}
      </Button>
      {expanded && (
        <div className="tf-spell__body">
          <p>{spell.description}</p>
          <p><strong>Duração:</strong> {spell.duration}</p>
        </div>
      )}
    </div>
  );
}
