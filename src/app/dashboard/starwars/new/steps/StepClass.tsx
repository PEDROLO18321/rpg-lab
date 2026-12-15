"use client";

import { useState } from "react";
import { CLASSES, ARCHETYPE_LABEL, ARCHETYPE_FORMULA, ARCHETYPE_DESCRIPTION } from "@/lib/starwars/classes";
import { getClassAbilities, getAbilitiesGroupedByLevel } from "@/lib/starwars/powers/registry";
import { POOL_CLASS_IDS } from "@/lib/starwars/leveling";
import { Badge, Button, Panel, Pick, Stat } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

interface Props { classId: string | null; classAbilityChoice: string | null; onChange: (p: Partial<WizardData>) => void }

const SELECTABLE = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);

export function StepClass({ classId, classAbilityChoice, onChange }: Props) {
  const cls = classId ? CLASSES.find((c) => c.id === classId) : undefined;
  const firstAbilities = cls ? getClassAbilities(cls.id).filter((a) => a.level === 1) : [];
  const grouped = cls ? getAbilitiesGroupedByLevel(cls.id, 30) : [];
  const isPoolClass = cls ? POOL_CLASS_IDS.has(cls.id) : false;
  const [showAll, setShowAll] = useState(false);
  const F = cls ? ARCHETYPE_FORMULA[cls.archetype] : null;

  function pick(id: string) {
    if (classId === id) return;
    onChange({ classId: id, classAbilityChoice: "" });
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 3 de 8"
        title="O que você faz melhor?"
        lead="A classe decide o arquétipo (Marcial, Especialista ou Sensível à Força), as fórmulas de vida e energia, quantas perícias você treina e o que sabe fazer já no nível 1."
      />

      <div className="swf-browse">
        <div className="k-grid" style={{ "--k-min": "190px", "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
          {SELECTABLE.map((c) => (
            <Pick key={c.id} selected={classId === c.id} className="swf-opt" onClick={() => pick(c.id)}>
              <span className="swf-opt__name">{c.name}</span>
              <span className="swf-opt__meta">{ARCHETYPE_LABEL[c.archetype]}</span>
            </Pick>
          ))}
        </div>

        <aside className="swf-aside" aria-label="Detalhes da classe">
          {cls && F ? (
            <>
              <Panel tone="glow" title={cls.name} eyebrow={`Classe ${ARCHETYPE_LABEL[cls.archetype]}`} key={cls.id}>
                <div className="k-stack">
                  <p className="k-text">{cls.description}</p>
                  <blockquote className="swf-quote"><strong>{ARCHETYPE_LABEL[cls.archetype]}:</strong> {ARCHETYPE_DESCRIPTION[cls.archetype]}</blockquote>
                  <div className="k-grid" style={{ "--k-min": "100px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    <Stat label="Vida" value={`${F.pv1Base}+VIG×${F.pv1VigMult}`} />
                    <Stat label="Energia" value={`${F.pe1Base}+SEN×${F.pe1SenMult}`} />
                    <Stat label="Perícias" value={`×${F.skillMultiplier}`} sub="INT" />
                  </div>
                </div>
              </Panel>

              {firstAbilities.length > 1 ? (
                <Panel
                  title={isPoolClass ? "Escolha do nível 1" : "Habilidade de nível 1"}
                  actions={<Badge tone={classAbilityChoice ? "good" : "accent"}>{classAbilityChoice ? "Escolhida" : "Obrigatório"}</Badge>}
                >
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    <p className="k-small">{isPoolClass ? "Escolha 1 habilidade do conjunto de nível 1." : "Escolha 1 das habilidades de nível 1."}</p>
                    {firstAbilities.map((a) => (
                      <Pick key={a.name} selected={classAbilityChoice === a.name} onClick={() => onChange({ classAbilityChoice: a.name })}>
                        <span className="swf-opt__name">{a.name}{a.combat ? " (combate)" : ""}</span>
                        <span className="swf-opt__meta">{a.description}</span>
                      </Pick>
                    ))}
                  </div>
                </Panel>
              ) : firstAbilities.length === 1 ? (
                <Panel title="Habilidade de nível 1">
                  {firstAbilities.map((a) => (
                    <div key={a.name} className="k-stack" style={{ "--k-gap": "var(--sp-1)" } as React.CSSProperties}>
                      <strong className="k-h3">{a.name}{a.combat ? " (combate)" : ""}</strong>
                      <p className="k-text">{a.description}</p>
                    </div>
                  ))}
                </Panel>
              ) : null}

              <Panel
                title="Para onde a classe vai"
                actions={
                  <Button size="sm" variant="ghost" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                    {showAll ? "Esconder" : "Ver até o nível 30"}
                  </Button>
                }
              >
                {showAll ? (
                  <div className="k-stack">
                    {grouped.map(({ level, abilities }) => (
                      <div key={level} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                        <span className="k-eyebrow">{isPoolClass ? `Conjunto do nível ${level}` : `Nível de classe ${level}`}</span>
                        {abilities.map((a) => (
                          <div key={a.name}>
                            <strong className="k-text" style={{ color: "var(--text)" }}>{a.name}{a.combat ? " (combate)" : ""}</strong>
                            <p className="k-small">{a.description}</p>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="k-small">As habilidades que a classe ganha a cada nível, até o 30.</p>
                )}
              </Panel>
            </>
          ) : (
            <Panel>
              <p className="k-text">Escolha uma das {SELECTABLE.length} classes para ver as fórmulas de vida e energia e as habilidades iniciais.</p>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}
