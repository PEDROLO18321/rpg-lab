"use client";

import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { PATH_LABEL, ATTR_KEYS, ATTR_LABEL, type StarWarsAttrs } from "@/lib/starwars/data";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { computeVitals, planetSkillBonus, effectivePlanetSkill } from "@/lib/starwars/creation";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { SW, Gauge } from "../../ui";
import "./starwars-steps.css";

interface Props { data: Partial<WizardData>; attrsFinal: StarWarsAttrs; skillCount: number }

export function StepReview({ data, attrsFinal, skillCount }: Props) {
  const species = data.speciesId ? SPECIES_BY_ID[data.speciesId] : undefined;
  const planet = data.planetId ? PLANET_BY_ID[data.planetId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const vitals = data.classId && data.speciesId ? computeVitals(data.classId, data.speciesId, attrsFinal.vig, attrsFinal.sen, attrsFinal.pre) : null;
  const planetSkill = effectivePlanetSkill(data.planetId, data.planetSkillChoice);
  const freeSkills = [...(species?.initialSkills ?? []), ...(planetSkill ? [planetSkill] : [])];
  const allSkills = [...new Set([...freeSkills, ...(data.skillChoices ?? [])])];

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 8 de 8" title="Revisão Final" lead="Confira tudo antes de dar vida ao personagem." />

      <div className="wz-detail">
        <div>
          <h3 className="sw-detail-title sw-detail-title--lg">{data.charName || "(sem nome)"}</h3>
          <div className="sw-row">
            <span className="wz-tag wz-tag--accent">{species?.name}</span>
            <span className="wz-tag sw-tag--gold">{planet?.name}</span>
            <span className="wz-tag">{data.pathId ? PATH_LABEL[data.pathId] : "—"}</span>
            <span className="wz-tag wz-tag--accent">{cls?.name}</span>
          </div>
        </div>

        <div className="wz-grid" style={{ "--wz-min": "100px", gap: 8 } as React.CSSProperties}>
          {ATTR_KEYS.map((k) => (
            <div key={k} className="wz-stat wz-stat--accent" style={{ textAlign: "center" }}>
              <span className="wz-stat__k">{ATTR_LABEL[k]}</span>
              <span className="wz-stat__v" style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1.2rem" }}>{attrsFinal[k]}</span>
            </div>
          ))}
        </div>

        {vitals && (
          <div className="sw-block" style={{ flexDirection: "row", flexWrap: "wrap", gap: 24 }}>
            <Gauge label="Vida" current={vitals.pvMax} max={vitals.pvMax} color="#e06c6c" compact />
            <Gauge label="Energia" current={vitals.peMax} max={vitals.peMax} color={SW.accentLight} compact />
            <Gauge label="Poder" current={vitals.ppMax} max={vitals.ppMax} color={SW.gold} compact />
          </div>
        )}

        <div className="sw-block">
          <p className="wz-label">Perícias Iniciante ({allSkills.length}/{skillCount + freeSkills.length})</p>
          <div className="wz-chips">
            {allSkills.map((id) => {
              const bonus = planetSkillBonus(data.planetId, data.planetSkillChoice, id);
              return (
                <span key={id} className={bonus ? "wz-tag sw-tag--gold" : "wz-tag"}>
                  {SKILL_BY_ID[id]?.name}{bonus ? " (+5 planeta)" : ""}
                </span>
              );
            })}
          </div>
        </div>

        {planet && (
          <p className="sw-text sw-text--sm sw-gold">
            {planet.naturalAbility.name}: {planet.naturalAbility.description}
          </p>
        )}

        {(data.desc?.organization || data.desc?.history) && (
          <div className="sw-block">
            {data.desc?.organization && <p className="sw-text sw-text--sm">Organização: {data.desc.organization}</p>}
            {data.desc?.history && <p className="sw-text sw-text--sm">História: {data.desc.history}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
