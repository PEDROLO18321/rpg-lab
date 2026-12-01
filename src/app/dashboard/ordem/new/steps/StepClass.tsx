"use client";

import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { CLASSES, SKILL_BY_ID, type ClassId } from "@/lib/ordem/data";
import { CLASS_NEX_TABLE } from "@/lib/ordem/abilities";
import { Icon } from "@/components/ui/Icon";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepClass({ data, onChange }: Props) {
  function pick(id: ClassId) {
    if (data.classId === id) return;
    onChange({ classId: id, fixedChoices: {}, trainedSkills: [] });
  }

  return (
    <div className="wz-stack">
      <Intro
        title="Classe"
        text="A classe define seu papel: quantos PV, PE e Sanidade você tem, suas proficiências e as perícias que domina. Selecione para ver tudo que ela concede."
      />

      <div className="os-classes">
        {CLASSES.map((c) => {
          const isSel = data.classId === c.id;
          return (
            <div key={c.id} className="os-class" data-selected={isSel ? "" : undefined}>
              <button type="button" className="os-class__head" aria-pressed={isSel} onClick={() => pick(c.id)}>
                <span className="os-class__top">
                  <h3 className="os-class__name">{c.name}</h3>
                  <span className="os-class__check"><Icon name="check" size={16} /></span>
                </span>
                <p className="os-class__desc">{c.description}</p>
              </button>

              {/* Expansão */}
              {isSel && (
                <div className="ordem-expand-in os-class__body">
                  <div className="os-class__inner">
                    {/* Vitais */}
                    <Block title="Vitalidade">
                      <div className="os-class__stats">
                        <Stat label="PV" value={`${c.pvInitial} + VIG`} sub={`+${c.pvPerNex}+VIG / NEX`} />
                        <Stat label="PE" value={`${c.peInitial} + PRE`} sub={`+${c.pePerNex}+PRE / NEX`} />
                        <Stat label="SAN" value={`${c.sanInitial}`} sub={`+${c.sanPerNex} / NEX`} />
                      </div>
                    </Block>

                    {/* Perícias */}
                    <Block title="Perícias treinadas">
                      <div className="os-picks">
                        {c.fixedSkills.map((f) => {
                          if (!f.includes("|")) {
                            return (
                              <span key={f} className="os-ok">
                                ✓ {SKILL_BY_ID[f]?.name ?? f}
                              </span>
                            );
                          }
                          const opts = f.split("|");
                          const chosen = data.fixedChoices[f];
                          return (
                            <div key={f} className="os-picks__row">
                              <span className="os-text">Escolha:</span>
                              {opts.map((opt) => (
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
                        <span className="os-text">
                          + <strong>{c.skillBase} + Intelecto</strong> perícias à sua escolha (próxima etapa)
                        </span>
                      </div>
                    </Block>

                    {/* Proficiências */}
                    <Block title="Proficiências">
                      <div className="wz-chips" style={{ gap: 6 }}>
                        {c.proficiencies.map((p) => (
                          <span key={p} className="wz-tag" style={{ padding: "4px 11px", fontSize: "0.74rem", color: "var(--text)" }}>
                            {p}
                          </span>
                        ))}
                      </div>
                    </Block>

                    {/* Habilidade inicial NEX 5% */}
                    <Block title="Habilidade inicial (NEX 5%)">
                      <p className="os-text">
                        {CLASS_NEX_TABLE[c.id as ClassId]?.[0]?.description ?? "—"}
                      </p>
                    </Block>

                    {/* Progressão */}
                    <Block title="Progressão (NEX)">
                      <p className="os-text">
                        Trilha em <strong>NEX 10%</strong> · poderes de classe a partir de <strong>NEX 15%</strong>.
                      </p>
                    </Block>

                    {/* Famosos */}
                    <Block title="Personagens famosos">
                      <p className="os-text os-text--subtle">{c.famous.join(" · ")}</p>
                    </Block>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="wz-label">{title}</p>
      {children}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="wz-stat wz-stat--accent">
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
      <span className="os-class__sub">{sub}</span>
    </div>
  );
}
