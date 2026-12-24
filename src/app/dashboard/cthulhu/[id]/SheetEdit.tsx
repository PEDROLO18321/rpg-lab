"use client";

import { useState, type CSSProperties } from "react";
import { Save as SaveIcon } from "lucide-react";
import { Button, Field, Input, Note, Panel, Select, Textarea } from "@/components/kit";
import { PortraitField } from "@/components/ficha/PortraitField";
import { ATTR_LABELS, calcPM, getSkillBase, OCCUPATIONS, SKILLS } from "@/lib/cthulhu/data";
import { ATTR_KEYS, skillTotal, STORY_FIELDS } from "../_ficha/model";
import { ATTR_COLUMN, attrsOf, type Save, type SheetState } from "../_ficha/state";
import { SAVE_TEXT, type SaveState } from "@/components/ficha/saveStatus";

const grid = (min: string) => ({ "--k-min": min } as CSSProperties);
const SORTED = [...SKILLS].sort((a, b) => a.name.localeCompare(b.name, "pt"));

export function SheetEdit({ s, save }: { s: SheetState; save: Save }) {
  const [d, setD] = useState(s);
  const [status, setStatus] = useState<SaveState>("clean");
  const attrs = attrsOf(d);

  function set(patch: Partial<SheetState>) {
    setD((prev) => ({ ...prev, ...patch }));
    setStatus("dirty");
  }

  const num = (label: string, value: number, min: number, max: number, onChange: (v: number) => void) => (
    <Field key={label} label={label}>
      <Input
        numeric type="number" min={min} max={max} aria-label={label} value={value}
        onChange={(e) => onChange(Math.max(min, Math.min(max, parseInt(e.target.value) || 0)))}
      />
    </Field>
  );

  async function saveAll() {
    setStatus("saving");
    await save({
      ...Object.fromEntries(Object.values(ATTR_COLUMN).map((c) => [c, d[c]])),
      name: d.name.trim() || s.name, portraitUrl: d.portraitUrl,
      occupation: d.occupation, age: d.age, era: d.era, mov: d.mov,
      pvMax: d.pvMax, sanMax: d.sanMax,
      // Os valores atuais não passam dos novos máximos.
      pvCurrent: Math.min(s.pvCurrent, d.pvMax), sanCurrent: Math.min(s.sanCurrent, d.sanMax), pmCurrent: Math.min(s.pmCurrent, calcPM(attrs)),
      skills: d.skills, background: d.background,
    });
    setStatus("saved");
  }

  return (
    <>
      <Note tone="info">Edição direta: o que estiver nesta tela substitui os valores salvos. Armas, feitiços, pertences e estado mental mudam na aba Jogar.</Note>

      <Panel title="Identidade">
        <div className="dsh-ident">
          <PortraitField name={d.name} value={d.portraitUrl} onChange={(v) => set({ portraitUrl: v })} />
          <div className="k-grid" style={grid("200px")}>
            <Field label="Nome" htmlFor="ed-name"><Input id="ed-name" value={d.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Ocupação" htmlFor="ed-occ">
              <Select id="ed-occ" value={d.occupation} onChange={(e) => set({ occupation: e.target.value })}>
                <option value="">Sem ocupação</option>
                {OCCUPATIONS.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
              </Select>
            </Field>
            <Field label="Era" htmlFor="ed-era">
              <Select id="ed-era" value={d.era} onChange={(e) => set({ era: e.target.value })}>
                <option value="1920s">Anos 1920</option>
                <option value="modern">Moderno</option>
              </Select>
            </Field>
            {num("Idade", d.age, 1, 200, (v) => set({ age: v }))}
          </div>
        </div>
      </Panel>

      <Panel title="Características">
        <div className="k-grid" style={grid("130px")}>
          {ATTR_KEYS.map((k) => num(ATTR_LABELS[k], d[ATTR_COLUMN[k]], 0, 99, (v) => set({ [ATTR_COLUMN[k]]: v })))}
        </div>
      </Panel>

      <Panel title="Máximos e movimento">
        <div className="k-grid" style={grid("130px")}>
          {num("PV máximo", d.pvMax, 1, 99, (v) => set({ pvMax: v }))}
          {num("Sanidade máxima", d.sanMax, 0, 99, (v) => set({ sanMax: v }))}
          {num("Movimento", d.mov, 0, 99, (v) => set({ mov: v }))}
          <Field label="PM máximo" hint="Um quinto do Poder."><Input numeric readOnly aria-label="PM máximo" value={calcPM(attrs)} /></Field>
        </div>
      </Panel>

      <Panel title="Perícias">
        <p className="k-small cs-hint">Informe o valor total; o sistema separa a base dos pontos gastos.</p>
        <div className="k-grid" style={grid("210px")}>
          {SORTED.map((sk) => {
            const base = getSkillBase(sk, attrs.edu, attrs.des);
            return (
              <label key={sk.id} className="cs-edit-skill">
                <span>{sk.name}<small>base {base}</small></span>
                <Input
                  numeric type="number" min={base} max={99} value={skillTotal(sk, attrs, d.skills)}
                  onChange={(e) => set({ skills: { ...d.skills, [sk.id]: Math.max(0, (parseInt(e.target.value) || 0) - base) } })}
                />
              </label>
            );
          })}
        </div>
      </Panel>

      <Panel title="Passado">
        <div className="k-grid" style={grid("280px")}>
          {STORY_FIELDS.map(([k, label]) => (
            <Field key={k} label={label} htmlFor={`bg-${k}`}>
              <Textarea id={`bg-${k}`} rows={3} value={d.background[k] ?? ""} onChange={(e) => set({ background: { ...d.background, [k]: e.target.value } })} />
            </Field>
          ))}
        </div>
      </Panel>

      <div className="k-dock">
        <span className="k-small" role="status">{SAVE_TEXT[status]}</span>
        <Button variant="primary" icon={<SaveIcon />} onClick={saveAll} disabled={status === "clean" || status === "saving"}>{status === "saving" ? "Salvando…" : "Salvar alterações"}</Button>
      </div>
    </>
  );
}
