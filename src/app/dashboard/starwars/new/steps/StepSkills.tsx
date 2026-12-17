"use client";

import { Check, Lock } from "lucide-react";
import { SKILLS, SKILL_BY_ID } from "@/lib/starwars/skills";
import { ATTR_ABBR } from "@/lib/starwars/data";
import { Badge, Chip } from "@/components/kit";
import { Block, Counter, StepIntro } from "@/components/creation/forge-ui";
import { freeSkills, skillQuota, type StepProps } from "../wizardModel";

const attrsText = (id: string) => SKILL_BY_ID[id].attrs.map((a) => ATTR_ABBR[a]).join("/");

export function StepSkills({ data, onChange }: StepProps) {
  const free = freeSkills(data);
  const locked = [...new Set([...free.species, ...(free.planet ? [free.planet] : [])])];
  const need = skillQuota(data);
  const chosen = data.skillChoices;
  const full = chosen.length >= need;

  return (
    <div className="dfg-step">
      <StepIntro title="No que você é treinado?" lead="Cada perícia marcada entra no grau Iniciante, com +5. As da espécie e a do planeta já vêm de graça." />

      <Block title="Garantidas" note={free.planet ? `${SKILL_BY_ID[free.planet].name} ainda ganha o +5 do mundo natal.` : undefined}>
        <div className="swf-chips">
          {locked.map((id) => <Badge key={id} tone="accent" icon={<Lock />}>{SKILL_BY_ID[id].name} · {attrsText(id)}</Badge>)}
        </div>
      </Block>

      {need === 0 ? (
        <Block title="Sem escolhas extras"><p className="k-text">Com Inteligência 0 ou menos, a classe não dá perícias além das garantidas. Para ter mais, volte e ponha pontos em Inteligência.</p></Block>
      ) : (
        <Block title={`Escolha ${need} ${need === 1 ? "perícia" : "perícias"}`} aside={<Counter n={chosen.length} of={need} />}>
          <div className="swf-chips">
            {SKILLS.filter((s) => !locked.includes(s.id)).map((s) => {
              const on = chosen.includes(s.id);
              return (
                <Chip key={s.id} on={on} disabled={full && !on} onClick={() => onChange({ skillChoices: on ? chosen.filter((x) => x !== s.id) : [...chosen, s.id] })}>
                  {on && <Check aria-hidden />}{s.name}<span className="swf-chip__attr">{attrsText(s.id)}</span>
                </Chip>
              );
            })}
          </div>
        </Block>
      )}
    </div>
  );
}
