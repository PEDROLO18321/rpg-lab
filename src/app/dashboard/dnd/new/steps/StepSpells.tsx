"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { Check, ChevronDown, Wand2 } from "lucide-react";
import { getSpellsForClass, SCHOOL_COLORS } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { Spell } from "@/lib/dnd/spells";
import { useBook } from "@/lib/dnd/bookContext";
import { Empty, Stat } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { Block, Counter, StepIntro } from "@/components/creation/forge-ui";

interface Props {
  classId:          string | null;
  selectedCantrips: string[];
  selectedSpells:   string[];
  onChange:         (p: Partial<WizardData>) => void;
}

const intro = (
  <StepIntro
    title={<>Abra o <span className="k-hl">grimório</span></>}
    lead="Escolha os truques e as magias que o personagem já domina ao começar a aventura."
  />
);

export function StepSpells({ classId, selectedCantrips, selectedSpells, onChange }: Props) {
  const { classes, extraSpells } = useBook();
  const config  = classId ? SPELLCASTING[classId] : null;
  const cls     = classes.find((c) => c.id === classId);
  const cantrips = classId ? getSpellsForClass(classId, 0, extraSpells)  : [];
  const spells1  = classId ? getSpellsForClass(classId, 1, extraSpells)  : [];

  if (!config) {
    return (
      <div className="dfg-step">
        {intro}
        <Empty icon={<Wand2 />} title={`${cls?.name ?? "Esta classe"} não conjura no 1º nível`}>
          Aqui a força vem de treino e técnica, então não há magias a escolher. Você pode seguir para a revisão.
        </Empty>
      </div>
    );
  }

  function toggleCantrip(id: string) {
    if (!config) return;
    if (selectedCantrips.includes(id)) {
      onChange({ selectedCantrips: selectedCantrips.filter((x) => x !== id) });
    } else if (selectedCantrips.length < config.cantripsKnown) {
      onChange({ selectedCantrips: [...selectedCantrips, id] });
    }
  }

  function toggleSpell(id: string) {
    if (!config) return;
    if (selectedSpells.includes(id)) {
      onChange({ selectedSpells: selectedSpells.filter((x) => x !== id) });
    } else if (selectedSpells.length < config.spellsKnown) {
      onChange({ selectedSpells: [...selectedSpells, id] });
    }
  }

  return (
    <div className="dfg-step">
      {intro}

      <div className="k-grid" style={{ "--k-min": "150px" } as CSSProperties}>
        <Stat label="Habilidade" value={config.ability} accent />
        <Stat label="Espaços de 1º nível" value={config.spellSlots1st} />
        {config.cantripsKnown > 0 && <Stat label="Truques" value={config.cantripsKnown} />}
        <Stat
          label={config.type === "known" ? "Magias conhecidas" : "Magias preparadas"}
          value={config.spellsKnown}
          sub={config.type === "prepare" ? "preparação diária" : undefined}
        />
      </div>

      {config.cantripsKnown > 0 && (
        <SpellSection
          title="Truques"
          note={`Escolha ${config.cantripsKnown} truque${config.cantripsKnown > 1 ? "s" : ""}. Truques podem ser lançados à vontade.`}
          selected={selectedCantrips}
          count={config.cantripsKnown}
          spells={cantrips}
          onToggle={toggleCantrip}
        />
      )}

      <SpellSection
        title="Magias de 1º nível"
        note={
          config.type === "known"
            ? `Escolha ${config.spellsKnown} magia${config.spellsKnown > 1 ? "s" : ""} conhecida${config.spellsKnown > 1 ? "s" : ""}.`
            : `Escolha ${config.spellsKnown} magia${config.spellsKnown > 1 ? "s" : ""} para preparar hoje (o número varia com o modificador).`
        }
        selected={selectedSpells}
        count={config.spellsKnown}
        spells={spells1}
        onToggle={toggleSpell}
      />
    </div>
  );
}

function SpellSection({
  title, note, selected, count, spells, onToggle,
}: {
  title:    string;
  note:     string;
  selected: string[];
  count:    number;
  spells:   Spell[];
  onToggle: (id: string) => void;
}) {
  return (
    <Block title={title} note={note} aside={<Counter n={selected.length} of={count} label="escolhidas" />}>
      {spells.length === 0 ? (
        <p className="k-small">Nenhuma magia disponível para esta classe neste nível.</p>
      ) : (
        <div className="k-grid" style={{ "--k-min": "260px" } as CSSProperties}>
          {spells.map((spell) => (
            <SpellCard
              key={spell.id}
              spell={spell}
              selected={selected.includes(spell.id)}
              disabled={!selected.includes(spell.id) && selected.length >= count}
              onToggle={() => onToggle(spell.id)}
            />
          ))}
        </div>
      )}
    </Block>
  );
}

function SpellCard({
  spell, selected, disabled, onToggle,
}: {
  spell:    Spell;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const color = SCHOOL_COLORS[spell.school] ?? "#888";

  return (
    <div className="dfg-spell" style={{ "--school": color } as CSSProperties} data-selected={selected || undefined}>
      <button type="button" className="dfg-spell__main" aria-pressed={selected} onClick={onToggle} disabled={disabled}>
        <span className="dfg-spell__text">
          <span className="dfg-spell__name">{spell.name}</span>
          <span className="dfg-spell__school">{spell.school}</span>
          <span className="k-small">{spell.castingTime} · {spell.range}</span>
        </span>
        <span className="dfg-spell__mark" aria-hidden><Check /></span>
      </button>
      <button type="button" className="dfg-spell__more" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
        <ChevronDown aria-hidden />
        {expanded ? "Ocultar texto" : "Ler a magia"}
      </button>
      {expanded && (
        <div className="dfg-spell__body">
          <p className="k-text">{spell.description}</p>
          <p className="k-small"><strong>Duração:</strong> {spell.duration}</p>
        </div>
      )}
    </div>
  );
}
