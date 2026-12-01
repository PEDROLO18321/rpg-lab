"use client";

import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, ATTR_CREATION_POINTS, ATTR_CREATION_MAX_PER_ATTR, attrPointsRemaining, attrPointsSpent, type StarWarsAttrs } from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { attributeDicePool } from "@/lib/starwars/creation";
import { SKILLS } from "@/lib/starwars/skills";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import "../../starwars-responsive.css";
import "./starwars-steps.css";

interface Props {
  attrBases: StarWarsAttrs;
  attrsFinal: StarWarsAttrs;
  speciesId: string | null;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepAttrs({ attrBases, attrsFinal, speciesId, onChange }: Props) {
  const remaining = attrPointsRemaining(attrBases);
  const species = speciesId ? SPECIES_BY_ID[speciesId] : undefined;

  function set(k: keyof StarWarsAttrs, delta: number) {
    const value = attrBases[k] + delta;
    if (value < 0) return;
    if (delta > 0 && (remaining <= 0 || value > ATTR_CREATION_MAX_PER_ATTR)) return;
    onChange({ attrBases: { ...attrBases, [k]: value } });
  }

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 4 de 8" title="Atributos" lead={`Distribua ${ATTR_CREATION_POINTS} pontos entre os 6 atributos, no máximo ${ATTR_CREATION_MAX_PER_ATTR} num só. O valor Final já inclui o modificador de ${species?.name ?? "espécie"} — pode ficar negativo. Regra de rolagem: valor 0 rola 2d20 e usa o menor; valor negativo rola (2 + |valor|) d20 e usa o menor; valor 1 rola 1d20 normal; valor 2 ou mais rola N d20 (N = valor) e usa o maior.`} />

      <div className="sw-row" style={{ gap: 10 }}>
        <span className="wz-counter" data-done={remaining === 0 ? "" : undefined}>{remaining === 0 ? "Todos os pontos distribuídos" : `${remaining} pontos restantes`}</span>
        <span style={{ fontSize: "0.74rem", color: "var(--text-subtle)" }}>{attrPointsSpent(attrBases)}/{ATTR_CREATION_POINTS} usados</span>
      </div>

      <div className="sw-attr-list">
        {ATTR_KEYS.map((k) => {
          const bonus = attrsFinal[k] - attrBases[k];
          const pool = attributeDicePool(attrsFinal[k]);
          return (
            <div key={k} className="sw-attr-row">
              <span className="sw-attr-name">{ATTR_LABEL[k]}</span>
              <button type="button" className="sw-step-btn" onClick={() => set(k, -1)} disabled={attrBases[k] <= 0}>−</button>
              <span className="sw-attr-val">{attrBases[k]}</span>
              <button type="button" className="sw-step-btn" onClick={() => set(k, 1)} disabled={remaining <= 0 || attrBases[k] >= ATTR_CREATION_MAX_PER_ATTR}>+</button>
              <span className="sw-attr-row-trailing sw-attr-trail">
                {bonus !== 0 && <span className="sw-bonus" data-neg={bonus < 0 ? "" : undefined}>{bonus > 0 ? `+${bonus}` : bonus}</span>}
                <span>Final <strong data-neg={attrsFinal[k] < 0 ? "" : undefined}>{attrsFinal[k]}</strong></span>
                <small>({pool.dice}d20 {pool.take === "highest" ? "maior" : "menor"})</small>
              </span>
            </div>
          );
        })}
      </div>

      <div>
        <p className="wz-label">Perícias por atributo</p>
        <div className="wz-grid" style={{ "--wz-min": "150px" } as React.CSSProperties}>
          {ATTR_KEYS.map((k) => (
            <div key={k} className="wz-card" style={{ gap: 4, padding: "12px 14px" }}>
              <p className="sw-attr-skills-k">{ATTR_ABBR[k]} · {ATTR_LABEL[k]}</p>
              <p className="sw-attr-skills">
                {SKILLS.filter((s) => s.attrs.includes(k)).map((s) => s.name).join(", ")}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
