"use client";

import { useRef } from "react";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import type { Background } from "@/lib/dnd/backgrounds";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { BACKGROUND_GLYPH } from "./glyphs";
import "./dnd-codex.css";

interface Props {
  selected: string | null;
  onChange: (partial: Partial<WizardData>) => void;
}

export function StepBackground({ selected, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const bg: Background | undefined = BACKGROUNDS.find((b) => b.id === selected);

  function toggle(id: string) {
    const isSelected = selected === id;
    onChange({ backgroundId: isSelected ? "" : id });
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
        count={BACKGROUNDS.length}
        options={BACKGROUNDS.map((b) => (
          <CodexOption
            key={b.id}
            glyph={BACKGROUND_GLYPH[b.id] ?? "scroll"}
            name={b.name}
            meta={b.skills.join(" · ")}
            selected={selected === b.id}
            onSelect={() => toggle(b.id)}
          />
        ))}
      >
        {bg ? (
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
              característica especial e ideias de personalidade. Escolha um dos {BACKGROUNDS.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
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
