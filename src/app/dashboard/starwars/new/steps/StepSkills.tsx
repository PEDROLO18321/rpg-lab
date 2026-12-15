"use client";

import { SKILLS } from "@/lib/starwars/skills";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { ATTR_ABBR } from "@/lib/starwars/data";
import { planetSkillBonus, effectivePlanetSkill } from "@/lib/starwars/creation";
import { Badge, Meter, Panel, Pick } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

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
    if (skillChoices.includes(id)) onChange({ skillChoices: skillChoices.filter((x) => x !== id) });
    else if (skillChoices.length < skillCount) onChange({ skillChoices: [...skillChoices, id] });
  }

  const done = skillChoices.length === skillCount;

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 5 de 8"
        title="No que você é treinado?"
        lead="As perícias da espécie e a do planeta já vêm no grau Iniciante, sem gastar escolha (a do planeta ainda ganha o +5). Marque as demais até completar a cota."
      />

      <Panel tone={done ? "glow" : "plain"} title="Sua cota" actions={<Badge tone={done ? "good" : "accent"}>{skillChoices.length} de {skillCount}</Badge>}>
        <Meter value={skillChoices.length} max={Math.max(1, skillCount)} display={done ? "Cota completa" : `Faltam ${skillCount - skillChoices.length}`} tone={done ? "good" : "accent"} />
      </Panel>

      <div className="swf-skills">
        {SKILLS.map((s) => {
          const isFree = free.includes(s.id);
          const isSel = isFree || skillChoices.includes(s.id);
          const planetBonus = planetSkillBonus(planetId, planetSkillChoice, s.id);
          const origin = alreadyFromSpecies.includes(s.id) ? "da espécie" : planetSkill === s.id ? "do planeta" : null;
          return (
            <Pick
              key={s.id}
              selected={isSel}
              className="swf-skill"
              data-locked={isFree}
              disabled={!isFree && !isSel && skillChoices.length >= skillCount}
              aria-disabled={isFree || undefined}
              onClick={() => toggle(s.id)}
            >
              <span className="swf-skill__name">
                {s.name}
                {origin && <small>{origin}{planetBonus ? " · +5" : ""}</small>}
              </span>
              <span className="swf-skill__attr">{s.attrs.map((a) => ATTR_ABBR[a]).join("/")}</span>
            </Pick>
          );
        })}
      </div>
    </div>
  );
}
