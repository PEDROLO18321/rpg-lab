"use client";

import { useState } from "react";
import { ArrowUp, Plus, X } from "lucide-react";
import { SKILLS, SKILL_CATEGORIES, STATS, getSkillDef, type SkillCategory } from "@/lib/cyberpunk/data";
import { ipCost } from "@/lib/cyberpunk/rules";
import { Button, Chip, Field, IconButton, Input, Note, Panel, Select } from "@/components/kit";
import { vars } from "../parts";
import { autoModifier, clamp, skillLabel, type TabProps } from "../sheetModel";

const STAT_SHORT = Object.fromEntries(STATS.map((s) => [s.key, s.short]));
const SPECIALISED = SKILLS.filter((s) => s.specialised);

export function SkillsTab({ sh, patch, roll }: TabProps) {
  const [showAll, setShowAll] = useState(false);
  const [manual, setManual] = useState(0);
  const [dv, setDv] = useState<string>("");
  const [spBase, setSpBase] = useState(SPECIALISED[0].key);
  const [spName, setSpName] = useState("");

  const dvNum = dv.trim() === "" ? null : Number(dv);

  function setLevel(key: string, level: number) {
    const next = { ...sh.skills };
    if (level <= 0) delete next[key]; else next[key] = clamp(level, 1, 10);
    patch({ skills: next });
  }

  function improve(key: string) {
    const def = getSkillDef(key);
    const level = sh.skills[key] ?? 0;
    if (level >= 10) return;
    const cost = ipCost(level + 1, !!def?.x2);
    if (sh.improvementPoints < cost) return;
    patch({ skills: { ...sh.skills, [key]: level + 1 }, improvementPoints: sh.improvementPoints - cost });
  }

  function addSpecialised() {
    const label = spName.trim().toLowerCase().replace(/[:\s]+/g, "");
    if (!label) return;
    patch({ skills: { ...sh.skills, [`${spBase}:${label}`]: 2 } });
    setSpName("");
  }

  const groups = (Object.keys(SKILL_CATEGORIES) as SkillCategory[]).map((cat) => {
    const keys = [
      ...SKILLS.filter((s) => s.category === cat && !s.specialised).map((s) => s.key),
      ...Object.keys(sh.skills).filter((k) => k.includes(":") && getSkillDef(k)?.category === cat),
    ].filter((k) => showAll || (sh.skills[k] ?? 0) > 0);
    return { cat, keys };
  }).filter((g) => g.keys.length > 0);

  return (
    <div className="k-split" style={vars({ "--k-aside": "340px" })}>
      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel
          title="Perícias" eyebrow="Toque para testar"
          actions={<Chip on={showAll} onClick={() => setShowAll((v) => !v)}>{showAll ? "Mostrando todas" : "Só as treinadas"}</Chip>}
        >
          <p className="k-text" style={{ marginBottom: "var(--sp-3)" }}>
            Teste = ATRIBUTO + nível + 1d10 (um 10 soma outro d10; um 1 subtrai). A seta sobe um nível gastando IP.
          </p>
          {groups.length === 0 && <Note>Nenhuma perícia treinada ainda. Ative “Mostrando todas” para ver a lista inteira.</Note>}
          {groups.map((g) => (
            <div key={g.cat}>
              <p className="cpx-group">{SKILL_CATEGORIES[g.cat]}</p>
              <div className="k-grid" style={vars({ "--k-min": "270px", "--k-gap": "var(--sp-2)" })}>
                {g.keys.map((key) => {
                  const def = getSkillDef(key)!;
                  const level = sh.skills[key] ?? 0;
                  const statVal = sh[def.stat];
                  const cost = level < 10 ? ipCost(level + 1, def.x2) : 0;
                  const auto = autoModifier(sh, def.stat);
                  return (
                    <div key={key} className="cpx-skill" data-on={level > 0 ? "true" : undefined}>
                      <button type="button" className="cpx-skill__roll" title={`Rolar ${skillLabel(key)}`}
                        onClick={() => roll(skillLabel(key), statVal, level, { modifier: auto + manual, dv: dvNum })}>
                        <span className="cpx-skill__name">{skillLabel(key)}{def.x2 && <b className="cpx-x2"> ×2</b>}</span>
                        <span className="cpx-skill__stat">{STAT_SHORT[def.stat]}</span>
                        <b className="cpx-skill__lvl">{level}</b>
                        <span className="cpx-skill__tot">={statVal + level}</span>
                      </button>
                      {level < 10 && (
                        <IconButton size="sm" label={`Subir ${skillLabel(key)} por ${cost} IP`} title={`Subir para ${level + 1}: ${cost} IP`}
                          onClick={() => improve(key)} disabled={sh.improvementPoints < cost}><ArrowUp /></IconButton>
                      )}
                      {key.includes(":") && <IconButton size="sm" label={`Remover ${skillLabel(key)}`} onClick={() => setLevel(key, 0)}><X /></IconButton>}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </Panel>
      </div>

      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Ajustes do teste" tone="glow">
          <div className="k-stack">
            <div className="k-grid" style={vars({ "--k-min": "120px" })}>
              <Field label="Modificador" htmlFor="cp-mod">
                <Input id="cp-mod" type="number" numeric value={manual} onChange={(e) => setManual(parseInt(e.target.value) || 0)} />
              </Field>
              <Field label="DV do alvo" htmlFor="cp-dv">
                <Input id="cp-dv" type="number" numeric value={dv} placeholder="opcional" onChange={(e) => setDv(e.target.value)} />
              </Field>
            </div>
            <p className="k-small">Com a DV preenchida, o histórico diz se o total superou a dificuldade (empate fica com a DV). Ferimento e armadura já entram sozinhos.</p>
          </div>
        </Panel>

        <Panel title="Nova especialidade" eyebrow="Idiomas, instrumentos, ciências">
          <div className="k-stack">
            <Field label="Perícia" htmlFor="cp-sp-base">
              <Select id="cp-sp-base" value={spBase} onChange={(e) => setSpBase(e.target.value)}>
                {SPECIALISED.map((s) => <option key={s.key} value={s.key}>{s.name.replace(/ \(especificar\)/, "")}</option>)}
              </Select>
            </Field>
            <Field label="Especialidade" htmlFor="cp-sp-name">
              <Input id="cp-sp-name" value={spName} maxLength={30} placeholder="Ex.: japonês, violino" onChange={(e) => setSpName(e.target.value)} />
            </Field>
            <div><Button variant="primary" icon={<Plus />} onClick={addSpecialised} disabled={!spName.trim()}>Incluir no nível 2</Button></div>
          </div>
        </Panel>
      </div>
    </div>
  );
}
