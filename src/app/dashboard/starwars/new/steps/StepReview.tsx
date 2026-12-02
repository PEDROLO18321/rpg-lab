"use client";

import { SPECIES_BY_ID, TIER_LABEL } from "@/lib/starwars/species";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { CLASS_BY_ID, ARCHETYPE_LABEL } from "@/lib/starwars/classes";
import { getClassAbilities } from "@/lib/starwars/powers/registry";
import { PATH_LABEL, ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type StarWarsAttrs } from "@/lib/starwars/data";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { computeVitals, planetSkillBonus, effectivePlanetSkill } from "@/lib/starwars/creation";
import type { WizardData, DescData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import type { IconName } from "@/components/ui/Icon";
import { SPECIES_GLYPH, PLANET_GLYPH, CLASS_GLYPH, PATH_GLYPH } from "./glyphs";
import "./starwars-steps.css";

// Índices dos passos do assistente, para os botões "Editar".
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

  const crests: { glyph: IconName; kind: string; name: string | undefined }[] = [
    { glyph: (data.speciesId && SPECIES_GLYPH[data.speciesId]) || "user", kind: "Espécie", name: species?.name },
    { glyph: (data.planetId && PLANET_GLYPH[data.planetId]) || "globe", kind: "Planeta", name: planet?.name },
    { glyph: (data.classId && CLASS_GLYPH[data.classId]) || "sword", kind: "Classe", name: cls?.name },
    { glyph: data.pathId ? PATH_GLYPH[data.pathId] : "scale", kind: "Caminho", name: data.pathId ? PATH_LABEL[data.pathId] : undefined },
  ];

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 8 · Revisão"
        title={<>Revisão do <em>Personagem</em></>}
        lead="Confira tudo antes de dar vida ao personagem."
      />

      <header className="swr-hero">
        <div className="swr-hero__top">
          <div className="swr-hero__id">
            <span className="swr-hero__kicker">Ficha · Nível 1</span>
            <h3 className="swr-hero__name">
              {data.charName || <span className="swr-hero__noname">(sem nome)</span>}
            </h3>
            {subtitle && <p className="swr-hero__sub">{subtitle}</p>}
          </div>
          <ul className="swr-crests">
            {crests.map((c) => (
              <li key={c.kind} className="swr-crest">
                <Glyph name={c.glyph} size={64} on />
                <span className="swr-crest__k">{c.kind}</span>
                <span className="swr-crest__v">{c.name ?? "—"}</span>
              </li>
            ))}
          </ul>
        </div>

        {vitals && (
          <dl className="swr-stats">
            <Stat k="Vida (PV)" v={String(vitals.pvMax)} accent />
            <Stat k="Energia (PE)" v={String(vitals.peMax)} accent />
            <Stat k="Poder (PP)" v={String(vitals.ppMax)} />
          </dl>
        )}
      </header>

      <CodexSection title="Atributos" aside={<EditButton step={STEP.attrs} label="atributos" onEdit={onEdit} />}>
        <div className="swr-abils">
          {ATTR_KEYS.map((k) => {
            const bonus = attrsFinal[k] - (data.attrBases?.[k] ?? 0);
            return (
              <div key={k} className="swr-abil">
                <span className="swr-abil__k">{ATTR_ABBR[k]}</span>
                <span className="swr-abil__v" data-neg={attrsFinal[k] < 0 || undefined}>{attrsFinal[k]}</span>
                <span className="swr-abil__n">{ATTR_LABEL[k]}</span>
                {bonus !== 0
                  ? <span className={bonus > 0 ? "wz-tag wz-tag--accent" : "wz-tag"}>{bonus > 0 ? `+${bonus}` : `−${-bonus}`} espécie</span>
                  : <span className="swr-abil__gap" aria-hidden />}
              </div>
            );
          })}
        </div>
      </CodexSection>

      <div className="swr-two">
        <div className="swr-col">
          <CodexSection
            title="Perícias Iniciante"
            badge={`${allSkills.length}/${skillCount + freeSkills.length}`}
            aside={<EditButton step={STEP.skills} label="perícias" onEdit={onEdit} />}
          >
            {allSkills.length === 0 ? (
              <p className="swr-none">Nenhuma selecionada</p>
            ) : (
              <ul className="swr-rows">
                {allSkills.map((id) => {
                  const bonus = planetSkillBonus(data.planetId, data.planetSkillChoice, id);
                  const origin = species?.initialSkills.includes(id) ? "espécie" : planetSkill === id ? "planeta" : null;
                  return (
                    <li key={id} className="swr-row" data-on="">
                      <span>
                        {SKILL_BY_ID[id]?.name}
                        {origin && <small>{origin}</small>}
                      </span>
                      {bonus ? <b>+5</b> : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </CodexSection>
        </div>

        <div className="swr-col">
          {species && (
            <CodexSection title="Espécie" badge={species.name} aside={<EditButton step={STEP.species} label="espécie" onEdit={onEdit} />}>
              <div className="wz-chips">
                <span className="wz-tag wz-tag--accent">{TIER_LABEL[species.tier]}</span>
              </div>
              <blockquote className="cx-quote">{species.appearance}</blockquote>
            </CodexSection>
          )}

          {planet && (
            <CodexSection title="Planeta" badge={planet.name} aside={<EditButton step={STEP.planet} label="planeta" onEdit={onEdit} />}>
              <ul className="cx-feats cx-feats--1">
                <li className="cx-feat"><div><b>{planet.naturalAbility.name}</b><span>{planet.naturalAbility.description}</span></div></li>
              </ul>
            </CodexSection>
          )}

          {cls && (
            <CodexSection title="Classe" badge={cls.name} aside={<EditButton step={STEP.cls} label="classe" onEdit={onEdit} />}>
              <div className="wz-chips">
                <span className="wz-tag wz-tag--accent">{ARCHETYPE_LABEL[cls.archetype]}</span>
              </div>
              {level1.length > 0 && (
                <ul className="cx-feats cx-feats--1">
                  {level1.map((a) => (
                    <li key={a.name} className="cx-feat"><div><b>{a.name}</b><span>{a.description}</span></div></li>
                  ))}
                </ul>
              )}
            </CodexSection>
          )}

          {data.pathId && (
            <CodexSection title="Caminho" badge={PATH_LABEL[data.pathId]} aside={<EditButton step={STEP.path} label="caminho" onEdit={onEdit} />} />
          )}
        </div>
      </div>

      {descFilled.length > 0 && (
        <CodexSection title="Descrição" aside={<EditButton step={STEP.desc} label="descrição" onEdit={onEdit} />}>
          {descFilled.map(({ key, label }) => (
            <div key={key} className="swr-q">
              <span className="swr-q__k">{label}</span>
              <blockquote className="cx-quote" data-long={key !== "organization" || undefined}>{data.desc?.[key]}</blockquote>
            </div>
          ))}
        </CodexSection>
      )}

      <div className="wz-callout">
        <div>
          Tudo certo? Clique em{" "}
          <strong>Criar Personagem</strong> para salvar.
        </div>
      </div>
    </div>
  );
}

// Sem onEdit (revisão somente leitura) o botão simplesmente não existe.
function EditButton({ step, label, onEdit }: { step: number; label: string; onEdit?: (step: number) => void }) {
  if (!onEdit) return null;
  return (
    <Button variant="ghost" size="sm" icon="arrowLeft" aria-label={`Editar ${label}`} onClick={() => onEdit(step)}>
      Editar
    </Button>
  );
}

function Stat({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="swr-stat" data-accent={accent || undefined}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
