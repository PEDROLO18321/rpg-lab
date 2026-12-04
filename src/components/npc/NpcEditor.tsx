"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import type { NpcItem } from "@/lib/campaign/client";
import { CatalogPicker } from "./CatalogPicker";
import { addDie, blankNpc, list, num, text, type CatalogEntry, type NpcAttack, type NpcConfig, type NpcData, type NpcField, type NpcSkill } from "./model";

const DICE = [4, 6, 8, 10, 12, 20];

interface Props {
  config: NpcConfig;
  initial: NpcData;
  /** Ficha nova: mostra o sorteio e limpa o formulário depois de salvar. */
  isNew?: boolean;
  onSave: (data: NpcData) => Promise<unknown>;
  onCancel?: () => void;
}

export function NpcEditor({ config, initial, isNew, onSave, onCancel }: Props) {
  const [form, setForm] = useState(initial);
  const [panel, setPanel] = useState<"attack" | "catalog" | "presets" | null>(null);
  const [attack, setAttack] = useState<NpcAttack>({});
  /** Posição do ataque que está sendo corrigido; null quando é um novo. */
  const [editing, setEditing] = useState<number | null>(null);
  const [skill, setSkill] = useState({ id: "", grade: 1 });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const { test, attackKey, skills, presets } = config;
  const attacks = list<NpcAttack>(form[attackKey]);
  const items = list<NpcItem>(form.items);
  const known = list<NpcSkill>(form.skills);
  const name = text(form.name).trim();
  const set = (data: NpcData) => { setForm((f) => ({ ...f, ...data })); setMessage(""); };
  const toggle = (p: typeof panel) => setPanel(panel === p ? null : p);

  /** Lista de ataques já com o que está escrito no formulário de ataque. */
  function withDraft() {
    if (!text(attack.name).trim()) return attacks;
    const draft = { ...attack, name: attack.name.trim() };
    return editing === null ? [...attacks, draft] : attacks.map((a, i) => (i === editing ? draft : a));
  }

  function saveAttack() {
    set({ [attackKey]: withDraft() });
    closeAttack();
  }

  function closeAttack() {
    setAttack({});
    setEditing(null);
    setPanel(null);
  }

  function pickEntry(e: CatalogEntry) {
    if (e.attack) {
      const { test: testValue, damage, description } = e.attack;
      set({ [attackKey]: [...attacks, { name: e.name, [test.key]: testValue, damage, description }] });
    } else {
      set({ items: [...items, { name: e.name, type: e.type, detail: e.detail }] });
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name || busy) return;
    setBusy(true);
    setError("");
    try {
      const data = { ...form, name, [attackKey]: withDraft() };
      await onSave({ ...data, ...config.derived?.(data) });
      if (isNew) {
        setForm(blankNpc(config));
        closeAttack();
        setMessage(`${name} foi criado.`);
      }
    } catch {
      setError("Não foi possível salvar. Tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  function textField(f: NpcField) {
    const value = text(form[f.key]);
    const onChange = (e: { target: { value: string } }) => set({ [f.key]: e.target.value });
    const listId = `npc-${config.system}-${f.key}`;
    return (
      <div key={f.key}>
        <Field label={f.label}>
          {f.choices
            ? <select className="ui-input" value={value} onChange={onChange}>{Object.entries(f.choices).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
            : <input className="ui-input" value={value} onChange={onChange} list={f.options && listId} maxLength={200} />}
        </Field>
        {f.options && <datalist id={listId}>{f.options.map((o) => <option key={o} value={o} />)}</datalist>}
      </div>
    );
  }

  function numberField({ key, label }: { key: string; label: string }, min?: number) {
    return (
      <div key={key}>
        <Field label={label}>
          <input
            className="ui-input" type="number" inputMode="numeric" min={min} max={99999} step={1} placeholder="—" value={num(form[key]) ?? ""}
            onChange={(e) => set({ [key]: e.target.value === "" ? null : Math.trunc(Number(e.target.value)) })}
          />
        </Field>
      </div>
    );
  }

  return (
    <form className="npc-editor" onSubmit={submit}>
      {isNew && (
        <div className="npc-editor__tools">
          <Button variant="secondary" size="sm" icon="dice" onClick={() => set({ ...blankNpc(config), ...config.random() })}>Aleatório</Button>
          {presets && <Button variant="secondary" size="sm" icon="star" aria-expanded={panel === "presets"} onClick={() => toggle("presets")}>{presets.title}</Button>}
          <Button variant="ghost" size="sm" icon="reset" onClick={() => { set(blankNpc(config)); closeAttack(); }}>Limpar</Button>
        </div>
      )}
      {presets && panel === "presets" && (
        <CatalogPicker entries={presets.entries} label={presets.title} onPick={(p) => set({ ...blankNpc(config), ...p.npc() })} />
      )}

      <div className="npc-editor__cols">
        <div>
          <fieldset>
            <legend>Quem é</legend>
            <div className="npc-grid npc-grid--name">
              <div>
                <Field label="Nome"><input className="ui-input" required maxLength={80} autoFocus={!isNew} value={text(form.name)} onChange={(e) => set({ name: e.target.value })} /></Field>
              </div>
              {numberField({ key: "age", label: "Idade" }, 0)}
            </div>
            <div className="npc-grid">{config.identity.map(textField)}</div>
          </fieldset>
          <fieldset>
            <legend>História</legend>
            {config.story.map(textField)}
            <div>
              <Field label="Notas">
                <textarea className="ui-input" rows={3} value={text(form.notes)} placeholder="Segredos, motivações, conexões…" onChange={(e) => set({ notes: e.target.value })} />
              </Field>
            </div>
          </fieldset>
        </div>

        <div>
          <fieldset>
            <legend>Combate</legend>
            <div className="npc-grid npc-grid--nums">{config.vitals.map((v) => numberField(v))}</div>
            <div className="npc-grid npc-grid--attrs">{config.attrs.map((a) => numberField(a))}</div>
          </fieldset>

          {skills && (
            <fieldset>
              <legend>Perícias</legend>
              {known.length > 0 && (
                <ul className="npc-chips">
                  {known.map((s) => {
                    const label = skills.options.find((o) => o.id === s.skillId)?.name ?? s.skillId;
                    return (
                      <li key={s.skillId}>
                        {label} <b>+{s.value}</b>
                        <button type="button" aria-label={`Tirar ${label}`} onClick={() => set({ skills: known.filter((x) => x !== s) })}><Icon name="close" size={16} /></button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="npc-skill">
                <select className="ui-input" aria-label="Perícia" value={skill.id} onChange={(e) => setSkill({ ...skill, id: e.target.value })}>
                  <option value="">Perícia…</option>
                  {skills.options.filter((o) => !known.some((s) => s.skillId === o.id)).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </select>
                <select className="ui-input" aria-label="Grau" value={skill.grade} onChange={(e) => setSkill({ ...skill, grade: Number(e.target.value) })}>
                  {skills.grades.map((g, i) => <option key={g.label} value={i}>{g.label} (+{g.value})</option>)}
                </select>
                <Button
                  variant="secondary" disabled={!skill.id}
                  onClick={() => { set({ skills: [...known, { skillId: skill.id, value: skills.grades[skill.grade].value }] }); setSkill({ ...skill, id: "" }); }}
                >
                  Adicionar
                </Button>
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend>Ataques e itens</legend>
            {attacks.length > 0 && (
              <ul className="npc-attacks">
                {attacks.map((a, i) => (
                  <li key={i} data-editing={editing === i || undefined}>
                    <span>
                      <b>{a.name}</b>
                      <small>{[a[test.key], a.description].filter(Boolean).join(" · ")}</small>
                    </span>
                    {a.damage && <em>{a.damage}</em>}
                    <button type="button" aria-label={`Editar ataque ${a.name}`} onClick={() => { setAttack(a); setEditing(i); setPanel("attack"); }}><Icon name="pen" size={16} /></button>
                    <button type="button" aria-label={`Tirar ataque ${a.name}`} onClick={() => { set({ [attackKey]: attacks.filter((_, j) => j !== i) }); if (editing !== null) closeAttack(); }}><Icon name="close" size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
            {items.length > 0 && (
              <ul className="npc-chips">
                {items.map((it, i) => (
                  <li key={i} title={it.detail || undefined}>
                    {it.name}
                    <button type="button" aria-label={`Tirar ${it.name}`} onClick={() => set({ items: items.filter((_, j) => j !== i) })}><Icon name="close" size={16} /></button>
                  </li>
                ))}
              </ul>
            )}
            <div className="npc-editor__tools">
              <Button variant="secondary" size="sm" icon="sword" aria-expanded={panel === "attack"} onClick={() => (panel === "attack" ? closeAttack() : setPanel("attack"))}>Criar ataque</Button>
              <Button variant="secondary" size="sm" icon="search" aria-expanded={panel === "catalog"} onClick={() => toggle("catalog")}>Catálogo de itens</Button>
            </div>

            {panel === "attack" && (
              // Enter aqui guarda o ataque, e não o NPC inteiro.
              <div className="npc-attack" role="presentation" onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement) { e.preventDefault(); if (text(attack.name).trim()) saveAttack(); } }}>
                <div className="npc-grid">
                  <div><Field label="Nome do ataque"><input className="ui-input" maxLength={80} value={text(attack.name)} onChange={(e) => setAttack({ ...attack, name: e.target.value })} /></Field></div>
                  <div><Field label={test.label}><input className="ui-input" maxLength={60} placeholder={test.placeholder} value={text(attack[test.key])} onChange={(e) => setAttack({ ...attack, [test.key]: e.target.value })} /></Field></div>
                </div>
                <div>
                  <Field label="Dano"><input className="ui-input" maxLength={60} placeholder="2d6+3" value={text(attack.damage)} onChange={(e) => setAttack({ ...attack, damage: e.target.value })} /></Field>
                  <div className="npc-dice" role="group" aria-label="Somar dado ao dano">
                    {DICE.map((d) => <button key={d} type="button" aria-label={`Somar 1d${d}`} onClick={() => setAttack({ ...attack, damage: addDie(text(attack.damage), d) })}>d{d}</button>)}
                  </div>
                </div>
                <div><Field label="Descrição"><input className="ui-input" maxLength={300} placeholder="Alcance, tipo de dano, efeito…" value={text(attack.description)} onChange={(e) => setAttack({ ...attack, description: e.target.value })} /></Field></div>
                <div className="npc-editor__tools">
                  <Button size="sm" disabled={!text(attack.name).trim()} onClick={saveAttack}>{editing === null ? "Adicionar ataque" : "Salvar ataque"}</Button>
                  <Button variant="ghost" size="sm" onClick={closeAttack}>Cancelar</Button>
                </div>
              </div>
            )}
            {panel === "catalog" && <CatalogPicker entries={config.catalog} label="Catálogo de itens" onPick={pickEntry} />}
          </fieldset>
        </div>
      </div>

      <div className="npc-editor__save">
        <Button type="submit" loading={busy} disabled={!name}>{isNew ? "Criar NPC" : "Salvar alterações"}</Button>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancelar</Button>}
        <span role="status">{message}</span>
        {error && <span role="alert">{error}</span>}
      </div>
    </form>
  );
}
