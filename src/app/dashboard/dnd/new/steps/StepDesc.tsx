"use client";

import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import { RACES } from "@/lib/dnd/races";
import { randomPhysical, pick } from "@/lib/dnd/physicalTraits";
import { STANDARD_LANGUAGES, EXOTIC_LANGUAGES, ALIGNMENTS } from "@/lib/dnd/descOptions";
import { StepHeading } from "@/components/creation/WizardShell";
import { Button } from "@/components/ui/Button";
import type { WizardData, DescData } from "../CharacterWizard";
import "../../dnd-responsive.css";
import "./dnd-steps-b.css";

interface Props {
  backgroundId:      string | null;
  raceId:            string | null;
  subraceId:         string | null;
  desc:              Partial<DescData>;
  selectedLanguages: string[];
  onChange:          (partial: Partial<WizardData>) => void;
}

export function StepDesc({ backgroundId, raceId, subraceId, desc, selectedLanguages, onChange }: Props) {
  const bg      = BACKGROUNDS.find((b) => b.id === backgroundId);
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

      {/* Alignment */}
      <Section label="Alinhamento" required>
        <div
          className="dnd-alignment-grid"
          style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}
        >
          {ALIGNMENTS.map((a) => {
            const sel = desc.alignment === a.id;
            return (
              <button
                key={a.id}
                type="button"
                className="wz-choice wz-choice--center"
                aria-pressed={sel}
                onClick={() => set("alignment", sel ? "" : a.id)}
                style={{ padding: "12px 10px", gap: 2 }}
              >
                <span className="wz-choice__title">{a.abbr}</span>
                <span className="wz-choice__meta">{a.label}</span>
              </button>
            );
          })}
        </div>
      </Section>

      {/* Physical appearance */}
      <Section label="Aparência Física">
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 14 }}>
          <Button
            variant="secondary"
            size="sm"
            onClick={randomizePhysical}
            disabled={!raceId}
            title={raceId ? "Gerar aparência aleatória baseada na raça" : "Selecione uma raça primeiro"}
          >
            Gerar tudo
          </Button>
        </div>
        <div className="wz-grid" style={{ "--wz-min": "160px" } as React.CSSProperties}>
          <FieldWithRandom
            label="Idade"
            placeholder="Ex: 27 anos"
            value={desc.age ?? ""}
            onChange={(v) => set("age", v)}
            onRandom={raceId ? () => {
              const r = randomPhysical(raceId);
              if (r) set("age", r.age);
            } : undefined}
          />
          <FieldWithRandom
            label="Altura"
            placeholder="Ex: 1,75 m"
            value={desc.height ?? ""}
            onChange={(v) => set("height", v)}
            onRandom={raceId ? () => {
              const r = randomPhysical(raceId);
              if (r) set("height", r.height);
            } : undefined}
          />
          <FieldWithRandom
            label="Peso"
            placeholder="Ex: 70 kg"
            value={desc.weight ?? ""}
            onChange={(v) => set("weight", v)}
            onRandom={raceId ? () => {
              const r = randomPhysical(raceId);
              if (r) set("weight", r.weight);
            } : undefined}
          />
          <FieldWithRandom
            label="Olhos"
            placeholder="Ex: Castanhos"
            value={desc.eyes ?? ""}
            onChange={(v) => set("eyes", v)}
            onRandom={raceId ? () => {
              const r = randomPhysical(raceId);
              if (r) set("eyes", r.eyes);
            } : undefined}
          />
          <FieldWithRandom
            label="Pele"
            placeholder="Ex: Bronzeada"
            value={desc.skin ?? ""}
            onChange={(v) => set("skin", v)}
            onRandom={raceId ? () => {
              const r = randomPhysical(raceId);
              if (r) set("skin", r.skin);
            } : undefined}
          />
          <FieldWithRandom
            label="Cabelo"
            placeholder="Ex: Preto longo"
            value={desc.hair ?? ""}
            onChange={(v) => set("hair", v)}
            onRandom={raceId ? () => {
              const r = randomPhysical(raceId);
              if (r) set("hair", r.hair);
            } : undefined}
          />
        </div>
      </Section>

      {/* Personality */}
      <Section label="Personalidade">
        {bg && (
          <p className="dsb-hint" style={{ marginBottom: 16 }}>
            Sugestões do antecedente <strong>{bg.name}</strong> aparecem
            abaixo — clique para usar ou escreva livremente.
          </p>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <PersonalityField
            label="Traço de Personalidade"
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
      </Section>

      {/* Languages */}
      {totalLanguages > 0 && (
        <Section label={`Línguas Adicionais — escolha ${totalLanguages}`}>
          <p className="dsb-hint" style={{ marginBottom: 14 }}>
            {bg && (bg.languages ?? 0) > 0 && (
              <>Antecedente <strong>{bg.name}</strong>: {bg.languages} língua{bg.languages > 1 ? "s" : ""}.{" "}</>
            )}
            {(subrace?.languages ?? 0) > 0 && (
              <>Sub-raça <strong>{subrace!.name}</strong>: {subrace!.languages} língua adicional.{" "}</>
            )}
            {(race?.languageBonus ?? 0) > 0 && (
              <>Raça <strong>{race!.name}</strong>: {race!.languageBonus} língua adicional.</>
            )}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <LangGroup
              label="Línguas Padrão"
              langs={STANDARD_LANGUAGES}
              selected={selectedLanguages}
              max={totalLanguages}
              onChange={(l) => onChange({ selectedLanguages: l })}
            />
            <LangGroup
              label="Línguas Exóticas"
              langs={EXOTIC_LANGUAGES}
              selected={selectedLanguages}
              max={totalLanguages}
              onChange={(l) => onChange({ selectedLanguages: l })}
            />
          </div>
        </Section>
      )}

      {/* Backstory */}
      <Section label="História do Personagem">
        <textarea
          className="ui-input"
          value={desc.backstory ?? ""}
          onChange={(e) => set("backstory", e.target.value)}
          placeholder="Escreva a história de origem do seu personagem…"
          rows={5}
          style={{ padding: "12px 16px", minHeight: 96, resize: "vertical" }}
        />
      </Section>
    </div>
  );
}

/* ── helpers ── */

function Section({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <section className="wz-card">
      <p className="wz-label">
        <span>
          {label}
          {required && <span style={{ color: "var(--accent-light)", marginLeft: 4 }}>*</span>}
        </span>
      </p>
      {children}
    </section>
  );
}

function FieldWithRandom({
  label,
  placeholder,
  value,
  onChange,
  onRandom,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onRandom?: () => void;
}) {
  return (
    <div className="dsb-field">
      <div className="dsb-field__head">
        <label className="dsb-field__label">{label}</label>
        {onRandom && (
          <button
            type="button"
            className="dsb-link"
            onClick={onRandom}
            title={`Gerar ${label} aleatório`}
          >
            Gerar
          </button>
        )}
      </div>
      <input
        type="text"
        className="ui-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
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
    <div>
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
  label,
  placeholder,
  value,
  suggestions,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  suggestions: string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="dsb-field" style={{ gap: 8 }}>
      <div className="dsb-field__head">
        <label className="dsb-field__label">{label}</label>
        {suggestions.length > 0 && (
          <button
            type="button"
            className="dsb-link"
            onClick={() => onChange(pick(suggestions))}
            title={`Gerar ${label} aleatório`}
          >
            Aleatório
          </button>
        )}
      </div>
      <textarea
        className="ui-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={2}
        style={{ padding: "12px 16px", minHeight: 72, resize: "vertical" }}
      />
      {suggestions.length > 0 && (
        <div className="dsb-sugg">
          <p className="wz-label" style={{ margin: "4px 0 2px" }}>Sugestões</p>
          {suggestions.map((s, i) => (
            <button
              key={i}
              type="button"
              className="dsb-sugg__item"
              aria-pressed={value === s}
              onClick={() => onChange(s)}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
