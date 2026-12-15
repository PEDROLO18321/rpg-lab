"use client";

import { useState } from "react";
import { Minus, Plus, X } from "lucide-react";
import { ARMORS, ARMORS_MAP, BULLETPROOF_SHIELD, type ArmorDef } from "@/lib/cyberpunk/armor";
import { CYBERWARE, CYBERWARE_MAP, CYBER_CATEGORY_LABEL, type CyberCategory } from "@/lib/cyberpunk/cyberware";
import { COMPLETE_PACKAGE_FASHION_EB, ROLE_KITS, getSkillDef, type KitEntry } from "@/lib/cyberpunk/data";
import { BASIC_AMMO, GEAR, GEAR_MAP, GRENADES, SPECIAL_AMMO } from "@/lib/cyberpunk/gear";
import { humanityMax as calcHumanityMax } from "@/lib/cyberpunk/rules";
import { WEAPONS, WEAPONS_MAP } from "@/lib/cyberpunk/weapons";
import { Badge, Button, Field, IconButton, Input, Meter, Note, Panel, Pick, Select, Tabs } from "@/components/kit";
import { StepHead } from "../ForgeFrame";
import {
  chargenHumanity, equipmentBudget, equipmentCost, resolveEquipment, resolveKitOnly, type WizardData,
} from "../wizardModel";
import { FALLBACK_ICON, ITEM_ICON } from "./glyphs";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

// ─── Catálogo ────────────────────────────────────────────────────────────────

type Kind = "weapon" | "gear" | "cyber";
type TabId = "weapons" | "armor" | "cyber" | "gear";

interface Item {
  kind: Kind;
  key: string;
  name: string;
  group: string;
  cost: number;
  stats: string[];
  desc: string;
  /** Perda de Humanidade fixa da criação (só ciberware). */
  hl?: number;
  requires?: string;
}

const eb = (n: number) => `${n.toLocaleString("pt-BR")} eb`;

const WEAPON_GROUP: Record<string, string> = { melee: "Corpo a corpo", ranged: "Longo alcance", exotic: "Exóticas", blackChrome: "Black Chrome" };
const WEAPON_GROUP_ORDER = ["melee", "ranged", "exotic", "blackChrome"];

const WEAPON_ITEMS: Item[] = [...WEAPONS]
  .sort((a, b) => WEAPON_GROUP_ORDER.indexOf(a.group) - WEAPON_GROUP_ORDER.indexOf(b.group))
  .map((w) => ({
    kind: "weapon", key: w.key, name: w.name, group: WEAPON_GROUP[w.group], cost: w.cost,
    stats: [w.damage, getSkillDef(w.skill)?.name ?? w.skill, `${w.hands} mão${w.hands > 1 ? "s" : ""}`, ...(w.concealable ? ["oculta"] : [])],
    desc: w.notes,
  }));

const GEAR_ITEMS: Item[] = [
  ...GEAR.map((g) => ({ g, group: "Equipamento" })),
  ...BASIC_AMMO.map((g) => ({ g, group: "Munição" })),
  ...SPECIAL_AMMO.map((g) => ({ g, group: "Munição" })),
  ...GRENADES.map((g) => ({ g, group: "Granadas" })),
].map(({ g, group }) => ({ kind: "gear", key: g.key, name: g.name, group, cost: g.cost, stats: [], desc: g.desc }));

const CYBER_ITEMS: Item[] = [...CYBERWARE]
  .sort((a, b) => a.category.localeCompare(b.category))
  .map((c) => ({
    kind: "cyber", key: c.key, name: c.name, group: CYBER_CATEGORY_LABEL[c.category as CyberCategory], cost: c.cost,
    stats: [`HL ${c.hl}`], desc: c.desc, hl: c.hl, requires: c.requires,
  }));

const CATALOG: Record<Exclude<TabId, "armor">, Item[]> = { weapons: WEAPON_ITEMS, gear: GEAR_ITEMS, cyber: CYBER_ITEMS };

const TABS: { id: TabId; label: string }[] = [
  { id: "weapons", label: "Armas" },
  { id: "armor", label: "Armadura" },
  { id: "cyber", label: "Ciberware" },
  { id: "gear", label: "Equipamento" },
];

const PAGE = 30;

function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function keyName(key: string): string {
  return WEAPONS_MAP[key]?.name ?? GEAR_MAP[key]?.name ?? (key === "bulletproofShield" ? BULLETPROOF_SHIELD.name : key);
}

// ─── Etapa ───────────────────────────────────────────────────────────────────

export function StepEquipment({ data, onChange }: Props) {
  const complete = data.method === "complete";
  const [tab, setTab] = useState<TabId>("weapons");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  const budget = equipmentBudget(data);
  const spent = equipmentCost(data);
  const remaining = budget - spent;
  const kitOnly = resolveKitOnly(data);

  function add(item: Item) {
    if (item.cost > remaining) return;
    if (item.kind === "weapon") onChange({ weapons: [...data.weapons, item.key] });
    else if (item.kind === "cyber") onChange({ cyberware: [...data.cyberware, item.key] });
    else {
      const i = data.gear.findIndex((g) => g.key === item.key);
      onChange({ gear: i < 0 ? [...data.gear, { key: item.key, qty: 1 }] : data.gear.map((g, j) => (j === i ? { ...g, qty: g.qty + 1 } : g)) });
    }
  }

  function changeTab(t: TabId) {
    setTab(t);
    setQuery("");
    setLimit(PAGE);
  }

  /** Por que o item não pode entrar agora; `null` quando pode. */
  function blockReason(item: Item): string | null {
    if (item.kind === "cyber") {
      if (data.cyberware.includes(item.key)) return "Já está na compra";
      if (resolveEquipment(data).cyberware.includes(item.key)) return "Já vem no kit";
    }
    if (item.cost > remaining) return "Saldo insuficiente";
    return null;
  }

  const list = tab === "armor" ? [] : CATALOG[tab];
  const q = normalize(query.trim());
  const filtered = q ? list.filter((i) => normalize(`${i.name} ${i.group} ${i.desc}`).includes(q)) : list;
  const shown = filtered.slice(0, limit);
  const tabLabel = TABS.find((t) => t.id === tab)?.label;

  return (
    <>
      <StepHead
        n={5} title="Equipamento e ciberware"
        lead={complete
          ? `No Pacote Completo você compra tudo com ${eb(budget)} (livro, p.104); o que sobra vira dinheiro na ficha. Mais ${eb(COMPLETE_PACKAGE_FASHION_EB)} existem só para roupas e modaware: ficam fora deste carrinho e o que não for gasto se perde.`
          : `O kit do papel é fixo e de graça. Além dele você tem ${eb(budget)} para gastar ou guardar (livro, p.98); o que sobrar vira dinheiro na ficha.`}
      />

      <Panel tone="glow" pad="tight">
        <Meter
          label="Saldo para compras" value={Math.max(remaining, 0)} max={budget} tone={remaining <= 0 ? "bad" : "accent"}
          display={`${eb(remaining)} de ${eb(budget)}`}
        />
      </Panel>

      {!complete && <KitPanel data={data} onChange={onChange} />}

      <div className="k-split" style={{ "--k-aside": "340px" } as React.CSSProperties}>
        <Panel title="Catálogo" as="section">
          <div className="k-stack">
            <Tabs
              label="Categorias do catálogo" value={tab} onChange={changeTab}
              items={TABS.map((t) => ({ id: t.id, label: t.label }))}
            />

            {tab === "armor" ? (
              <ArmorSlots data={data} onChange={onChange} remaining={remaining} kitOnly={kitOnly} complete={complete} />
            ) : (
              <>
                <Input
                  type="search" aria-label={`Buscar em ${tabLabel}`} placeholder="Buscar pelo nome…"
                  value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }}
                />
                {filtered.length === 0 && <p className="k-small">Nada com esse nome. Tente outra palavra.</p>}
                <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                  {shown.map((item, i) => (
                    <div key={`${item.kind}-${item.key}`} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                      {(i === 0 || shown[i - 1].group !== item.group) && <p className="cpf-group">{item.group}</p>}
                      <ItemRow item={item} reason={blockReason(item)} onAdd={() => add(item)} />
                    </div>
                  ))}
                </div>
                {filtered.length > shown.length && (
                  <Button onClick={() => setLimit((n) => n + PAGE)}>Mostrar mais {filtered.length - shown.length}</Button>
                )}
              </>
            )}
          </div>
        </Panel>

        <Cart data={data} onChange={onChange} remaining={remaining} kitHl={chargenHumanity({ ...data, weapons: [], gear: [], cyberware: [] })} />
      </div>
    </>
  );
}

// ─── Linha do catálogo ───────────────────────────────────────────────────────

function ItemRow({ item, reason, onAdd }: { item: Item; reason: string | null; onAdd: () => void }) {
  const Icon = ITEM_ICON[item.group] ?? FALLBACK_ICON;
  return (
    <div className="cpf-item">
      <span className="cpf-item__icon"><Icon aria-hidden /></span>
      <div className="cpf-item__body">
        <p className="cpf-item__name">{item.name}</p>
        {item.stats.length > 0 && <p className="k-small">{item.stats.join(" · ")}</p>}
        {item.desc && <p className="k-text">{item.desc}</p>}
        {item.requires && CYBERWARE_MAP[item.requires] && (
          <p className="cpf-warn">Precisa de {CYBERWARE_MAP[item.requires].name}</p>
        )}
      </div>
      <div className="cpf-item__side">
        <b className="cpf-price">{eb(item.cost)}</b>
        <Button
          size="sm" icon={<Plus />} onClick={onAdd} disabled={!!reason}
          aria-label={reason ? `Comprar ${item.name}: ${reason}` : `Comprar ${item.name}`}
          title={reason ?? undefined}
        >
          Comprar
        </Button>
        {reason && <span className={reason === "Saldo insuficiente" ? "cpf-bad" : "k-small"}>{reason}</span>}
      </div>
    </div>
  );
}

// ─── Armadura: dois espaços e o escudo ───────────────────────────────────────

function ArmorSlots({ data, onChange, remaining, kitOnly, complete }: {
  data: WizardData; onChange: (p: Partial<WizardData>) => void; remaining: number;
  kitOnly: ReturnType<typeof resolveKitOnly>; complete: boolean;
}) {
  const kitHasShield = kitOnly.shield;
  const shieldBlocked = !kitHasShield && !data.shield && BULLETPROOF_SHIELD.cost > remaining;
  return (
    <div className="k-stack">
      <div className="cpf-armor">
        <ArmorSlot
          label="Cabeça" slot="head" value={data.armorHead} kitKey={kitOnly.armorHead} complete={complete} remaining={remaining}
          onChange={(v) => onChange({ armorHead: v })}
        />
        <ArmorSlot
          label="Corpo" slot="body" value={data.armorBody} kitKey={kitOnly.armorBody} complete={complete} remaining={remaining}
          onChange={(v) => onChange({ armorBody: v })}
        />
      </div>

      <Pick
        selected={kitHasShield || data.shield}
        disabled={kitHasShield || (!data.shield && BULLETPROOF_SHIELD.cost > remaining)}
        onClick={() => onChange({ shield: !data.shield })}
      >
        <span className="k-h3">{BULLETPROOF_SHIELD.name}</span>
        <span className="k-text">
          {BULLETPROOF_SHIELD.hp} HP: absorve o dano antes de você · {kitHasShield ? "já vem no kit" : eb(BULLETPROOF_SHIELD.cost)}
          {shieldBlocked ? " · saldo insuficiente" : ""}
        </span>
      </Pick>

      {data.armorHead && data.armorBody && (
        <Note>A PA não soma entre camadas: vale a maior de cada local. A penalidade de REF, DES e MOV vem da pior peça, uma vez só.</Note>
      )}
    </div>
  );
}

function ArmorSlot({ label, slot, value, kitKey, complete, remaining, onChange }: {
  label: string; slot: "head" | "body"; value: string; kitKey: string; complete: boolean; remaining: number; onChange: (v: string) => void;
}) {
  const options = ARMORS.filter((a) => a.slots.includes(slot));
  const kit = kitKey ? ARMORS_MAP[kitKey] : undefined;
  const current: ArmorDef | undefined = (value ? ARMORS_MAP[value] : undefined) ?? kit;
  const currentCost = value ? ARMORS_MAP[value]?.cost ?? 0 : 0;
  const noneLabel = complete ? "Nenhuma" : kit ? `Do kit: ${kit.name} (grátis)` : "Nenhuma";
  const id = `cp-armor-${slot}`;

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <Field label={label} htmlFor={id}>
        <Select id={id} value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{noneLabel}</option>
          {options.map((a) => {
            const blocked = a.key !== value && a.cost > remaining + currentCost;
            return (
              <option key={a.key} value={a.key} disabled={blocked}>
                {a.name} · PA {a.sp} · {eb(a.cost)}{blocked ? " · saldo insuficiente" : ""}
              </option>
            );
          })}
        </Select>
      </Field>
      {current ? (
        <div className="cpf-chips">
          <Badge tone="accent">PA {current.sp}</Badge>
          <Badge tone={current.penalty < 0 ? "gold" : "neutral"}>Penalidade {current.penalty}</Badge>
          <Badge>{value ? eb(current.cost) : "grátis"}</Badge>
        </div>
      ) : (
        <p className="k-small">Sem armadura neste local.</p>
      )}
      {current?.notes && <p className="k-small">{current.notes}</p>}
    </div>
  );
}

// ─── Carrinho ────────────────────────────────────────────────────────────────

interface CartLine {
  id: string;
  name: string;
  detail?: string;
  qty?: number;
  total: number;
  /** Custo de mais uma unidade; sem saldo, o "+" fica desabilitado. */
  unit?: number;
  setQty?: (q: number) => void;
  remove: () => void;
}

function Cart({ data, onChange, remaining, kitHl }: {
  data: WizardData; onChange: (p: Partial<WizardData>) => void; remaining: number; kitHl: number;
}) {
  const weaponCount = new Map<string, number>();
  for (const k of data.weapons) weaponCount.set(k, (weaponCount.get(k) ?? 0) + 1);

  const sections: { title: string; lines: CartLine[] }[] = [
    {
      title: "Armas",
      lines: [...weaponCount].map(([key, qty]) => ({
        id: `w-${key}`, name: keyName(key), qty, unit: WEAPONS_MAP[key]?.cost ?? 0, total: (WEAPONS_MAP[key]?.cost ?? 0) * qty,
        setQty: (n: number) => onChange({ weapons: [...data.weapons.filter((k) => k !== key), ...Array<string>(n).fill(key)] }),
        remove: () => onChange({ weapons: data.weapons.filter((k) => k !== key) }),
      })),
    },
    {
      title: "Armadura",
      lines: [
        ...(data.armorHead && ARMORS_MAP[data.armorHead] ? [{ id: "a-head", name: `${ARMORS_MAP[data.armorHead].name} (cabeça)`, detail: `PA ${ARMORS_MAP[data.armorHead].sp}`, total: ARMORS_MAP[data.armorHead].cost, remove: () => onChange({ armorHead: "" }) }] : []),
        ...(data.armorBody && ARMORS_MAP[data.armorBody] ? [{ id: "a-body", name: `${ARMORS_MAP[data.armorBody].name} (corpo)`, detail: `PA ${ARMORS_MAP[data.armorBody].sp}`, total: ARMORS_MAP[data.armorBody].cost, remove: () => onChange({ armorBody: "" }) }] : []),
        ...(data.shield && !resolveKitOnly(data).shield ? [{ id: "a-shield", name: BULLETPROOF_SHIELD.name, detail: `${BULLETPROOF_SHIELD.hp} HP`, total: BULLETPROOF_SHIELD.cost, remove: () => onChange({ shield: false }) }] : []),
      ],
    },
    {
      title: "Ciberware",
      lines: data.cyberware.map((key, i) => {
        const c = CYBERWARE_MAP[key];
        return { id: `c-${key}-${i}`, name: c?.name ?? key, detail: `HL ${c?.hl ?? 0}`, total: c?.cost ?? 0, remove: () => onChange({ cyberware: data.cyberware.filter((_, j) => j !== i) }) };
      }),
    },
    {
      title: "Equipamento",
      lines: data.gear.map((g) => ({
        id: `g-${g.key}`, name: GEAR_MAP[g.key]?.name ?? g.key, qty: g.qty, unit: GEAR_MAP[g.key]?.cost ?? 0, total: (GEAR_MAP[g.key]?.cost ?? 0) * g.qty,
        setQty: (n: number) => onChange({ gear: data.gear.map((x) => (x.key === g.key ? { ...x, qty: n } : x)) }),
        remove: () => onChange({ gear: data.gear.filter((x) => x.key !== g.key) }),
      })),
    },
  ];
  const empty = sections.every((s) => s.lines.length === 0);

  // Humanidade: o que o kit já cobrou mais o que o carrinho acrescentou.
  const cartHl = data.cyberware.reduce((n, k) => n + (CYBERWARE_MAP[k]?.hl ?? 0), 0);
  const totalHl = chargenHumanity(data);
  const humMax = data.stats ? calcHumanityMax(data.stats.emp) : null;
  const hum = humMax === null ? null : humMax - totalHl;
  const emp = hum === null ? null : Math.max(0, Math.floor(hum / 10));

  const owned = resolveEquipment(data).cyberware;
  const missing = data.cyberware
    .map((k) => CYBERWARE_MAP[k])
    .filter((c) => c?.requires && !owned.includes(c.requires))
    .map((c) => `${c.name} precisa de ${CYBERWARE_MAP[c.requires!]?.name ?? c.requires}`);

  return (
    <aside aria-label="Carrinho de compras" className="cpf-aside cpf-aside--cart">
      <Panel title="Carrinho" as="div">
        <div className="cpf-cart">
          {empty ? (
            <p className="k-small">Vazio por enquanto. Use “Comprar” no catálogo.</p>
          ) : (
            sections.filter((s) => s.lines.length > 0).map((s) => (
              <div key={s.title} className="k-stack" style={{ "--k-gap": "0" } as React.CSSProperties}>
                <p className="cpf-group" style={{ margin: 0 }}>{s.title}</p>
                {s.lines.map((l) => <CartRow key={l.id} line={l} remaining={remaining} />)}
              </div>
            ))
          )}

          <div className="cpf-sum" role="status" aria-label="Resumo da compra">
            <div><span>Perda de Humanidade</span><b>−{totalHl}</b></div>
            {(cartHl > 0 || kitHl > 0) && <div><span>kit −{kitHl} · compras −{cartHl}</span></div>}
            {hum !== null && humMax !== null && emp !== null ? (
              <>
                <div><span>Humanidade final</span><b data-bad={hum < 0 ? "true" : undefined}>{hum} / {humMax}</b></div>
                <div><span>EMP final (era {data.stats!.emp})</span><b data-bad={hum < 0 ? "true" : undefined}>{emp}</b></div>
              </>
            ) : (
              <p className="k-small">Defina os atributos para ver Humanidade e EMP.</p>
            )}
          </div>
          {hum !== null && hum < 0 && <Note tone="bad">Humanidade abaixo de zero: ciberpsicose.</Note>}
          {missing.map((m) => <Note key={m}>{m}.</Note>)}
        </div>
      </Panel>
    </aside>
  );
}

function CartRow({ line, remaining }: { line: CartLine; remaining: number }) {
  const canPlus = line.unit !== undefined && line.unit <= remaining;
  return (
    <div className="cpf-line">
      <div className="cpf-line__top">
        <span className="cpf-line__name">{line.name}{line.detail && <span className="k-small"> · {line.detail}</span>}</span>
        <IconButton size="sm" label={`Tirar ${line.name} do carrinho`} onClick={line.remove}><X /></IconButton>
      </div>
      <div className="cpf-line__bot">
        {line.qty !== undefined && line.setQty ? (
          <span className="cpf-nudge">
            <IconButton size="sm" label={`Diminuir quantidade de ${line.name}`} onClick={() => line.setQty!(line.qty! - 1)} disabled={line.qty <= 1}><Minus /></IconButton>
            <b>{line.qty}</b>
            <IconButton size="sm" label={`Aumentar quantidade de ${line.name}`} onClick={() => line.setQty!(line.qty! + 1)} disabled={!canPlus} title={canPlus ? undefined : "Saldo insuficiente"}><Plus /></IconButton>
          </span>
        ) : <span />}
        <b className="cpf-price">{eb(line.total)}</b>
      </div>
    </div>
  );
}

// ─── Kit do papel ────────────────────────────────────────────────────────────

/** Kit fixo do livro, agrupado; as linhas com "ou" ganham um seletor. */
function KitPanel({ data, onChange }: { data: WizardData; onChange: (p: Partial<WizardData>) => void }) {
  const kit = ROLE_KITS[data.role];
  const kitHl = kit.cyberware.reduce((n, e, i) => n + (CYBERWARE_MAP[data.kitSel[`cyberware:${i}`] ?? e.key]?.hl ?? 0), 0);
  return (
    <Panel title="Kit do papel" eyebrow="Já está com você" actions={<Badge tone="good">Grátis</Badge>}>
      <div className="cpf-kitgrid">
        <KitGroup title="Armas" cat="weapons" entries={kit.weapons} data={data} onChange={onChange} />
        <KitGroup title="Armadura" cat="armor" entries={kit.armor} data={data} onChange={onChange} />
        <KitGroup title={`Ciberware · Humanidade −${kitHl}`} cat="cyberware" entries={kit.cyberware} data={data} onChange={onChange} />
        <KitGroup title="Equipamento" cat="gear" entries={kit.gear} data={data} onChange={onChange} />
      </div>
      <p className="k-small" style={{ marginTop: "var(--sp-4)" }}>Roupas: {kit.fashion}</p>
    </Panel>
  );
}

function KitGroup({ title, cat, entries, data, onChange }: {
  title: string; cat: string; entries: KitEntry[]; data: WizardData; onChange: (p: Partial<WizardData>) => void;
}) {
  const name = (k: string) => {
    if (cat === "cyberware") { const c = CYBERWARE_MAP[k]; return c ? `${c.name} · HL ${c.hl}` : k; }
    if (cat === "armor") { const a = ARMORS_MAP[k]; return a ? `${a.name} · PA ${a.sp}` : BULLETPROOF_SHIELD.name; }
    return keyName(k);
  };
  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <p className="k-field__label">{title}</p>
      {entries.map((e, i) => {
        const sel = data.kitSel[`${cat}:${i}`] ?? e.key;
        return (
          <div key={`${cat}-${i}`} className="cpf-kitrow">
            {e.alt ? (
              <Select aria-label={`${title}: escolha uma das opções`} value={sel} onChange={(ev) => onChange({ kitSel: { ...data.kitSel, [`${cat}:${i}`]: ev.target.value } })}>
                {[e.key, ...e.alt].map((k) => <option key={k} value={k}>{name(k)}</option>)}
              </Select>
            ) : <span>{name(e.key)}{(e.qty ?? 1) > 1 && <b> {cat === "armor" ? "(cabeça e corpo)" : `×${e.qty}`}</b>}</span>}
          </div>
        );
      })}
    </div>
  );
}
