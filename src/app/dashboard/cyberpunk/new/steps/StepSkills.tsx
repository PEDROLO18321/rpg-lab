"use client";

import { useState } from "react";
import {
  COMPLETE_SKILL_POINTS, ROLE_SKILL_CHOICES, ROLE_SKILL_PACKAGES, SKILLS, SKILLS_MAP, SKILL_CATEGORIES,
  SKILL_MAX_AT_CREATION, getSkillDef, skillPointCost, type SkillCategory,
} from "@/lib/cyberpunk/data";
import { validateCompletePackage } from "@/lib/cyberpunk/creation";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { StepHeading } from "@/components/creation/WizardShell";
import { labelStyle } from "../../ui";
import { defaultCompleteSkills, type WizardData } from "../wizardModel";
import "./cyberpunk-steps.css";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

/** Rótulo legível de uma chave com especialidade: "language:streetslang" → "Idioma: streetslang". */
function skillLabel(key: string): string {
  const def = getSkillDef(key);
  const base = def ? def.name.replace(/ \(especificar\)/, "") : key;
  const i = key.indexOf(":");
  return i < 0 ? base : `${base}: ${key.slice(i + 1)}`;
}

export function skillsStepValid(data: WizardData): boolean {
  if (data.method !== "complete") {
    return ROLE_SKILL_CHOICES[data.role].every((c) => !!data.choices[c.skill]?.trim());
  }
  if (!data.stats) return false;
  return validateCompletePackage({ stats: data.stats, skills: data.skills }).complete;
}

const SPECIALISED = SKILLS.filter((s) => s.specialised);

export function StepSkills({ data, onChange }: Props) {
  if (data.method !== "complete") return <PackageView data={data} onChange={onChange} />;
  return <CustomView data={data} onChange={onChange} />;
}

function PackageView({ data, onChange }: Props) {
  const pkg = ROLE_SKILL_PACKAGES[data.role];
  const choices = ROLE_SKILL_CHOICES[data.role];
  const entries = Object.entries(pkg).sort((a, b) => skillLabel(a[0]).localeCompare(skillLabel(b[0]), "pt"));

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 3" title={<><em>Perícias</em></>}
        lead="Nos métodos Streetrat e Edgerunner o papel já vem com um pacote fixo de 20 perícias (86 pontos). O idioma da sua origem cultural, que você define no passo do Caminho de Vida, entra de graça no nível 4."
      />

      {choices.length > 0 && (
        <div className="wz-card">
          <div className="wz-grid" style={{ "--wz-min": "240px" } as React.CSSProperties}>
            {choices.map((c) => (
              <Field key={c.skill} label={`${SKILLS_MAP[c.skill].name.replace(/ \(especificar\)/, "")} (nível ${c.level})`} style={labelStyle}>
                <input
                  className="ui-input"
                  value={data.choices[c.skill] ?? ""} maxLength={30} placeholder={c.hint}
                  onChange={(e) => onChange({ choices: { ...data.choices, [c.skill]: e.target.value } })}
                />
              </Field>
            ))}
          </div>
        </div>
      )}

      <div className="wz-grid" style={{ "--wz-min": "240px", gap: 8 } as React.CSSProperties}>
        {entries.map(([key, lvl]) => {
          const def = getSkillDef(key)!;
          const base = data.stats ? data.stats[def.stat] + lvl : null;
          return (
            <div key={key} className="cps-skill">
              <span className="cps-skill__name">{skillLabel(key)}</span>
              <b className="cps-skill__lvl">{lvl}</b>
              {base !== null && <span className="cps-skill__base">({base})</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CustomView({ data, onChange }: Props) {
  const [spBase, setSpBase] = useState(SPECIALISED[0].key);
  const [spName, setSpName] = useState("");
  const skills = data.skills;
  const check = data.stats ? validateCompletePackage({ stats: data.stats, skills }) : null;
  const presets = defaultCompleteSkills();

  function setLevel(key: string, level: number) {
    if (level < 0 || level > SKILL_MAX_AT_CREATION) return;
    const min = presets[key] ?? 0;
    if (level < min) return;
    const next = { ...skills };
    if (level === 0) delete next[key]; else next[key] = level;
    onChange({ skills: next });
  }

  function addSpecialised() {
    const label = spName.trim().toLowerCase().replace(/[:\s]+/g, "");
    if (!label) return;
    const key = `${spBase}:${label}`;
    if (skills[key] !== undefined) return;
    onChange({ skills: { ...skills, [key]: 2 } });
    setSpName("");
  }

  const groups = (Object.keys(SKILL_CATEGORIES) as SkillCategory[]).map((cat) => ({
    cat,
    keys: [
      ...SKILLS.filter((s) => s.category === cat && !s.specialised).map((s) => s.key),
      ...Object.keys(skills).filter((k) => k.includes(":") && getSkillDef(k)?.category === cat),
    ],
  })).filter((g) => g.keys.length > 0);

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 3" title={<><em>Perícias</em></>}
        lead={`Pacote Completo: gaste ${COMPLETE_SKILL_POINTS} pontos. Nível máximo ${SKILL_MAX_AT_CREATION} na criação; perícias ×2 custam o dobro por nível. As 13 básicas começam em 2 de graça.`}
      />

      {check && (
        <div className="cps-budget" data-ok={check.skillPointsLeft === 0 && check.valid ? "" : undefined}>
          <b>{check.skillPointsUsed}/{COMPLETE_SKILL_POINTS} pontos</b>
          <span className="cps-hint" style={{ display: "inline" }}> — restam {check.skillPointsLeft}</span>
          {check.errors.length > 0 && (
            <ul>
              {check.errors.slice(0, 3).map((e) => <li key={e}>{e}</li>)}
            </ul>
          )}
        </div>
      )}

      {groups.map((g) => (
        <div key={g.cat}>
          <p className="wz-label">{SKILL_CATEGORIES[g.cat]}</p>
          <div className="wz-grid" style={{ "--wz-min": "250px", gap: 8 } as React.CSSProperties}>
            {g.keys.map((key) => {
              const def = getSkillDef(key)!;
              const lvl = skills[key] ?? 0;
              const removable = key.includes(":") && presets[key] === undefined;
              return (
                <div key={key} className="cps-stepper" data-on={lvl > 0 ? "" : undefined} style={{ padding: "6px 10px", gap: 6 }}>
                  <span className="cps-stepper__name" title={skillLabel(key)}>
                    {skillLabel(key)}{def.x2 && <b className="cps-x2"> ×2</b>}
                  </span>
                  {removable && <button type="button" className="cps-round cps-round--sm cps-round--danger" onClick={() => { const n = { ...skills }; delete n[key]; onChange({ skills: n }); }} aria-label={`Remover ${skillLabel(key)}`}>×</button>}
                  <button type="button" className="cps-round cps-round--sm" onClick={() => setLevel(key, lvl - 1)} aria-label={`Diminuir ${skillLabel(key)}`}>−</button>
                  <b className="cps-stepper__v" style={{ minWidth: 14 }}>{lvl}</b>
                  <button type="button" className="cps-round cps-round--sm" onClick={() => setLevel(key, lvl + 1)} aria-label={`Aumentar ${skillLabel(key)}`}>+</button>
                  <span className="cps-stepper__cost">{skillPointCost(key, lvl)}p</span>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="wz-card">
        <p className="cps-cap">Perícia com especialidade</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "flex-end" }}>
          <div style={{ flex: "1 1 180px" }}>
            <Field label="Perícia" style={labelStyle}>
              <select className="ui-input" value={spBase} onChange={(e) => setSpBase(e.target.value)}>
                {SPECIALISED.map((s) => <option key={s.key} value={s.key}>{s.name.replace(/ \(especificar\)/, "")}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ flex: "1 1 160px" }}>
            <Field label="Especialidade" style={labelStyle}>
              <input className="ui-input" value={spName} maxLength={30} placeholder="Ex.: japonês, violino" onChange={(e) => setSpName(e.target.value)} />
            </Field>
          </div>
          <Button onClick={addSpecialised} disabled={!spName.trim()}>Adicionar</Button>
        </div>
      </div>

      <div><Button variant="ghost" onClick={() => onChange({ skills: defaultCompleteSkills() })}>Zerar distribuição</Button></div>
    </div>
  );
}
