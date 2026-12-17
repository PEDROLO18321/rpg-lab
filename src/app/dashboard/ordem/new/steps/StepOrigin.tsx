"use client";

import { useRef } from "react";
import { UserRound } from "lucide-react";
import { Chip, Pick } from "@/components/kit";
import { Block, Counter, Facts, OptionGrid, revealDetail, StepIntro, Tags, Waiting } from "@/components/creation/forge-ui";
import type { OrdemWizardData } from "../CharacterWizard";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { SKILLS, SKILL_BY_ID } from "@/lib/ordem/data";
import { PARANORMAL_POWERS } from "@/lib/ordem/abilities";
import { ELEMENT_LABEL_PT } from "@/lib/ordem/rituals";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepOrigin({ data, onChange }: Props) {
  const detailRef = useRef<HTMLDivElement>(null);
  const selected = ORIGIN_BY_ID[data.originId];
  const quota = selected?.chooseAny ?? 0;

  function pick(id: string) {
    if (data.originId !== id) onChange({ originId: id, originSkills: [], paranormalPowerId: "" });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  function toggleSkill(id: string) {
    const has = data.originSkills.includes(id);
    if (has) onChange({ originSkills: data.originSkills.filter((s) => s !== id) });
    else if (data.originSkills.length < quota) onChange({ originSkills: [...data.originSkills, id] });
  }

  const skillNames = (o: (typeof ORIGINS)[number]) => (o.chooseAny ? [`${o.chooseAny} à escolha`] : o.skills.map((s) => SKILL_BY_ID[s]?.name ?? s));

  return (
    <div className="dfg-step">
      <StepIntro
        title="De onde ele veio?"
        lead="A origem é a vida do agente antes da Ordem. Ela garante perícias treinadas e um poder próprio."
      />

      <OptionGrid label="Origens">
        {ORIGINS.map((o) => (
          <Pick key={o.id} selected={data.originId === o.id} onClick={() => pick(o.id)} className="dfg-opt">
            <span className="dfg-opt__name">{o.name}</span>
            <span className="dfg-opt__meta">{skillNames(o).join(", ")}</span>
          </Pick>
        ))}
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        {selected ? (
          <div key={selected.id} className="dfg-detail__in">
            <Block title={selected.name}>
              <p className="k-text">{selected.description}</p>
              <Facts items={[{ k: "Poder", v: selected.powerName, accent: true }, { k: "Perícias", v: skillNames(selected).join(", ") }]} />
              <p className="k-text">{selected.powerDesc}</p>
            </Block>

            {quota > 0 && (
              <Block title="Perícias da origem" aside={<Counter n={data.originSkills.length} of={quota} />}>
                <div className="of-chips">
                  {SKILLS.map((s) => {
                    const on = data.originSkills.includes(s.id);
                    return <Chip key={s.id} on={on} disabled={!on && data.originSkills.length >= quota} onClick={() => toggleSkill(s.id)}>{s.name}</Chip>;
                  })}
                </div>
                {data.originSkills.length > 0 && <Tags items={data.originSkills.map((id) => SKILL_BY_ID[id].name)} tone="accent" />}
              </Block>
            )}

            {selected.id === "cultista-arrependido" && (
              <Block
                title="Poder paranormal"
                aside={<Counter n={data.paranormalPowerId ? 1 : 0} of={1} />}
                note="A ligação com o Outro Lado concede um poder paranormal. Em troca, a Sanidade inicial cai pela metade."
              >
                <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
                  {PARANORMAL_POWERS.map((pp) => {
                    const on = data.paranormalPowerId === pp.id;
                    return (
                      <Pick key={pp.id} selected={on} onClick={() => onChange({ paranormalPowerId: on ? "" : pp.id })}>
                        <span className="k-h3">{pp.name}</span>
                        <span className="k-small"><b>{ELEMENT_LABEL_PT[pp.element]}{pp.prerequisite ? `, requer ${pp.prerequisite}` : ""}</b></span>
                        <span className="k-small">{pp.description}</span>
                        <span className="k-small"><b>Afinidade:</b> {pp.affinity}</span>
                      </Pick>
                    );
                  })}
                </div>
              </Block>
            )}
          </div>
        ) : (
          <Waiting icon={<UserRound />} title="Nenhuma origem escolhida">
            São {ORIGINS.length} origens. Escolha uma para ver as perícias e o poder que ela traz.
          </Waiting>
        )}
      </div>
    </div>
  );
}
