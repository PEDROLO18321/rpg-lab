"use client";

import { useState, type ReactNode } from "react";
import { ARMORS, ARMORS_MAP, BULLETPROOF_SHIELD, type ArmorDef } from "@/lib/cyberpunk/armor";
import { CYBERWARE, CYBERWARE_MAP, CYBER_CATEGORY_LABEL, type CyberCategory } from "@/lib/cyberpunk/cyberware";
import { COMPLETE_PACKAGE_FASHION_EB, ROLE_KITS, getSkillDef, type KitEntry } from "@/lib/cyberpunk/data";
import { BASIC_AMMO, GEAR, GEAR_MAP, GRENADES, SPECIAL_AMMO } from "@/lib/cyberpunk/gear";
import { humanityMax as calcHumanityMax } from "@/lib/cyberpunk/rules";
import { WEAPONS, WEAPONS_MAP } from "@/lib/cyberpunk/weapons";
import { labelStyle } from "../../ui";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Field } from "@/components/ui/Field";
import {
  chargenHumanity, equipmentBudget, equipmentCost, resolveEquipment, resolveKitOnly, type WizardData,
} from "../wizardModel";
import { ITEM_GLYPH } from "./glyphs";
import "./cyberpunk-steps.css";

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

// ─── Passo ───────────────────────────────────────────────────────────────────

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
      if (data.cyberware.includes(item.key)) return "Já no carrinho";
      if (resolveEquipment(data).cyberware.includes(item.key)) return "Já no kit";
    }
    if (item.cost > remaining) return "Saldo insuficiente";
    return null;
  }

  const list = tab === "armor" ? [] : CATALOG[tab];
  const q = normalize(query.trim());
  const filtered = q ? list.filter((i) => normalize(`${i.name} ${i.group} ${i.desc}`).includes(q)) : list;
  const shown = filtered.slice(0, limit);

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 5 · Equipamento" title={<>Equipamento e <em>ciberware</em></>}
        lead={complete
          ? `No Pacote Completo você compra tudo com ${eb(budget)} (livro, p.104). O que sobrar fica como dinheiro na ficha. Existem ${eb(COMPLETE_PACKAGE_FASHION_EB)} à parte só para roupas e modaware: eles não entram neste carrinho e o que não for gasto se perde.`
          : `O kit do papel é fixo e grátis. Além dele você tem ${eb(budget)} para comprar o que quiser ou guardar (livro, p.98); o que sobrar vira dinheiro na ficha.`}
      />

      {!complete && <KitPanel data={data} onChange={onChange} />}

      <div className="cp-shop-mobilebar cps-mobilebar">
        <Balance budget={budget} spent={spent} remaining={remaining} compact />
      </div>

      <div className="cp-shop-grid cps-shop">
        <CodexSection title="Catálogo" aside={<span className="wz-counter" data-done={remaining > 0 ? "" : undefined}>Saldo {eb(remaining)}</span>}>
        <section aria-label="Catálogo" className="cps-col">
          <div role="tablist" aria-label="Categorias" className="cps-tabs">
            {TABS.map((t) => (
              <button
                key={t.id} type="button" role="tab" className="cps-tab" aria-selected={tab === t.id} onClick={() => changeTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          {tab === "armor" ? (
            <ArmorSlots data={data} onChange={onChange} remaining={remaining} kitOnly={kitOnly} complete={complete} />
          ) : (
            <>
              <input
                className="ui-input"
                type="search" aria-label={`Buscar em ${TABS.find((t) => t.id === tab)?.label}`} placeholder="Buscar pelo nome…"
                value={query} onChange={(e) => { setQuery(e.target.value); setLimit(PAGE); }}
              />
              {filtered.length === 0 && <p className="cps-hint cps-hint--sub">Nada encontrado.</p>}
              <div className="cps-col cps-col--tight">
                {shown.map((item, i) => (
                  <div key={`${item.kind}-${item.key}`} className="cps-col cps-col--tight">
                    {(i === 0 || shown[i - 1].group !== item.group) && (
                      <p className="wz-label cps-group">{item.group}</p>
                    )}
                    <ItemRow item={item} reason={blockReason(item)} onAdd={() => add(item)} />
                  </div>
                ))}
              </div>
              {filtered.length > shown.length && (
                <Button variant="secondary" className="cps-more" onClick={() => setLimit((n) => n + PAGE)}>
                  Mostrar mais ({filtered.length - shown.length})
                </Button>
              )}
            </>
          )}
        </section>
        </CodexSection>

        <Cart data={data} onChange={onChange} budget={budget} spent={spent} remaining={remaining} kitHl={chargenHumanity({ ...data, weapons: [], gear: [], cyberware: [] })} />
      </div>
    </div>
  );
}

// ─── Linha do catálogo ───────────────────────────────────────────────────────

function ItemRow({ item, reason, onAdd }: { item: Item; reason: string | null; onAdd: () => void }) {
  return (
    <div className="cps-item">
      <Glyph name={ITEM_GLYPH[item.group] ?? "cpu"} size={40} />
      <div className="cps-item__body">
        <p className="cps-item__name">{item.name}</p>
        {item.stats.length > 0 && <p className="cps-item__stats">{item.stats.join(" · ")}</p>}
        {item.desc && <p className="cps-item__desc">{item.desc}</p>}
        {item.requires && CYBERWARE_MAP[item.requires] && (
          <p className="cps-item__warn">Requer {CYBERWARE_MAP[item.requires].name}</p>
        )}
      </div>
      <div className="cps-item__side">
        <b className="cps-price">{eb(item.cost)}</b>
        <button
          type="button" className="cps-add" onClick={onAdd} disabled={!!reason}
          aria-label={reason ? `Adicionar ${item.name}: ${reason}` : `Adicionar ${item.name}`}
          title={reason ?? undefined}
        >
          Adicionar
        </button>
        {reason && <span className="cps-reason" data-danger={reason === "Saldo insuficiente" ? "" : undefined}>{reason}</span>}
      </div>
    </div>
  );
}

// ─── Armadura: dois espaços alinhados e o escudo ─────────────────────────────

function ArmorSlots({ data, onChange, remaining, kitOnly, complete }: {
  data: WizardData; onChange: (p: Partial<WizardData>) => void; remaining: number;
  kitOnly: ReturnType<typeof resolveKitOnly>; complete: boolean;
}) {
  const kitHasShield = kitOnly.shield;
  const shieldBlocked = !kitHasShield && !data.shield && BULLETPROOF_SHIELD.cost > remaining;
  return (
    <div className="cps-col">
      <div className="cp-armor-slots cps-slots">
        <ArmorSlot
          label="Cabeça" slot="head" value={data.armorHead} kitKey={kitOnly.armorHead} complete={complete} remaining={remaining}
          onChange={(v) => onChange({ armorHead: v })}
        />
        <ArmorSlot
          label="Corpo" slot="body" value={data.armorBody} kitKey={kitOnly.armorBody} complete={complete} remaining={remaining}
          onChange={(v) => onChange({ armorBody: v })}
        />
      </div>

      <button
        type="button" className="wz-choice" aria-pressed={kitHasShield || data.shield}
        disabled={kitHasShield || (!data.shield && BULLETPROOF_SHIELD.cost > remaining)}
        onClick={() => onChange({ shield: !data.shield })}
        data-blocked={shieldBlocked ? "" : undefined}
      >
        <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
        <span className="wz-choice__title">{BULLETPROOF_SHIELD.name}</span>
        <span className="wz-choice__desc">
          {BULLETPROOF_SHIELD.hp} HP, absorve o dano antes de você · {kitHasShield ? "incluído no kit" : eb(BULLETPROOF_SHIELD.cost)}
          {shieldBlocked ? " · Saldo insuficiente" : ""}
        </span>
      </button>

      {data.armorHead && data.armorBody && (
        <p className="cps-hint">A PA não soma entre camadas: vale a maior de cada local. A penalidade de REF/DES/MOV vem da pior peça, uma vez só.</p>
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

  return (
    <div className="wz-card cps-slot">
      <Field label={label} style={labelStyle}>
        <select className="ui-input" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">{noneLabel}</option>
          {options.map((a) => {
            const blocked = a.key !== value && a.cost > remaining + currentCost;
            return (
              <option key={a.key} value={a.key} disabled={blocked}>
                {a.name} · PA {a.sp} · {eb(a.cost)}{blocked ? " · saldo insuficiente" : ""}
              </option>
            );
          })}
        </select>
      </Field>
      {current ? (
        <div className="cps-slotstats">
          <Stat label="PA" value={String(current.sp)} />
          <Stat label="Penalidade" value={current.penalty === 0 ? "0" : String(current.penalty)} warn={current.penalty < 0} />
          <Stat label="Custo" value={value ? eb(current.cost) : "grátis"} />
        </div>
      ) : (
        <p className="cps-hint cps-hint--sub">Sem armadura neste local.</p>
      )}
      {current?.notes && <p className="cps-hint cps-hint--sub">{current.notes}</p>}
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <span className="wz-stat" data-warn={warn ? "" : undefined}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
    </span>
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

function Cart({ data, onChange, budget, spent, remaining, kitHl }: {
  data: WizardData; onChange: (p: Partial<WizardData>) => void; budget: number; spent: number; remaining: number; kitHl: number;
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
  const hasStats = !!data.stats;
  const humMax = data.stats ? calcHumanityMax(data.stats.emp) : null;
  const hum = humMax === null ? null : humMax - totalHl;
  const emp = hum === null ? null : Math.max(0, Math.floor(hum / 10));

  const owned = resolveEquipment(data).cyberware;
  const missing = data.cyberware
    .map((k) => CYBERWARE_MAP[k])
    .filter((c) => c?.requires && !owned.includes(c.requires))
    .map((c) => `${c.name} requer ${CYBERWARE_MAP[c.requires!]?.name ?? c.requires}`);

  return (
    <aside className="cp-shop-cart cps-cart" aria-label="Carrinho">
      <p className="cps-cap">Carrinho</p>

      {empty ? (
        <p className="cps-hint cps-hint--sub">Nada escolhido ainda. Use “Adicionar” no catálogo.</p>
      ) : (
        sections.filter((s) => s.lines.length > 0).map((s) => (
          <div key={s.title} className="cps-col cps-col--tight">
            <p className="wz-label cps-nomargin">{s.title}</p>
            {s.lines.map((l) => <CartRow key={l.id} line={l} remaining={remaining} />)}
          </div>
        ))
      )}

      <Balance budget={budget} spent={spent} remaining={remaining} />

      <div className="cps-sum cps-sum--top">
        <Row label="Perda de Humanidade" value={`−${totalHl}`} detail={cartHl > 0 || kitHl > 0 ? `kit −${kitHl}, carrinho −${cartHl}` : undefined} />
        {hasStats && hum !== null && humMax !== null && emp !== null ? (
          <>
            <Row label="Humanidade resultante" value={`${hum} / ${humMax}`} tone={hum < 0 ? "danger" : undefined} />
            <Row label="EMP resultante" value={`${emp}`} detail={`era ${data.stats!.emp}`} tone={hum < 0 ? "danger" : undefined} />
            {hum < 0 && <p className="is-danger">Humanidade abaixo de zero: ciberpsicose.</p>}
          </>
        ) : (
          <p className="is-sub">Defina os atributos para ver Humanidade e EMP.</p>
        )}
        {missing.map((m) => <p key={m} className="is-warn">{m}.</p>)}
      </div>
    </aside>
  );
}

function CartRow({ line, remaining }: { line: CartLine; remaining: number }) {
  const canPlus = line.unit !== undefined && line.unit <= remaining;
  return (
    <div className="cps-cartline">
      <div className="cps-cartline__top">
        <span className="cps-cartline__name">
          {line.name}{line.detail && <em> · {line.detail}</em>}
        </span>
        <button type="button" className="cps-round cps-round--sm cps-round--danger" onClick={line.remove} aria-label={`Remover ${line.name}`}>×</button>
      </div>
      <div className="cps-cartline__bot">
        {line.qty !== undefined && line.setQty ? (
          <span className="cps-qty">
            <button type="button" className="cps-round cps-round--sm" onClick={() => line.setQty!(line.qty! - 1)} disabled={line.qty <= 1} aria-label={`Diminuir quantidade de ${line.name}`}>−</button>
            <b>{line.qty}</b>
            <button type="button" className="cps-round cps-round--sm" onClick={() => line.setQty!(line.qty! + 1)} disabled={!canPlus} aria-label={`Aumentar quantidade de ${line.name}`} title={canPlus ? undefined : "Saldo insuficiente"}>+</button>
          </span>
        ) : <span />}
        <b className="cps-price">{eb(line.total)}</b>
      </div>
    </div>
  );
}

function Row({ label, value, detail, tone }: { label: string; value: string; detail?: string; tone?: "danger" }) {
  return (
    <div className="cps-row">
      <span>{label}</span>
      <span>
        <b data-danger={tone === "danger" ? "" : undefined}>{value}</b>
        {detail && <small>{detail}</small>}
      </span>
    </div>
  );
}

/** Subtotal, orçamento e saldo. Vermelho quando zera: não dá para comprar mais nada. */
function Balance({ budget, spent, remaining, compact }: { budget: number; spent: number; remaining: number; compact?: boolean }) {
  const none = remaining <= 0;
  const body: ReactNode = (
    <>
      <Row label="Subtotal" value={eb(spent)} />
      <Row label="Orçamento" value={eb(budget)} />
      <Row label="Saldo restante" value={eb(remaining)} tone={none ? "danger" : undefined} />
    </>
  );
  return (
    <div
      role="status" aria-label="Saldo"
      className={compact ? "cps-balance cps-balance--compact" : "cps-balance"}
      data-none={compact && none ? "" : undefined}
    >
      {body}
    </div>
  );
}

// ─── Kit do papel ────────────────────────────────────────────────────────────

/** Kit fixo do livro, agrupado; as linhas com "ou" ganham um seletor. */
function KitPanel({ data, onChange }: { data: WizardData; onChange: (p: Partial<WizardData>) => void }) {
  const kit = ROLE_KITS[data.role];
  const kitHl = kit.cyberware.reduce((n, e, i) => n + (CYBERWARE_MAP[data.kitSel[`cyberware:${i}`] ?? e.key]?.hl ?? 0), 0);
  return (
    <CodexSection title="Kit do papel" badge="Grátis">
      <div className="cps-kitgrid">
        <KitGroup title="Armas" cat="weapons" entries={kit.weapons} data={data} onChange={onChange} />
        <KitGroup title="Armadura" cat="armor" entries={kit.armor} data={data} onChange={onChange} />
        <KitGroup title={`Ciberware · perda de Humanidade −${kitHl}`} cat="cyberware" entries={kit.cyberware} data={data} onChange={onChange} />
        <KitGroup title="Equipamento" cat="gear" entries={kit.gear} data={data} onChange={onChange} />
      </div>
      <p className="cps-hint">Roupas: {kit.fashion}</p>
    </CodexSection>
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
    <div className="cps-col cps-col--tight">
      <p className="wz-label cps-nomargin">{title}</p>
      {entries.map((e, i) => {
        const sel = data.kitSel[`${cat}:${i}`] ?? e.key;
        return (
          <div key={`${cat}-${i}`} className="cps-kitrow">
            {e.alt ? (
              <select className="ui-input" aria-label="Escolha uma das opções do kit" value={sel} onChange={(ev) => onChange({ kitSel: { ...data.kitSel, [`${cat}:${i}`]: ev.target.value } })}>
                {[e.key, ...e.alt].map((k) => <option key={k} value={k}>{name(k)}</option>)}
              </select>
            ) : <span>{name(e.key)}{(e.qty ?? 1) > 1 && <b> {cat === "armor" ? "(cabeça e corpo)" : `×${e.qty}`}</b>}</span>}
            {e.alt && <span className="cps-hint cps-hint--sub">(ou)</span>}
          </div>
        );
      })}
    </div>
  );
}
