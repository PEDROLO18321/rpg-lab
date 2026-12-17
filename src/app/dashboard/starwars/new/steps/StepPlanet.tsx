"use client";

import { useRef, useState } from "react";
import { Globe2 } from "lucide-react";
import { PLANETS, PLANET_BY_ID } from "@/lib/starwars/planets";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { Chip, Input, Pick } from "@/components/kit";
import { Block, Counter, OptionGrid, revealDetail, StepIntro, Waiting } from "@/components/creation/forge-ui";
import type { StepProps } from "../wizardModel";

const SORTED = [...PLANETS].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
const skillName = (id: string) => SKILL_BY_ID[id]?.name ?? id;

export function StepPlanet({ data, onChange }: StepProps) {
  const detailRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const planet = PLANET_BY_ID[data.planetId];
  const term = q.trim().toLowerCase();
  const shown = term ? SORTED.filter((p) => [p.name, p.naturalAbility.name, ...p.naturalAbility.skills.map(skillName)].some((t) => t.toLowerCase().includes(term))) : SORTED;

  function pick(id: string) {
    const { skills } = PLANET_BY_ID[id].naturalAbility;
    if (data.planetId !== id) onChange({ planetId: id, planetSkillChoice: skills.length === 1 ? skills[0] : "" });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  return (
    <div className="dfg-step">
      <StepIntro title="Qual mundo viu você crescer?" lead="O planeta dá uma Habilidade Natal: +5 fixo numa perícia, por cima do grau de treinamento." />

      <Input type="search" aria-label="Buscar planeta" placeholder="Buscar por planeta, habilidade ou perícia…" value={q} onChange={(e) => setQ(e.target.value)} />
      <OptionGrid label="Planetas">
        {shown.map((p) => (
          <Pick key={p.id} selected={data.planetId === p.id} onClick={() => pick(p.id)} className="dfg-opt">
            <span className="dfg-opt__name">{p.name}</span>
            <span className="dfg-opt__meta">{p.naturalAbility.name}</span>
          </Pick>
        ))}
      </OptionGrid>
      {shown.length === 0 && <p className="k-text">Nenhum planeta encontrado.</p>}

      <div ref={detailRef} className="dfg-detail">
        {planet ? (
          <div key={planet.id} className="dfg-detail__in">
            <Block title={planet.name}>
              <p className="k-text">{planet.description}</p>
              <h4 className="k-h3">{planet.naturalAbility.name}</h4>
              <p className="k-text">{planet.naturalAbility.description}</p>
            </Block>
            {planet.naturalAbility.skills.length > 1 && (
              <Block title="Onde cai o +5?" aside={<Counter n={data.planetSkillChoice ? 1 : 0} of={1} />}>
                <div className="swf-chips" role="group" aria-label="Perícia que recebe o +5">
                  {planet.naturalAbility.skills.map((id) => (
                    <Chip key={id} on={data.planetSkillChoice === id} onClick={() => onChange({ planetSkillChoice: id })}>{skillName(id)}</Chip>
                  ))}
                </div>
              </Block>
            )}
          </div>
        ) : (
          <Waiting icon={<Globe2 />} title="Nenhum planeta escolhido">São {PLANETS.length} mundos. Escolha um para ver a Habilidade Natal e onde o bônus entra.</Waiting>
        )}
      </div>
    </div>
  );
}
