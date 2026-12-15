"use client";

import { useId, useState } from "react";
import { Dices, Eraser, Pencil, Search, Star, Swords, X } from "lucide-react";
import { Button, IconButton, Field, Input, Select, Textarea } from "@/components/kit";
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
  const uid = useId();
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
        setMessage(`${name} entrou na campanha.`);
      }
    } catch {
      setError("Não salvou. Confira a conexão e tente de novo.");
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
        <Field label={f.label} htmlFor={`${uid}-${f.key}`}>
          {f.choices
            ? <Select id={`${uid}-${f.key}`} value={value} onChange={onChange}>{Object.entries(f.choices).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</Select>
            : <Input id={`${uid}-${f.key}`} value={value} onChange={onChange} list={f.options && listId} maxLength={200} />}
        </Field>
        {f.options && <datalist id={listId}>{f.options.map((o) => <option key={o} value={o} />)}</datalist>}
      </div>
    );
  }

  function numberField({ key, label }: { key: string; label: string }, min?: number) {
    return (
      <div key={key}>
        <Field label={label} htmlFor={`${uid}-${key}`}>
          <Input
            id={`${uid}-${key}`} numeric type="number" inputMode="numeric" min={min} max={99999} step={1} placeholder="—" value={num(form[key]) ?? ""}
            onChange={(e) => set({ [key]: e.target.value === "" ? null : Math.trunc(Number(e.target.value)) })}
          />
        </Field>
      </div>
    );
  }

  return (
    <form className="np-editor" onSubmit={submit}>
      {isNew && (
        <div className="np-editor__tools">
          <Button size="sm" icon={<Dices />} onClick={() => set({ ...blankNpc(config), ...config.random() })}>Sortear NPC</Button>
          {presets && <Button size="sm" icon={<Star />} aria-expanded={panel === "presets"} onClick={() => toggle("presets")}>{presets.title}</Button>}
          <Button variant="ghost" size="sm" icon={<Eraser />} onClick={() => { set(blankNpc(config)); closeAttack(); }}>Esvaziar formulário</Button>
        </div>
      )}
      {presets && panel === "presets" && (
        <CatalogPicker entries={presets.entries} label={presets.title} onPick={(p) => set({ ...blankNpc(config), ...p.npc() })} />
      )}

      <div className="np-editor__cols">
        <div>
          <fieldset>
            <legend>Identidade</legend>
            <div className="np-grid np-grid--name">
              <div>
                <Field label="Nome" htmlFor={`${uid}-name`}><Input id={`${uid}-name`} required maxLength={80} autoFocus={!isNew} value={text(form.name)} onChange={(e) => set({ name: e.target.value })} /></Field>
              </div>
              {numberField({ key: "age", label: "Idade" }, 0)}
            </div>
            <div className="np-grid">{config.identity.map(textField)}</div>
          </fieldset>
          <fieldset>
            <legend>Passado e notas</legend>
            {config.story.map(textField)}
            <div>
              <Field label="Notas do mestre" htmlFor={`${uid}-notes`}>
                <Textarea id={`${uid}-notes`} rows={3} value={text(form.notes)} placeholder="Segredos, motivações, ligações com outros personagens…" onChange={(e) => set({ notes: e.target.value })} />
              </Field>
            </div>
          </fieldset>
        </div>

        <div>
          <fieldset>
            <legend>Números de combate</legend>
            <div className="np-grid np-grid--nums">{config.vitals.map((v) => numberField(v))}</div>
            <div className="np-grid np-grid--attrs">{config.attrs.map((a) => numberField(a))}</div>
          </fieldset>

          {skills && (
            <fieldset>
              <legend>Perícias</legend>
              {known.length > 0 && (
                <ul className="np-tags">
                  {known.map((s) => {
                    const label = skills.options.find((o) => o.id === s.skillId)?.name ?? s.skillId;
                    return (
                      <li key={s.skillId}>
                        {label} <b>+{s.value}</b>
                        <IconButton label={`Tirar ${label}`} size="sm" onClick={() => set({ skills: known.filter((x) => x !== s) })}><X /></IconButton>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="np-skill">
                <Select aria-label="Perícia" value={skill.id} onChange={(e) => setSkill({ ...skill, id: e.target.value })}>
                  <option value="">Escolha uma perícia…</option>
                  {skills.options.filter((o) => !known.some((s) => s.skillId === o.id)).map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
                </Select>
                <Select aria-label="Grau" value={skill.grade} onChange={(e) => setSkill({ ...skill, grade: Number(e.target.value) })}>
                  {skills.grades.map((g, i) => <option key={g.label} value={i}>{g.label} (+{g.value})</option>)}
                </Select>
                <Button
                  disabled={!skill.id}
                  onClick={() => { set({ skills: [...known, { skillId: skill.id, value: skills.grades[skill.grade].value }] }); setSkill({ ...skill, id: "" }); }}
                >
                  Adicionar
                </Button>
              </div>
            </fieldset>
          )}

          <fieldset>
            <legend>Armas, ataques e itens</legend>
            {attacks.length > 0 && (
              <ul className="np-attacks">
                {attacks.map((a, i) => (
                  <li key={i} data-editing={editing === i || undefined}>
                    <span>
                      <b>{a.name}</b>
                      <small>{[a[test.key], a.description].filter(Boolean).join(" · ")}</small>
                    </span>
                    {a.damage && <em>{a.damage}</em>}
                    <IconButton label={`Editar ataque ${a.name}`} size="sm" onClick={() => { setAttack(a); setEditing(i); setPanel("attack"); }}><Pencil /></IconButton>
                    <IconButton label={`Tirar ataque ${a.name}`} size="sm" onClick={() => { set({ [attackKey]: attacks.filter((_, j) => j !== i) }); if (editing !== null) closeAttack(); }}><X /></IconButton>
                  </li>
                ))}
              </ul>
            )}
            {items.length > 0 && (
              <ul className="np-tags">
                {items.map((it, i) => (
                  <li key={i} title={it.detail || undefined}>
                    {it.name}
                    <IconButton label={`Tirar ${it.name}`} size="sm" onClick={() => set({ items: items.filter((_, j) => j !== i) })}><X /></IconButton>
                  </li>
                ))}
              </ul>
            )}
            <div className="np-editor__tools">
              <Button size="sm" icon={<Swords />} aria-expanded={panel === "attack"} onClick={() => (panel === "attack" ? closeAttack() : setPanel("attack"))}>Novo ataque</Button>
              <Button size="sm" icon={<Search />} aria-expanded={panel === "catalog"} onClick={() => toggle("catalog")}>Buscar no catálogo</Button>
            </div>

            {panel === "attack" && (
              // Enter aqui guarda o ataque, e não o NPC inteiro.
              <div className="np-attack" role="presentation" onKeyDown={(e) => { if (e.key === "Enter" && e.target instanceof HTMLInputElement) { e.preventDefault(); if (text(attack.name).trim()) saveAttack(); } }}>
                <div className="np-grid">
                  <div><Field label="Nome do ataque" htmlFor={`${uid}-an`}><Input id={`${uid}-an`} maxLength={80} value={text(attack.name)} onChange={(e) => setAttack({ ...attack, name: e.target.value })} /></Field></div>
                  <div><Field label={test.label} htmlFor={`${uid}-at`}><Input id={`${uid}-at`} maxLength={60} placeholder={test.placeholder} value={text(attack[test.key])} onChange={(e) => setAttack({ ...attack, [test.key]: e.target.value })} /></Field></div>
                </div>
                <div>
                  <Field label="Dano" htmlFor={`${uid}-ad`}><Input id={`${uid}-ad`} maxLength={60} placeholder="2d6+3" value={text(attack.damage)} onChange={(e) => setAttack({ ...attack, damage: e.target.value })} /></Field>
                  <div className="np-dice" role="group" aria-label="Somar dado ao dano">
                    {DICE.map((d) => <button key={d} type="button" aria-label={`Somar 1d${d}`} onClick={() => setAttack({ ...attack, damage: addDie(text(attack.damage), d) })}>d{d}</button>)}
                  </div>
                </div>
                <div><Field label="Descrição" htmlFor={`${uid}-ade`}><Input id={`${uid}-ade`} maxLength={300} placeholder="Alcance, tipo de dano, efeito extra…" value={text(attack.description)} onChange={(e) => setAttack({ ...attack, description: e.target.value })} /></Field></div>
                <div className="np-editor__tools">
                  <Button size="sm" disabled={!text(attack.name).trim()} onClick={saveAttack}>{editing === null ? "Incluir ataque" : "Atualizar ataque"}</Button>
                  <Button variant="ghost" size="sm" onClick={closeAttack}>Cancelar</Button>
                </div>
              </div>
            )}
            {panel === "catalog" && <CatalogPicker entries={config.catalog} label="Catálogo de itens" onPick={pickEntry} />}
          </fieldset>
        </div>
      </div>

      <div className="np-editor__save">
        <Button type="submit" variant="primary" disabled={!name || busy}>{busy ? "Salvando…" : isNew ? "Criar NPC" : "Salvar alterações"}</Button>
        {onCancel && <Button variant="ghost" onClick={onCancel}>Cancelar</Button>}
        <span role="status">{message}</span>
        {error && <span role="alert">{error}</span>}
      </div>
    </form>
  );
}
