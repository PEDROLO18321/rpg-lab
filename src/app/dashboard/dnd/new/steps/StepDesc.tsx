"use client";

import { Fragment, useId } from "react";
import { Dices } from "lucide-react";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { useBook } from "@/lib/dnd/bookContext";
import { randomPhysical, pick } from "@/lib/dnd/physicalTraits";
import { STANDARD_LANGUAGES, EXOTIC_LANGUAGES, ALIGNMENTS } from "@/lib/dnd/descOptions";
import { Button, Chip, Field, IconButton, Input, Pick, Textarea } from "@/components/kit";
import type { WizardData, DescData } from "../CharacterWizard";
import { Block, Counter, StepIntro } from "@/components/creation/forge-ui";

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
  { key: "age",    label: "Idade",  placeholder: "Ex.: 27 anos" },
  { key: "height", label: "Altura", placeholder: "Ex.: 1,75 m" },
  { key: "weight", label: "Peso",   placeholder: "Ex.: 70 kg" },
  { key: "eyes",   label: "Olhos",  placeholder: "Ex.: castanhos" },
  { key: "skin",   label: "Pele",   placeholder: "Ex.: bronzeada" },
  { key: "hair",   label: "Cabelo", placeholder: "Ex.: preto e longo" },
];

export function StepDesc({ backgroundId, customBackground, raceId, subraceId, desc, selectedLanguages, onChange }: Props) {
  const book    = useBook();
  const bg      = resolveBackground(backgroundId, customBackground, book.backgrounds);
  const race    = raceId ? book.races.find((r) => r.id === raceId) : null;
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
    <div className="dfg-step">
      <StepIntro
        title={<>Dê <span className="k-hl">rosto</span> e voz ao personagem</>}
        lead="Só o alinhamento é obrigatório. Aparência, personalidade e história podem esperar, mas rendem boas cenas de interpretação."
      />

      <Block
        title="Alinhamento"
        badge="Obrigatório"
        note="Como o personagem enxerga a lei e a moral. Toque de novo na opção escolhida para desmarcar."
      >
        <div className="dfg-align" role="group" aria-label="Alinhamento">
          <span aria-hidden />
          {AXIS_COLS.map((c) => <span key={c} className="dfg-align__axis" aria-hidden>{c}</span>)}
          {AXIS_ROWS.map((row, r) => (
            <Fragment key={row}>
              <span className="dfg-align__axis" aria-hidden>{row}</span>
              {ALIGNMENTS.slice(r * 3, r * 3 + 3).map((a) => {
                const sel = desc.alignment === a.id;
                return (
                  <Pick
                    key={a.id}
                    selected={sel}
                    aria-label={a.label}
                    className="dfg-align__cell"
                    onClick={() => set("alignment", sel ? "" : a.id)}
                  >
                    <b className="k-num">{a.abbr}</b>
                    <span>{a.label}</span>
                  </Pick>
                );
              })}
            </Fragment>
          ))}
        </div>
      </Block>

      <Block
        title="Aparência"
        aside={
          <Button
            variant="secondary"
            size="sm"
            icon={<Dices />}
            onClick={randomizePhysical}
            disabled={!raceId}
            title={raceId ? "Sortear aparência com base na raça" : "Escolha uma raça primeiro"}
          >
            Sortear tudo
          </Button>
        }
      >
        <div className="dfg-fields">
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
      </Block>

      <Block
        title="Personalidade"
        note={bg
          ? <>As sugestões vêm do antecedente <strong>{bg.name}</strong>. Use uma delas, sorteie ou escreva a sua.</>
          : "Escolha um antecedente para receber sugestões, ou escreva livremente."}
      >
        <div className="dfg-fields dfg-fields--2">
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
      </Block>

      {totalLanguages > 0 && (
        <Block
          title="Idiomas"
          aside={<Counter n={selectedLanguages.length} of={totalLanguages} />}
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
          <LangGroup
            label="Idiomas comuns"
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
        </Block>
      )}

      <Block title="História">
        <Field label="De onde veio e o que o trouxe até aqui" htmlFor="fg-backstory">
          <Textarea
            id="fg-backstory"
            className="dfg-tall"
            value={desc.backstory ?? ""}
            onChange={(e) => set("backstory", e.target.value)}
            placeholder="Escreva a origem do personagem, do jeito que quiser…"
            rows={7}
          />
        </Field>
      </Block>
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
    <Field label={label} htmlFor={id}>
      <div className="dfg-inline">
        <Input id={id} type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
        <IconButton
          label={onRandom ? `Sortear ${label.toLowerCase()}` : "Escolha uma raça para sortear"}
          onClick={onRandom}
          disabled={!onRandom}
        >
          <Dices />
        </IconButton>
      </div>
    </Field>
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
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <p className="k-eyebrow">{label}</p>
      <div className="dfg-chips">
        {langs.map((lang) => {
          const sel = selected.includes(lang);
          return (
            <Chip key={lang} on={sel} disabled={!sel && selected.length >= max} onClick={() => toggle(lang)}>
              {lang}
            </Chip>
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
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <div className="k-row k-row--between">
        <label htmlFor={id} className="k-field__label">{label}</label>
        <Button
          variant="ghost"
          size="sm"
          icon={<Dices />}
          onClick={() => onChange(pick(suggestions))}
          disabled={suggestions.length === 0}
          aria-label={`Sortear ${label.toLowerCase()}`}
          title={suggestions.length ? "Sortear uma sugestão do antecedente" : "Escolha um antecedente primeiro"}
        >
          Sortear
        </Button>
      </div>
      <Textarea id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} />
      {suggestions.length > 0 && (
        <details className="dfg-sugg">
          <summary>Sugestões do antecedente ({suggestions.length})</summary>
          <div className="dfg-sugg__list">
            {suggestions.map((s, i) => (
              <button key={i} type="button" aria-pressed={value === s} onClick={() => onChange(s)}>{s}</button>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
