"use client";

import { Minus, Plus } from "lucide-react";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, ATTR_CREATION_POINTS, ATTR_CREATION_MAX_PER_ATTR, attrPointsRemaining, attrPointsSpent, type StarWarsAttrs } from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { attributeDicePool } from "@/lib/starwars/creation";
import { SKILLS } from "@/lib/starwars/skills";
import { Badge, IconButton, Meter, Panel } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

interface Props {
  attrBases: StarWarsAttrs;
  attrsFinal: StarWarsAttrs;
  speciesId: string | null;
  onChange: (p: Partial<WizardData>) => void;
}

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : "0");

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
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 4 de 8"
        title="Reparta seus pontos"
        lead={`São ${ATTR_CREATION_POINTS} pontos entre os 6 atributos, com no máximo ${ATTR_CREATION_MAX_PER_ATTR} em cada um. O valor final já soma o ajuste de ${species?.name ?? "espécie"} e pode ficar negativo.`}
      />

      <div className="k-split" style={{ "--k-aside": "360px" } as React.CSSProperties}>
        <div className="swf-attrs">
          {ATTR_KEYS.map((k) => {
            const bonus = attrsFinal[k] - attrBases[k];
            const pool = attributeDicePool(attrsFinal[k]);
            return (
              <div key={k} className="swf-attr" data-high={attrBases[k] >= 3}>
                <div className="swf-attr__id">
                  <b>{ATTR_LABEL[k]} <span>({ATTR_ABBR[k]})</span></b>
                  <span>{bonus !== 0 ? `${signed(bonus)} da espécie` : "sem ajuste da espécie"}</span>
                </div>
                <div className="swf-attr__ctl">
                  <IconButton label={`Diminuir ${ATTR_LABEL[k]}`} onClick={() => set(k, -1)} disabled={attrBases[k] <= 0}><Minus /></IconButton>
                  <span className="swf-attr__base" aria-label={`Base de ${ATTR_LABEL[k]}`}>{attrBases[k]}</span>
                  <IconButton label={`Aumentar ${ATTR_LABEL[k]}`} onClick={() => set(k, 1)} disabled={remaining <= 0 || attrBases[k] >= ATTR_CREATION_MAX_PER_ATTR}><Plus /></IconButton>
                </div>
                <div className="swf-attr__final">
                  <b data-neg={attrsFinal[k] < 0}>{attrsFinal[k]}</b>
                  <span>{pool.dice}d20, o {pool.take === "highest" ? "maior" : "menor"}</span>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="swf-aside" aria-label="Orçamento e regras">
          <Panel tone={remaining === 0 ? "glow" : "plain"} title="Pontos" actions={<Badge tone={remaining === 0 ? "good" : "accent"}>{remaining === 0 ? "Tudo repartido" : `Faltam ${remaining}`}</Badge>}>
            <Meter value={spent} max={ATTR_CREATION_POINTS} label="Gastos" display={`${spent} / ${ATTR_CREATION_POINTS}`} tone={remaining === 0 ? "good" : "accent"} />
          </Panel>
          <Panel title="Como o dado funciona">
            <ul className="k-stack k-small" style={{ paddingLeft: "1.1em", margin: 0 }}>
              <li>Valor 2 ou mais: rola N d20 e fica com o maior.</li>
              <li>Valor 1: um d20 comum.</li>
              <li>Valor 0: dois d20, fica com o menor.</li>
              <li>Valor negativo: (2 + |valor|) d20, fica com o menor.</li>
            </ul>
          </Panel>
          <Panel title="Quem usa o quê">
            <div className="swf-skillmap">
              {ATTR_KEYS.map((k) => (
                <p key={k} className="k-small">
                  <strong style={{ color: "var(--text)" }}>{ATTR_ABBR[k]}</strong>: {SKILLS.filter((s) => s.attrs.includes(k)).map((s) => s.name).join(", ")}
                </p>
              ))}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
