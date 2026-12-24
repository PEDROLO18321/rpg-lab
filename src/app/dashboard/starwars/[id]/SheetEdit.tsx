"use client";

import { useState, type CSSProperties } from "react";
import { Save as SaveIcon } from "lucide-react";
import { Button, Field, Input, Note, Panel, Select, Textarea } from "@/components/kit";
import { PortraitField } from "@/components/ficha/PortraitField";
import { ATTR_KEYS, ATTR_LABEL, SKILL_GRADE_LABEL, SKILL_GRADE_ORDER, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SABRE_FORMS } from "@/lib/starwars/sabreForms";
import { SKILLS } from "@/lib/starwars/skills";
import { MAX_LEVEL } from "@/lib/starwars/leveling";
import { FRONTIER_QUESTIONS, STORY_FIELDS } from "../_ficha/model";
import { clamp, type Save, type SheetState } from "../_ficha/state";
import { SAVE_TEXT, type SaveState } from "@/components/ficha/saveStatus";

const grid = (min: string) => ({ "--k-min": min } as CSSProperties);
const VITAL_MAX = 1_000_000;

type NumKey = AttrKey | "level" | "xp" | "pvClassSum" | "pvLevelGain" | "pvCurrent" | "peMax" | "peCurrent" | "ppMax" | "ppCurrent";

export function SheetEdit({ s, save }: { s: SheetState; save: Save }) {
  const [d, setD] = useState(s);
  const [status, setStatus] = useState<SaveState>("clean");

  function set(patch: Partial<SheetState>) {
    setD((prev) => ({ ...prev, ...patch }));
    setStatus("dirty");
  }

  const num = (label: string, key: NumKey, min = 0, max = VITAL_MAX) => (
    <Field key={key} label={label} htmlFor={`ed-${key}`}>
      <Input id={`ed-${key}`} numeric type="number" min={min} max={max} value={d[key]} onChange={(e) => set({ [key]: clamp(parseInt(e.target.value, 10) || 0, min, max) })} />
    </Field>
  );
  const text = ([key, label]: readonly [string, string]) => (
    <Field key={key} label={label} htmlFor={`bg-${key}`}>
      <Textarea id={`bg-${key}`} rows={3} value={d.background[key] ?? ""} onChange={(e) => set({ background: { ...d.background, [key]: e.target.value } })} />
    </Field>
  );

  const pvMax = d.pvClassSum + d.pvLevelGain;
  // Forma escrita à mão em ficha antiga continua na lista.
  const forms = SABRE_FORMS.map((f) => f.name);
  if (d.sabreForm && !forms.includes(d.sabreForm)) forms.push(d.sabreForm);

  async function saveAll() {
    setStatus("saving");
    // O que a tela não edita (classes, poderes, mochila, condições) fica de fora.
    await save({
      ...Object.fromEntries(ATTR_KEYS.map((k) => [k, d[k]])),
      name: d.name.trim() || s.name, portraitUrl: d.portraitUrl, level: d.level, xp: d.xp, sabreForm: d.sabreForm,
      pvClassSum: d.pvClassSum, pvLevelGain: d.pvLevelGain, pvMax, pvCurrent: Math.min(d.pvCurrent, pvMax),
      peMax: d.peMax, peCurrent: Math.min(d.peCurrent, d.peMax), ppMax: d.ppMax, ppCurrent: Math.min(d.ppCurrent, d.ppMax),
      skills: d.skills, background: d.background,
    });
    setStatus("saved");
  }

  return (
    <>
      <Note tone="info">Edição direta: o que estiver nesta tela substitui os valores salvos e nada é concedido sozinho. Para ganhar nível de verdade, use Evoluir no topo. A mochila muda na aba Jogar.</Note>

      <Panel title="Identidade">
        <div className="dsh-ident">
          <PortraitField name={d.name} value={d.portraitUrl} onChange={(v) => set({ portraitUrl: v })} />
          <div className="k-grid" style={grid("180px")}>
            <Field label="Nome" htmlFor="ed-name"><Input id="ed-name" value={d.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Forma de sabre" htmlFor="ed-sabre">
              <Select id="ed-sabre" value={d.sabreForm ?? ""} onChange={(e) => set({ sabreForm: e.target.value || null })}>
                <option value="">Nenhuma</option>
                {forms.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            </Field>
            {num("Nível", "level", 1, MAX_LEVEL)}
            {num("XP", "xp", 0, 1_000_000_000)}
          </div>
        </div>
      </Panel>

      <Panel title="Atributos" actions={<span className="k-small">Valor final, já com a espécie</span>}>
        <div className="k-grid" style={grid("130px")}>{ATTR_KEYS.map((k) => num(ATTR_LABEL[k], k, -10, 300))}</div>
      </Panel>

      <Panel title="Vida, Energia e Poder" actions={<span className="k-small">Vida máxima: {d.pvClassSum} + {d.pvLevelGain} = <b>{pvMax}</b></span>}>
        <div className="k-grid" style={grid("150px")}>
          {num("Vida pelas classes", "pvClassSum")}
          {num("Vida pelos níveis", "pvLevelGain")}
          {num("Vida atual", "pvCurrent")}
          {num("Energia máxima", "peMax")}
          {num("Energia atual", "peCurrent")}
          {num("Poder máximo", "ppMax")}
          {num("Poder atual", "ppCurrent")}
        </div>
      </Panel>

      <Panel title="Perícias">
        <div className="k-grid" style={{ ...grid("280px"), "--k-gap": "var(--sp-2) var(--sp-5, 20px)" } as CSSProperties}>
          {SKILLS.map((k) => (
            <label key={k.id} className="wx-edit-skill">
              <span>{k.name}</span>
              <Select value={d.skills[k.id] ?? "inexperiente"} onChange={(e) => set({ skills: { ...d.skills, [k.id]: e.target.value as SkillGrade } })}>
                {SKILL_GRADE_ORDER.map((g) => <option key={g} value={g}>{SKILL_GRADE_LABEL[g]}</option>)}
              </Select>
            </label>
          ))}
        </div>
      </Panel>

      <Panel title="História">
        <div className="k-grid" style={grid("280px")}>{STORY_FIELDS.map(text)}</div>
      </Panel>

      <Panel title="Além da Fronteira">
        <div className="k-stack">
          <p className="k-text">Você vai participar da exploração do lado da galáxia que ninguém jamais explorou, e que muitos veem como uma forma irracional de se matar.</p>
          <div className="k-grid" style={grid("280px")}>{FRONTIER_QUESTIONS.map(text)}</div>
        </div>
      </Panel>

      <div className="k-dock">
        <span className="k-small" role="status">{SAVE_TEXT[status]}</span>
        <Button variant="primary" icon={<SaveIcon />} onClick={saveAll} disabled={status === "clean" || status === "saving"}>{status === "saving" ? "Salvando…" : "Salvar alterações"}</Button>
      </div>
    </>
  );
}
