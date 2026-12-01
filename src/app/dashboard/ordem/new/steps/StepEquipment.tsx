"use client";

import { useId, useState } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import {
  WEAPONS, PROTECTIONS, GENERAL_ITEMS, GENERAL_GROUP_LABEL,
  WEAPON_BY_ID, PROTECTION_BY_ID, GENERAL_BY_ID,
  DAMAGE_TYPE_LABEL, loadStatus, categoryLimit,
  type WeaponProf, type GeneralGroup,
} from "@/lib/ordem/items";
import {
  applicableWeaponMods, applicableProtectionMods, isAccessory,
  ACCESSORY_MODS, WEAPON_CURSES, PROTECTION_CURSES, ACCESSORY_CURSES,
  configuredCategory, effectiveCategory, weaponSpaceDelta, protectionSpaceDelta, accessorySpaceDelta,
  type ConfiguredItem,
} from "@/lib/ordem/modifications";

import "./ordem-steps.css";

const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const PATENTE = "recruta"; // nível 1
const roman = (n: number) => ROMAN[n] ?? String(n);

const PROF_LABEL: Record<WeaponProf, string> = {
  simples: "Armas Simples",
  tatica: "Armas Táticas",
  pesada: "Armas Pesadas",
};

const CLASS_WEAPON_PROFS: Record<string, WeaponProf[]> = {
  combatente: ["simples", "tatica"],
  especialista: ["simples"],
  ocultista: ["simples"],
};

type ItemKind = "weapons" | "protections" | "generalItems";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepEquipment({ data, onChange }: Props) {
  const profSet = data.classId ? CLASS_WEAPON_PROFS[data.classId] ?? [] : [];
  const [editing, setEditing] = useState<{ kind: ItemKind; id: string } | null>(null);

  // ── Espaços e categoria efetiva de cada item configurado ──
  function weaponSpaces(c: ConfiguredItem): number {
    const w = WEAPON_BY_ID[c.id]; if (!w) return 0;
    return Math.max(0, w.spaces + weaponSpaceDelta(c.mods));
  }
  function protectionSpaces(c: ConfiguredItem): number {
    const p = PROTECTION_BY_ID[c.id]; if (!p) return 0;
    return Math.max(0, p.spaces + protectionSpaceDelta(c.mods));
  }
  function generalSpaces(c: ConfiguredItem): number {
    const g = GENERAL_BY_ID[c.id]; if (!g) return 0;
    const delta = isAccessory(g) ? accessorySpaceDelta(c.mods) : 0;
    return Math.max(0, g.spaces + delta);
  }
  function weaponCat(c: ConfiguredItem): number {
    const w = WEAPON_BY_ID[c.id]; return w ? configuredCategory(w.category, c) : 0;
  }
  function protectionCat(c: ConfiguredItem): number {
    const p = PROTECTION_BY_ID[c.id]; return p ? configuredCategory(p.category, c) : 0;
  }
  function generalCat(c: ConfiguredItem): number {
    const g = GENERAL_BY_ID[c.id]; return g ? configuredCategory(g.category, c) : 0;
  }

  const usedSpaces =
    data.weapons.reduce((a, c) => a + weaponSpaces(c), 0) +
    data.protections.reduce((a, c) => a + protectionSpaces(c), 0) +
    data.generalItems.reduce((a, c) => a + generalSpaces(c), 0);
  const bonusSpaces = data.generalItems.reduce((a, c) => a + (GENERAL_BY_ID[c.id]?.capacityBonus ?? 0), 0);
  const load = loadStatus(usedSpaces, data.attrs.for, bonusSpaces);

  // Contagem por categoria efetiva (para limites de patente).
  const allCats: number[] = [
    ...data.weapons.map(weaponCat),
    ...data.protections.map(protectionCat),
    ...data.generalItems.map(generalCat),
  ];
  const catCount = (cat: number) => allCats.filter((c) => c === cat).length;
  const catILimit = categoryLimit(PATENTE, 1); // 2 para recruta

  // Maior categoria que a patente atual libera (recruta = I).
  function maxAllowedCat(): number {
    let m = 0;
    for (let c = 1; c <= 4; c++) if (categoryLimit(PATENTE, c) > 0) m = c;
    return m;
  }

  function baseCatFor(kind: ItemKind, id: string): number {
    if (kind === "weapons") return WEAPON_BY_ID[id]?.category ?? 0;
    if (kind === "protections") return PROTECTION_BY_ID[id]?.category ?? 0;
    return GENERAL_BY_ID[id]?.category ?? 0;
  }
  function effCatOf(kind: ItemKind, c: ConfiguredItem): number {
    if (kind === "weapons") return weaponCat(c);
    if (kind === "protections") return protectionCat(c);
    return generalCat(c);
  }
  // Categorias efetivas de todos os itens, exceto o (kind,id) informado.
  function catsExcept(kind: ItemKind, id: string): number[] {
    const out: number[] = [];
    (["weapons", "protections", "generalItems"] as ItemKind[]).forEach((k) => {
      listFor(k).forEach((c) => { if (!(k === kind && c.id === id)) out.push(effCatOf(k, c)); });
    });
    return out;
  }
  // Verifica se colocar este item na categoria `newCat` respeita a patente.
  function changeValid(kind: ItemKind, id: string, newCat: number): string | null {
    if (newCat > maxAllowedCat()) return `Categoria ${roman(newCat)} exige patente maior`;
    const cats = catsExcept(kind, id);
    cats.push(newCat);
    for (let c = 1; c <= 4; c++) {
      const lim = categoryLimit(PATENTE, c);
      if (lim === Infinity) continue;
      if (cats.filter((x) => x === c).length > lim) return `Limite de categoria ${roman(c)} (${lim})`;
    }
    return null;
  }

  function listFor(kind: ItemKind): ConfiguredItem[] { return data[kind] as ConfiguredItem[]; }
  function find(kind: ItemKind, id: string): ConfiguredItem | undefined {
    return listFor(kind).find((c) => c.id === id);
  }

  // Motivo de bloqueio para SELECIONAR um item novo (categoria base).
  function blockReason(category: number, spaces: number): string | null {
    if (category >= 2 && categoryLimit(PATENTE, category) <= 0) return `Categoria ${roman(category)} exige patente maior`;
    if (category === 1 && catCount(1) >= catILimit) return `Limite de categoria I (${catILimit})`;
    if (load.used + spaces > load.hardCap) return "Excede o limite máximo de carga";
    return null;
  }

  function toggle(kind: ItemKind, id: string, category: number, spaces: number) {
    const list = listFor(kind);
    if (list.some((c) => c.id === id)) {
      onChange({ [kind]: list.filter((c) => c.id !== id) } as Partial<OrdemWizardData>);
      if (editing?.kind === kind && editing.id === id) setEditing(null);
    } else if (!blockReason(category, spaces)) {
      onChange({ [kind]: [...list, { id, mods: [], curses: [] }] } as Partial<OrdemWizardData>);
    }
  }

  function updateItem(kind: ItemKind, id: string, patch: Partial<ConfiguredItem>) {
    const list = listFor(kind);
    onChange({ [kind]: list.map((c) => (c.id === id ? { ...c, ...patch } : c)) } as Partial<OrdemWizardData>);
  }

  function toggleMod(kind: ItemKind, id: string, modId: string) {
    const c = find(kind, id); if (!c) return;
    const adding = !c.mods.includes(modId);
    if (adding) {
      const newCat = effectiveCategory(baseCatFor(kind, id), c.mods.length + 1, c.curses.length);
      if (changeValid(kind, id, newCat)) return; // bloqueia se passar da categoria liberada
    }
    const mods = c.mods.includes(modId) ? c.mods.filter((m) => m !== modId) : [...c.mods, modId];
    updateItem(kind, id, { mods });
  }
  function toggleCurse(kind: ItemKind, id: string, curseId: string) {
    const c = find(kind, id); if (!c) return;
    const adding = !c.curses.includes(curseId);
    if (adding) {
      const newCat = effectiveCategory(baseCatFor(kind, id), c.mods.length, c.curses.length + 1);
      if (changeValid(kind, id, newCat)) return;
    }
    const curses = c.curses.includes(curseId) ? c.curses.filter((m) => m !== curseId) : [...c.curses, curseId];
    updateItem(kind, id, { curses });
  }

  // Motivo de bloqueio para ADICIONAR mais uma modificação / maldição ao item.
  function addModReason(kind: ItemKind, c: ConfiguredItem): string | null {
    return changeValid(kind, c.id, effectiveCategory(baseCatFor(kind, c.id), c.mods.length + 1, c.curses.length));
  }
  function addCurseReason(kind: ItemKind, c: ConfiguredItem): string | null {
    return changeValid(kind, c.id, effectiveCategory(baseCatFor(kind, c.id), c.mods.length, c.curses.length + 1));
  }

  const profs: WeaponProf[] = ["simples", "tatica", "pesada"];
  const groups: GeneralGroup[] = ["acessorio", "explosivo", "operacional", "paranormal", "artefato"];

  return (
    <div className="wz-stack">
      <Intro
        title="Equipamento & Identidade"
        text="Como recruta (nível 1), você libera itens de categoria 0 à vontade e até 2 de categoria I. Cada modificação sobe a categoria do item em I; maldições sobem +II (a primeira) e +I (demais). Respeite a capacidade de carga."
      />

      {/* Resumo de carga + categorias (sticky) */}
      <div className="os-load" data-state={load.overCap ? "over" : load.overloaded ? "heavy" : undefined}>
        <div className="os-load__main">
          <div className="os-load__top">
            <span className="os-load__k">Carga</span>
            <span className="os-load__v" data-warn={load.overCap ? "" : undefined}>
              {load.used} / {load.capacity} esp{load.overloaded && !load.overCap ? " · sobrecarregado" : ""}
            </span>
          </div>
          <div className="os-load__bar">
            <div className="os-load__fill" data-warn={load.overloaded ? "" : undefined} style={{ width: `${Math.min(100, (load.used / Math.max(1, load.capacity)) * 100)}%` }} />
          </div>
          <p className="os-load__hint">
            Capacidade 5×Força{bonusSpaces ? ` +${bonusSpaces}` : ""} · teto {load.hardCap}. Sobrecarga: −5 Defesa, −3m, −5 perícias de carga.
          </p>
        </div>
        <div className="wz-stat wz-stat--accent" style={{ alignItems: "center", textAlign: "center" }}>
          <span className="wz-stat__k">Categoria I</span>
          <span className="wz-stat__v" style={catCount(1) >= catILimit ? { color: "#e0843c" } : undefined}>{catCount(1)}/{catILimit}</span>
        </div>
      </div>

      {load.overloaded && (
        <p className="os-warn">
          {load.overCap ? "Acima do teto de carga — remova itens para continuar." : "Sobrecarregado: aplicará −5 em Defesa, −3m de deslocamento e −5 em perícias de carga."}
        </p>
      )}

      {/* Armas */}
      <Section title="Armas" caption={<><span style={{ color: "#e0843c", fontWeight: 700 }}>−5</span> = arma fora da proficiência da classe. Clique em <b>Modificar</b> para aplicar modificações e maldições.</>}>
        {profs.map((prof) => (
          <div key={prof} className="os-group">
            <GroupLabel>{PROF_LABEL[prof]}</GroupLabel>
            <Grid>
              {WEAPONS.filter((w) => w.prof === prof).map((w) => {
                const conf = find("weapons", w.id);
                const sel = !!conf;
                const effCat = conf ? weaponCat(conf) : w.category;
                const effSpaces = conf ? weaponSpaces(conf) : w.spaces;
                const block = sel ? null : blockReason(w.category, w.spaces);
                const proficient = profSet.includes(w.prof);
                return (
                  <ItemBtn
                    key={w.id}
                    selected={sel}
                    blocked={block}
                    onClick={() => toggle("weapons", w.id, w.category, w.spaces)}
                    title={w.name}
                    titleExtra={!proficient ? <span className="os-item__penalty">−5</span> : null}
                    sub={`${w.damage} · ${DAMAGE_TYPE_LABEL[w.type]} · crít ${w.crit}${w.range ? ` · ${w.range}` : ""}`}
                    category={effCat}
                    baseCategory={w.category}
                    spaces={effSpaces}
                    modCount={conf ? conf.mods.length + conf.curses.length : 0}
                    onModify={sel ? () => setEditing(editing?.id === w.id && editing.kind === "weapons" ? null : { kind: "weapons", id: w.id }) : undefined}
                    editing={editing?.kind === "weapons" && editing.id === w.id}
                  />
                );
              })}
            </Grid>
            {/* Painel de modificação de arma */}
            {editing?.kind === "weapons" && WEAPONS.some((w) => w.prof === prof && w.id === editing.id) && (() => {
              const w = WEAPON_BY_ID[editing.id]; const conf = find("weapons", editing.id);
              if (!w || !conf) return null;
              return (
                <ModPanel
                  title={w.name}
                  mods={applicableWeaponMods(w).map((m) => ({ id: m.id, name: m.name, effect: m.effect }))}
                  curses={WEAPON_CURSES.map((c) => ({ id: c.id, name: c.name, effect: c.effect, element: c.element }))}
                  selMods={conf.mods}
                  selCurses={conf.curses}
                  onToggleMod={(id) => toggleMod("weapons", editing!.id, id)}
                  onToggleCurse={(id) => toggleCurse("weapons", editing!.id, id)}
                  baseCat={w.category}
                  effCat={weaponCat(conf)}
                  addModBlocked={addModReason("weapons", conf)}
                  addCurseBlocked={addCurseReason("weapons", conf)}
                />
              );
            })()}
          </div>
        ))}
      </Section>

      {/* Proteções */}
      <Section title="Proteções">
        <Grid>
          {PROTECTIONS.map((p) => {
            const conf = find("protections", p.id);
            const sel = !!conf;
            const effCat = conf ? protectionCat(conf) : p.category;
            const effSpaces = conf ? protectionSpaces(conf) : p.spaces;
            const block = sel ? null : blockReason(p.category, p.spaces);
            return (
              <ItemBtn
                key={p.id}
                selected={sel}
                blocked={block}
                onClick={() => toggle("protections", p.id, p.category, p.spaces)}
                title={p.name}
                sub={`Defesa +${p.defense}${p.note ? ` · ${p.note}` : ""}`}
                category={effCat}
                baseCategory={p.category}
                spaces={effSpaces}
                modCount={conf ? conf.mods.length + conf.curses.length : 0}
                onModify={sel ? () => setEditing(editing?.id === p.id && editing.kind === "protections" ? null : { kind: "protections", id: p.id }) : undefined}
                editing={editing?.kind === "protections" && editing.id === p.id}
              />
            );
          })}
        </Grid>
        {editing?.kind === "protections" && (() => {
          const p = PROTECTION_BY_ID[editing.id]; const conf = find("protections", editing.id);
          if (!p || !conf) return null;
          return (
            <ModPanel
              title={p.name}
              mods={applicableProtectionMods(p).map((m) => ({ id: m.id, name: m.name, effect: m.effect }))}
              curses={PROTECTION_CURSES.map((c) => ({ id: c.id, name: c.name, effect: c.effect, element: c.element }))}
              selMods={conf.mods}
              selCurses={conf.curses}
              onToggleMod={(id) => toggleMod("protections", editing!.id, id)}
              onToggleCurse={(id) => toggleCurse("protections", editing!.id, id)}
              baseCat={p.category}
              effCat={protectionCat(conf)}
              addModBlocked={addModReason("protections", conf)}
              addCurseBlocked={addCurseReason("protections", conf)}
            />
          );
        })()}
      </Section>

      {/* Itens Gerais */}
      <Section title="Itens Gerais" caption={<>Apenas <b>acessórios</b> (utensílio, vestimenta…) aceitam modificações e maldições.</>}>
        {groups.map((g) => (
          <div key={g} className="os-group">
            <GroupLabel>{GENERAL_GROUP_LABEL[g]}</GroupLabel>
            <Grid>
              {GENERAL_ITEMS.filter((it) => it.group === g).map((it) => {
                const conf = find("generalItems", it.id);
                const sel = !!conf;
                const acc = isAccessory(it);
                const effCat = conf ? generalCat(conf) : it.category;
                const effSpaces = conf ? generalSpaces(conf) : it.spaces;
                const block = sel ? null : blockReason(it.category, it.spaces);
                return (
                  <ItemBtn
                    key={it.id}
                    selected={sel}
                    blocked={block}
                    onClick={() => toggle("generalItems", it.id, it.category, it.spaces)}
                    title={it.name}
                    sub={it.desc}
                    category={effCat}
                    baseCategory={it.category}
                    spaces={effSpaces}
                    modCount={conf ? conf.mods.length + conf.curses.length : 0}
                    onModify={sel && acc ? () => setEditing(editing?.id === it.id && editing.kind === "generalItems" ? null : { kind: "generalItems", id: it.id }) : undefined}
                    editing={editing?.kind === "generalItems" && editing.id === it.id}
                  />
                );
              })}
            </Grid>
            {editing?.kind === "generalItems" && GENERAL_ITEMS.some((it) => it.group === g && it.id === editing.id) && (() => {
              const it = GENERAL_BY_ID[editing.id]; const conf = find("generalItems", editing.id);
              if (!it || !conf) return null;
              return (
                <ModPanel
                  title={it.name}
                  mods={ACCESSORY_MODS.map((m) => ({ id: m.id, name: m.name, effect: m.effect }))}
                  curses={ACCESSORY_CURSES.map((c) => ({ id: c.id, name: c.name, effect: c.effect, element: c.element }))}
                  selMods={conf.mods}
                  selCurses={conf.curses}
                  onToggleMod={(id) => toggleMod("generalItems", editing!.id, id)}
                  onToggleCurse={(id) => toggleCurse("generalItems", editing!.id, id)}
                  baseCat={it.category}
                  effCat={generalCat(conf)}
                  addModBlocked={addModReason("generalItems", conf)}
                  addCurseBlocked={addCurseReason("generalItems", conf)}
                />
              );
            })()}
          </div>
        ))}
      </Section>

      {/* Identidade */}
      <Section title="Identidade (opcional)">
        <div className="wz-card">
          <Field label="Aparência" value={data.background.appearance} onChange={(v) => onChange({ background: { ...data.background, appearance: v } })} placeholder="Como o agente se parece?" />
          <Field label="Personalidade" value={data.background.personality} onChange={(v) => onChange({ background: { ...data.background, personality: v } })} placeholder="Traços marcantes, manias, valores…" />
          <Field label="História" value={data.background.history} onChange={(v) => onChange({ background: { ...data.background, history: v } })} placeholder="O que aconteceu antes da Ordem?" textarea />
          <Field label="Objetivo" value={data.background.objective} onChange={(v) => onChange({ background: { ...data.background, objective: v } })} placeholder="O que move o agente?" />
        </div>
      </Section>
    </div>
  );
}

/* ── Subcomponentes ── */

function Section({ title, caption, children }: { title: string; caption?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="os-section__title">{title}</h3>
      {caption && <p className="os-section__cap">{caption}</p>}
      {!caption && <div style={{ height: 12 }} />}
      {children}
    </div>
  );
}

function GroupLabel({ children }: { children: React.ReactNode }) {
  return <p className="wz-label">{children}</p>;
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="os-items">{children}</div>;
}

function ItemBtn({
  selected, blocked, onClick, title, titleExtra, sub, category, baseCategory, spaces, modCount, onModify, editing,
}: {
  selected: boolean;
  blocked: string | null;
  onClick: () => void;
  title: string;
  titleExtra?: React.ReactNode;
  sub: string;
  category: number;
  baseCategory: number;
  spaces: number;
  modCount: number;
  onModify?: () => void;
  editing?: boolean;
}) {
  const disabled = !!blocked && !selected;
  const bumped = category !== baseCategory;
  return (
    <div className="os-item" data-selected={selected ? "" : undefined} data-disabled={disabled ? "" : undefined}>
      <button
        type="button"
        className="os-item__main"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={selected}
        title={blocked ?? undefined}
      >
        <span className="os-item__top">
          <span className="os-item__name">
            {title}{titleExtra}
          </span>
          <span className="os-item__tags">
            <Tag highlight={bumped}>Cat {roman(category)}</Tag>
            <Tag>{spaces} esp</Tag>
          </span>
        </span>
        <span className="os-item__sub">
          {blocked && !selected ? blocked : sub}
        </span>
      </button>
      {selected && onModify && (
        <button type="button" className="os-item__mod" onClick={onModify} aria-expanded={!!editing}>
          {editing ? "Fechar" : modCount > 0 ? `Modificações (${modCount})` : "Modificar"}
        </button>
      )}
    </div>
  );
}

const ELEM_COLOR: Record<string, string> = {
  Sangue: "#e0524c", Morte: "#9aa0a8", Conhecimento: "#f5c451", Energia: "#9b7ce0", Medo: "#7dd3a8",
};

function ModPanel({
  title, mods, curses, selMods, selCurses, onToggleMod, onToggleCurse, baseCat, effCat,
  addModBlocked, addCurseBlocked,
}: {
  title: string;
  mods: { id: string; name: string; effect: string }[];
  curses: { id: string; name: string; effect: string; element: string }[];
  selMods: string[];
  selCurses: string[];
  onToggleMod: (id: string) => void;
  onToggleCurse: (id: string) => void;
  baseCat: number;
  effCat: number;
  addModBlocked: string | null;   // motivo p/ não poder adicionar mais 1 modificação
  addCurseBlocked: string | null; // motivo p/ não poder adicionar mais 1 maldição
}) {
  return (
    <div className="os-modpanel">
      <div className="os-modpanel__head">
        <span className="os-modpanel__title">Modificar · {title}</span>
        <span className="os-modpanel__cat">
          Categoria {roman(baseCat)} → <b data-bump={effCat !== baseCat ? "" : undefined}>{roman(effCat)}</b>
        </span>
      </div>

      {(addModBlocked || addCurseBlocked) && (
        <p className="os-modpanel__warn">
          {addModBlocked ?? addCurseBlocked} — remova uma modificação ou suba de patente para aplicar mais.
        </p>
      )}

      <p className="os-subtle-label">Modificações (+I cada)</p>
      <div className="os-modgrid">
        {mods.map((m) => {
          const on = selMods.includes(m.id);
          const disabled = !on && !!addModBlocked;
          return (
            <button key={m.id} type="button" className="os-mod" aria-pressed={on} onClick={() => onToggleMod(m.id)} disabled={disabled} title={disabled ? addModBlocked! : m.effect}>
              <span className="os-mod__name">{m.name}</span>
              <span className="os-mod__fx">{m.effect}</span>
            </button>
          );
        })}
      </div>

      <p className="os-subtle-label">Maldições (1ª +II, demais +I)</p>
      <div className="os-modgrid">
        {curses.map((c) => {
          const on = selCurses.includes(c.id);
          const col = ELEM_COLOR[c.element] ?? "#ffffff";
          const disabled = !on && !!addCurseBlocked;
          return (
            <button key={c.id} type="button" className="os-mod" aria-pressed={on} onClick={() => onToggleCurse(c.id)} disabled={disabled} title={disabled ? addCurseBlocked! : c.effect}
              style={{ "--os-mod": col } as React.CSSProperties}>
              <span className="os-mod__name" style={{ color: on ? "var(--text)" : col }}>{c.name} <span className="os-mod__el">· {c.element}</span></span>
              <span className="os-mod__fx">{c.effect}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Tag({ children, highlight }: { children: React.ReactNode; highlight?: boolean }) {
  return <span className={`wz-tag${highlight ? " wz-tag--bump" : ""}`}>{children}</span>;
}

function Field({
  label, value, onChange, placeholder, textarea,
}: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; textarea?: boolean;
}) {
  const id = useId();
  return (
    <div className="os-field">
      <label htmlFor={id} className="os-field__k">{label}</label>
      {textarea ? (
        <textarea id={id} className="ui-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} rows={3} style={{ padding: "12px 16px", minHeight: 96, resize: "vertical" }} />
      ) : (
        <input id={id} className="ui-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}
