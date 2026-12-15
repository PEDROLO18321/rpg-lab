"use client";

import { useRef } from "react";
import { Check, Swords } from "lucide-react";
import { Badge, Chip, Empty, Note, Panel, Pick, Stat } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
import { CLASSES, SKILL_BY_ID, type ClassId } from "@/lib/ordem/data";
import { CLASS_NEX_TABLE } from "@/lib/ordem/abilities";
import { StepIntro } from "./parts";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepClass({ data, onChange }: Props) {
  const detailRef = useRef<HTMLDivElement>(null);
  const cls = CLASSES.find((c) => c.id === data.classId);

  function pick(id: ClassId) {
    if (data.classId === id) return;
    onChange({ classId: id, fixedChoices: {}, trainedSkills: [] });
    if (window.matchMedia("(max-width: 900px)").matches) {
      setTimeout(() => detailRef.current?.scrollIntoView({ block: "start" }), 60);
    }
  }

  const choiceKeys = cls ? cls.fixedSkills.filter((f) => f.includes("|")) : [];
  const choicesDone = choiceKeys.filter((f) => !!data.fixedChoices[f]).length;

  return (
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Classe"
        title="Qual é o papel dele na equipe?"
        lead="A classe define PV, PE e Sanidade, as proficiências e as primeiras perícias. Selecione uma para ver tudo o que ela entrega."
      />

      <div className="of-split">
        <div className="of-options" role="group" aria-label="Classes">
          {CLASSES.map((c) => (
            <Pick key={c.id} selected={data.classId === c.id} onClick={() => pick(c.id)}>
              <span className="k-h3">{c.name}</span>
              <span className="k-small">PV {c.pvInitial} · PE {c.peInitial} · SAN {c.sanInitial}</span>
            </Pick>
          ))}
        </div>

        <div ref={detailRef} className="k-stack of-detail">
          {cls ? (
            <>
              <Panel tone="glow" eyebrow="Classe escolhida" title={cls.name}>
                <div className="k-stack">
                  <p className="k-text">{cls.description}</p>
                  <div className="k-grid" style={{ "--k-min": "130px" } as React.CSSProperties}>
                    <Stat label="PV" value={`${cls.pvInitial}+VIG`} sub={`+${cls.pvPerNex}+VIG por NEX`} accent />
                    <Stat label="PE" value={`${cls.peInitial}+PRE`} sub={`+${cls.pePerNex}+PRE por NEX`} accent />
                    <Stat label="SAN" value={cls.sanInitial} sub={`+${cls.sanPerNex} por NEX`} accent />
                  </div>
                </div>
              </Panel>

              <Panel
                title="Perícias treinadas"
                actions={choiceKeys.length > 0 ? <Badge tone={choicesDone === choiceKeys.length ? "good" : "accent"}>{choicesDone} de {choiceKeys.length}</Badge> : undefined}
              >
                <div className="k-stack">
                  {cls.fixedSkills.map((f) => {
                    if (!f.includes("|")) {
                      return <Badge key={f} tone="good" icon={<Check />}>{SKILL_BY_ID[f]?.name ?? f}</Badge>;
                    }
                    const chosen = data.fixedChoices[f];
                    return (
                      <div key={f} className="of-choice">
                        <span className="k-small">Uma destas:</span>
                        <div className="of-chips">
                          {f.split("|").map((opt) => (
                            <Chip key={opt} on={chosen === opt} onClick={() => onChange({ fixedChoices: { ...data.fixedChoices, [f]: opt } })}>
                              {SKILL_BY_ID[opt]?.name ?? opt}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                  <p className="k-small">Além destas, o agente treina <b>{cls.skillBase} + Intelecto</b> perícias à escolha na etapa Perícias.</p>
                </div>
              </Panel>

              <Panel title="Proficiências">
                <div className="of-chips">
                  {cls.proficiencies.map((p) => <Badge key={p}>{p}</Badge>)}
                </div>
              </Panel>

              <Panel title="Habilidade inicial" actions={<Badge tone="gold">NEX 5%</Badge>}>
                <p className="k-text">{CLASS_NEX_TABLE[cls.id as ClassId]?.[0]?.description ?? "—"}</p>
              </Panel>

              <Note>A trilha (especialização da classe) chega no <b>NEX 10%</b> e os poderes de classe a partir do <b>NEX 15%</b>.</Note>
            </>
          ) : (
            <Empty icon={<Swords />} title="Nenhuma classe escolhida">
              São {CLASSES.length} classes. Escolha uma na lista para ver vitalidade, perícias e a habilidade que o agente já tem no NEX 5%.
            </Empty>
          )}
        </div>
      </div>
    </div>
  );
}
