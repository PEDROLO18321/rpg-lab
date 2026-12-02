"use client";

import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, ATTR_CREATION_POINTS, ATTR_CREATION_MAX_PER_ATTR, attrPointsRemaining, attrPointsSpent, type StarWarsAttrs } from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { attributeDicePool } from "@/lib/starwars/creation";
import { SKILLS } from "@/lib/starwars/skills";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { ATTR_GLYPH } from "./glyphs";
import "../../starwars-responsive.css";
import "./starwars-steps.css";

interface Props {
  attrBases: StarWarsAttrs;
  attrsFinal: StarWarsAttrs;
  speciesId: string | null;
  onChange: (p: Partial<WizardData>) => void;
}

function signed(n: number) { return n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0"; }

export function StepAttrs({ attrBases, attrsFinal, speciesId, onChange }: Props) {
  const remaining = attrPointsRemaining(attrBases);
  const spent = attrPointsSpent(attrBases);
  const species = speciesId ? SPECIES_BY_ID[speciesId] : undefined;

  function set(k: keyof StarWarsAttrs, delta: number) {
    const value = attrBases[k] + delta;
    if (value < 0) return;
    if (delta > 0 && (remaining <= 0 || value > ATTR_CREATION_MAX_PER_ATTR)) return;
    onChange({ attrBases: { ...attrBases, [k]: value } });
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 4 · Atributos"
        title={<>Distribua os <em>Atributos</em></>}
        lead={`Distribua ${ATTR_CREATION_POINTS} pontos entre os 6 atributos, no máximo ${ATTR_CREATION_MAX_PER_ATTR} num só. O valor Final já inclui o modificador de ${species?.name ?? "espécie"} — pode ficar negativo. Regra de rolagem: valor 0 rola 2d20 e usa o menor; valor negativo rola (2 + |valor|) d20 e usa o menor; valor 1 rola 1d20 normal; valor 2 ou mais rola N d20 (N = valor) e usa o maior.`}
      />

      <div className="sw-layout">
        <div className="sw-main">
          <div className="sw-budget" data-done={remaining === 0 || undefined}>
            <div className="sw-budget__num">
              <b>{remaining}</b>
              <span>de {ATTR_CREATION_POINTS} pontos restantes</span>
            </div>
            <div className="sw-budget__bar" role="img" aria-label={`${spent} de ${ATTR_CREATION_POINTS} pontos usados`}>
              {Array.from({ length: ATTR_CREATION_POINTS }, (_, i) => (
                <i key={i} data-on={i < spent || undefined} />
              ))}
            </div>
            <p className="sw-budget__state">{remaining === 0 ? "Todos os pontos distribuídos" : `${remaining} pontos restantes`}</p>
          </div>

          <div className="sw-attrs">
            {ATTR_KEYS.map((k) => {
              const bonus = attrsFinal[k] - attrBases[k];
              const pool = attributeDicePool(attrsFinal[k]);
              const label = ATTR_LABEL[k];
              return (
                <div key={k} className="sw-attr" data-high={attrBases[k] >= 3 || undefined}>
                  <div className="sw-attr__top">
                    <Glyph name={ATTR_GLYPH[k]} size={32} on={attrBases[k] >= 3} />
                    <div className="sw-attr__id">
                      <span className="sw-attr__short">{ATTR_ABBR[k]}</span>
                      <span className="sw-attr__name">{label}</span>
                    </div>
                  </div>

                  <div className="sw-attr__final">
                    <b data-neg={attrsFinal[k] < 0 || undefined}>{attrsFinal[k]}</b>
                    <span className="sw-attr__mod">{pool.dice}d20 {pool.take === "highest" ? "maior" : "menor"}</span>
                  </div>

                  <div className="sw-attr__ctl">
                    <button type="button" className="sw-attr__btn" onClick={() => set(k, -1)} disabled={attrBases[k] <= 0} aria-label={`Diminuir ${label}`}>
                      <span aria-hidden>−</span>
                    </button>
                    <span className="sw-attr__base"><small>base</small>{attrBases[k]}</span>
                    <button type="button" className="sw-attr__btn" onClick={() => set(k, 1)} disabled={remaining <= 0 || attrBases[k] >= ATTR_CREATION_MAX_PER_ATTR} aria-label={`Aumentar ${label}`}>
                      <span aria-hidden>+</span>
                    </button>
                  </div>

                  <div className="sw-attr__foot">
                    {bonus !== 0 && <span className={bonus > 0 ? "wz-tag wz-tag--accent" : "wz-tag"}>{signed(bonus)} espécie</span>}
                  </div>
                </div>
              );
            })}
          </div>

          <CodexSection title="Perícias por atributo" note="Cada perícia usa de um a três atributos.">
            <div className="sw-skillmap">
              {ATTR_KEYS.map((k) => (
                <div key={k} className="sw-skillmap__cell">
                  <p className="sw-skillmap__k">{ATTR_ABBR[k]} · {ATTR_LABEL[k]}</p>
                  <p className="sw-skillmap__v">{SKILLS.filter((s) => s.attrs.includes(k)).map((s) => s.name).join(", ")}</p>
                </div>
              ))}
            </div>
          </CodexSection>
        </div>

        <aside className="sw-side" aria-label="Resumo">
          <div className="sw-sum">
            <h4 className="sw-sum__title">Resumo</h4>
            <div className="sw-sum__points" data-done={remaining === 0 || undefined}>
              <span>Pontos restantes</span>
              <b>{remaining}</b>
            </div>
            <ul className="sw-sum__rows">
              {ATTR_KEYS.map((k) => (
                <li key={k} className="sw-sum__row">
                  <span>{ATTR_ABBR[k]}</span>
                  <small>{attrBases[k]} base</small>
                  <b data-neg={attrsFinal[k] < 0 || undefined}>{attrsFinal[k]}</b>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </div>
  );
}
