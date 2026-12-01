"use client";

import { SKILLS } from "@/lib/starwars/skills";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { ATTR_ABBR } from "@/lib/starwars/data";
import { planetSkillBonus, effectivePlanetSkill } from "@/lib/starwars/creation";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import "./starwars-steps.css";

interface Props {
  classId: string | null;
  speciesId: string | null;
  planetId: string | null;
  planetSkillChoice: string | null;
  skillCount: number;
  skillChoices: string[];
  onChange: (p: Partial<WizardData>) => void;
}

export function StepSkills({ speciesId, planetId, planetSkillChoice, skillCount, skillChoices, onChange }: Props) {
  const species = speciesId ? SPECIES_BY_ID[speciesId] : undefined;
  const alreadyFromSpecies = species?.initialSkills ?? [];
  const planetSkill = effectivePlanetSkill(planetId, planetSkillChoice);
  const free = [...alreadyFromSpecies, ...(planetSkill ? [planetSkill] : [])];

  function toggle(id: string) {
    if (free.includes(id)) return;
    const has = skillChoices.includes(id);
    if (has) {
      onChange({ skillChoices: skillChoices.filter((x) => x !== id) });
    } else if (skillChoices.length < skillCount) {
      onChange({ skillChoices: [...skillChoices, id] });
    }
  }

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 5 de 8" title="Perícias" lead="As perícias da sua espécie e a da Habilidade Natal do seu planeta já vêm treinadas (Iniciante) de graça — a do planeta ainda recebe +5 extra por cima. Escolha o restante." />

      <div>
        <span className="wz-counter" data-done={skillChoices.length === skillCount ? "" : undefined}>{skillChoices.length}/{skillCount} selecionadas</span>
      </div>

      <div className="wz-chips">
        {SKILLS.map((s) => {
          const isFree = free.includes(s.id);
          const isSel = isFree || skillChoices.includes(s.id);
          const planetBonus = planetSkillBonus(planetId, planetSkillChoice, s.id);
          const fromSpecies = alreadyFromSpecies.includes(s.id);
          const fromPlanet = planetSkill === s.id;
          return (
            <button key={s.id} type="button" className="wz-chip sw-skill" aria-pressed={isSel} data-planet={planetBonus ? "" : undefined} onClick={() => toggle(s.id)} disabled={isFree}>
              <span>{s.name}{fromSpecies ? " · espécie" : fromPlanet ? " · planeta" : ""}</span>
              <small>{s.attrs.map((a) => ATTR_ABBR[a]).join("/")}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
