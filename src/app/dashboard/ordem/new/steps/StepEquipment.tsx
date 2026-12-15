"use client";

import { useCallback, useState, type CSSProperties, type ReactNode } from "react";
import { Backpack, ShieldHalf, Swords } from "lucide-react";
import { Badge, Button, Dialog, Meter, Note, Panel, Stat, Tabs } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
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
import { ELEMENT_COLOR_UI } from "@/lib/ordem/rituals";
import type { Element } from "@/lib/ordem/data";
import { StepIntro } from "./parts";

const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
const PATENTE = "recruta"; // nível 1
const roman = (n: number) => ROMAN[n] ?? String(n);

const PROF_LABEL: Record<WeaponProf, string> = {
  simples: "Armas simples",
  tatica: "Armas táticas",
  pesada: "Armas pesadas",
};

const CLASS_WEAPON_PROFS: Record<string, WeaponProf[]> = {
  combatente: ["simples", "tatica"],
  especialista: ["simples"],
  ocultista: ["simples"],
};

type ItemKind = "weapons" | "protections" | "generalItems";
type Bench = "weapons" | "protections" | "general";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

interface ModOption { id: string; name: string; effect: string; element?: string }

export function StepEquipment({ data, onChange }: Props) {
  const profSet = data.classId ? CLASS_WEAPON_PROFS[data.classId] ?? [] : [];
  const [editing, setEditing] = useState<{ kind: ItemKind; id: string } | null>(null);
  const [bench, setBench] = useState<Bench>("weapons");
  // O Dialog reabre seus efeitos quando onClose muda; estável evita roubar o foco a cada clique.
  const closeEditor = useCallback(() => setEditing(null), []);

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
    if (newCat > maxAllowedCat()) return `A categoria ${roman(newCat)} pede uma patente maior`;
    const cats = catsExcept(kind, id);
    cats.push(newCat);
    for (let c = 1; c <= 4; c++) {
      const lim = categoryLimit(PATENTE, c);
      if (lim === Infinity) continue;
      if (cats.filter((x) => x === c).length > lim) return `O limite da categoria ${roman(c)} é ${lim}`;
    }
    return null;
  }

  function listFor(kind: ItemKind): ConfiguredItem[] { return data[kind] as ConfiguredItem[]; }
  function find(kind: ItemKind, id: string): ConfiguredItem | undefined {
    return listFor(kind).find((c) => c.id === id);
  }

  // Motivo de bloqueio para SELECIONAR um item novo (categoria base).
  function blockReason(category: number, spaces: number): string | null {
    if (category >= 2 && categoryLimit(PATENTE, category) <= 0) return `A categoria ${roman(category)} pede uma patente maior`;
    if (category === 1 && catCount(1) >= catILimit) return `O limite da categoria I é ${catILimit}`;
    if (load.used + spaces > load.hardCap) return "Passaria do teto de carga";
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

  // O editor de modificações é um diálogo; este bloco monta o que ele mostra
  // para o item aberto, seja arma, proteção ou acessório.
  let editor: ReactNode = null;
  let editorTitle = "";
  if (editing) {
    const conf = find(editing.kind, editing.id);
    const { kind, id } = editing;
    let mods: ModOption[] = [];
    let curses: ModOption[] = [];
    if (kind === "weapons" && WEAPON_BY_ID[id]) {
      editorTitle = WEAPON_BY_ID[id].name;
      mods = applicableWeaponMods(WEAPON_BY_ID[id]).map((m) => ({ id: m.id, name: m.name, effect: m.effect }));
      curses = WEAPON_CURSES.map((c) => ({ id: c.id, name: c.name, effect: c.effect, element: c.element }));
    } else if (kind === "protections" && PROTECTION_BY_ID[id]) {
      editorTitle = PROTECTION_BY_ID[id].name;
      mods = applicableProtectionMods(PROTECTION_BY_ID[id]).map((m) => ({ id: m.id, name: m.name, effect: m.effect }));
      curses = PROTECTION_CURSES.map((c) => ({ id: c.id, name: c.name, effect: c.effect, element: c.element }));
    } else if (kind === "generalItems" && GENERAL_BY_ID[id]) {
      editorTitle = GENERAL_BY_ID[id].name;
      mods = ACCESSORY_MODS.map((m) => ({ id: m.id, name: m.name, effect: m.effect }));
      curses = ACCESSORY_CURSES.map((c) => ({ id: c.id, name: c.name, effect: c.effect, element: c.element }));
    }
    if (conf && editorTitle) {
      editor = (
        <ModEditor
          mods={mods}
          curses={curses}
          selMods={conf.mods}
          selCurses={conf.curses}
          onToggleMod={(m) => toggleMod(kind, id, m)}
          onToggleCurse={(c) => toggleCurse(kind, id, c)}
          baseCat={baseCatFor(kind, id)}
          effCat={effCatOf(kind, conf)}
          addModBlocked={addModReason(kind, conf)}
          addCurseBlocked={addCurseReason(kind, conf)}
        />
      );
    }
  }

  const loadTone = load.overCap ? "bad" : load.overloaded ? "warn" : "accent";

  return (
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Equipamento"
        title="O que ele carrega?"
        lead="Como recruta, o agente leva itens de categoria 0 à vontade e até 2 de categoria I. Cada modificação sobe a categoria em I; a primeira maldição sobe II e as seguintes, I. E tudo precisa caber na carga."
      />

      <div className="of-load">
        <Panel pad="tight" className="of-load__meter">
          <Meter
            label="Carga"
            value={load.used}
            max={Math.max(1, load.capacity)}
            tone={loadTone}
            display={`${load.used} / ${load.capacity} espaços`}
          />
          <p className="k-small">Capacidade: 5 × Força{bonusSpaces ? ` +${bonusSpaces}` : ""}; teto de {load.hardCap}. Sobrecarga custa −5 de Defesa, −3 m de deslocamento e −5 nas perícias de carga.</p>
        </Panel>
        <Stat label="Categoria I" value={`${catCount(1)}/${catILimit}`} accent={catCount(1) >= catILimit} />
      </div>

      {load.overloaded && (
        <Note tone="bad">
          {load.overCap ? "Você passou do teto de carga. Devolva itens para poder avançar." : "Agente sobrecarregado: −5 de Defesa, −3 m de deslocamento e −5 nas perícias de carga."}
        </Note>
      )}

      <Tabs<Bench>
        label="Tipo de equipamento"
        value={bench}
        onChange={setBench}
        items={[
          { id: "weapons", label: "Armas", icon: <Swords />, count: data.weapons.length },
          { id: "protections", label: "Proteções", icon: <ShieldHalf />, count: data.protections.length },
          { id: "general", label: "Itens gerais", icon: <Backpack />, count: data.generalItems.length },
        ]}
      />

      <div role="tabpanel" className="k-stack">
        {bench === "weapons" && (
          <>
            <Note>Quem não tem treino com a arma sofre <b>−5</b> nos ataques. Com a arma marcada, use <b>Modificar</b> para aplicar modificações e maldições.</Note>
            {profs.map((prof) => (
              <Panel key={prof} title={PROF_LABEL[prof]}>
                <div className="of-items">
                  {WEAPONS.filter((w) => w.prof === prof).map((w) => {
                    const conf = find("weapons", w.id);
                    const sel = !!conf;
                    return (
                      <ItemCard
                        key={w.id}
                        selected={sel}
                        blocked={sel ? null : blockReason(w.category, w.spaces)}
                        onClick={() => toggle("weapons", w.id, w.category, w.spaces)}
                        title={w.name}
                        flag={!profSet.includes(w.prof) ? "sem treino −5" : undefined}
                        sub={`${w.damage} · ${DAMAGE_TYPE_LABEL[w.type]} · crít ${w.crit}${w.range ? ` · ${w.range}` : ""}`}
                        category={conf ? weaponCat(conf) : w.category}
                        baseCategory={w.category}
                        spaces={conf ? weaponSpaces(conf) : w.spaces}
                        modCount={conf ? conf.mods.length + conf.curses.length : 0}
                        onModify={sel ? () => setEditing({ kind: "weapons", id: w.id }) : undefined}
                      />
                    );
                  })}
                </div>
              </Panel>
            ))}
          </>
        )}

        {bench === "protections" && (
          <Panel title="Proteções">
            <div className="of-items">
              {PROTECTIONS.map((p) => {
                const conf = find("protections", p.id);
                const sel = !!conf;
                return (
                  <ItemCard
                    key={p.id}
                    selected={sel}
                    blocked={sel ? null : blockReason(p.category, p.spaces)}
                    onClick={() => toggle("protections", p.id, p.category, p.spaces)}
                    title={p.name}
                    sub={`Defesa +${p.defense}${p.note ? ` · ${p.note}` : ""}`}
                    category={conf ? protectionCat(conf) : p.category}
                    baseCategory={p.category}
                    spaces={conf ? protectionSpaces(conf) : p.spaces}
                    modCount={conf ? conf.mods.length + conf.curses.length : 0}
                    onModify={sel ? () => setEditing({ kind: "protections", id: p.id }) : undefined}
                  />
                );
              })}
            </div>
          </Panel>
        )}

        {bench === "general" && (
          <>
            <Note>Só os <b>acessórios</b> (utensílios, vestimentas…) aceitam modificações e maldições.</Note>
            {groups.map((g) => (
              <Panel key={g} title={GENERAL_GROUP_LABEL[g]}>
                <div className="of-items">
                  {GENERAL_ITEMS.filter((it) => it.group === g).map((it) => {
                    const conf = find("generalItems", it.id);
                    const sel = !!conf;
                    return (
                      <ItemCard
                        key={it.id}
                        selected={sel}
                        blocked={sel ? null : blockReason(it.category, it.spaces)}
                        onClick={() => toggle("generalItems", it.id, it.category, it.spaces)}
                        title={it.name}
                        sub={it.desc}
                        category={conf ? generalCat(conf) : it.category}
                        baseCategory={it.category}
                        spaces={conf ? generalSpaces(conf) : it.spaces}
                        modCount={conf ? conf.mods.length + conf.curses.length : 0}
                        onModify={sel && isAccessory(it) ? () => setEditing({ kind: "generalItems", id: it.id }) : undefined}
                      />
                    );
                  })}
                </div>
              </Panel>
            ))}
          </>
        )}
      </div>

      <Dialog
        open={!!editor}
        onClose={closeEditor}
        title={`Modificar · ${editorTitle}`}
        size="lg"
        footer={<Button variant="primary" onClick={closeEditor}>Concluir</Button>}
      >
        {editor}
      </Dialog>
    </div>
  );
}

/* ── Peças do passo ── */

function ItemCard({
  selected, blocked, onClick, title, flag, sub, category, baseCategory, spaces, modCount, onModify,
}: {
  selected: boolean;
  blocked: string | null;
  onClick: () => void;
  title: string;
  flag?: string;
  sub: string;
  category: number;
  baseCategory: number;
  spaces: number;
  modCount: number;
  onModify?: () => void;
}) {
  const disabled = !!blocked && !selected;
  return (
    <div className="of-item" data-on={selected ? "" : undefined} data-off={disabled ? "" : undefined}>
      <button type="button" className="of-item__main" aria-pressed={selected} disabled={disabled} title={blocked ?? undefined} onClick={onClick}>
        <span className="of-item__head">
          <span className="of-item__name">{title}</span>
          <span className="k-row of-item__tags">
            {flag && <Badge tone="bad">{flag}</Badge>}
            <Badge tone={category !== baseCategory ? "gold" : "neutral"}>Cat. {roman(category)}</Badge>
            <Badge>{spaces} esp.</Badge>
          </span>
        </span>
        <span className="k-small">{disabled ? blocked : sub}</span>
      </button>
      {selected && onModify && (
        <Button variant="ghost" size="sm" onClick={onModify}>
          {modCount > 0 ? `Modificações (${modCount})` : "Modificar"}
        </Button>
      )}
    </div>
  );
}

function ModEditor({
  mods, curses, selMods, selCurses, onToggleMod, onToggleCurse, baseCat, effCat, addModBlocked, addCurseBlocked,
}: {
  mods: ModOption[];
  curses: ModOption[];
  selMods: string[];
  selCurses: string[];
  onToggleMod: (id: string) => void;
  onToggleCurse: (id: string) => void;
  baseCat: number;
  effCat: number;
  addModBlocked: string | null;   // motivo para não poder somar mais 1 modificação
  addCurseBlocked: string | null; // motivo para não poder somar mais 1 maldição
}) {
  return (
    <div className="k-stack">
      <p className="k-text">Categoria do item: {roman(baseCat)} → <b className={effCat !== baseCat ? "of-bump" : undefined}>{roman(effCat)}</b></p>
      {(addModBlocked || addCurseBlocked) && (
        <Note>{addModBlocked ?? addCurseBlocked}. Tire uma modificação ou espere subir de patente para aplicar mais.</Note>
      )}

      <h3 className="k-h3">Modificações <span className="k-small">(+I cada)</span></h3>
      <div className="of-mods">
        {mods.map((m) => {
          const on = selMods.includes(m.id);
          const off = !on && !!addModBlocked;
          return (
            <button key={m.id} type="button" className="of-mod" aria-pressed={on} disabled={off} title={off ? addModBlocked! : undefined} onClick={() => onToggleMod(m.id)}>
              <span className="of-mod__name">{m.name}</span>
              <span className="k-small">{m.effect}</span>
            </button>
          );
        })}
      </div>

      <h3 className="k-h3">Maldições <span className="k-small">(a 1ª +II, as demais +I)</span></h3>
      <div className="of-mods">
        {curses.map((c) => {
          const on = selCurses.includes(c.id);
          const off = !on && !!addCurseBlocked;
          const color = ELEMENT_COLOR_UI[(c.element ?? "").toLowerCase() as Element] ?? "var(--text-muted)";
          return (
            <button key={c.id} type="button" className="of-mod" aria-pressed={on} disabled={off} title={off ? addCurseBlocked! : undefined} style={{ "--of-el": color } as CSSProperties} onClick={() => onToggleCurse(c.id)}>
              <span className="of-mod__name">{c.name} <span className="k-small">· {c.element}</span></span>
              <span className="k-small">{c.effect}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
