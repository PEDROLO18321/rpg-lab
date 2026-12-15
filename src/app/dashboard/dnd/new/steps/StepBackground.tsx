"use client";

import { useId, useRef } from "react";
import { Scroll } from "lucide-react";
import {
  BACKGROUNDS,
  CUSTOM_BACKGROUND_ID,
  CUSTOM_BACKGROUND_TOOLS,
  CUSTOM_BACKGROUND_EQUIPMENT,
} from "@/lib/dnd/backgrounds";
import type { Background, CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import { Chip, Field, Input, Textarea } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { Block, Counter, Hero, Opt, OptionGrid, StepIntro, Waiting, revealDetail } from "../forge-ui";
import { BACKGROUND_GLYPH } from "./glyphs";

interface Props {
  selected: string | null;
  customBackground?: CustomBackgroundInput;
  onChange: (partial: Partial<WizardData>) => void;
}

const EMPTY_CUSTOM: CustomBackgroundInput = {
  name: "", skills: [], tools: [], languages: 0, feature: "", featureDesc: "",
};

export function StepBackground({ selected, customBackground, onChange }: Props) {
  const detailRef = useRef<HTMLDivElement>(null);
  const bg: Background | undefined = BACKGROUNDS.find((b) => b.id === selected);
  const isCustom = selected === CUSTOM_BACKGROUND_ID;
  const CustomIcon = BACKGROUND_GLYPH[CUSTOM_BACKGROUND_ID] ?? Scroll;
  const BgIcon = BACKGROUND_GLYPH[selected ?? ""] ?? Scroll;

  function toggle(id: string) {
    const isSelected = selected === id;
    onChange({
      backgroundId: isSelected ? "" : id,
      ...(id === CUSTOM_BACKGROUND_ID && !isSelected && !customBackground ? { customBackground: EMPTY_CUSTOM } : {}),
    });
    if (!isSelected) setTimeout(() => revealDetail(detailRef.current), 60);
  }

  return (
    <div className="dfg-step">
      <StepIntro
        title={<>O que ele fazia <span className="k-hl">antes</span> da estrada?</>}
        lead="O antecedente é a vida anterior à aventura: duas perícias, ferramentas ou idiomas, uma característica própria e ideias de personalidade."
      />

      <OptionGrid label="Antecedentes">
        {BACKGROUNDS.map((b) => (
          <Opt
            key={b.id}
            icon={BACKGROUND_GLYPH[b.id] ?? Scroll}
            name={b.name}
            meta={b.skills.join(" · ")}
            selected={selected === b.id}
            onSelect={() => toggle(b.id)}
          />
        ))}
        <Opt
          icon={CustomIcon}
          name="Criar o seu"
          meta="Antecedente personalizado"
          selected={isCustom}
          onSelect={() => toggle(CUSTOM_BACKGROUND_ID)}
        />
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        {isCustom ? (
          <div key={CUSTOM_BACKGROUND_ID} className="dfg-detail__in">
            <Hero
              icon={CustomIcon}
              kicker="Antecedente personalizado"
              name={customBackground?.name?.trim() || "Sem nome ainda"}
              desc="Monte a origem do personagem: duas perícias quaisquer, duas proficiências entre ferramentas e idiomas e uma característica combinada com o Mestre."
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
          </div>
        ) : bg ? (
          <div key={bg.id} className="dfg-detail__in">
            <Hero
              icon={BgIcon}
              kicker="Antecedente"
              name={bg.name}
              desc={bg.description}
              facts={[
                { k: "Perícias", v: bg.skills.join(", "), accent: true },
                { k: "Ferramentas", v: bg.toolProficiencies.length > 0 ? bg.toolProficiencies.join(", ") : "Nenhuma" },
                { k: "Idiomas", v: bg.languages > 0 ? `+${bg.languages} à escolha` : "Nenhum" },
              ]}
            />

            <blockquote className="dfg-quote">{bg.flavor}</blockquote>

            <Block title={bg.feature} badge="Característica">
              <p className="k-text">{bg.featureDesc}</p>
            </Block>

            <Block title="Ideias de personalidade" note="Só inspiração. Você escolhe ou escreve as suas na etapa Descrição.">
              <div className="dfg-cols">
                <TraitList label="Traços" items={bg.personalityTraits} />
                <TraitList label="Ideais" items={bg.ideals} />
                <TraitList label="Vínculos" items={bg.bonds} />
                <TraitList label="Fraquezas" items={bg.flaws} />
              </div>
            </Block>

            {bg.startingEquipment.length > 0 && (
              <Block title="Equipamento inicial">
                <ul className="dfg-bullets">
                  {bg.startingEquipment.map((eq) => <li key={eq}>{eq}</li>)}
                </ul>
              </Block>
            )}
          </div>
        ) : (
          <Waiting icon={<Scroll />} title="Escolha um antecedente">
            Pegue um da lista acima ou monte o seu em “Criar o seu”. Ele rende perícias, uma característica
            especial e ideias para interpretar o personagem.
          </Waiting>
        )}
      </div>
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
    <>
      <Block title="Nome do antecedente">
        <Field label="Como ele é chamado?" htmlFor={`${id}-name`}>
          <Input
            id={`${id}-name`}
            maxLength={60}
            placeholder="Ex.: Guarda de caravana"
            value={value.name}
            onChange={(e) => set({ name: e.target.value })}
          />
        </Field>
      </Block>

      <Block title="Perícias" aside={<Counter n={value.skills.length} of={2} />} note="Duas perícias quaisquer.">
        <div className="dfg-chips">
          {ALL_SKILLS.map((skill) => {
            const sel = value.skills.includes(skill);
            return (
              <Chip key={skill} on={sel} disabled={!sel && value.skills.length >= 2} onClick={() => toggleSkill(skill)}>
                {skill}
              </Chip>
            );
          })}
        </div>
      </Block>

      <Block
        title="Ferramentas e idiomas"
        aside={<Counter n={used} of={2} />}
        note="Duas proficiências no total, divididas como quiser. Os idiomas são escolhidos na etapa Descrição."
      >
        <p className="k-eyebrow">Idiomas extras</p>
        <div className="dfg-chips">
          {[0, 1, 2].map((n) => (
            <Chip key={n} on={value.languages === n} disabled={value.tools.length + n > 2} onClick={() => set({ languages: n })}>
              {n}
            </Chip>
          ))}
        </div>
        <p className="k-eyebrow">Ferramentas</p>
        <div className="dfg-chips">
          {CUSTOM_BACKGROUND_TOOLS.map((tool) => {
            const sel = value.tools.includes(tool);
            return (
              <Chip key={tool} on={sel} disabled={!sel && used >= 2} onClick={() => toggleTool(tool)}>
                {tool}
              </Chip>
            );
          })}
        </div>
      </Block>

      <Block title="Característica" note="Combine com o Mestre um benefício parecido com o do Acólito: contatos, abrigo, acesso a algum lugar.">
        <Field label="Nome da característica" htmlFor={`${id}-feat`}>
          <Input
            id={`${id}-feat`}
            maxLength={80}
            placeholder="Ex.: Estrada conhecida"
            value={value.feature}
            onChange={(e) => set({ feature: e.target.value })}
          />
        </Field>
        <Field label="O que ela faz" htmlFor={`${id}-featdesc`}>
          <Textarea
            id={`${id}-featdesc`}
            maxLength={1200}
            value={value.featureDesc}
            onChange={(e) => set({ featureDesc: e.target.value })}
          />
        </Field>
      </Block>

      <Block title="Equipamento inicial" note="Traço, ideal, vínculo e fraqueza você escreve na etapa Descrição.">
        <ul className="dfg-bullets">
          {CUSTOM_BACKGROUND_EQUIPMENT.map((eq) => <li key={eq}>{eq}</li>)}
        </ul>
      </Block>
    </>
  );
}

function TraitList({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="k-stack" style={{ "--k-gap": "6px" } as React.CSSProperties}>
      <p className="k-eyebrow">{label}</p>
      <ul className="dfg-bullets">
        {items.map((item, i) => <li key={i}>{item}</li>)}
      </ul>
    </div>
  );
}
