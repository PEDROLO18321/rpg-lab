"use client";

import { useRef } from "react";
import { Compass, Crosshair, Sparkles, Wrench } from "lucide-react";
import { ARCHETYPE_DESCRIPTION, ARCHETYPE_FORMULA, ARCHETYPE_LABEL, CLASSES, CLASS_BY_ID, type Archetype } from "@/lib/starwars/classes";
import { getAbilitiesGroupedByLevel, getClassAbilities } from "@/lib/starwars/powers/registry";
import { Pick } from "@/components/kit";
import { Block, Counter, Feats, Hero, Opt, OptionGrid, revealDetail, StepIntro, Waiting } from "@/components/creation/forge-ui";
import { abilityFacts } from "../../_ficha/model";
import type { StepProps } from "../wizardModel";

const SELECTABLE = CLASSES.filter((c) => !c.isPathClass && !c.isPropheticClass);
const ICON: Record<Archetype, typeof Crosshair> = { marcial: Crosshair, especialista: Wrench, sensivel: Sparkles };

export function StepClass({ data, onChange }: StepProps) {
  const detailRef = useRef<HTMLDivElement>(null);
  const cls = CLASS_BY_ID[data.classId];
  const first = cls ? getClassAbilities(cls.id).filter((a) => a.level === 1) : [];
  const later = cls ? getAbilitiesGroupedByLevel(cls.id, 30).filter((g) => g.level > 1) : [];
  const f = cls && ARCHETYPE_FORMULA[cls.archetype];

  function pick(id: string) {
    if (data.classId !== id) onChange({ classId: id, classAbilityChoice: "" });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  return (
    <div className="dfg-step">
      <StepIntro title="O que você faz melhor?" lead="A classe define vida, energia, quantas perícias você treina e a primeira habilidade." />

      <OptionGrid label="Classes">
        {SELECTABLE.map((c) => (
          <Opt key={c.id} icon={ICON[c.archetype]} name={c.name} meta={ARCHETYPE_LABEL[c.archetype]} selected={data.classId === c.id} onSelect={() => pick(c.id)} />
        ))}
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        {cls && f ? (
          <div key={cls.id} className="dfg-detail__in">
            <Hero
              icon={ICON[cls.archetype]} kicker={ARCHETYPE_LABEL[cls.archetype]} name={cls.name} desc={cls.description}
              facts={[
                { k: "Vida", v: `${f.pv1Base} + ${f.pv1VigMult} × Vigor`, accent: true },
                { k: "Energia", v: `${f.pe1Base} + ${f.pe1SenMult} × Sensitividade` },
                { k: "Perícias", v: `${String(f.skillMultiplier).replace(".", ",")} × Inteligência` },
              ]}
            />
            <p className="k-text">{ARCHETYPE_DESCRIPTION[cls.archetype]}</p>

            {first.length > 1 ? (
              <Block title="Habilidade inicial" aside={<Counter n={data.classAbilityChoice ? 1 : 0} of={1} />} note="As outras continuam disponíveis para os próximos níveis.">
                <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
                  {first.map((a) => (
                    <Pick key={a.name} selected={data.classAbilityChoice === a.name} onClick={() => onChange({ classAbilityChoice: a.name })}>
                      <span className="k-h3">{a.name}</span>
                      <span className="k-small"><b>{abilityFacts(a, 1)}</b></span>
                      <span className="k-small">{a.description}</span>
                    </Pick>
                  ))}
                </div>
              </Block>
            ) : (
              <Block title="Habilidade inicial"><Feats items={first.map((a) => ({ name: a.name, text: a.description }))} /></Block>
            )}

            {later.length > 0 && (
              <details className="swf-later">
                <summary>Para onde a classe vai, até o nível 30</summary>
                <Feats items={later.flatMap((g) => g.abilities.map((a) => ({ key: `${g.level}${a.name}`, tag: `Nível ${g.level}`, name: a.name, text: a.description })))} />
              </details>
            )}
          </div>
        ) : (
          <Waiting icon={<Compass />} title="Nenhuma classe escolhida">São {SELECTABLE.length} classes. Escolha uma para ver as contas de vida e energia e as habilidades.</Waiting>
        )}
      </div>
    </div>
  );
}
