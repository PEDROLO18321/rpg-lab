"use client";

import { useRef } from "react";
import { UserRound } from "lucide-react";
import { Badge, Chip, Empty, Panel, Pick, Stat } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { SKILLS, SKILL_BY_ID } from "@/lib/ordem/data";
import { PARANORMAL_POWERS } from "@/lib/ordem/abilities";
import { StepIntro } from "./parts";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepOrigin({ data, onChange }: Props) {
  const detailRef = useRef<HTMLDivElement>(null);
  const selected = ORIGIN_BY_ID[data.originId];

  function toggle(id: string) {
    if (data.originId === id) {
      onChange({ originId: "", originSkills: [], paranormalPowerId: "" });
      return;
    }
    onChange({ originId: id, originSkills: [], paranormalPowerId: "" });
    // No celular o detalhe fica abaixo da lista; leva o olhar até ele.
    if (window.matchMedia("(max-width: 900px)").matches) {
      setTimeout(() => detailRef.current?.scrollIntoView({ block: "start" }), 60);
    }
  }

  function toggleAnySkill(id: string, max: number) {
    const has = data.originSkills.includes(id);
    if (has) onChange({ originSkills: data.originSkills.filter((s) => s !== id) });
    else if (data.originSkills.length < max) onChange({ originSkills: [...data.originSkills, id] });
  }

  const skillLine = (o: (typeof ORIGINS)[number]) =>
    o.chooseAny
      ? `${o.chooseAny} perícias à escolha`
      : o.skills.map((s) => SKILL_BY_ID[s]?.name ?? s).join(", ");

  return (
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Origem"
        title="De onde ele veio?"
        lead="A origem é a vida do agente antes da Ordem. Ela garante perícias treinadas e um poder próprio. Toque numa origem para ler os detalhes; toque de novo para desmarcar."
      />

      <div className="of-split">
        <div className="of-options" role="group" aria-label="Origens">
          {ORIGINS.map((o) => (
            <Pick key={o.id} selected={data.originId === o.id} onClick={() => toggle(o.id)}>
              <span className="k-h3">{o.name}</span>
              <span className="k-small">{skillLine(o)}</span>
            </Pick>
          ))}
        </div>

        <div ref={detailRef} className="k-stack of-detail">
          {selected ? (
            <>
              <Panel tone="glow" eyebrow="Origem escolhida" title={selected.name}>
                <div className="k-stack">
                  <p className="k-text">{selected.description}</p>
                  <div className="k-grid" style={{ "--k-min": "200px" } as React.CSSProperties}>
                    <Stat label="Poder" value={<span className="of-statword">{selected.powerName}</span>} accent />
                    <Stat label="Perícias" value={<span className="of-statword">{selected.chooseAny ? `${selected.chooseAny} à escolha` : `${selected.skills.length} fixas`}</span>} />
                  </div>
                  <p className="k-text">{selected.powerDesc}</p>
                </div>
              </Panel>

              {selected.chooseAny ? (
                <Panel
                  title="Perícias da origem"
                  actions={<Badge tone={data.originSkills.length === selected.chooseAny ? "good" : "accent"}>{data.originSkills.length} de {selected.chooseAny}</Badge>}
                >
                  <p className="k-small of-note">Marque exatamente {selected.chooseAny} perícias para o agente.</p>
                  <div className="of-chips">
                    {SKILLS.map((s) => {
                      const on = data.originSkills.includes(s.id);
                      const full = data.originSkills.length >= (selected.chooseAny ?? 0) && !on;
                      return (
                        <Chip key={s.id} on={on} disabled={full} onClick={() => toggleAnySkill(s.id, selected.chooseAny ?? 0)}>{s.name}</Chip>
                      );
                    })}
                  </div>
                </Panel>
              ) : (
                <Panel title="Perícias da origem">
                  <div className="of-chips">
                    {selected.skills.map((id) => <Badge key={id} tone="accent">{SKILL_BY_ID[id]?.name ?? id}</Badge>)}
                  </div>
                </Panel>
              )}

              {selected.id === "cultista-arrependido" && (
                <Panel
                  title="Poder paranormal"
                  actions={<Badge tone={data.paranormalPowerId ? "good" : "accent"}>{data.paranormalPowerId ? "Escolhido" : "Escolha 1"}</Badge>}
                >
                  <p className="k-small of-note">A ligação com o Outro Lado concede um poder paranormal. Em troca, a Sanidade inicial cai pela metade.</p>
                  <div className="k-grid" style={{ "--k-min": "260px" } as React.CSSProperties}>
                    {PARANORMAL_POWERS.map((pp) => {
                      const on = data.paranormalPowerId === pp.id;
                      return (
                        <Pick key={pp.id} selected={on} onClick={() => onChange({ paranormalPowerId: on ? "" : pp.id })}>
                          <span className="k-h3">{pp.name}</span>
                          <span className="k-eyebrow">{pp.element}{pp.prerequisite ? ` · requer ${pp.prerequisite}` : ""}</span>
                          <span className="k-small">{pp.description}</span>
                          <span className="k-small"><b>Afinidade:</b> {pp.affinity}</span>
                        </Pick>
                      );
                    })}
                  </div>
                </Panel>
              )}
            </>
          ) : (
            <Empty icon={<UserRound />} title="Nenhuma origem escolhida">
              São {ORIGINS.length} origens. Escolha uma na lista para ver as perícias e o poder que ela traz.
            </Empty>
          )}
        </div>
      </div>
    </div>
  );
}
