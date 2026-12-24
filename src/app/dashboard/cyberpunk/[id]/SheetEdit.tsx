"use client";

import { useState, type CSSProperties } from "react";
import { Dices, Plus, RotateCcw, Save as SaveIcon, X } from "lucide-react";
import { Button, Field, IconButton, Input, Note, Panel, Select, Textarea } from "@/components/kit";
import { PortraitField } from "@/components/ficha/PortraitField";
import { ROLES, SKILLS, STATS } from "@/lib/cyberpunk/data";
import { rollLifepath } from "@/lib/cyberpunk/lifepath";
import { hpMax, humanityMax } from "@/lib/cyberpunk/rules";
import { humanityLossOf, RANGES } from "@/lib/cyberpunk/sheetInput";
import { LIFE_FIELDS, relationsOf, skillGroups } from "../_ficha/model";
import { clamp, type ArmorSlot, type Save, type SheetState } from "../_ficha/state";
import { SAVE_TEXT, type SaveState } from "@/components/ficha/saveStatus";

const grid = (min: string) => ({ "--k-min": min } as CSSProperties);
const SPECIALISED = SKILLS.filter((s) => s.specialised);
const STORY = [["appearance", "Aparência"], ["history", "História"], ["notes", "Roupas e observações"]] as const;

export function SheetEdit({ s, save }: { s: SheetState; save: Save }) {
  const [d, setD] = useState(s);
  const [status, setStatus] = useState<SaveState>("clean");
  const [spBase, setSpBase] = useState(SPECIALISED[0].key);
  const [spName, setSpName] = useState("");
  const spKey = `${spBase}:${spName.trim().toLowerCase().replace(/[:\s]+/g, "")}`;

  function set(patch: Partial<SheetState>) {
    setD((prev) => ({ ...prev, ...patch }));
    setStatus("dirty");
  }

  const num = (label: string, value: number, [min, max]: readonly [number, number], onChange: (v: number) => void) => (
    <Field key={label} label={label}>
      <Input
        numeric type="number" min={min} max={max} aria-label={label} value={value}
        onChange={(e) => onChange(clamp(parseInt(e.target.value, 10) || 0, min, max))}
      />
    </Field>
  );
  /** Número solto da ficha, com a faixa que o servidor aceita. */
  const field = (label: string, key: Exclude<keyof typeof RANGES, "stat" | "skillLevel">) => num(label, d[key], RANGES[key], (v) => set({ [key]: v }));

  function recalc() {
    const hp = hpMax(d.body, d.will);
    const hum = humanityMax(d.emp);
    set({ hpMax: hp, hpCurrent: hp, humanityMax: hum, humanity: hum - humanityLossOf(d.cyberware), luckCurrent: d.luck });
  }

  function setSkill(key: string, level: number) {
    const next = { ...d.skills, [key]: level };
    if (level === 0) delete next[key];
    set({ skills: next });
  }

  function setArmor(slot: "head" | "body", p: Partial<ArmorSlot>) {
    const a = { name: "Armadura", sp: 0, spMax: 0, penalty: 0, ...d.armor[slot], ...p };
    set({ armor: { ...d.armor, [slot]: { ...a, sp: Math.min(a.sp, a.spMax) } } });
  }

  async function saveAll() {
    setStatus("saving");
    // O que a tela não edita (armas, implantes, mochila, ferimentos) fica de fora.
    const stats = Object.fromEntries(STATS.map((x) => [x.key, d[x.key]]));
    await save({
      ...stats, name: d.name.trim() || s.name, portraitUrl: d.portraitUrl, role: d.role, roleRank: d.roleRank,
      hpMax: d.hpMax, hpCurrent: Math.min(d.hpCurrent, d.hpMax), humanityMax: d.humanityMax, humanity: Math.min(d.humanity, d.humanityMax),
      luckCurrent: d.luckCurrent, deathSavePenalty: d.deathSavePenalty,
      eurobucks: d.eurobucks, improvementPoints: d.improvementPoints, reputation: d.reputation,
      armor: d.armor, skills: d.skills, lifepath: d.lifepath, background: d.background,
    });
    setStatus("saved");
  }

  return (
    <>
      <Note tone="info">Edição direta: o que estiver nesta tela substitui os valores salvos, sem conferir as regras. Armas, implantes e mochila mudam na aba Jogar.</Note>

      <Panel title="Identidade">
        <div className="dsh-ident">
          <PortraitField name={d.name} value={d.portraitUrl} onChange={(v) => set({ portraitUrl: v })} />
          <div className="k-grid" style={grid("180px")}>
            <Field label="Nome" htmlFor="ed-name"><Input id="ed-name" value={d.name} maxLength={60} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Papel" htmlFor="ed-role">
              <Select id="ed-role" value={d.role} onChange={(e) => set({ role: e.target.value })}>
                {ROLES.map((r) => <option key={r.key} value={r.key}>{r.name}</option>)}
              </Select>
            </Field>
            {field("Grau do papel", "roleRank")}
            {field("Reputação", "reputation")}
            {field("Pontos de melhoria", "improvementPoints")}
            {field("Eurobucks", "eurobucks")}
          </div>
        </div>
      </Panel>

      <Panel title="Atributos">
        <div className="k-grid" style={grid("130px")}>{STATS.map((x) => num(x.name, d[x.key], RANGES.stat, (v) => set({ [x.key]: v })))}</div>
      </Panel>

      <Panel title="Vida, humanidade e sorte" actions={<Button size="sm" icon={<RotateCcw />} title="Refaz os máximos pelos atributos, desconta o ciberware e enche os pontos atuais" onClick={recalc}>Recalcular</Button>}>
        <div className="k-grid" style={grid("150px")}>
          {field("PV atual", "hpCurrent")}
          {field("PV máximo", "hpMax")}
          {field("Humanidade atual", "humanity")}
          {field("Humanidade máxima", "humanityMax")}
          {field("Sorte atual", "luckCurrent")}
          {field("Penalidade do teste de morte", "deathSavePenalty")}
        </div>
      </Panel>

      <Panel title="Armadura">
        <div className="k-grid" style={grid("150px")}>
          {(["head", "body"] as const).flatMap((slot) => {
            const a = d.armor[slot];
            const word = slot === "head" ? "da cabeça" : "do corpo";
            return [
              num(`PA atual ${word}`, a?.sp ?? 0, [0, 20], (v) => setArmor(slot, { sp: v, spMax: Math.max(a?.spMax ?? 0, v) })),
              num(`PA máxima ${word}`, a?.spMax ?? 0, [0, 20], (v) => setArmor(slot, { spMax: v })),
            ];
          })}
        </div>
      </Panel>

      <Panel title="Perícias" actions={<span className="k-small">Nível de 0 a 10</span>}>
        <div className="k-stack">
          {skillGroups(d.skills).map((g) => (
            <div key={g.title} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
              <h4 className="k-h3">{g.title}</h4>
              <div className="k-grid" style={{ ...grid("250px"), "--k-gap": "var(--sp-2) var(--sp-5, 20px)" } as CSSProperties}>
                {g.rows.map((r) => (
                  <label key={r.key} className="cx-edit-skill">
                    <span>{r.name}{r.def.x2 && " (×2)"}</span>
                    <Input numeric type="number" min={0} max={10} value={r.level} onChange={(e) => setSkill(r.key, clamp(parseInt(e.target.value, 10) || 0, 0, 10))} />
                  </label>
                ))}
              </div>
            </div>
          ))}
          <div className="cx-inline-form">
            <Field label="Nova especialidade" htmlFor="ed-sp"><Select id="ed-sp" value={spBase} onChange={(e) => setSpBase(e.target.value)}>{SPECIALISED.map((x) => <option key={x.key} value={x.key}>{x.name.replace(/ \(especificar\)/, "")}</option>)}</Select></Field>
            <Field label="Qual" htmlFor="ed-spn"><Input id="ed-spn" value={spName} maxLength={30} placeholder="Ex.: japonês, violino" onChange={(e) => setSpName(e.target.value)} /></Field>
            <Button icon={<Plus />} disabled={!spName.trim() || spKey in d.skills} onClick={() => { setSkill(spKey, 2); setSpName(""); }}>Incluir no nível 2</Button>
          </div>
        </div>
      </Panel>

      <Panel title="Caminho de vida" actions={<Button size="sm" icon={<Dices />} title="Troca todos os campos e relações; só vale depois de salvar" onClick={() => set({ lifepath: rollLifepath() })}>Sortear de novo</Button>}>
        <div className="k-stack">
          <div className="k-grid" style={grid("220px")}>
            {LIFE_FIELDS.map(([k, label]) => (
              <Field key={k} label={label} htmlFor={`lp-${k}`}><Input id={`lp-${k}`} value={d.lifepath[k] ?? ""} maxLength={160} onChange={(e) => set({ lifepath: { ...d.lifepath, [k]: e.target.value } })} /></Field>
            ))}
          </div>
          {relationsOf(d.lifepath).map(([label, items], g) => (
            <div key={label}>
              <h4 className="k-h3">{label}</h4>
              {items.map((t, i) => (
                <div key={`${g}-${i}`} className="cx-relation">
                  <span>{t}</span>
                  <IconButton size="sm" label={`Apagar ${t}`} onClick={() => {
                    const key = label === "Amigos" ? "friends" : label === "Inimigos" ? "enemies" : "loves";
                    set({ lifepath: { ...d.lifepath, [key]: (d.lifepath[key] as unknown[]).filter((_, j) => j !== i) } });
                  }}><X /></IconButton>
                </div>
              ))}
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Aparência e história">
        <div className="k-grid" style={grid("280px")}>
          {STORY.map(([k, label]) => (
            <Field key={k} label={label} htmlFor={`bg-${k}`}>
              <Textarea id={`bg-${k}`} rows={4} value={d.background[k] ?? ""} onChange={(e) => set({ background: { ...d.background, [k]: e.target.value } })} />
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
