"use client";

import { Fragment, useId } from "react";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { RACES } from "@/lib/dnd/races";
import { randomPhysical, pick } from "@/lib/dnd/physicalTraits";
import { STANDARD_LANGUAGES, EXOTIC_LANGUAGES, ALIGNMENTS } from "@/lib/dnd/descOptions";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { WizardData, DescData } from "../CharacterWizard";
import "./dnd-desc.css";

interface Props {
  backgroundId:      string | null;
  customBackground?: CustomBackgroundInput;
  raceId:            string | null;
  subraceId:         string | null;
  desc:              Partial<DescData>;
  selectedLanguages: string[];
  onChange:          (partial: Partial<WizardData>) => void;
}

const AXIS_COLS = ["Leal", "Neutro", "Caótico"];
const AXIS_ROWS = ["Bom", "Neutro", "Mau"];

type PhysicalKey = "age" | "height" | "weight" | "eyes" | "skin" | "hair";

const PHYSICAL: { key: PhysicalKey; label: string; placeholder: string }[] = [
  { key: "age",    label: "Idade",  placeholder: "Ex: 27 anos" },
  { key: "height", label: "Altura", placeholder: "Ex: 1,75 m" },
  { key: "weight", label: "Peso",   placeholder: "Ex: 70 kg" },
  { key: "eyes",   label: "Olhos",  placeholder: "Ex: Castanhos" },
  { key: "skin",   label: "Pele",   placeholder: "Ex: Bronzeada" },
  { key: "hair",   label: "Cabelo", placeholder: "Ex: Preto longo" },
];

export function StepDesc({ backgroundId, customBackground, raceId, subraceId, desc, selectedLanguages, onChange }: Props) {
  const bg      = resolveBackground(backgroundId, customBackground);
  const race    = raceId ? RACES.find((r) => r.id === raceId) : null;
  const subrace = subraceId ? race?.subraces.find((s) => s.id === subraceId) : null;
  const totalLanguages = (bg?.languages ?? 0) + (subrace?.languages ?? 0) + (race?.languageBonus ?? 0);

  function set(key: keyof DescData, value: string) {
    onChange({ desc: { ...desc, [key]: value } } as Partial<WizardData>);
  }

  function randomizePhysical() {
    const r = randomPhysical(raceId);
    if (!r) return;
    onChange({
      desc: {
        ...desc,
        age:    r.age,
        height: r.height,
        weight: r.weight,
        eyes:   r.eyes,
        skin:   r.skin,
        hair:   r.hair,
      },
    } as Partial<WizardData>);
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 5 · Descrição"
        title={<>Descreva o seu <em>Personagem</em></>}
        lead="Alinhamento é obrigatório. Os demais campos são opcionais — você pode preencher depois."
      />

      <CodexSection
        title="Alinhamento"
        badge="Obrigatório"
        act
        note="Como o seu personagem enxerga a lei e a moral. Clique de novo na opção escolhida para desmarcar."
      >
        <div className="dds-align" role="group" aria-label="Alinhamento">
          <span aria-hidden />
          {AXIS_COLS.map((c) => <span key={c} className="dds-align__axis" aria-hidden>{c}</span>)}
          {AXIS_ROWS.map((row, r) => (
            <Fragment key={row}>
              <span className="dds-align__axis dds-align__axis--row" aria-hidden>{row}</span>
              {ALIGNMENTS.slice(r * 3, r * 3 + 3).map((a) => {
                const sel = desc.alignment === a.id;
                return (
                  <button
                    key={a.id}
                    type="button"
                    className="wz-choice wz-choice--center dds-cell"
                    aria-pressed={sel}
                    aria-label={a.label}
                    onClick={() => set("alignment", sel ? "" : a.id)}
                  >
                    <span className="dds-cell__abbr">{a.abbr}</span>
                    <span className="dds-cell__name">{a.label}</span>
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>
      </CodexSection>

      <section className="wz-card">
        <CodexSection
          title="Aparência física"
          aside={
            <Button
              variant="secondary"
              size="sm"
              icon="dice"
              onClick={randomizePhysical}
              disabled={!raceId}
              title={raceId ? "Sortear aparência com base na raça" : "Selecione uma raça primeiro"}
            >
              Sortear tudo
            </Button>
          }
        >
          <div className="dds-grid">
            {PHYSICAL.map((f) => (
              <PhysicalField
                key={f.key}
                label={f.label}
                placeholder={f.placeholder}
                value={desc[f.key] ?? ""}
                onChange={(v) => set(f.key, v)}
                onRandom={raceId ? () => {
                  const r = randomPhysical(raceId);
                  if (r) set(f.key, r[f.key]);
                } : undefined}
              />
            ))}
          </div>
        </CodexSection>
      </section>

      <section className="wz-card">
        <CodexSection
          title="Personalidade"
          note={bg
            ? <>Sugestões do antecedente <strong>{bg.name}</strong> ficam recolhidas em cada campo — clique para usar ou escreva livremente.</>
            : "Escolha um antecedente para ver sugestões, ou escreva livremente."}
        >
          <div className="dds-grid dds-grid--2">
            <PersonalityField
              label="Traço de personalidade"
              placeholder="Como as pessoas ao redor percebem você?"
              value={desc.personalityTrait ?? ""}
              suggestions={bg?.personalityTraits ?? []}
              onChange={(v) => set("personalityTrait", v)}
            />
            <PersonalityField
              label="Ideal"
              placeholder="O que guia suas ações e decisões?"
              value={desc.ideal ?? ""}
              suggestions={bg?.ideals ?? []}
              onChange={(v) => set("ideal", v)}
            />
            <PersonalityField
              label="Vínculo"
              placeholder="O que ou quem você protege acima de tudo?"
              value={desc.bond ?? ""}
              suggestions={bg?.bonds ?? []}
              onChange={(v) => set("bond", v)}
            />
            <PersonalityField
              label="Fraqueza"
              placeholder="Qual é o seu ponto fraco ou vício?"
              value={desc.flaw ?? ""}
              suggestions={bg?.flaws ?? []}
              onChange={(v) => set("flaw", v)}
            />
          </div>
        </CodexSection>
      </section>

      {totalLanguages > 0 && (
        <section className="wz-card">
          <CodexSection
            title="Idiomas"
            aside={
              <span className="wz-counter" data-done={selectedLanguages.length >= totalLanguages || undefined}>
                {selectedLanguages.length}/{totalLanguages}
              </span>
            }
            note={
              <>
                Escolha {totalLanguages} idioma{totalLanguages > 1 ? "s" : ""} adicional{totalLanguages > 1 ? "is" : ""}.{" "}
                {bg && (bg.languages ?? 0) > 0 && (
                  <>Antecedente <strong>{bg.name}</strong>: {bg.languages}.{" "}</>
                )}
                {(subrace?.languages ?? 0) > 0 && (
                  <>Sub-raça <strong>{subrace!.name}</strong>: {subrace!.languages}.{" "}</>
                )}
                {(race?.languageBonus ?? 0) > 0 && (
                  <>Raça <strong>{race!.name}</strong>: {race!.languageBonus}.</>
                )}
              </>
            }
          >
            <div className="dds-langs">
              <LangGroup
                label="Idiomas padrão"
                langs={STANDARD_LANGUAGES}
                selected={selectedLanguages}
                max={totalLanguages}
                onChange={(l) => onChange({ selectedLanguages: l })}
              />
              <LangGroup
                label="Idiomas exóticos"
                langs={EXOTIC_LANGUAGES}
                selected={selectedLanguages}
                max={totalLanguages}
                onChange={(l) => onChange({ selectedLanguages: l })}
              />
            </div>
          </CodexSection>
        </section>
      )}

      <section className="wz-card">
        <CodexSection title="História do personagem">
          <label htmlFor="dds-backstory" className="sr-only">História do personagem</label>
          <textarea
            id="dds-backstory"
            className="ui-input dds-textarea dds-textarea--lg"
            value={desc.backstory ?? ""}
            onChange={(e) => set("backstory", e.target.value)}
            placeholder="Escreva a história de origem do seu personagem…"
            rows={7}
          />
        </CodexSection>
      </section>
    </div>
  );
}

/* ── helpers ── */

function PhysicalField({
  label, placeholder, value, onChange, onRandom,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onRandom?: () => void;
}) {
  const id = useId();
  return (
    <div className="dds-field">
      <label htmlFor={id} className="dds-label">{label}</label>
      <div className="dds-input">
        <input
          id={id}
          type="text"
          className="ui-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
        <button
          type="button"
          className="dds-dice"
          onClick={onRandom}
          disabled={!onRandom}
          aria-label={`Sortear ${label.toLowerCase()}`}
          title={onRandom ? `Sortear ${label.toLowerCase()}` : "Selecione uma raça primeiro"}
        >
          <Icon name="dice" size={16} />
        </button>
      </div>
    </div>
  );
}

function LangGroup({
  label, langs, selected, max, onChange,
}: {
  label:    string;
  langs:    string[];
  selected: string[];
  max:      number;
  onChange: (l: string[]) => void;
}) {
  function toggle(lang: string) {
    if (selected.includes(lang)) {
      onChange(selected.filter((x) => x !== lang));
    } else if (selected.length < max) {
      onChange([...selected, lang]);
    }
  }
  return (
    <div className="dds-langs__group">
      <p className="wz-label">{label}</p>
      <div className="wz-chips">
        {langs.map((lang) => {
          const sel = selected.includes(lang);
          const disabled = !sel && selected.length >= max;
          return (
            <button
              key={lang}
              type="button"
              className="wz-chip"
              aria-pressed={sel}
              onClick={() => toggle(lang)}
              disabled={disabled}
            >
              {lang}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PersonalityField({
  label, placeholder, value, suggestions, onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  suggestions: string[];
  onChange: (v: string) => void;
}) {
  const id = useId();
  return (
    <div className="dds-field">
      <div className="dds-field__head">
        <label htmlFor={id} className="dds-label">{label}</label>
        <button
          type="button"
          className="dds-roll"
          onClick={() => onChange(pick(suggestions))}
          disabled={suggestions.length === 0}
          aria-label={`Sortear ${label.toLowerCase()}`}
          title={suggestions.length ? "Sortear uma sugestão do antecedente" : "Selecione um antecedente primeiro"}
        >
          <Icon name="dice" size={16} />
          Sortear
        </button>
      </div>
      <textarea
        id={id}
        className="ui-input dds-textarea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={3}
      />
      {suggestions.length > 0 && (
        <details className="dds-sugg">
          <summary className="dds-sugg__sum">
            <span>Sugestões do antecedente ({suggestions.length})</span>
            <Icon name="chevronDown" size={16} />
          </summary>
          <div className="dds-sugg__list">
            {suggestions.map((s, i) => (
              <button
                key={i}
                type="button"
                className="dds-sugg__item"
                aria-pressed={value === s}
                onClick={() => onChange(s)}
              >
                {s}
              </button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
