"use client";

import { useRef, useState } from "react";
import { CLASSES, ARCHETYPE_LABEL, ARCHETYPE_FORMULA, ARCHETYPE_DESCRIPTION } from "@/lib/starwars/classes";
import { getClassAbilities, getAbilitiesGroupedByLevel } from "@/lib/starwars/powers/registry";
import { POOL_CLASS_IDS } from "@/lib/starwars/leveling";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { CLASS_GLYPH } from "./glyphs";
import "./starwars-steps.css";

interface Props { classId: string | null; classAbilityChoice: string | null; onChange: (p: Partial<WizardData>) => void }

const SELECTABLE = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);

export function StepClass({ classId, classAbilityChoice, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const cls = classId ? CLASSES.find((c) => c.id === classId) : undefined;
  const firstAbilities = cls ? getClassAbilities(cls.id).filter((a) => a.level === 1) : [];
  const grouped = cls ? getAbilitiesGroupedByLevel(cls.id, 30) : [];
  const isPoolClass = cls ? POOL_CLASS_IDS.has(cls.id) : false;
  const [showAll, setShowAll] = useState(false);

  function pick(id: string) {
    if (classId === id) return;
    onChange({ classId: id, classAbilityChoice: "" });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  const F = cls ? ARCHETYPE_FORMULA[cls.archetype] : null;

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 3 · Classe"
        title={<>Escolha a <em>Classe</em> do seu personagem</>}
        lead="Sua classe define papel, arquétipo (Marcial / Especialista / Sensível à Força) e progressão de habilidades até o nível 2000."
      />

      <Codex
        label="Classes"
        count={SELECTABLE.length}
        options={SELECTABLE.map((c) => (
          <CodexOption
            key={c.id}
            glyph={CLASS_GLYPH[c.id] ?? "sword"}
            name={c.name}
            meta={ARCHETYPE_LABEL[c.archetype]}
            selected={classId === c.id}
            onSelect={() => pick(c.id)}
          />
        ))}
      >
        {cls && F ? (
          <article key={cls.id} ref={pageRef} className="cx-page" aria-label={cls.name}>
            <CodexHero
              emblem={<Glyph name={CLASS_GLYPH[cls.id] ?? "sword"} size={76} on />}
              kicker={`Classe ${ARCHETYPE_LABEL[cls.archetype]}`}
              name={cls.name}
              desc={cls.description}
              facts={[
                { k: "Arquétipo", v: ARCHETYPE_LABEL[cls.archetype], accent: true },
                { k: "Vida (PV)", v: `${F.pv1Base}+Vig×${F.pv1VigMult}` },
                { k: "Energia (PE)", v: `${F.pe1Base}+Sen×${F.pe1SenMult}` },
                { k: "Perícias", v: `×${F.skillMultiplier}` },
              ]}
            />
            <div className="cx-body">
              <blockquote className="cx-quote">
                <strong>{ARCHETYPE_LABEL[cls.archetype]}:</strong> {ARCHETYPE_DESCRIPTION[cls.archetype]}
              </blockquote>

              {firstAbilities.length > 1 ? (
                <CodexSection
                  act
                  title={isPoolClass ? "Pool de nível 1" : "Habilidade de nível 1"}
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={classAbilityChoice ? "" : undefined}>{classAbilityChoice ? "Escolhida" : "0/1"}</span>}
                  note={isPoolClass ? "Escolha 1 do Pool de Nível 1." : "Escolha 1 habilidade de nível 1."}
                >
                  <div className="sw-picks">
                    {firstAbilities.map((a) => (
                      <button key={a.name} type="button" className="wz-choice" aria-pressed={classAbilityChoice === a.name} onClick={() => onChange({ classAbilityChoice: a.name })}>
                        <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
                        <span className="wz-choice__title">{a.name}{a.combat ? <span className="sw-combat"> (combate)</span> : null}</span>
                        <span className="wz-choice__desc">{a.description}</span>
                      </button>
                    ))}
                  </div>
                </CodexSection>
              ) : firstAbilities.length === 1 ? (
                <CodexSection title="Habilidade de nível 1">
                  <ul className="cx-feats cx-feats--1">
                    {firstAbilities.map((a) => (
                      <li key={a.name} className="cx-feat">
                        <div>
                          <b>{a.name}{a.combat ? <span className="sw-combat"> (combate)</span> : null}</b>
                          <span>{a.description}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </CodexSection>
              ) : null}

              <CodexSection
                title="Progressão"
                note="Habilidades que a classe ganha ao subir de nível, até o nível 25."
                aside={
                  <Button type="button" variant="ghost" size="sm" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Ocultar progressão" : "Ver progressão completa"}
                  </Button>
                }
              >
                {showAll && (
                  <div className="sw-progress">
                    {grouped.map(({ level, abilities }) => (
                      <div key={level}>
                        <h5 className="sw-progress__k">{isPoolClass ? `Pool de Nível ${level}` : `Nível de Classe ${level}`}</h5>
                        <ul className="cx-feats cx-feats--1">
                          {abilities.map((a) => (
                            <li key={a.name} className="cx-feat">
                              <div>
                                <b>{a.name}{a.combat ? <span className="sw-combat"> (combate)</span> : null}</b>
                                <span>{a.description}</span>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="blade" title="Escolha uma classe">
            <p>
              A classe decide o arquétipo, as fórmulas de vida e energia, o número de perícias e as
              habilidades que o personagem já tem no nível 1. Escolha uma das {SELECTABLE.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
