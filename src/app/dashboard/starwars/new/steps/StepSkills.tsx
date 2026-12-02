"use client";

import { SKILLS } from "@/lib/starwars/skills";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { ATTR_ABBR } from "@/lib/starwars/data";
import { planetSkillBonus, effectivePlanetSkill } from "@/lib/starwars/creation";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection } from "@/components/creation/Codex";
import { Icon } from "@/components/ui/Icon";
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
      <StepHeading
        kicker="Passo 5 · Perícias"
        title={<>Escolha as <em>Perícias</em></>}
        lead="As perícias da sua espécie e a da Habilidade Natal do seu planeta já vêm treinadas (Iniciante) de graça — a do planeta ainda recebe +5 extra por cima. Escolha o restante."
      />

      <CodexSection
        act
        title="Perícias treinadas"
        badge="Obrigatório"
        aside={<span className="wz-counter" data-done={skillChoices.length === skillCount ? "" : undefined}>{skillChoices.length}/{skillCount} selecionadas</span>}
        note="Marcadas com espécie ou planeta já vêm de graça e não gastam escolha."
      >
        <div className="sw-skills">
          {SKILLS.map((s) => {
            const isFree = free.includes(s.id);
            const isSel = isFree || skillChoices.includes(s.id);
            const planetBonus = planetSkillBonus(planetId, planetSkillChoice, s.id);
            const fromSpecies = alreadyFromSpecies.includes(s.id);
            const fromPlanet = planetSkill === s.id;
            const isDisabled = isFree || (!isSel && skillChoices.length >= skillCount);
            return (
              <button
                key={s.id}
                type="button"
                className="sw-skill"
                aria-pressed={isSel}
                data-locked={isFree || undefined}
                disabled={isDisabled}
                onClick={() => toggle(s.id)}
              >
                <span className="sw-skill__box" aria-hidden>{isSel && <Icon name="check" size={16} />}</span>
                <span className="sw-skill__name">
                  {s.name}
                  {(fromSpecies || fromPlanet) && <small>{fromSpecies ? "espécie" : "planeta"}</small>}
                </span>
                <span className="sw-skill__attr">{s.attrs.map((a) => ATTR_ABBR[a]).join("/")}</span>
                {planetBonus ? <span className="wz-tag sw-tag--gold">+5 planeta</span> : <span />}
              </button>
            );
          })}
        </div>
      </CodexSection>
    </div>
  );
}
