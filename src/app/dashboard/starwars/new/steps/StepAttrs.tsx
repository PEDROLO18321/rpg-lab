"use client";

import { Minus, Plus } from "lucide-react";
import { ATTR_ABBR, ATTR_CREATION_MAX_PER_ATTR, ATTR_CREATION_POINTS, ATTR_KEYS, ATTR_LABEL, attrPointsRemaining, attrPointsSpent, type AttrKey } from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { SKILLS } from "@/lib/starwars/skills";
import { IconButton } from "@/components/kit";
import { Block, Counter, Feats, StepIntro } from "@/components/creation/forge-ui";
import { diceText, num, signed } from "../../_ficha/model";
import { attrsOf, type StepProps } from "../wizardModel";

export function StepAttrs({ data, onChange }: StepProps) {
  const base = data.attrBases;
  const final = attrsOf(data);
  const left = attrPointsRemaining(base);
  const set = (k: AttrKey, delta: number) => onChange({ attrBases: { ...base, [k]: base[k] + delta } });

  return (
    <div className="dfg-step">
      <StepIntro
        title="Reparta seus pontos"
        lead={`São ${ATTR_CREATION_POINTS} pontos entre os 6 atributos, com no máximo ${ATTR_CREATION_MAX_PER_ATTR} em cada um. O número grande já soma o ajuste de ${SPECIES_BY_ID[data.speciesId]?.name ?? "espécie"}.`}
      />

      <Block title="Atributos" aside={<Counter n={attrPointsSpent(base)} of={ATTR_CREATION_POINTS} label="pontos" />} note="O valor diz quantos d20 rolar: com 2 ou mais, fica o maior; com 1, é um dado só; com 0 ou menos, fica o menor (↓).">
        <div className="swf-attrs">
          {ATTR_KEYS.map((k) => {
            const bonus = final[k] - base[k];
            return (
              <div key={k} className="swf-attr" data-low={final[k] <= 0 || undefined}>
                <span className="swf-attr__k">{ATTR_ABBR[k]}</span>
                <span className="swf-attr__v k-num">{num(final[k])}</span>
                <span className="k-small">{ATTR_LABEL[k]}</span>
                <span className="k-small">{diceText(final[k])}{bonus ? ` · espécie ${signed(bonus)}` : ""}</span>
                <div className="k-row">
                  <IconButton size="sm" label={`Diminuir ${ATTR_LABEL[k]}`} disabled={base[k] <= 0} onClick={() => set(k, -1)}><Minus /></IconButton>
                  <IconButton size="sm" label={`Aumentar ${ATTR_LABEL[k]}`} disabled={left <= 0 || base[k] >= ATTR_CREATION_MAX_PER_ATTR} onClick={() => set(k, 1)}><Plus /></IconButton>
                </div>
              </div>
            );
          })}
        </div>
      </Block>

      <Block title="Quem usa o quê">
        <Feats items={ATTR_KEYS.map((k) => ({ tag: ATTR_ABBR[k], name: ATTR_LABEL[k], text: SKILLS.filter((s) => s.attrs.includes(k)).map((s) => s.name).join(", ") }))} />
      </Block>
    </div>
  );
}
