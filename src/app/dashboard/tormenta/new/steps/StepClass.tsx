"use client";

import { useRef } from "react";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { CLASSES, CLASS_BY_ID } from "@/lib/tormenta/classes";
import { MAGIC_SCHOOLS } from "@/lib/tormenta/spells";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import type { WizardData } from "../CharacterWizard";
import { CLASS_GLYPH } from "./glyphs";
import { OptionButton } from "./OptionButton";
import "./tormenta-steps.css";

interface Props {
  classId: string | null;
  pathId: string | null;
  schoolsChosen: string[];
  onChange: (p: Partial<WizardData>) => void;
}

function skillLabel(id: string): string {
  if (id.includes("|")) return id.split("|").map((x) => SKILL_BY_ID[x]?.name ?? x).join(" ou ");
  return SKILL_BY_ID[id]?.name ?? id;
}

export function StepClass({ classId, pathId, schoolsChosen, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const cls = classId ? CLASS_BY_ID[classId] : undefined;

  function pick(id: string) {
    if (classId === id) return;
    onChange({ classId: id, pathId: "", schoolsChosen: [], godId: null, grantedPowerChoices: [], classFixedChoice: {}, classSkillChoices: [], selectedSpells: [] });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  function toggleSchool(school: string) {
    if (!cls?.spellcasting?.schoolChoiceCount) return;
    const chosen = schoolsChosen.includes(school);
    if (chosen) onChange({ schoolsChosen: schoolsChosen.filter((s) => s !== school), selectedSpells: [] });
    else if (schoolsChosen.length < cls.spellcasting.schoolChoiceCount) onChange({ schoolsChosen: [...schoolsChosen, school], selectedSpells: [] });
  }

  const schoolMax = cls?.spellcasting?.schoolChoiceCount;

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 2 · Classe"
        title={<>Escolha a <em>Classe</em> do seu herói</>}
        lead={`A classe define seu papel: PV, PM, perícias e habilidades. Tormenta 20 tem ${CLASSES.length} classes. A devoção a um deus vem em outro passo.`}
      />

      <Codex
        label="Classes"
        count={CLASSES.length}
        options={CLASSES.map((c) => (
          <CodexOption
            key={c.id}
            glyph={CLASS_GLYPH[c.id] ?? "sword"}
            name={c.name}
            meta={`PV ${c.pvBase} · PM ${c.pmPerLevel}/nível`}
            selected={classId === c.id}
            onSelect={() => pick(c.id)}
          />
        ))}
      >
        {cls ? (
          <article key={cls.id} ref={pageRef} className="cx-page" aria-label={cls.name}>
            <CodexHero
              emblem={<Glyph name={CLASS_GLYPH[cls.id] ?? "sword"} size={76} on />}
              kicker={cls.spellcasting ? "Classe conjuradora" : "Classe"}
              name={cls.name}
              desc={cls.description}
              facts={[
                { k: "PV no 1º nível", v: `${cls.pvBase} + Con`, accent: true },
                { k: "PV por nível", v: `+${cls.pvPerLevel} + Con` },
                {
                  k: "PM por nível",
                  v: `${cls.pmPerLevel}${cls.spellcasting ? " + atributo-chave" : cls.id === "paladino" ? " + Carisma (Abençoado)" : ""}`,
                  accent: !!cls.spellcasting,
                },
              ]}
            />
            <div className="cx-body">
              <blockquote className="cx-quote">{cls.flavor}</blockquote>

              {cls.paths && (
                <CodexSection
                  act
                  title="Caminho"
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={pathId ? "" : undefined}>{pathId ? "Escolhido" : "0/1"}</span>}
                  note="Escolha permanente."
                >
                  <div className="tdx-picks">
                    {cls.paths.map((p) => (
                      <OptionButton
                        key={p.id}
                        on={pathId === p.id}
                        onClick={() => onChange({ pathId: p.id, selectedSpells: [] })}
                        title={p.name}
                        sub={p.description}
                      />
                    ))}
                  </div>
                </CodexSection>
              )}

              {schoolMax && (
                <CodexSection
                  act
                  title="Escolas de magia"
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={schoolsChosen.length === schoolMax ? "" : undefined}>{schoolsChosen.length}/{schoolMax}</span>}
                  note="Escolha permanente."
                >
                  <div className="tdx-chipset">
                    {MAGIC_SCHOOLS.map((s) => {
                      const sel = schoolsChosen.includes(s);
                      const maxed = !sel && schoolsChosen.length >= schoolMax;
                      return (
                        <button key={s} type="button" onClick={() => toggleSchool(s)} disabled={maxed} aria-pressed={sel} className="wz-chip">
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </CodexSection>
              )}

              <CodexSection title="Habilidades de 1º nível">
                <ul className="cx-feats cx-feats--1">
                  {cls.level1Features.map((f) => (
                    <li key={f.name} className="cx-feat">
                      <div>
                        <b>{f.name}</b>
                        <span>{f.description}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CodexSection>

              <CodexSection title="Perícias e proficiências">
                <dl className="cx-dl">
                  <dt>Perícias fixas</dt>
                  <dd>{cls.skillsFixed.map((id) => <span key={id} className="wz-tag">{skillLabel(id)}</span>)}</dd>
                  <dt>À escolha</dt>
                  <dd><span className="tdx-text">+{cls.skillChoiceCount} no passo Atributos.</span></dd>
                  <dt>Proficiências</dt>
                  <dd>
                    {cls.proficiencies.length === 0
                      ? <span className="tdx-text tdx-text--subtle">Nenhuma além de armas simples e armaduras leves</span>
                      : cls.proficiencies.map((p) => <span key={p} className="wz-tag">{p}</span>)}
                  </dd>
                </dl>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="sword" title="Escolha uma classe">
            <p>
              A classe decide PV, PM, perícias e as habilidades que o herói já tem no 1º nível.
              Escolha uma das {CLASSES.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
