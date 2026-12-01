"use client";

import { useRef, useState } from "react";
import { CLASSES, ARCHETYPE_LABEL, ARCHETYPE_FORMULA, ARCHETYPE_DESCRIPTION } from "@/lib/starwars/classes";
import { getClassAbilities, getAbilitiesGroupedByLevel } from "@/lib/starwars/powers/registry";
import { POOL_CLASS_IDS } from "@/lib/starwars/leveling";
import { smoothScrollTo } from "@/lib/smoothScroll";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import "./starwars-steps.css";

interface Props { classId: string | null; classAbilityChoice: string | null; onChange: (p: Partial<WizardData>) => void }

export function StepClass({ classId, classAbilityChoice, onChange }: Props) {
  const cls = classId ? CLASSES.find((c) => c.id === classId) : undefined;
  const selectable = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);
  const firstAbilities = cls ? getClassAbilities(cls.id).filter((a) => a.level === 1) : [];
  const grouped = cls ? getAbilitiesGroupedByLevel(cls.id, 30) : [];
  const isPoolClass = cls ? POOL_CLASS_IDS.has(cls.id) : false;
  const detailRef = useRef<HTMLDivElement>(null);
  const [showAll, setShowAll] = useState(false);

  function pick(id: string) {
    if (classId === id) return;
    onChange({ classId: id, classAbilityChoice: "" });
    setTimeout(() => { if (detailRef.current) smoothScrollTo(detailRef.current); }, 50);
  }

  const F = cls ? ARCHETYPE_FORMULA[cls.archetype] : null;

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 3 de 8" title="Classe" lead="Sua classe define papel, arquétipo (Marcial / Especialista / Sensível à Força) e progressão de habilidades até o nível 2000." />

      <div className="wz-grid" style={{ "--wz-min": "175px" } as React.CSSProperties}>
        {selectable.map((c) => (
          <button key={c.id} type="button" className="wz-choice" aria-pressed={classId === c.id} onClick={() => pick(c.id)}>
            <span className="wz-choice__check"><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">{c.name}</span>
            <span className="wz-choice__meta">{ARCHETYPE_LABEL[c.archetype]}</span>
          </button>
        ))}
      </div>

      {cls && F && (
        <div className="wz-detail" ref={detailRef} style={{ scrollMarginTop: 120 }}>
          <div>
            <h3 className="sw-detail-title">{cls.name}</h3>
            <p className="sw-text">{cls.description}</p>
          </div>

          <p className="sw-note sw-note--accent">
            <strong>{ARCHETYPE_LABEL[cls.archetype]}:</strong> {ARCHETYPE_DESCRIPTION[cls.archetype]}
          </p>

          <div className="sw-row">
            <span className="wz-tag wz-tag--accent">{ARCHETYPE_LABEL[cls.archetype]}</span>
            <span className="wz-tag sw-tag--wrap">PV {F.pv1Base}+Vig×{F.pv1VigMult} (+{F.pvPerLevelBase}+Vig×{F.pvPerLevelVigMult}/nível)</span>
            <span className="wz-tag sw-tag--wrap">PE {F.pe1Base}+Sen×{F.pe1SenMult} (+{F.pePerLevelBase}+Sen×{F.pePerLevelSenMult}/nível)</span>
            <span className="wz-tag sw-tag--wrap">Perícias ×{F.skillMultiplier}</span>
          </div>

          {firstAbilities.length > 0 && (
            <div className="sw-block">
              <p className="wz-label">
                {isPoolClass ? "Escolha 1 do Pool de Nível 1" : firstAbilities.length > 1 ? "Escolha 1 habilidade de nível 1" : "Habilidade de nível 1"}
              </p>
              {firstAbilities.length > 1 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {firstAbilities.map((a) => (
                    <button key={a.name} type="button" className="wz-choice sw-ability" aria-pressed={classAbilityChoice === a.name} onClick={() => onChange({ classAbilityChoice: a.name })}>
                      <span className="wz-choice__title">{a.name}{a.combat ? <span className="sw-combat"> (combate)</span> : null}</span>
                      <span className="wz-choice__desc" style={{ display: "block" }}>{a.description}</span>
                    </button>
                  ))}
                </div>
              ) : (
                firstAbilities.map((a) => (
                  <p key={a.name} className="sw-text sw-text--sm">
                    <strong>{a.name}</strong>{a.combat ? <span className="sw-combat"> (combate)</span> : null}: {a.description}
                  </p>
                ))
              )}
            </div>
          )}

          <div className="sw-block">
            <button type="button" className="sw-toggle" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
              {showAll ? "▾ Ocultar progressão completa" : "▸ Ver progressão completa (até nível 25)"}
            </button>
            {showAll && (
              <div className="sw-progress">
                {grouped.map(({ level, abilities }) => (
                  <div key={level}>
                    <h4>{isPoolClass ? `Pool de Nível ${level}` : `Nível de Classe ${level}`}</h4>
                    {abilities.map((a) => (
                      <p key={a.name} className="sw-text sw-text--sm">
                        <strong>{a.name}</strong>{a.combat ? <span className="sw-combat"> (combate)</span> : null}: {a.description}
                      </p>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
