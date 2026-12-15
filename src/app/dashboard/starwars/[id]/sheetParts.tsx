"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { SKILL_GRADE_LABEL, type SkillGrade } from "@/lib/starwars/data";
import { getAbilitiesGroupedByLevel, getAvailableAbilities } from "@/lib/starwars/powers/registry";
import type { ClassAbility, ClassMilestone } from "@/lib/starwars/powers/types";
import { POOL_CLASS_IDS } from "@/lib/starwars/leveling";
import { ITEMS, ITEM_BY_ID, CATEGORY_LABEL, CATEGORY_ORDER, type ItemCategory, type StarWarsItem } from "@/lib/starwars/items";
import { Badge, Button, IconButton, Input, Meter, Select } from "@/components/kit";
import "./ficha.css";

// ─── Tipos que as visões da ficha compartilham ───────────────────────────────

export type EquipmentItem = { id: string; name: string; qty: number; itemId?: string; equipped?: boolean };
export type ClassPower = { level: number; name: string; classId?: string };
export type VitalField = "pv" | "pe" | "pp";

export interface StarWarsSheetData {
  id: string; species: string | null; planet: string | null; planetSkillChoice: string | null; path: string | null;
  classes: string; level: number; xp: number;
  agi: number; int: number; forca: number; vig: number; pre: number; sen: number;
  pvMax: number; pvClassSum: number; pvLevelGain: number; pvCurrent: number; pvTemp: number;
  peMax: number; peCurrent: number; peTemp: number;
  ppMax: number; ppCurrent: number; ppTemp: number;
  sabreForm: string | null;
  skills: string | null; classPowers: string | null; generalPowers: string | null;
  conditions: string | null; equipment: string | null;
  background: string | null; notes: string | null;
  unlockedProphecies: string;
}

export interface VitalsNow { pvCur: number; peCur: number; ppCur: number; pvTemp: number; peTemp: number; ppTemp: number }

/**
 * Resolve as habilidades realmente aprendidas: quando um nível de classe oferece
 * mais de uma opção, mostra só a que está registrada em classPowers (escolhida
 * na criação ou na subida de nível). Fichas antigas sem registro mostram todas
 * as opções daquele nível, para não esconder informação de personagens já criados.
 */
export function resolveClassAbilities(classId: string, lvl: number, classPowers: ClassPower[]): ClassAbility[] {
  // Classes de Pool: `classPowers[].level` é o nível do PERSONAGEM no momento da escolha, não o
  // tier da habilidade (uma do pool 1 pode ter sido escolhida no nível 3) — então casa só por
  // nome, contra tudo que já abriu (getAvailableAbilities já é cumulativo).
  if (POOL_CLASS_IDS.has(classId)) {
    const pickedNames = new Set(classPowers.filter((p) => p.classId === classId).map((p) => p.name));
    return getAvailableAbilities(classId, lvl).filter((a) => pickedNames.has(a.name));
  }
  const groups = getAbilitiesGroupedByLevel(classId, lvl);
  const result: ClassAbility[] = [];
  for (const { level, abilities } of groups) {
    if (abilities.length === 1) { result.push(abilities[0]); continue; }
    const chosen = classPowers.find((p) => p.classId === classId && p.level === level);
    const match = chosen ? abilities.find((a) => a.name === chosen.name) : undefined;
    result.push(...(match ? [match] : abilities));
  }
  return result;
}

// Habilidades de Forma de Sabre: mesmo cálculo do golpe cru (6d6 × atributo + perícia Sabres de
// Luz), mas o resultado final é o dobro — Formas são estritamente mais fortes que o golpe cru.
export function isSabreForm(a: ClassAbility | ClassMilestone): boolean {
  return a.weaponDamage === "sabre" && !!a.formTag;
}

export const GRADE_LETTER: Record<SkillGrade, string> = {
  inexperiente: "·", iniciante: "I", treinado: "T", expert: "E", veterano: "V", mestre: "M",
};

/** Letra do grau da perícia; vira botão quando recebe `onClick` (modo Editar). */
export function GradeDot({ grade, onClick }: { grade: SkillGrade; onClick?: () => void }) {
  const props = { className: "sws-grade", "data-grade": grade, title: SKILL_GRADE_LABEL[grade] };
  if (!onClick) return <span {...props} aria-label={`Grau: ${SKILL_GRADE_LABEL[grade]}`}>{GRADE_LETTER[grade]}</span>;
  return <button type="button" onClick={onClick} {...props} aria-label={`Grau atual: ${SKILL_GRADE_LABEL[grade]}. Avançar o grau.`}>{GRADE_LETTER[grade]}</button>;
}

/** Etiquetas de custo e efeito de uma habilidade. */
export function AbilityTags({ a }: { a: ClassAbility | ClassMilestone }) {
  return (
    <div className="sws-tags">
      <Badge tone="accent">{a.peCost} PE</Badge>
      {a.weaponDamage === "sabre" && (
        <Badge tone="bad">{isSabreForm(a) ? "Sabre ×2" : "Sabre"}: 6d6 × atributo (AGI/FOR/SEN) + Sabres de Luz</Badge>
      )}
      {a.damageDice && (
        <Badge tone="bad">{a.heal ? "Cura" : a.healOrDamage ? "Cura ou dano" : "Dano"} {a.damageDice}{!a.heal ? " + metade do grau" : ""}</Badge>
      )}
      {a.dt !== undefined && (
        <Badge tone="gold">{a.skillId ? `${SKILL_BY_ID[a.skillId]?.name} · ` : ""}DT {a.dt}</Badge>
      )}
    </div>
  );
}

// ─── Vitais ──────────────────────────────────────────────────────────────────

/**
 * Um recurso (PV, PE ou PP). Sem `onDelta` é só leitura (modo Ficha).
 * `onDelta` recebe a VARIAÇÃO; `onTemp` recebe o valor ABSOLUTO do temporário.
 */
export function VitalControl({ label, tone, cur, max, temp, onDelta, onTemp, note }: {
  label: string; tone: "auto" | "mana" | "warn"; cur: number; max: number; temp: number;
  onDelta?: (d: number) => void; onTemp?: (v: number) => void; note?: string;
}) {
  return (
    <div className="sws-vital">
      <div className="sws-vital__top">
        <span className="sws-vital__label">{label}</span>
        {note && <span className="sws-vital__note">{note}</span>}
      </div>
      <div className="sws-vital__num">
        <b className="k-num">{cur}</b>
        <span>/ {max}</span>
        {temp > 0 && <span className="sws-vital__temp">+{temp} temp.</span>}
      </div>
      <Meter value={cur} max={Math.max(1, max)} tone={tone} />
      {onDelta && (
        <div className="sws-vital__btns" role="group" aria-label={`Ajustar ${label}`}>
          <Button size="sm" onClick={() => onDelta(-5)} aria-label={`Tirar 5 de ${label}`}>−5</Button>
          <Button size="sm" onClick={() => onDelta(-1)} aria-label={`Tirar 1 de ${label}`}>−1</Button>
          <Button size="sm" onClick={() => onDelta(1)} aria-label={`Somar 1 em ${label}`}>+1</Button>
          <Button size="sm" onClick={() => onDelta(5)} aria-label={`Somar 5 em ${label}`}>+5</Button>
        </div>
      )}
      {onTemp && (
        <div className="sws-vital__temprow">
          <span>Temporário</span>
          <IconButton size="sm" label={`Menos temporário de ${label}`} onClick={() => onTemp(Math.max(0, temp - 1))}><Minus /></IconButton>
          <b className="k-num">{temp}</b>
          <IconButton size="sm" label={`Mais temporário de ${label}`} onClick={() => onTemp(temp + 1)}><Plus /></IconButton>
        </div>
      )}
    </div>
  );
}

// ─── Inventário ──────────────────────────────────────────────────────────────

const ATTR_TEST_LABEL: Record<NonNullable<StarWarsItem["testAttr"]>, string> = {
  agi: "AGI", forca: "FOR", vig: "VIG", sen: "SEN", misto: "maior entre AGI/FOR/SEN",
};

function itemStatLines(item: StarWarsItem): string[] {
  const lines: string[] = [];
  if (item.testAttr && item.skill) lines.push(`Teste: ${ATTR_TEST_LABEL[item.testAttr]} + ${SKILL_BY_ID[item.skill]?.name ?? item.skill}`);
  if (item.damage) lines.push(`Dano: ${item.damage}${item.damageType ? ` · ${item.damageType}` : ""}`);
  if (item.range) lines.push(`Alcance: ${item.range}`);
  if (item.defenseBonus !== undefined) lines.push(`Defesa +${item.defenseBonus}${item.agiPenalty ? ` · Penalidade de AGI ${item.agiPenalty}` : ""}`);
  return lines;
}

/** Item que o personagem carrega. Sem callbacks é só leitura. */
export function OwnedItem({ entry, onEquip, onQty, onRemove }: {
  entry: EquipmentItem;
  onEquip?: (id: string) => void;
  onQty?: (id: string, qty: number) => void;
  onRemove?: (id: string) => void;
}) {
  const item = entry.itemId ? ITEM_BY_ID[entry.itemId] : undefined;
  return (
    <div className="sws-item" data-equipped={!!entry.equipped}>
      <div className="k-row k-row--between">
        <strong className="sws-item__name">{entry.name}{entry.qty > 1 ? ` ×${entry.qty}` : ""}</strong>
        {entry.equipped && <Badge tone="accent">Equipado</Badge>}
      </div>
      {item?.category && <span className="k-small">{CATEGORY_LABEL[item.category]}{item.rarity ? ` · ${item.rarity}` : ""}</span>}
      {item && itemStatLines(item).map((l) => <span key={l} className="k-small" style={{ color: "var(--text-muted)" }}>{l}</span>)}
      {item?.special && <span className="k-small"><em>{item.special}</em></span>}
      {(onEquip || onQty || onRemove) && (
        <div className="k-row" style={{ marginTop: "var(--sp-2)" }}>
          {onEquip && item && (
            <Button size="sm" aria-pressed={!!entry.equipped} onClick={() => onEquip(entry.id)}>{entry.equipped ? "Guardar" : "Equipar"}</Button>
          )}
          {onQty && (
            <span className="k-row" style={{ "--k-gap": "var(--sp-1)" } as React.CSSProperties}>
              <IconButton size="sm" label={`Diminuir quantidade de ${entry.name}`} disabled={entry.qty <= 1} onClick={() => onQty(entry.id, entry.qty - 1)}><Minus /></IconButton>
              <b className="k-num" style={{ minWidth: 20, textAlign: "center" }}>{entry.qty}</b>
              <IconButton size="sm" label={`Aumentar quantidade de ${entry.name}`} onClick={() => onQty(entry.id, entry.qty + 1)}><Plus /></IconButton>
            </span>
          )}
          {onRemove && <Button size="sm" variant="ghost" onClick={() => onRemove(entry.id)}>Descartar</Button>}
        </div>
      )}
    </div>
  );
}

/** Busca no catálogo de itens e adiciona ao inventário. */
export function ItemCatalog({ onAdd }: { onAdd: (itemId: string) => void }) {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<ItemCategory | "todos">("todos");
  const filtered = ITEMS.filter((it) => {
    if (cat !== "todos" && it.category !== cat) return false;
    if (search && !it.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
  return (
    <div className="k-stack">
      <div className="k-row">
        <Input type="search" aria-label="Buscar no catálogo" placeholder="Buscar no catálogo…" value={search} onChange={(e) => setSearch(e.target.value)} style={{ flex: "1 1 180px" }} />
        <Select aria-label="Categoria" value={cat} onChange={(e) => setCat(e.target.value as ItemCategory | "todos")} style={{ flex: "0 1 200px" }}>
          <option value="todos">Todas as categorias</option>
          {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </Select>
      </div>
      <div className="k-list sws-scroll">
        {filtered.map((it) => (
          <div key={it.id} className="k-list__item">
            <div style={{ minWidth: 0 }}>
              <strong>{it.name}</strong> <span className="k-small">· {CATEGORY_LABEL[it.category]}</span>
              <div className="k-small sws-clip">
                {it.damage ? `${it.damage}${it.damageType ? ` · ${it.damageType}` : ""}` : it.defenseBonus !== undefined ? `Defesa +${it.defenseBonus}` : it.description}
              </div>
            </div>
            <IconButton label={`Pôr ${it.name} no inventário`} onClick={() => onAdd(it.id)}><Plus /></IconButton>
          </div>
        ))}
        {filtered.length === 0 && <div className="k-list__item"><span className="k-small">Nada com esse nome no catálogo.</span></div>}
      </div>
    </div>
  );
}
