"use client";

import { useRef } from "react";
import { PLANETS } from "@/lib/starwars/planets";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { PLANET_GLYPH } from "./glyphs";
import "./starwars-steps.css";

interface Props { planetId: string | null; planetSkillChoice: string | null; onChange: (p: Partial<WizardData>) => void }

const PLANETS_SORTED = [...PLANETS].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function StepPlanet({ planetId, planetSkillChoice, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const planet = planetId ? PLANETS.find((p) => p.id === planetId) : undefined;

  function pick(id: string) {
    if (planetId === id) return;
    const p = PLANETS.find((x) => x.id === id);
    onChange({ planetId: id, planetSkillChoice: p && p.naturalAbility.skills.length === 1 ? p.naturalAbility.skills[0] : "" });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  const skillName = (id: string) => SKILL_BY_ID[id]?.name ?? id;

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 2 · Planeta"
        title={<>Escolha o <em>Planeta de Origem</em></>}
        lead="Seu planeta natal concede uma Habilidade Natal: +5 fixo numa perícia específica, somado por cima do grau de treinamento. 28 planetas disponíveis."
      />

      <Codex
        label="Planetas"
        count={PLANETS.length}
        options={PLANETS_SORTED.map((p) => (
          <CodexOption
            key={p.id}
            glyph={PLANET_GLYPH[p.id] ?? "globe"}
            name={p.name}
            meta={p.naturalAbility.name}
            selected={planetId === p.id}
            onSelect={() => pick(p.id)}
          />
        ))}
      >
        {planet ? (
          <article key={planet.id} ref={pageRef} className="cx-page" aria-label={planet.name}>
            <CodexHero
              emblem={<Glyph name={PLANET_GLYPH[planet.id] ?? "globe"} size={76} on />}
              kicker="Planeta de origem"
              name={planet.name}
              desc={planet.description}
              facts={[
                { k: "Habilidade Natal", v: planet.naturalAbility.name, accent: true },
                { k: "Bônus", v: `+5 em ${planet.naturalAbility.skills.map(skillName).join(" ou ")}` },
              ]}
            />
            <div className="cx-body">
              {planet.naturalAbility.skills.length > 1 && (
                <CodexSection
                  act
                  title="Perícia do +5"
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={planetSkillChoice ? "" : undefined}>{planetSkillChoice ? "Escolhida" : "0/1"}</span>}
                  note="Escolha qual perícia recebe o +5."
                >
                  <div className="wz-chips" role="group" aria-label="Perícia que recebe o +5">
                    {planet.naturalAbility.skills.map((skillId) => (
                      <button key={skillId} type="button" className="wz-chip" aria-pressed={planetSkillChoice === skillId} onClick={() => onChange({ planetSkillChoice: skillId })}>
                        {skillName(skillId)}
                      </button>
                    ))}
                  </div>
                </CodexSection>
              )}

              <CodexSection title="Habilidade Natal">
                <ul className="cx-feats cx-feats--1">
                  <li className="cx-feat">
                    <div>
                      <b>{planet.naturalAbility.name}</b>
                      <span>{planet.naturalAbility.description}</span>
                    </div>
                  </li>
                </ul>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="globe" title="Escolha um planeta">
            <p>
              O mundo onde você nasceu dá uma Habilidade Natal: +5 numa perícia, por cima do treinamento.
              Escolha um dos {PLANETS.length} ao lado para ver tudo aqui.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
