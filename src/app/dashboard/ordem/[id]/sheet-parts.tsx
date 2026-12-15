"use client";

import { useState } from "react";
import { ArrowUp, ChevronDown, Plus, Skull, Dices, X } from "lucide-react";
import { Badge, Button, Chip, IconButton, Note, Textarea, cx } from "@/components/kit";
import { SKILLS, ATTR_ABBR, TRAIN_LABEL, type TrainDegree, type Element } from "@/lib/ordem/data";
import { SANITY_STATUS_LABEL, rollInsanity, type SanityStatus } from "@/lib/ordem/sanity";
import {
  WEAPON_BY_ID, DAMAGE_TYPE_LABEL, PROTECTION_BY_ID, GENERAL_BY_ID,
} from "@/lib/ordem/items";
import {
  configuredCategory, isAccessory, weaponEffectSummary, effectiveCrit, weaponDamage,
  WEAPON_MOD_BY_ID, WEAPON_CURSE_BY_ID, PROTECTION_MOD_BY_ID, PROTECTION_CURSE_BY_ID,
  ACCESSORY_MOD_BY_ID, ACCESSORY_CURSE_BY_ID, CURSE_PRICE,
  type ConfiguredItem, type ModElement,
} from "@/lib/ordem/modifications";
import {
  RITUALS, RITUAL_COST, ELEMENT_LABEL_PT, ELEMENT_COLOR_UI, maxRitualCircle,
  type RitualCircle,
} from "@/lib/ordem/rituals";
import type { InsanityData, Pool } from "./sheet-types";

export const DEGREES: TrainDegree[] = ["destreinado", "treinado", "veterano", "expert"];
const DEGREE_LETTER: Record<TrainDegree, string> = { destreinado: "D", treinado: "T", veterano: "V", expert: "E" };
const ELEMENTS: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];
const ROMAN = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

// Condições de combate e estado do livro de regras. São marcadores: não mudam
// número nenhum sozinhos, só lembram a mesa do que está valendo.
export const ORDEM_CONDITIONS = [
  "Abalado", "Agarrado", "Apavorado", "Atordoado", "Caído", "Cego", "Confuso",
  "Debilitado", "Desprevenido", "Doente", "Em Chamas", "Enredado", "Envenenado",
  "Esmorecido", "Exausto", "Fascinado", "Fraco", "Frustrado", "Imóvel",
  "Inconsciente", "Indefeso", "Lento", "Ofuscado", "Paralisado", "Pasmo",
  "Petrificado", "Provocado", "Sangrando", "Sobrecarregado", "Surdo",
  "Surpreendido", "Vulnerável",
];
const SEVERE = new Set(["Inconsciente", "Indefeso", "Paralisado", "Petrificado", "Apavorado", "Atordoado", "Sangrando", "Em Chamas", "Envenenado"]);

/** Bolinha do grau de treinamento. Com `onClick` vira botão (modo Editar). */
export function DegreeDot({ degree, onClick, small }: { degree: TrainDegree; onClick?: () => void; small?: boolean }) {
  const cls = cx("ox-degree", small && "ox-degree--sm");
  if (!onClick) return <span className={cls} data-degree={degree} title={TRAIN_LABEL[degree]}>{DEGREE_LETTER[degree]}</span>;
  return (
    <button type="button" className={cx(cls, "ox-degree--btn")} data-degree={degree} title={TRAIN_LABEL[degree]} aria-label={`Grau: ${TRAIN_LABEL[degree]}. Toque para mudar.`} onClick={onClick}>
      {DEGREE_LETTER[degree]}
    </button>
  );
}

export function DegreeLegend() {
  return (
    <div className="k-row ox-legend">
      {DEGREES.map((d) => <span key={d} className="k-row k-small"><DegreeDot degree={d} small />{TRAIN_LABEL[d]}</span>)}
    </div>
  );
}

/** Perícias só para leitura: treinadas em destaque. */
export function SkillRead({ skills }: { skills: Record<string, TrainDegree> }) {
  return (
    <div className="ox-skillgrid">
      {SKILLS.map((s) => {
        const degree = skills[s.id] ?? "destreinado";
        return (
          <div key={s.id} className="ox-skill" data-trained={degree !== "destreinado" ? "" : undefined}>
            <DegreeDot degree={degree} />
            <span className="ox-skill__name">{s.name}</span>
            <span className="ox-skill__attr">{ATTR_ABBR[s.attr]}</span>
          </div>
        );
      })}
    </div>
  );
}

export function IdentityRead({ background }: { background: Record<string, string | undefined> }) {
  const rows: [string, string | undefined][] = [
    ["Aparência", background.appearance], ["Personalidade", background.personality],
    ["História", background.history], ["Objetivo", background.objective],
  ];
  return (
    <div className="ox-identity">
      {rows.filter(([, v]) => v).map(([k, v]) => (
        <div key={k} className="k-stack" style={{ "--k-gap": "4px" } as React.CSSProperties}>
          <span className="k-eyebrow">{k}</span>
          <p className="k-text ox-pre">{v}</p>
        </div>
      ))}
    </div>
  );
}

// ─── Equipamento ──────────────────────────────────────────────────────────────

function ModTags({ mods, curses, modMap, curseMap }: {
  mods: string[]; curses: string[];
  modMap: Record<string, { name: string }>;
  curseMap: Record<string, { name: string; element: string }>;
}) {
  if (mods.length === 0 && curses.length === 0) return null;
  return (
    <div className="k-row" style={{ "--k-gap": "4px" } as React.CSSProperties}>
      {mods.map((id) => modMap[id] && <Badge key={id}>{modMap[id].name}</Badge>)}
      {curses.map((id) => curseMap[id] && (
        <span key={id} title={curseMap[id].element} className="k-badge ox-curse" style={{ "--ox-el": ELEMENT_COLOR_UI[curseMap[id].element.toLowerCase() as Element] } as React.CSSProperties}>
          <Skull aria-hidden />{curseMap[id].name}
        </span>
      ))}
    </div>
  );
}

function CatBadge({ base, eff }: { base: number; eff: number }) {
  if (eff === base) return null;
  return <Badge tone="gold">Cat. {ROMAN[eff] ?? eff}</Badge>;
}

export function WeaponCard({ item, onRollDamage, onAttack }: { item: ConfiguredItem; onRollDamage?: (expr: string, label: string) => void; onAttack?: (item: ConfiguredItem) => void }) {
  const w = WEAPON_BY_ID[item.id]; if (!w) return null;
  const eff = weaponEffectSummary(w, item.mods, item.curses);
  const cat = configuredCategory(w.category, item);
  const crit = effectiveCrit(w.crit, eff.threatBonus, eff.critMultBonus);
  const dmg = weaponDamage(w, item.mods, item.curses);
  const atk = eff.attackBonus ? ` · atq +${eff.attackBonus}` : "";
  return (
    <div className="ox-gear">
      <div className="k-row k-row--between">
        <h4 className="k-h3">{w.name}</h4>
        <CatBadge base={w.category} eff={cat} />
      </div>
      <p className="k-small">
        {dmg.expr}{w.damage.includes("/") ? ` (base ${w.damage})` : ""} · {DAMAGE_TYPE_LABEL[w.type]} · crít {crit}{w.range ? ` · ${w.range}` : ""}{atk}
      </p>
      <ModTags mods={item.mods} curses={item.curses} modMap={WEAPON_MOD_BY_ID} curseMap={WEAPON_CURSE_BY_ID} />
      {eff.notes.length > 0 && (
        <ul className="ox-notes">{eff.notes.map((n, i) => <li key={i} className="k-small">{n}</li>)}</ul>
      )}
      {(onAttack || onRollDamage) && (
        <div className="k-row ox-gear__acts">
          {onAttack && <Button size="sm" variant="primary" title={w.kind === "corpo" ? "Luta + bônus da arma" : "Pontaria + bônus da arma"} onClick={() => onAttack(item)}>Atacar{eff.attackBonus ? ` +${eff.attackBonus}` : ""}</Button>}
          {onRollDamage && <Button size="sm" title={dmg.expr} onClick={() => onRollDamage(dmg.expr, w.name)}>Dano</Button>}
          {onRollDamage && <Button size="sm" title={dmg.critExpr} onClick={() => onRollDamage(dmg.critExpr, `${w.name} (crítico ×${dmg.critMult})`)}>Crítico ×{dmg.critMult}</Button>}
        </div>
      )}
    </div>
  );
}

export function ProtectionCard({ item }: { item: ConfiguredItem }) {
  const p = PROTECTION_BY_ID[item.id]; if (!p) return null;
  const cat = configuredCategory(p.category, item);
  const defBonus = item.mods.includes("reforcada") ? 2 : 0;
  return (
    <div className="ox-gear">
      <div className="k-row k-row--between">
        <h4 className="k-h3">{p.name}</h4>
        <CatBadge base={p.category} eff={cat} />
      </div>
      <p className="k-small">Defesa +{p.defense + defBonus}{p.note ? ` · ${p.note}` : ""}</p>
      <ModTags mods={item.mods} curses={item.curses} modMap={PROTECTION_MOD_BY_ID} curseMap={PROTECTION_CURSE_BY_ID} />
    </div>
  );
}

export function GeneralCard({ item }: { item: ConfiguredItem }) {
  const g = GENERAL_BY_ID[item.id]; if (!g) return null;
  const cat = configuredCategory(g.category, item);
  return (
    <div className="ox-gear">
      <div className="k-row k-row--between">
        <h4 className="k-h3">{g.name}</h4>
        <CatBadge base={g.category} eff={cat} />
      </div>
      <p className="k-small">{g.desc}</p>
      {isAccessory(g) && <ModTags mods={item.mods} curses={item.curses} modMap={ACCESSORY_MOD_BY_ID} curseMap={ACCESSORY_CURSE_BY_ID} />}
    </div>
  );
}

/** Lista o preço de cada elemento presente nos itens amaldiçoados. */
export function CursePricePanel({ weapons, protections, generals }: { weapons: ConfiguredItem[]; protections: ConfiguredItem[]; generals: ConfiguredItem[] }) {
  const elements = new Set<ModElement>();
  for (const c of weapons) for (const id of c.curses) { const x = WEAPON_CURSE_BY_ID[id]; if (x) elements.add(x.element); }
  for (const c of protections) for (const id of c.curses) { const x = PROTECTION_CURSE_BY_ID[id]; if (x) elements.add(x.element); }
  for (const c of generals) for (const id of c.curses) { const x = ACCESSORY_CURSE_BY_ID[id]; if (x) elements.add(x.element); }
  if (elements.size === 0) return null;
  return (
    <Note tone="bad">
      <b>Preço da maldição</b>
      <ul className="ox-notes">
        {[...elements].map((el) => <li key={el}>{CURSE_PRICE[el]}</li>)}
      </ul>
    </Note>
  );
}

// ─── Rituais ──────────────────────────────────────────────────────────────────

/**
 * Rituais conhecidos, por elemento. Com `pe`, mostra se o custo cabe nos PE
 * atuais (modo Jogar); sem ele, só descreve (modo Resumo).
 */
export function RitualBook({ ids, nex, pe }: { ids: string[]; nex: number; pe?: Pool }) {
  const [openEl, setOpenEl] = useState<Element | null>(null);
  const [openRitual, setOpenRitual] = useState<string | null>(null);
  const known = RITUALS.filter((r) => ids.includes(r.id));
  const groups = ELEMENTS.map((el) => ({ el, list: known.filter((r) => r.element === el) })).filter((g) => g.list.length > 0);
  const maxCircle = maxRitualCircle(nex);

  if (known.length === 0) return null;
  return (
    <div className="k-stack">
      <p className="k-small">
        {maxCircle ? `Alcance atual: até o ${maxCircle}º círculo.` : ""}{pe ? ` PE disponíveis: ${pe.cur} de ${pe.max}.` : ""}
      </p>
      {groups.map(({ el, list }) => {
        const open = openEl === el;
        return (
          <div key={el} className="ox-elgroup" style={{ "--ox-el": ELEMENT_COLOR_UI[el] } as React.CSSProperties}>
            <button type="button" className="ox-elgroup__head" aria-expanded={open} onClick={() => setOpenEl(open ? null : el)}>
              <span>{ELEMENT_LABEL_PT[el]} <span className="k-small">({list.length})</span></span>
              <ChevronDown aria-hidden />
            </button>
            {open && (
              <ul className="ox-rituals">
                {list.map((r) => {
                  const cost = RITUAL_COST[r.circle as RitualCircle];
                  const afford = !pe || pe.cur >= cost;
                  const isOpen = openRitual === r.id;
                  return (
                    <li key={r.id} className="ox-ritual">
                      <button type="button" className="ox-ritual__head" aria-expanded={isOpen} onClick={() => setOpenRitual(isOpen ? null : r.id)}>
                        <span className="ox-ritual__name">{r.name}<span className="k-small"> · {r.circle}º círculo</span></span>
                        <Badge tone={afford ? "accent" : "bad"}>{cost} PE</Badge>
                      </button>
                      {isOpen && (
                        <div className="k-stack ox-ritual__body">
                          <div className="k-row" style={{ "--k-gap": "4px" } as React.CSSProperties}>
                            {[r.execution, r.range, r.duration].map((v, i) => <Badge key={i}>{v}</Badge>)}
                            {r.target && <Badge>Alvo: {r.target}</Badge>}
                            {r.resistance && <Badge tone="gold">{r.resistance}</Badge>}
                          </div>
                          <p className="k-text">{r.description}</p>
                          {r.upgrade && <p className="k-small ox-upgrade"><ArrowUp aria-hidden />{r.upgrade}</p>}
                          {!afford && pe && <p className="k-small ox-warn">PE insuficiente: faltam {cost - pe.cur}.</p>}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Condições e insanidade ───────────────────────────────────────────────────

const SANITY_TONE: Record<SanityStatus, "good" | "gold" | "bad"> = {
  estavel: "good", perturbado: "gold", enlouquecendo: "bad", insano: "bad",
};

/**
 * Sem `onConditions`/`onInsanity` o painel é só leitura. O estado mora em
 * SheetClient para sobreviver à troca de aba (remontar leria a ficha velha).
 */
export function StatusPanel({ conditions, insanity, sanStatus, onConditions, onInsanity }: {
  conditions: string[];
  insanity: InsanityData;
  sanStatus: SanityStatus;
  onConditions?: (v: string[]) => void;
  onInsanity?: (v: InsanityData) => void;
}) {
  const [picking, setPicking] = useState(false);
  const readOnly = !onConditions || !onInsanity;

  const addTrauma = (text: string) => {
    const t = text.trim();
    if (!t || insanity.traumas.includes(t)) return;
    onInsanity?.({ ...insanity, traumas: [...insanity.traumas, t] });
  };

  return (
    <div className="k-stack">
      <div className="k-row">
        <span className="k-eyebrow">Estado mental</span>
        <Badge tone={SANITY_TONE[sanStatus]}>{SANITY_STATUS_LABEL[sanStatus]}</Badge>
      </div>

      <div className="k-row k-row--between">
        <h3 className="k-h3">Condições</h3>
        {!readOnly && (
          <Button size="sm" variant="ghost" icon={<Plus />} aria-expanded={picking} onClick={() => setPicking((v) => !v)}>Marcar condição</Button>
        )}
      </div>
      {picking && !readOnly && (
        <div className="ox-condpick" role="group" aria-label="Condições disponíveis">
          {ORDEM_CONDITIONS.filter((c) => !conditions.includes(c)).map((c) => (
            <Chip key={c} on={false} onClick={() => { onConditions!([...conditions, c]); setPicking(false); }}>{c}</Chip>
          ))}
        </div>
      )}
      {conditions.length === 0 ? (
        <p className="k-small">Nenhuma condição ativa.</p>
      ) : (
        <div className="k-row" style={{ "--k-gap": "6px" } as React.CSSProperties}>
          {conditions.map((c) => readOnly ? (
            <Badge key={c} tone={SEVERE.has(c) ? "bad" : "neutral"}>{c}</Badge>
          ) : (
            <button key={c} type="button" className="ox-cond" data-severe={SEVERE.has(c) ? "" : undefined} aria-label={`Tirar a condição ${c}`} title="Toque para tirar" onClick={() => onConditions!(conditions.filter((x) => x !== c))}>
              {c}<X aria-hidden />
            </button>
          ))}
        </div>
      )}

      <div className="k-row k-row--between">
        <h3 className="k-h3">Efeitos de insanidade</h3>
        {!readOnly && (
          <Button size="sm" variant="ghost" icon={<Dices />} title="Sorteia um efeito de insanidade e anota na ficha" onClick={() => addTrauma(rollInsanity().effect)}>Sortear (1d20)</Button>
        )}
      </div>
      {insanity.traumas.length === 0 ? (
        <p className="k-small">Nenhum efeito registrado.</p>
      ) : (
        <ul className="k-list">
          {insanity.traumas.map((t, i) => (
            <li key={i} className="k-list__item">
              <span className="k-text">{t}</span>
              {!readOnly && (
                <IconButton label="Apagar este efeito" size="sm" onClick={() => onInsanity!({ ...insanity, traumas: insanity.traumas.filter((_, j) => j !== i) })}><X /></IconButton>
              )}
            </li>
          ))}
        </ul>
      )}
      {!readOnly && (
        <Textarea rows={2} aria-label="Transtornos, gatilhos e manias" placeholder="Transtornos, gatilhos, manias persistentes…" value={insanity.notes} onChange={(e) => onInsanity!({ ...insanity, notes: e.target.value })} />
      )}
      {readOnly && insanity.notes && <p className="k-text ox-pre">{insanity.notes}</p>}
    </div>
  );
}

