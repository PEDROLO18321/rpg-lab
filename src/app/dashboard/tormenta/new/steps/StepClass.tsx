"use client";

import { Icon } from "@/components/ui/Icon";
import { CLASSES, CLASS_BY_ID } from "@/lib/tormenta/classes";
import { MAGIC_SCHOOLS } from "@/lib/tormenta/spells";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import type { WizardData } from "../CharacterWizard";
import { Intro } from "./Intro";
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
  const cls = classId ? CLASS_BY_ID[classId] : undefined;

  function pick(id: string) {
    if (classId === id) return;
    onChange({ classId: id, pathId: "", schoolsChosen: [], godId: null, grantedPowerChoices: [], classFixedChoice: {}, classSkillChoices: [], selectedSpells: [] });
  }

  function toggleSchool(school: string) {
    if (!cls?.spellcasting?.schoolChoiceCount) return;
    const chosen = schoolsChosen.includes(school);
    if (chosen) onChange({ schoolsChosen: schoolsChosen.filter((s) => s !== school), selectedSpells: [] });
    else if (schoolsChosen.length < cls.spellcasting.schoolChoiceCount) onChange({ schoolsChosen: [...schoolsChosen, school], selectedSpells: [] });
  }

  return (
    <div className="wz-stack">
      <Intro title="Classe" text="A classe define seu papel: PV, PM, perícias e habilidades. Tormenta 20 tem 14 classes. A devoção a um deus vem no próximo passo." />

      <div className="tm-col" style={{ gap: 12 }}>
        {CLASSES.map((c) => {
          const isSel = classId === c.id;
          return (
            <div key={c.id} style={{ display: "flex", flexDirection: "column", gap: 0, minWidth: 0 }}>
              <button onClick={() => pick(c.id)} aria-pressed={isSel} className="wz-choice tm-opt"
                style={{ height: "auto", ...(isSel ? { borderBottomLeftRadius: 0, borderBottomRightRadius: 0 } : {}) }}>
                <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                <span className="wz-choice__title" style={{ fontSize: "1.05rem" }}>{c.icon} {c.name}</span>
                <span className="wz-choice__desc">{c.description}</span>
              </button>

              {isSel && (
                <div className="wz-detail" style={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, borderTop: "none" }}>
                  <div className="tm-row">
                    <Stat label="PV" value={`${c.pvBase} + Con`} sub={`+${c.pvPerLevel} + Con / nível`} />
                    <Stat label="PM" value={`${c.pmPerLevel}/nível`} sub={c.spellcasting ? "+ atributo-chave" : c.id === "paladino" ? "+ Carisma (Abençoado)" : "—"} />
                  </div>

                  <Block title="Perícias fixas">
                    <p className="tm-text">
                      {c.skillsFixed.map(skillLabel).join(", ")} · +{c.skillChoiceCount} à escolha (próxima etapa)
                    </p>
                  </Block>

                  <Block title="Proficiências">
                    <div className="tm-row" style={{ gap: 6 }}>
                      {c.proficiencies.length === 0 && <span className="tm-text tm-text--subtle">Nenhuma além de armas simples e armaduras leves</span>}
                      {c.proficiencies.map((p) => <span key={p} className="wz-tag">{p}</span>)}
                    </div>
                  </Block>

                  <Block title="Habilidades de 1º nível">
                    <div className="tm-col" style={{ gap: 6 }}>
                      {c.level1Features.map((f) => (
                        <div key={f.name}>
                          <span className="tm-text" style={{ fontWeight: 700, color: "var(--accent-light)" }}>{f.name}. </span>
                          <span className="tm-text">{f.description}</span>
                        </div>
                      ))}
                    </div>
                  </Block>

                  {c.paths && (
                    <Block title="Caminho (escolha permanente)">
                      <div className="tm-col">
                        {c.paths.map((p) => {
                          const sel = pathId === p.id;
                          return (
                            <button key={p.id} onClick={() => onChange({ pathId: p.id, selectedSpells: [] })} aria-pressed={sel}
                              className="wz-choice tm-opt tm-opt--compact" style={{ height: "auto" }}>
                              <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                              <span className="wz-choice__title">{p.name}</span>
                              <span className="wz-choice__desc">{p.description}</span>
                            </button>
                          );
                        })}
                      </div>
                    </Block>
                  )}

                  {c.spellcasting?.schoolChoiceCount && (
                    <Block title={`Escolas de Magia (${schoolsChosen.length}/${c.spellcasting.schoolChoiceCount}) — escolha permanente`}>
                      <div className="wz-chips">
                        {MAGIC_SCHOOLS.map((s) => {
                          const sel = schoolsChosen.includes(s);
                          const maxed = !sel && schoolsChosen.length >= c.spellcasting!.schoolChoiceCount!;
                          return (
                            <button key={s} onClick={() => toggleSchool(s)} disabled={maxed} aria-pressed={sel} className="wz-chip">
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </Block>
                  )}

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
    <div className="wz-stat wz-stat--accent" style={{ padding: "8px 14px" }}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
      <span className="tm-text tm-text--subtle" style={{ fontSize: "0.64rem" }}>{sub}</span>
    </div>
  );
}
