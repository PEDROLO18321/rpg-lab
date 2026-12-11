"use client";

import { useId, useRef } from "react";
import {
  BACKGROUNDS,
  CUSTOM_BACKGROUND_ID,
  CUSTOM_BACKGROUND_TOOLS,
  CUSTOM_BACKGROUND_EQUIPMENT,
} from "@/lib/dnd/backgrounds";
import type { Background, CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { BACKGROUND_GLYPH } from "./glyphs";
import "./dnd-codex.css";
import "./dnd-desc.css";

interface Props {
  selected: string | null;
  customBackground?: CustomBackgroundInput;
  onChange: (partial: Partial<WizardData>) => void;
}

const EMPTY_CUSTOM: CustomBackgroundInput = {
  name: "", skills: [], tools: [], languages: 0, feature: "", featureDesc: "",
};

export function StepBackground({ selected, customBackground, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const bg: Background | undefined = BACKGROUNDS.find((b) => b.id === selected);
  const isCustom = selected === CUSTOM_BACKGROUND_ID;
  const total = BACKGROUNDS.length + 1;

  function toggle(id: string) {
    const isSelected = selected === id;
    onChange({
      backgroundId: isSelected ? "" : id,
      ...(id === CUSTOM_BACKGROUND_ID && !isSelected && !customBackground ? { customBackground: EMPTY_CUSTOM } : {}),
    });
    if (!isSelected) setTimeout(() => revealPage(pageRef.current), 60);
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 3 · Antecedente"
        title={<>Escolha o <em>Antecedente</em> do seu personagem</>}
        lead="O antecedente reflete a origem e experiência de vida do personagem antes de se tornar um aventureiro."
      />

      <Codex
        label="Antecedentes"
        count={total}
        options={[
          ...BACKGROUNDS.map((b) => (
            <CodexOption
              key={b.id}
              glyph={BACKGROUND_GLYPH[b.id] ?? "scroll"}
              name={b.name}
              meta={b.skills.join(" · ")}
              selected={selected === b.id}
              onSelect={() => toggle(b.id)}
            />
          )),
          <CodexOption
            key={CUSTOM_BACKGROUND_ID}
            glyph={BACKGROUND_GLYPH[CUSTOM_BACKGROUND_ID] ?? "feather"}
            name="Antecedente personalizado"
            meta="Você monta o seu"
            selected={isCustom}
            onSelect={() => toggle(CUSTOM_BACKGROUND_ID)}
          />,
        ]}
      >
        {isCustom ? (
          <article key={CUSTOM_BACKGROUND_ID} ref={pageRef} className="cx-page" aria-label="Antecedente personalizado">
            <CodexHero
              emblem={<Glyph name={BACKGROUND_GLYPH[CUSTOM_BACKGROUND_ID] ?? "feather"} size={76} on />}
              kicker="Antecedente"
              name={customBackground?.name?.trim() || "Antecedente personalizado"}
              desc="Monte a origem do seu personagem: duas perícias quaisquer, duas proficiências entre ferramentas e idiomas e uma característica combinada com o Mestre."
              facts={[
                { k: "Perícias", v: `${customBackground?.skills.length ?? 0}/2`, accent: true },
                { k: "Ferramentas", v: String(customBackground?.tools.length ?? 0) },
                { k: "Idiomas", v: String(customBackground?.languages ?? 0) },
              ]}
            />
            <CustomBackgroundForm
              value={customBackground ?? EMPTY_CUSTOM}
              onChange={(c) => onChange({ customBackground: c })}
            />
          </article>
        ) : bg ? (
          <article key={bg.id} ref={pageRef} className="cx-page" aria-label={bg.name}>
            <CodexHero
              emblem={<Glyph name={BACKGROUND_GLYPH[bg.id] ?? "scroll"} size={76} on />}
              kicker="Antecedente"
              name={bg.name}
              desc={bg.description}
              facts={[
                { k: "Perícias", v: bg.skills.join(", "), accent: true },
                { k: "Ferramentas", v: bg.toolProficiencies.length > 0 ? bg.toolProficiencies.join(", ") : "Nenhuma" },
                { k: "Idiomas", v: bg.languages > 0 ? `+${bg.languages} à escolha` : "Nenhum" },
              ]}
            />
            <div className="cx-body">
              <blockquote className="cx-quote">{bg.flavor}</blockquote>

              <div className="dcx-feature">
                <span className="dcx-feature__k">Característica</span>
                <b className="dcx-feature__name">{bg.feature}</b>
                <p className="dcx-feature__text">{bg.featureDesc}</p>
              </div>

              <CodexSection
                title="Personalidade"
                note="Ideias para interpretar o personagem. Você escolhe ou escreve as suas no passo Descrição."
              >
                <div className="dcx-traits">
                  {traitCard("Traços", bg.personalityTraits)}
                  {traitCard("Ideais", bg.ideals)}
                  {traitCard("Vínculos", bg.bonds)}
                  {traitCard("Fraquezas", bg.flaws)}
                </div>
              </CodexSection>

              {bg.startingEquipment.length > 0 && (
                <CodexSection title="Equipamento inicial">
                  <ul className="dcx-list">
                    {bg.startingEquipment.map((eq) => <li key={eq}>{eq}</li>)}
                  </ul>
                </CodexSection>
              )}
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="scroll" title="Escolha um antecedente">
            <p>
              O antecedente é a vida antes da aventura: dá duas perícias, ferramentas ou idiomas, uma
              característica especial e ideias de personalidade. Escolha o Acólito ou monte um
              antecedente personalizado ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}

function CustomBackgroundForm({ value, onChange }: {
  value: CustomBackgroundInput;
  onChange: (c: CustomBackgroundInput) => void;
}) {
  const id = useId();
  const used = value.tools.length + value.languages;
  const set = (patch: Partial<CustomBackgroundInput>) => onChange({ ...value, ...patch });

  function toggleSkill(skill: string) {
    if (value.skills.includes(skill)) set({ skills: value.skills.filter((s) => s !== skill) });
    else if (value.skills.length < 2) set({ skills: [...value.skills, skill] });
  }
  function toggleTool(tool: string) {
    if (value.tools.includes(tool)) set({ tools: value.tools.filter((t) => t !== tool) });
    else if (used < 2) set({ tools: [...value.tools, tool] });
  }

  return (
    <div className="cx-body">
      <CodexSection title="Nome">
        <label htmlFor={`${id}-name`} className="sr-only">Nome do antecedente</label>
        <input
          id={`${id}-name`}
          className="ui-input"
          maxLength={60}
          placeholder="Ex.: Guarda de caravana"
          value={value.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      </CodexSection>

      <CodexSection
        title="Perícias"
        aside={<span className="wz-counter" data-done={value.skills.length === 2 || undefined}>{value.skills.length}/2</span>}
        note="Duas perícias quaisquer."
      >
        <div className="wz-chips">
          {ALL_SKILLS.map((skill) => {
            const sel = value.skills.includes(skill);
            return (
              <button
                key={skill}
                type="button"
                className="wz-chip"
                aria-pressed={sel}
                disabled={!sel && value.skills.length >= 2}
                onClick={() => toggleSkill(skill)}
              >
                {skill}
              </button>
            );
          })}
        </div>
      </CodexSection>

      <CodexSection
        title="Ferramentas e idiomas"
        aside={<span className="wz-counter" data-done={used === 2 || undefined}>{used}/2</span>}
        note="Duas proficiências no total, divididas como quiser. Os idiomas são escolhidos no passo Descrição."
      >
        <p className="wz-label">Idiomas extras</p>
        <div className="wz-chips">
          {[0, 1, 2].map((n) => (
            <button
              key={n}
              type="button"
              className="wz-chip"
              aria-pressed={value.languages === n}
              disabled={value.tools.length + n > 2}
              onClick={() => set({ languages: n })}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="wz-label">Ferramentas</p>
        <div className="wz-chips">
          {CUSTOM_BACKGROUND_TOOLS.map((tool) => {
            const sel = value.tools.includes(tool);
            return (
              <button
                key={tool}
                type="button"
                className="wz-chip"
                aria-pressed={sel}
                disabled={!sel && used >= 2}
                onClick={() => toggleTool(tool)}
              >
                {tool}
              </button>
            );
          })}
        </div>
      </CodexSection>

      <CodexSection title="Característica" note="Combine com o Mestre um benefício parecido com o do Acólito: contatos, abrigo, acesso a algum lugar.">
        <label htmlFor={`${id}-feat`} className="wz-label">Nome da característica</label>
        <input
          id={`${id}-feat`}
          className="ui-input"
          maxLength={80}
          placeholder="Ex.: Estrada conhecida"
          value={value.feature}
          onChange={(e) => set({ feature: e.target.value })}
        />
        <label htmlFor={`${id}-featdesc`} className="wz-label">O que ela faz</label>
        <textarea
          id={`${id}-featdesc`}
          className="ui-input dds-textarea"
          maxLength={1200}
          value={value.featureDesc}
          onChange={(e) => set({ featureDesc: e.target.value })}
        />
      </CodexSection>

      <CodexSection title="Equipamento inicial" note="Traços, ideal, vínculo e fraqueza você escreve no passo Descrição.">
        <ul className="dcx-list">
          {CUSTOM_BACKGROUND_EQUIPMENT.map((eq) => <li key={eq}>{eq}</li>)}
        </ul>
      </CodexSection>
    </div>
  );
}

function traitCard(label: string, items: string[]) {
  if (items.length === 0) return null;
  return (
    <div className="dcx-trait">
      <p className="dcx-trait__k">{label}</p>
      <ul className="dcx-list">
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}
