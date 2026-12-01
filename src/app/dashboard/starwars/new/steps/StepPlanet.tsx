"use client";

import { useRef } from "react";
import { PLANETS } from "@/lib/starwars/planets";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { smoothScrollTo } from "@/lib/smoothScroll";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import "./starwars-steps.css";

interface Props { planetId: string | null; planetSkillChoice: string | null; onChange: (p: Partial<WizardData>) => void }

const PLANETS_SORTED = [...PLANETS].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function StepPlanet({ planetId, planetSkillChoice, onChange }: Props) {
  const planet = planetId ? PLANETS.find((p) => p.id === planetId) : undefined;
  const detailRef = useRef<HTMLDivElement>(null);

  function pick(id: string) {
    if (planetId === id) return;
    const p = PLANETS.find((x) => x.id === id);
    onChange({ planetId: id, planetSkillChoice: p && p.naturalAbility.skills.length === 1 ? p.naturalAbility.skills[0] : "" });
    setTimeout(() => { if (detailRef.current) smoothScrollTo(detailRef.current); }, 50);
  }

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 2 de 8" title="Planeta de Origem" lead="Seu planeta natal concede uma Habilidade Natal: +5 fixo numa perícia específica, somado por cima do grau de treinamento. 28 planetas disponíveis." />

      <div className="wz-grid" style={{ "--wz-min": "165px" } as React.CSSProperties}>
        {PLANETS_SORTED.map((p) => (
          <button key={p.id} type="button" className="wz-choice" aria-pressed={planetId === p.id} onClick={() => pick(p.id)}>
            <span className="wz-choice__check"><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">{p.name}</span>
            <span className="wz-choice__meta">{p.naturalAbility.name}</span>
          </button>
        ))}
      </div>

      {planet && (
        <div className="wz-detail" ref={detailRef} style={{ scrollMarginTop: 120 }}>
          <div>
            <h3 className="sw-detail-title">{planet.name}</h3>
            <p className="sw-text">{planet.description}</p>
          </div>
          <div className="sw-row">
            <span className="wz-tag sw-tag--gold">{planet.naturalAbility.name}: {planet.naturalAbility.description}</span>
          </div>

          {planet.naturalAbility.skills.length > 1 && (
            <div className="sw-block">
              <p className="wz-label">Escolha qual perícia recebe o +5</p>
              <div className="wz-chips">
                {planet.naturalAbility.skills.map((skillId) => (
                  <button key={skillId} type="button" className="wz-chip" aria-pressed={planetSkillChoice === skillId} onClick={() => onChange({ planetSkillChoice: skillId })}>
                    {SKILL_BY_ID[skillId]?.name ?? skillId}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
