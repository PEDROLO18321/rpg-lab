"use client";

import { useRef } from "react";
import { BookOpenText, Crosshair, Swords, Wrench, type LucideIcon } from "lucide-react";
import { Chip } from "@/components/kit";
import { Block, Counter, Feats, Hero, Opt, OptionGrid, revealDetail, StepIntro, Tags, Waiting } from "@/components/creation/forge-ui";
import type { OrdemWizardData } from "../CharacterWizard";
import { CLASSES, SKILL_BY_ID, type ClassId } from "@/lib/ordem/data";
import { CLASS_NEX_TABLE } from "@/lib/ordem/abilities";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

const ICON: Record<ClassId, LucideIcon> = { combatente: Crosshair, especialista: Wrench, ocultista: BookOpenText };

export function StepClass({ data, onChange }: Props) {
  const detailRef = useRef<HTMLDivElement>(null);
  const cls = CLASSES.find((c) => c.id === data.classId);

  function pick(id: ClassId) {
    if (data.classId !== id) onChange({ classId: id, fixedChoices: {}, trainedSkills: [] });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  const fixed = cls?.fixedSkills.filter((f) => !f.includes("|")) ?? [];
  const choices = cls?.fixedSkills.filter((f) => f.includes("|")) ?? [];

  return (
    <div className="dfg-step">
      <StepIntro
        title="Qual é o papel dele na equipe?"
        lead="A classe define vida, esforço e sanidade, as proficiências e as primeiras perícias."
      />

      <OptionGrid label="Classes">
        {CLASSES.map((c) => (
          <Opt key={c.id} icon={ICON[c.id]} name={c.name} meta={`PV ${c.pvInitial} · PE ${c.peInitial} · SAN ${c.sanInitial}`} selected={data.classId === c.id} onSelect={() => pick(c.id)} />
        ))}
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        {cls ? (
          <div key={cls.id} className="dfg-detail__in">
            <Hero
              icon={ICON[cls.id]} kicker="Classe" name={cls.name} desc={cls.description}
              facts={[
                { k: "Pontos de vida", v: `${cls.pvInitial} + Vigor`, accent: true },
                { k: "Pontos de esforço", v: `${cls.peInitial} + Presença`, accent: true },
                { k: "Sanidade", v: cls.sanInitial, accent: true },
                { k: "A cada NEX", v: `PV ${cls.pvPerNex} + Vigor, PE ${cls.pePerNex} + Presença, SAN ${cls.sanPerNex}` },
              ]}
            />

            <Block
              title="Perícias treinadas"
              aside={choices.length > 0 ? <Counter n={choices.filter((f) => data.fixedChoices[f]).length} of={choices.length} /> : undefined}
              note={`Além destas, o agente treina ${cls.skillBase} + Intelecto perícias à escolha na etapa Perícias.`}
            >
              {fixed.length > 0 && <Tags items={fixed.map((f) => SKILL_BY_ID[f]?.name ?? f)} tone="accent" />}
              {choices.map((f) => (
                <div key={f} className="of-choice">
                  <span className="k-small">Uma destas:</span>
                  <div className="of-chips">
                    {f.split("|").map((opt) => (
                      <Chip key={opt} on={data.fixedChoices[f] === opt} onClick={() => onChange({ fixedChoices: { ...data.fixedChoices, [f]: opt } })}>
                        {SKILL_BY_ID[opt]?.name ?? opt}
                      </Chip>
                    ))}
                  </div>
                </div>
              ))}
            </Block>

            <Block title="Proficiências"><Tags items={cls.proficiencies} /></Block>

            <Block title="Habilidades" note="A trilha chega no NEX 10% e os poderes de classe a partir do NEX 15%.">
              <Feats items={[{ name: "Primeira habilidade", text: CLASS_NEX_TABLE[cls.id][0].description, tag: "5%" }]} />
            </Block>
          </div>
        ) : (
          <Waiting icon={<Swords />} title="Nenhuma classe escolhida">
            Escolha uma para ver vitalidade, perícias e a habilidade que o agente já tem no NEX 5%.
          </Waiting>
        )}
      </div>
    </div>
  );
}
