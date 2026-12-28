"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, Save as SaveIcon } from "lucide-react";
import { Button, Field, Input, Note, Panel, Pick, Select, Textarea } from "@/components/kit";
import { PortraitField } from "@/components/ficha/PortraitField";
import {
  ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, ATTR_MAX, CLASS_BY_ID, computeDefense, computeVitals, patenteForPP, SKILLS, TRAIN_LABEL,
  type Element, type TrainDegree,
} from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { CLASS_POWERS_BY_CLASS, PARANORMAL_POWERS, TRAIL_BY_ID } from "@/lib/ordem/abilities";
import { DAMAGE_TYPE_LABEL, GENERAL_GROUP_LABEL, GENERAL_ITEMS, PROTECTIONS, WEAPONS } from "@/lib/ordem/items";
import { ELEMENT_LABEL_PT, RITUAL_COST, RITUALS } from "@/lib/ordem/rituals";
import { STORY_FIELDS } from "../_ficha/model";
import { ATTR_COLUMN, attrsOf, type PackItem, type Save, type SheetState } from "../_ficha/state";
import { SAVE_TEXT, type SaveState } from "@/components/ficha/saveStatus";

const grid = (min: string) => ({ "--k-min": min } as CSSProperties);
const DEGREES: TrainDegree[] = ["destreinado", "treinado", "veterano", "expert"];
const ELEMENTS: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

interface Choice { id: string; name: string; sub: string }

/** Catálogo com busca; o que já está na ficha aparece primeiro. */
function Catalog({ title, items, selected, onToggle }: { title: string; items: Choice[]; selected: string[]; onToggle: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [opened] = useState(() => new Set(selected));
  const list = items.filter((i) => i.name.toLowerCase().includes(q.trim().toLowerCase()));
  const box = useRef<HTMLDivElement>(null);
  // Os cartões têm alturas diferentes, então o CSS não sabe onde termina uma linha:
  // a caixa encolhe até a última que cabe inteira.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      el.style.maxHeight = "";
      if (el.scrollHeight <= el.clientHeight) return;
      const top = el.getBoundingClientRect().top - el.scrollTop;
      const ends = Array.from(el.children, (c) => c.getBoundingClientRect().bottom - top).filter((b) => b <= el.clientHeight);
      if (ends.length) el.style.maxHeight = `${Math.ceil(Math.max(...ends)) + 4}px`;
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(el);
    return () => watch.disconnect();
  }, [q]);
  return (
    <Panel title={title} actions={<span className="k-small">{selected.length} na ficha</span>}>
      <div className="k-stack">
        {items.length > 8 && <Input aria-label={`Buscar em ${title}`} placeholder="Buscar pelo nome…" value={q} onChange={(e) => setQ(e.target.value)} />}
        <div ref={box} className="k-grid ox-scroll" style={grid("230px")}>
          {[...list.filter((i) => opened.has(i.id)), ...list.filter((i) => !opened.has(i.id))].map((i) => (
            <Pick key={i.id} selected={selected.includes(i.id)} onClick={() => onToggle(i.id)}>
              <span className="k-h3">{i.name}</span>
              <span className="k-small">{i.sub}</span>
            </Pick>
          ))}
          {list.length === 0 && <p className="k-small">Nada com esse nome.</p>}
        </div>
      </div>
    </Panel>
  );
}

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

  function recalc() {
    if (!d.className) return;
    const v = computeVitals(d.className, d.nex, attrs.vig, attrs.pre, d.origin ?? undefined);
    set({ ...v, pvCurrent: v.pvMax, peCurrent: v.peMax, sanCurrent: v.sanMax, defense: computeDefense(attrs.agi) });
  }

  // Tirar e devolver um item preserva as modificações e maldições dele.
  const weaponToggle = (id: string) => set({
    weapons: d.weapons.some((c) => c.id === id) ? d.weapons.filter((c) => c.id !== id) : [...d.weapons, s.weapons.find((c) => c.id === id) ?? { id, mods: [], curses: [] }],
  });
  const packToggle = (kind: PackItem["kind"]) => (id: string) => {
    const same = (c: PackItem) => c.kind === kind && c.id === id;
    set({ inventory: d.inventory.some(same) ? d.inventory.filter((c) => !same(c)) : [...d.inventory, s.inventory.find(same) ?? { kind, id, mods: [], curses: [] }] });
  };
  const packed = (kind: PackItem["kind"]) => d.inventory.filter((c) => c.kind === kind).map((c) => c.id);

  async function saveAll() {
    setStatus("saving");
    await save({
      name: d.name.trim() || s.name, portraitUrl: d.portraitUrl, affinity: d.affinity,
      agi: d.agi, forca: d.forca, int: d.int, pre: d.pre, vig: d.vig,
      pvCurrent: d.pvCurrent, pvMax: d.pvMax, peCurrent: d.peCurrent, peMax: d.peMax, sanCurrent: d.sanCurrent, sanMax: d.sanMax,
      defense: d.defense, movement: d.movement,
      prestige: d.prestige, patente: patenteForPP(d.prestige).id, // a patente vem do prestígio
      skills: d.skills, abilities: d.abilities, rituals: d.rituals,
      weapons: d.weapons, inventory: d.inventory, background: d.background,
    });
    setStatus("saved");
  }

  return (
    <>
      <Note tone="info">Edição direta: o que estiver nesta tela substitui os valores salvos, sem conferir as regras. Origem, classe, trilha e NEX não mudam aqui, para não quebrar a evolução.</Note>

      <Panel title="Identidade">
        <div className="dsh-ident">
          <PortraitField name={d.name} value={d.portraitUrl} onChange={(v) => set({ portraitUrl: v })} />
          <div className="k-grid" style={grid("180px")}>
            <Field label="Nome" htmlFor="ed-name"><Input id="ed-name" value={d.name} onChange={(e) => set({ name: e.target.value })} /></Field>
            <Field label="Afinidade" htmlFor="ed-aff">
              <Select id="ed-aff" value={d.affinity ?? ""} onChange={(e) => set({ affinity: e.target.value || null })}>
                <option value="">Nenhuma</option>
                {ELEMENTS.map((e) => <option key={e} value={e}>{ELEMENT_LABEL_PT[e]}</option>)}
              </Select>
            </Field>
            <Field label="Origem"><Input readOnly aria-label="Origem" value={d.origin ? ORIGIN_BY_ID[d.origin]?.name ?? "" : "Nenhuma"} /></Field>
            <Field label="Classe"><Input readOnly aria-label="Classe" value={d.className ? CLASS_BY_ID[d.className]?.name ?? "" : "Nenhuma"} /></Field>
            <Field label="Trilha"><Input readOnly aria-label="Trilha" value={d.abilities.trailId ? TRAIL_BY_ID[d.abilities.trailId]?.name ?? "" : "Sem trilha"} /></Field>
            <Field label="NEX"><Input readOnly aria-label="NEX" value={`${d.nex}%`} /></Field>
          </div>
        </div>
      </Panel>

      <Panel title="Atributos">
        <div className="k-grid" style={grid("130px")}>
          {ATTR_KEYS.map((k) => num(ATTR_LABEL[k], d[ATTR_COLUMN[k]], 0, ATTR_MAX, (v) => set({ [ATTR_COLUMN[k]]: v })))}
        </div>
      </Panel>

      <Panel title="Vida, esforço e sanidade" actions={<Button size="sm" icon={<RotateCcw />} disabled={!d.className} title="Refaz máximos e Defesa pelos atributos e pelo NEX e enche os pontos atuais" onClick={recalc}>Recalcular</Button>}>
        <div className="k-grid" style={grid("130px")}>
          {num("PV atual", d.pvCurrent, -999, 9999, (v) => set({ pvCurrent: v }))}
          {num("PV máximo", d.pvMax, 0, 9999, (v) => set({ pvMax: v }))}
          {num("PE atual", d.peCurrent, -999, 9999, (v) => set({ peCurrent: v }))}
          {num("PE máximo", d.peMax, 0, 9999, (v) => set({ peMax: v }))}
          {num("Sanidade atual", d.sanCurrent, -999, 9999, (v) => set({ sanCurrent: v }))}
          {num("Sanidade máxima", d.sanMax, 0, 9999, (v) => set({ sanMax: v }))}
        </div>
      </Panel>

      <Panel title="Combate e patente">
        <div className="k-grid" style={grid("150px")}>
          {num("Defesa sem proteção", d.defense, 0, 999, (v) => set({ defense: v }))}
          {num("Deslocamento (m)", d.movement, 0, 999, (v) => set({ movement: v }))}
          {num("Prestígio", d.prestige, 0, 99999, (v) => set({ prestige: v }))}
          <Field label="Patente" hint="Sobe com o prestígio."><Input readOnly aria-label="Patente" value={patenteForPP(d.prestige).name} /></Field>
        </div>
      </Panel>

      <Panel title="Perícias">
        <div className="k-grid" style={grid("260px")}>
          {SKILLS.map((sk) => (
            <label key={sk.id} className="ox-edit-skill">
              <span>{sk.name} <small>{ATTR_ABBR[sk.attr]}</small></span>
              <Select value={d.skills[sk.id] ?? "destreinado"} onChange={(e) => {
                const next = { ...d.skills, [sk.id]: e.target.value as TrainDegree };
                if (e.target.value === "destreinado") delete next[sk.id];
                set({ skills: next });
              }}>
                {DEGREES.map((g) => <option key={g} value={g}>{TRAIN_LABEL[g]}</option>)}
              </Select>
            </label>
          ))}
        </div>
      </Panel>

      <Catalog title="Armas" selected={d.weapons.map((c) => c.id)} onToggle={weaponToggle}
        items={WEAPONS.map((w) => ({ id: w.id, name: w.name, sub: `${w.damage} · ${DAMAGE_TYPE_LABEL[w.type]} · crítico ${w.crit}${w.range ? ` · ${w.range}` : ""}` }))} />
      <Catalog title="Proteções" selected={packed("protection")} onToggle={packToggle("protection")}
        items={PROTECTIONS.map((p) => ({ id: p.id, name: p.name, sub: `Defesa +${p.defense}${p.note ? ` · ${p.note}` : ""}` }))} />
      <Catalog title="Itens gerais" selected={packed("general")} onToggle={packToggle("general")}
        items={GENERAL_ITEMS.map((g) => ({ id: g.id, name: g.name, sub: `${GENERAL_GROUP_LABEL[g.group]} · ${g.desc}` }))} />

      {d.className && (
        <Catalog title="Poderes de classe" selected={d.abilities.classPowers} onToggle={(id) => set({ abilities: { ...d.abilities, classPowers: toggle(d.abilities.classPowers, id) } })}
          items={CLASS_POWERS_BY_CLASS[d.className].map((p) => ({ id: p.id, name: p.name, sub: `${p.prerequisite ? `Pré-requisito: ${p.prerequisite}. ` : ""}${p.description}` }))} />
      )}
      <Catalog title="Poderes paranormais" selected={d.abilities.paranormalPowers} onToggle={(id) => set({ abilities: { ...d.abilities, paranormalPowers: toggle(d.abilities.paranormalPowers, id) } })}
        items={PARANORMAL_POWERS.map((p) => ({ id: p.id, name: p.name, sub: `${ELEMENT_LABEL_PT[p.element]}. ${p.description}` }))} />
      <Catalog title="Rituais" selected={d.rituals} onToggle={(id) => set({ rituals: toggle(d.rituals, id) })}
        items={RITUALS.map((r) => ({ id: r.id, name: r.name, sub: `${ELEMENT_LABEL_PT[r.element]} ${r.circle} · ${RITUAL_COST[r.circle]} PE · ${r.execution}` }))} />

      <Panel title="Descrição">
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
