"use client";

import { useState } from "react";
import { getSpellsForClass, SCHOOL_COLORS } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { Spell } from "@/lib/dnd/spells";
import { CLASSES } from "@/lib/dnd/classes";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import type { WizardData } from "../CharacterWizard";
import "./dnd-steps-b.css";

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
        <div className="wz-card" style={{ padding: "40px 24px", textAlign: "center", alignItems: "center", gap: 12 }}>
          <span className="wz-choice__icon"><Icon name="sword" size={24} /></span>
          <p style={{ margin: 0, fontFamily: "var(--font-cinzel), serif", fontSize: "1.05rem", fontWeight: 700, color: "var(--text)" }}>
            {cls?.name ?? "Esta classe"} não conjura magias no nível 1
          </p>
          <p className="dsb-hint" style={{ maxWidth: 380 }}>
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

      {/* Spellcasting summary */}
      <div className="wz-detail">
        <div className="wz-grid" style={{ "--wz-min": "140px" } as React.CSSProperties}>
        <InfoChip label="Habilidade" value={config.ability} accent />
        <InfoChip label="Espaços (1°)" value={String(config.spellSlots1st)} />
        {config.cantripsKnown > 0 && (
          <InfoChip label="Truques" value={String(config.cantripsKnown)} />
        )}
        <InfoChip
          label={config.type === "known" ? "Magias Conhecidas" : "Magias Preparadas"}
          value={String(config.spellsKnown)}
        />
        {config.type === "prepare" && (
          <InfoChip label="Tipo" value="Preparação diária" />
        )}
        </div>
      </div>

      {/* Cantrips section */}
      {config.cantripsKnown > 0 && (
        <SpellSection
          title="Truques (Cantrips)"
          subtitle={`Escolha ${config.cantripsKnown} truque${config.cantripsKnown > 1 ? "s" : ""}`}
          selected={selectedCantrips}
          count={config.cantripsKnown}
          done={cantripsDone}
          spells={cantrips}
          onToggle={toggleCantrip}
        />
      )}

      {/* Level 1 spells section */}
      <SpellSection
        title="Magias de 1° Nível"
        subtitle={
          config.type === "known"
            ? `Escolha ${config.spellsKnown} magia${config.spellsKnown > 1 ? "s" : ""} conhecida${config.spellsKnown > 1 ? "s" : ""}`
            : `Escolha ${config.spellsKnown} magia${config.spellsKnown > 1 ? "s" : ""} para preparar hoje (varia com modificador)`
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

/* ── Section header ── */
function StepHeader() {
  return (
    <StepHeading
      kicker="Passo 7 · Magias"
      title={<>Escolha suas <em>Magias</em></>}
      lead="Selecione os truques e magias que seu personagem conhece ao iniciar sua aventura."
    />
  );
}

/* ── Info chip ── */
function InfoChip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={accent ? "wz-stat wz-stat--accent" : "wz-stat"}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
    </div>
  );
}

/* ── Spell section ── */
function SpellSection({
  title, subtitle, selected, count, done, spells, onToggle,
}: {
  title:    string;
  subtitle: string;
  selected: string[];
  count:    number;
  done:     boolean;
  spells:   Spell[];
  onToggle: (id: string) => void;
}) {
  return (
    <section className="wz-card">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h3 style={{ margin: 0, fontFamily: "var(--font-cinzel), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)" }}>
            {title}
          </h3>
          <p className="dsb-hint" style={{ marginTop: 2, fontSize: "var(--fs-12)" }}>{subtitle}</p>
        </div>
        <span className="wz-counter" data-done={done ? "" : undefined}>
          {selected.length}/{count} selecionadas
        </span>
      </div>

      {spells.length === 0 ? (
        <div className="dsb-empty">Nenhuma magia disponível para esta classe neste nível.</div>
      ) : (
        <div className="wz-grid" style={{ "--wz-min": "260px", gap: 10 } as React.CSSProperties}>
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
    </section>
  );
}

/* ── Spell card ── */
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
      className="dsb-spell"
      data-selected={selected ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
    >
      <button
        type="button"
        className="dsb-spell__main"
        aria-pressed={selected}
        onClick={onToggle}
        disabled={disabled}
      >
        <span className="dsb-spell__dot"><Icon name="check" size={16} /></span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span className="dsb-spell__name">{spell.name}</span>
            <span
              className="wz-tag"
              style={{ background: `${color}22`, borderColor: `${color}44`, color, fontSize: "0.62rem", padding: "1px 7px" }}
            >
              {spell.school}
            </span>
          </span>
          <span className="dsb-spell__meta">
            <span>{spell.castingTime}</span>
            <span>·</span>
            <span>{spell.range}</span>
          </span>
        </span>
      </button>

      <button
        type="button"
        className="dsb-spell__more"
        aria-expanded={expanded}
        onClick={() => setExpanded((v) => !v)}
      >
        <Icon name="chevronDown" size={16} />
        {expanded ? "ocultar" : "detalhes"}
      </button>

      {expanded && (
        <div className="dsb-spell__body">
          <p>{spell.description}</p>
          <p><strong>Duração:</strong> {spell.duration}</p>
        </div>
      )}
    </div>
  );
}
