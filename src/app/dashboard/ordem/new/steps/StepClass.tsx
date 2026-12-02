"use client";

import { useRef } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { CLASSES, SKILL_BY_ID, type ClassId } from "@/lib/ordem/data";
import { CLASS_NEX_TABLE } from "@/lib/ordem/abilities";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { Icon } from "@/components/ui/Icon";
import { CLASS_GLYPH } from "./glyphs";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepClass({ data, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const cls = CLASSES.find((c) => c.id === data.classId);

  function pick(id: ClassId) {
    if (data.classId === id) return;
    onChange({ classId: id, fixedChoices: {}, trainedSkills: [] });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  const choiceKeys = cls ? cls.fixedSkills.filter((f) => f.includes("|")) : [];
  const choicesDone = choiceKeys.filter((f) => !!data.fixedChoices[f]).length;

  return (
    <div className="wz-stack">
      <Intro
        kicker="Dossiê do agente · Classe"
        title={<>Escolha a <em>Classe</em> do agente</>}
        text="A classe define seu papel: quantos PV, PE e Sanidade você tem, suas proficiências e as perícias que domina. Selecione para ver tudo que ela concede."
      />

      <Codex
        label="Classes"
        count={CLASSES.length}
        options={CLASSES.map((c) => (
          <CodexOption
            key={c.id}
            glyph={CLASS_GLYPH[c.id] ?? "sword"}
            name={c.name}
            meta={`PV ${c.pvInitial} · PE ${c.peInitial} · SAN ${c.sanInitial}`}
            selected={data.classId === c.id}
            onSelect={() => pick(c.id)}
          />
        ))}
      >
        {cls ? (
          <article key={cls.id} ref={pageRef} className="cx-page" aria-label={cls.name}>
            <CodexHero
              emblem={<Glyph name={CLASS_GLYPH[cls.id] ?? "sword"} size={76} on />}
              kicker="Classe"
              name={cls.name}
              desc={cls.description}
              facts={[
                { k: "PV", v: `${cls.pvInitial} + VIG`, accent: true },
                { k: "PE", v: `${cls.peInitial} + PRE`, accent: true },
                { k: "Sanidade", v: String(cls.sanInitial), accent: true },
                { k: "Perícias", v: `${cls.skillBase} + INT à escolha` },
              ]}
            />
            <div className="cx-body">
              <CodexSection title="Vitalidade" note="Valores no NEX 5% e o ganho a cada novo NEX.">
                <div className="os-stats">
                  <Stat label="PV" value={`${cls.pvInitial} + VIG`} sub={`+${cls.pvPerNex}+VIG / NEX`} />
                  <Stat label="PE" value={`${cls.peInitial} + PRE`} sub={`+${cls.pePerNex}+PRE / NEX`} />
                  <Stat label="SAN" value={`${cls.sanInitial}`} sub={`+${cls.sanPerNex} / NEX`} />
                </div>
              </CodexSection>

              {choiceKeys.length > 0 ? (
                <CodexSection
                  act
                  title="Perícias treinadas"
                  badge="Obrigatório"
                  aside={
                    <span className="wz-counter" data-done={choicesDone === choiceKeys.length ? "" : undefined}>
                      {choicesDone}/{choiceKeys.length}
                    </span>
                  }
                >
                  <SkillList cls={cls} data={data} onChange={onChange} />
                </CodexSection>
              ) : (
                <CodexSection title="Perícias treinadas">
                  <SkillList cls={cls} data={data} onChange={onChange} />
                </CodexSection>
              )}

              <CodexSection title="Proficiências">
                <div className="wz-chips">
                  {cls.proficiencies.map((p) => <span key={p} className="wz-tag">{p}</span>)}
                </div>
              </CodexSection>

              <CodexSection title="Habilidade inicial" badge="NEX 5%">
                <ul className="cx-feats cx-feats--1">
                  <li className="cx-feat">
                    <div>
                      <span>{CLASS_NEX_TABLE[cls.id as ClassId]?.[0]?.description ?? "—"}</span>
                    </div>
                  </li>
                </ul>
              </CodexSection>

              <CodexSection title="Progressão">
                <p className="cx-sec__note">
                  Trilha em <strong>NEX 10%</strong> · poderes de classe a partir de <strong>NEX 15%</strong>.
                </p>
              </CodexSection>

              <CodexSection title="Personagens famosos">
                <div className="wz-chips">
                  {cls.famous.map((f) => <span key={f} className="wz-tag">{f}</span>)}
                </div>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="sword" title="Escolha uma classe">
            <p>
              A classe decide a vitalidade, as proficiências, as perícias e a habilidade que o agente
              já tem no NEX 5%. Escolha uma das {CLASSES.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}

function SkillList({ cls, data, onChange }: {
  cls: (typeof CLASSES)[number];
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}) {
  return (
    <div className="os-picks">
      {cls.fixedSkills.map((f) => {
        if (!f.includes("|")) {
          return (
            <span key={f} className="os-ok">
              <Icon name="check" size={16} />
              {SKILL_BY_ID[f]?.name ?? f}
            </span>
          );
        }
        const chosen = data.fixedChoices[f];
        return (
          <div key={f} className="os-picks__row">
            <span className="os-picks__k">Escolha uma:</span>
            {f.split("|").map((opt) => (
              <button
                key={opt}
                type="button"
                className="wz-chip wz-chip--sm"
                aria-pressed={chosen === opt}
                onClick={() => onChange({ fixedChoices: { ...data.fixedChoices, [f]: opt } })}
              >
                {SKILL_BY_ID[opt]?.name ?? opt}
              </button>
            ))}
          </div>
        );
      })}
      <p className="cx-sec__note">
        + <strong>{cls.skillBase} + Intelecto</strong> perícias à sua escolha (passo Perícias).
      </p>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="wz-stat wz-stat--accent os-stat">
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
      <span className="os-stat__sub">{sub}</span>
    </div>
  );
}
