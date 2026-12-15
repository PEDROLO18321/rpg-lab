"use client";

import { Pencil } from "lucide-react";
import { SPECIES_BY_ID, TIER_LABEL } from "@/lib/starwars/species";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { CLASS_BY_ID, ARCHETYPE_LABEL } from "@/lib/starwars/classes";
import { getClassAbilities } from "@/lib/starwars/powers/registry";
import { PATH_LABEL, ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type StarWarsAttrs } from "@/lib/starwars/data";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { computeVitals, planetSkillBonus, effectivePlanetSkill } from "@/lib/starwars/creation";
import { Badge, Button, Monogram, Orb, Panel, Stat } from "@/components/kit";
import type { WizardData, DescData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

// Índices das etapas do assistente, para os botões "Mudar".
const STEP = { species: 0, planet: 1, cls: 2, attrs: 3, skills: 4, path: 5, desc: 6 } as const;

interface Props {
  data: Partial<WizardData>;
  attrsFinal: StarWarsAttrs;
  skillCount: number;
  onEdit?: (step: number) => void;
}

const DESC_LABELS: { key: keyof DescData; label: string }[] = [
  { key: "organization", label: "Organização" },
  { key: "appearance", label: "Aparência" },
  { key: "personality", label: "Personalidade" },
  { key: "history", label: "História" },
  { key: "objective", label: "Objetivo" },
];

// Sem onEdit a revisão é só leitura e o botão não existe.
function editAction(step: number, label: string, onEdit?: (step: number) => void) {
  if (!onEdit) return undefined;
  return <Button size="sm" variant="ghost" icon={<Pencil />} aria-label={`Mudar ${label}`} onClick={() => onEdit(step)}>Mudar</Button>;
}

export function StepReview({ data, attrsFinal, skillCount, onEdit }: Props) {
  const species = data.speciesId ? SPECIES_BY_ID[data.speciesId] : undefined;
  const planet = data.planetId ? PLANET_BY_ID[data.planetId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const vitals = data.classId && data.speciesId ? computeVitals(data.classId, data.speciesId, attrsFinal.vig, attrsFinal.sen, attrsFinal.pre) : null;
  const planetSkill = effectivePlanetSkill(data.planetId, data.planetSkillChoice);
  const freeSkills = [...(species?.initialSkills ?? []), ...(planetSkill ? [planetSkill] : [])];
  const allSkills = [...new Set([...freeSkills, ...(data.skillChoices ?? [])])];
  const descFilled = DESC_LABELS.filter(({ key }) => !!data.desc?.[key]);

  // Habilidade de nível 1: a escolhida, ou a única que a classe oferece.
  const firstAbilities = cls ? getClassAbilities(cls.id).filter((a) => a.level === 1) : [];
  const level1 = firstAbilities.length > 1 ? firstAbilities.filter((a) => a.name === data.classAbilityChoice) : firstAbilities;
  const subtitle = [species?.name, planet?.name, cls?.name, data.pathId ? PATH_LABEL[data.pathId] : null].filter(Boolean).join(" · ");

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop step="Etapa 8 de 8" title="Última olhada" lead="Confira o personagem. Se algo não combina, use Mudar para voltar àquela etapa; as outras escolhas ficam como estão." />

      <Panel tone="glow">
        <div className="swf-rev-hero">
          <Monogram name={data.charName || "?"} size={72} />
          <div className="swf-rev-hero__id">
            <span className="k-eyebrow">Nível 1</span>
            <h3 className="k-h1">{data.charName || "Sem nome"}</h3>
            {subtitle && <p className="k-text">{subtitle}</p>}
          </div>
          {vitals && (
            <div className="swf-rev-vitals">
              <Stat label="Vida" value={vitals.pvMax} accent />
              <Stat label="Energia" value={vitals.peMax} accent />
              <Stat label="Poder" value={vitals.ppMax} />
            </div>
          )}
        </div>
      </Panel>

      <Panel title="Atributos" actions={editAction(STEP.attrs, "atributos", onEdit)}>
        <div className="swf-rev-six">
          {ATTR_KEYS.map((k) => {
            const bonus = attrsFinal[k] - (data.attrBases?.[k] ?? 0);
            return <Orb key={k} label={ATTR_LABEL[k]} value={attrsFinal[k]} mod={bonus !== 0 ? `${bonus > 0 ? "+" : "−"}${Math.abs(bonus)} espécie` : ATTR_ABBR[k]} />;
          })}
        </div>
      </Panel>

      <div className="swf-rev-grid">
        <Panel title="Origem" actions={editAction(STEP.species, "espécie", onEdit)}>
          <div className="k-stack">
            {species && (
              <div className="k-stack" style={{ "--k-gap": "var(--sp-1)" } as React.CSSProperties}>
                <div className="k-row"><strong className="k-h3">{species.name}</strong><Badge tone="accent">{TIER_LABEL[species.tier]}</Badge></div>
                <p className="swf-quote">{species.appearance}</p>
              </div>
            )}
            {planet && (
              <div className="k-stack" style={{ "--k-gap": "var(--sp-1)" } as React.CSSProperties}>
                <div className="k-row k-row--between"><strong className="k-h3">{planet.name}</strong>{editAction(STEP.planet, "planeta", onEdit)}</div>
                <span className="k-eyebrow">{planet.naturalAbility.name}</span>
                <p className="k-small">{planet.naturalAbility.description}</p>
              </div>
            )}
          </div>
        </Panel>

        <Panel title="Vocação" actions={editAction(STEP.cls, "classe", onEdit)}>
          <div className="k-stack">
            {cls && (
              <div className="k-row"><strong className="k-h3">{cls.name}</strong><Badge tone="accent">{ARCHETYPE_LABEL[cls.archetype]}</Badge></div>
            )}
            {level1.map((a) => (
              <div key={a.name}>
                <strong className="k-text" style={{ color: "var(--text)" }}>{a.name}</strong>
                <p className="k-small">{a.description}</p>
              </div>
            ))}
            {data.pathId && (
              <div className="k-row k-row--between">
                <span className="k-text">Caminho: <strong style={{ color: "var(--text)" }}>{PATH_LABEL[data.pathId]}</strong></span>
                {editAction(STEP.path, "caminho", onEdit)}
              </div>
            )}
          </div>
        </Panel>
      </div>

      <Panel title="Perícias treinadas" eyebrow={`${allSkills.length} no total (${skillCount} escolhidas por você)`} actions={editAction(STEP.skills, "perícias", onEdit)}>
        {allSkills.length === 0 ? (
          <p className="k-text">Nenhuma perícia marcada.</p>
        ) : (
          <div className="swf-chips">
            {allSkills.map((id) => {
              const bonus = planetSkillBonus(data.planetId, data.planetSkillChoice, id);
              return <span key={id} className="swf-tag">{SKILL_BY_ID[id]?.name}{bonus ? " +5" : ""}</span>;
            })}
          </div>
        )}
      </Panel>

      {descFilled.length > 0 && (
        <Panel title="História" actions={editAction(STEP.desc, "descrição", onEdit)}>
          <div className="k-stack">
            {descFilled.map(({ key, label }) => (
              <div key={key}>
                <span className="k-eyebrow">{label}</span>
                <p className="k-text">{data.desc?.[key]}</p>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
