"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import { getSpellsForClass, SCHOOL_COLORS } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { Spell } from "@/lib/dnd/spells";
import { CLASSES } from "@/lib/dnd/classes";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Icon } from "@/components/ui/Icon";
import type { WizardData } from "../CharacterWizard";
import { CLASS_GLYPH } from "./glyphs";
import "./dnd-spells.css";

interface Props {
  classId:          string | null;
  selectedCantrips: string[];
  selectedSpells:   string[];
  onChange:         (p: Partial<WizardData>) => void;
}

export function StepSpells({ classId, selectedCantrips, selectedSpells, onChange }: Props) {
  const config  = classId ? SPELLCASTING[classId] : null;
  const cls     = CLASSES.find((c) => c.id === classId);
  const cantrips = classId ? getSpellsForClass(classId, 0)  : [];
  const spells1  = classId ? getSpellsForClass(classId, 1)  : [];

  if (!config) {
    return (
      <div className="wz-stack">
        <StepHeader />
        <div className="dsp-empty">
          <Glyph name={(classId && CLASS_GLYPH[classId]) || "sword"} size={72} />
          <p className="dsp-empty__title">{cls?.name ?? "Esta classe"} não conjura magias no nível 1</p>
          <p className="dsp-empty__text">
            Seu personagem usa força, habilidade e técnica para vencer batalhas.
            Magias podem ser desbloqueadas com itens ou multiclasse em níveis futuros.
          </p>
        </div>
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

  const cantripsDone = selectedCantrips.length >= config.cantripsKnown;
  const spellsDone   = selectedSpells.length   >= config.spellsKnown;

  return (
    <div className="wz-stack">
      <StepHeader />

      <div className="dsp-summary">
        <dl className="cx-facts">
          <Fact k="Habilidade" v={config.ability} accent />
          <Fact k="Espaços (1°)" v={String(config.spellSlots1st)} />
          {config.cantripsKnown > 0 && <Fact k="Truques" v={String(config.cantripsKnown)} />}
          <Fact
            k={config.type === "known" ? "Magias Conhecidas" : "Magias Preparadas"}
            v={String(config.spellsKnown)}
          />
          {config.type === "prepare" && <Fact k="Tipo" v="Preparação diária" />}
        </dl>
      </div>

      {config.cantripsKnown > 0 && (
        <SpellSection
          title="Truques"
          note={`Escolha ${config.cantripsKnown} truque${config.cantripsKnown > 1 ? "s" : ""}.`}
          selected={selectedCantrips}
          count={config.cantripsKnown}
          done={cantripsDone}
          spells={cantrips}
          onToggle={toggleCantrip}
        />
      )}

      <SpellSection
        title="Magias de 1° Nível"
        note={
          config.type === "known"
            ? `Escolha ${config.spellsKnown} magia${config.spellsKnown > 1 ? "s" : ""} conhecida${config.spellsKnown > 1 ? "s" : ""}.`
            : `Escolha ${config.spellsKnown} magia${config.spellsKnown > 1 ? "s" : ""} para preparar hoje (varia com modificador).`
        }
        selected={selectedSpells}
        count={config.spellsKnown}
        done={spellsDone}
        spells={spells1}
        onToggle={toggleSpell}
      />
    </div>
  );
}

function StepHeader() {
  return (
    <StepHeading
      kicker="Passo 7 · Magias"
      title={<>Escolha suas <em>Magias</em></>}
      lead="Selecione os truques e magias que seu personagem conhece ao iniciar sua aventura."
    />
  );
}

function Fact({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="cx-fact" data-accent={accent || undefined}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function SpellSection({
  title, note, selected, count, done, spells, onToggle,
}: {
  title:    string;
  note:     string;
  selected: string[];
  count:    number;
  done:     boolean;
  spells:   Spell[];
  onToggle: (id: string) => void;
}) {
  return (
    <CodexSection
      title={title}
      note={note}
      aside={
        <span className="wz-counter" data-done={done ? "" : undefined}>
          {selected.length}/{count} selecionadas
        </span>
      }
    >
      {spells.length === 0 ? (
        <div className="dsp-none">Nenhuma magia disponível para esta classe neste nível.</div>
      ) : (
        <div className="dsp-grid">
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
    </CodexSection>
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
    <div
      className="dsp-card"
      style={{ "--school": color } as CSSProperties}
      data-selected={selected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    >
      <button
        type="button"
        className="dsp-card__main"
        aria-pressed={selected}
        onClick={onToggle}
        disabled={disabled}
      >
        <span className="dsp-card__text">
          <span className="dsp-card__name">{spell.name}</span>
          <span className="dsp-card__school">{spell.school}</span>
          <span className="dsp-card__meta">
            <span>{spell.castingTime}</span>
            <i aria-hidden>·</i>
            <span>{spell.range}</span>
          </span>
        </span>
        <span className="dsp-card__mark" aria-hidden><Icon name="check" size={16} /></span>
      </button>

      <button
        type="button"
        className="dsp-card__more"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <Icon name="chevronDown" size={16} />
        Detalhes
      </button>

      {expanded && (
        <div className="dsp-card__body">
          <p>{spell.description}</p>
          <p><strong>Duração:</strong> {spell.duration}</p>
        </div>
      )}
    </div>
  );
}
