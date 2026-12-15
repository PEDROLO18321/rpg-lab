"use client";

import { useState } from "react";
import { Minus, Plus, RotateCcw, X } from "lucide-react";
import {
  COMPLETE_SKILL_POINTS, ROLE_SKILL_CHOICES, ROLE_SKILL_PACKAGES, SKILLS, SKILLS_MAP, SKILL_CATEGORIES,
  SKILL_MAX_AT_CREATION, getSkillDef, skillPointCost, type SkillCategory,
} from "@/lib/cyberpunk/data";
import { validateCompletePackage } from "@/lib/cyberpunk/creation";
import { Badge, Button, Field, IconButton, Input, Meter, Note, Panel, Select } from "@/components/kit";
import { StepHead } from "../ForgeFrame";
import { defaultCompleteSkills, type WizardData } from "../wizardModel";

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
  const filled = choices.filter((c) => !!data.choices[c.skill]?.trim()).length;

  return (
    <>
      <StepHead
        n={3} title="Perícias do papel"
        lead="Nos métodos Streetrat e Edgerunner o papel traz um pacote fixo de 20 perícias (86 pontos). O idioma da origem cultural, que você escolhe no passado, entra de graça no nível 4."
      />

      {choices.length > 0 && (
        <Panel
          title="Especialidades" eyebrow="Escolha sua"
          actions={<Badge tone={filled === choices.length ? "good" : "gold"}>{filled}/{choices.length} preenchidas</Badge>}
        >
          <p className="k-text" style={{ marginBottom: "var(--sp-4)" }}>Estas perícias pedem um nome seu antes de entrarem no pacote.</p>
          <div className="k-grid" style={{ "--k-min": "260px" } as React.CSSProperties}>
            {choices.map((c) => {
              const id = `cp-choice-${c.skill}`;
              return (
                <Field key={c.skill} htmlFor={id} label={`${SKILLS_MAP[c.skill].name.replace(/ \(especificar\)/, "")} (nível ${c.level})`}>
                  <Input
                    id={id} value={data.choices[c.skill] ?? ""} maxLength={30} placeholder={c.hint}
                    onChange={(e) => onChange({ choices: { ...data.choices, [c.skill]: e.target.value } })}
                  />
                </Field>
              );
            })}
          </div>
        </Panel>
      )}

      <Panel title="Pacote do papel" eyebrow={`${entries.length} perícias`}>
        <div className="k-grid" style={{ "--k-min": "230px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
          {entries.map(([key, lvl]) => {
            const def = getSkillDef(key)!;
            const base = data.stats ? data.stats[def.stat] + lvl : null;
            return (
              <div key={key} className="cpf-skill" data-on="true">
                <span className="cpf-skill__name" title={skillLabel(key)}>{skillLabel(key)}</span>
                <b className="cpf-skill__lvl">{lvl}</b>
                {base !== null && <span className="cpf-skill__sub" title="Atributo + nível">={base}</span>}
              </div>
            );
          })}
        </div>
      </Panel>
    </>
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
    <>
      <StepHead
        n={3} title="Perícias à mão"
        lead={`Pacote Completo: gaste ${COMPLETE_SKILL_POINTS} pontos. O nível máximo na criação é ${SKILL_MAX_AT_CREATION}, e perícias ×2 custam o dobro por nível. As 13 básicas já começam em 2.`}
        aside={<Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={() => onChange({ skills: defaultCompleteSkills() })}>Voltar ao básico</Button>}
      />

      {check && (
        <Panel tone={check.skillPointsLeft === 0 && check.valid ? "glow" : "plain"} pad="tight">
          <div className="cpf-budget" aria-live="polite">
            <Meter
              label="Pontos de perícia" value={check.skillPointsUsed} max={COMPLETE_SKILL_POINTS}
              tone={check.skillPointsLeft === 0 && check.valid ? "good" : "accent"}
              display={`${check.skillPointsUsed} / ${COMPLETE_SKILL_POINTS} · restam ${check.skillPointsLeft}`}
            />
            {check.errors.length > 0 && (
              <Note tone="bad">
                <ul style={{ margin: 0, paddingLeft: 16 }}>{check.errors.slice(0, 3).map((e) => <li key={e}>{e}</li>)}</ul>
              </Note>
            )}
          </div>
        </Panel>
      )}

      {groups.map((g) => (
        <Panel key={g.cat} title={SKILL_CATEGORIES[g.cat]}>
          <div className="k-grid" style={{ "--k-min": "250px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
            {g.keys.map((key) => {
              const def = getSkillDef(key)!;
              const lvl = skills[key] ?? 0;
              const removable = key.includes(":") && presets[key] === undefined;
              return (
                <div key={key} className="cpf-skill" data-on={lvl > 0 ? "true" : undefined}>
                  <span className="cpf-skill__name" title={skillLabel(key)}>
                    {skillLabel(key)}{def.x2 && <b className="cpf-x2"> ×2</b>}
                  </span>
                  {removable && (
                    <IconButton size="sm" label={`Remover ${skillLabel(key)}`} onClick={() => { const n = { ...skills }; delete n[key]; onChange({ skills: n }); }}><X /></IconButton>
                  )}
                  <IconButton size="sm" label={`Diminuir ${skillLabel(key)}`} onClick={() => setLevel(key, lvl - 1)}><Minus /></IconButton>
                  <b className="cpf-skill__lvl">{lvl}</b>
                  <IconButton size="sm" label={`Aumentar ${skillLabel(key)}`} onClick={() => setLevel(key, lvl + 1)}><Plus /></IconButton>
                  <span className="cpf-skill__sub" title="Custo em pontos">{skillPointCost(key, lvl)}p</span>
                </div>
              );
            })}
          </div>
        </Panel>
      ))}

      <Panel title="Perícia com especialidade" eyebrow="Idiomas, instrumentos, ciências">
        <div className="cpf-inline">
          <Field label="Perícia" htmlFor="cp-sp-base">
            <Select id="cp-sp-base" value={spBase} onChange={(e) => setSpBase(e.target.value)}>
              {SPECIALISED.map((s) => <option key={s.key} value={s.key}>{s.name.replace(/ \(especificar\)/, "")}</option>)}
            </Select>
          </Field>
          <Field label="Especialidade" htmlFor="cp-sp-name">
            <Input id="cp-sp-name" value={spName} maxLength={30} placeholder="Ex.: japonês, violino" onChange={(e) => setSpName(e.target.value)} />
          </Field>
          <Button variant="primary" icon={<Plus />} onClick={addSpecialised} disabled={!spName.trim()}>Incluir no nível 2</Button>
        </div>
      </Panel>
    </>
  );
}
