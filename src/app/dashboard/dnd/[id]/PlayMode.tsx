"use client";

// ─── 5ª Edição — modo Jogar ──────────────────────────────────────────────────
// Mesa do jogador: vitais e condições no alto, o que o personagem faz numa
// coluna de abas (combate, perícias, magias, mochila) e a mesa (dados,
// histórico, descanso, moedas) sempre à vista ao lado.

import React, { useState, useRef } from "react";
import { Backpack, Bed, Check, Coffee, Dices, Moon, Minus, Plus, RotateCcw, Skull, Sparkles, Swords, Target, Trash2, Zap } from "lucide-react";
import { ABILITY_LABELS } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import { ALL_PHB_ITEMS, WEAPONS } from "@/lib/dnd/items";
import { proficiencyBonus } from "@/lib/dnd/leveling";
import { activateOnKey } from "@/lib/a11y";
import type { AbilityKey } from "@/lib/dnd/races";
import type { SpellcastingConfig } from "@/lib/dnd/spellcasting";
import { SpellbookPanel } from "@/components/dashboard/SpellbookPanel";
import { RollToast } from "@/components/three/DiceRollFx";
import { VitalBar } from "@/components/play/VitalBar";
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { rollDie } from "@/components/dice/DieSvg";
import { Badge, Button, Chip, Dialog, Empty, Field, IconButton, Note, Orb, Panel, Stat, Tabs } from "@/components/kit";
import type { RollOutcome } from "@/lib/dice/expression";
import { summarizeOutcome } from "@/lib/items/custom";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { CurrencyBox } from "./CurrencyBox";
import { ItemPicker } from "./ItemPicker";
import { ABILITIES, ABILITY_SHORT, CONDITIONS, DiceType, RollEntry, SKILL_MAP, SheetRow, SlotState, mod, signed } from "./sheetShared";

type Coin = "cp" | "sp" | "ep" | "gp" | "pp";
type Aba = "combate" | "pericias" | "magias" | "mochila";

interface PlayProps {
  characterId: string;
  sheet: SheetRow;
  scores: Record<AbilityKey, number>;
  cls: ReturnType<typeof CLASSES.find>;
  bg: ReturnType<typeof BACKGROUNDS.find>;
  proficientSaves: string[];
  proficientSkills: Set<string>;
  expertiseSkills: Set<string>;
  isCaster: boolean;
  spellConfig: SpellcastingConfig | null;
  maxSlots: Record<string, number>;
  spells: SheetRow["spells"];        setSpells: (v: SheetRow["spells"]) => void;
  spellAbility: string;              setSpellAbility: (v: string) => void;
  hpCurrent: number;    setHpCurrent: (v: number) => void;
  hpTemp: number;       setHpTemp: (v: number) => void;
  hitDiceUsed: number;  setHitDiceUsed: (v: number) => void;
  dsSuccess: number;    setDsSuccess: (v: number) => void;
  dsFailure: number;    setDsFailure: (v: number) => void;
  inspiration: boolean; setInspiration: (v: boolean) => void;
  conditions: string[]; setConditions: (v: string[]) => void;
  slotsUsed: SlotState; setSlotsUsed: (v: SlotState) => void;
  gp: number; setGp: (v: number) => void;
  cp: number; setCp: (v: number) => void;
  sp: number; setSp: (v: number) => void;
  ep: number; setEp: (v: number) => void;
  pp: number; setPp: (v: number) => void;
  equipment: SheetRow["equipment"]; setEquipment: (v: SheetRow["equipment"]) => void;
  patchSheet: (data: Record<string, unknown>) => Promise<void>;
  customItems: unknown;
}

export function PlayMode({
  characterId, sheet, scores, cls, proficientSkills, expertiseSkills,
  isCaster, spellConfig, maxSlots,
  spells, setSpells, spellAbility, setSpellAbility,
  hpCurrent, setHpCurrent, hpTemp, setHpTemp,
  hitDiceUsed, setHitDiceUsed, dsSuccess, setDsSuccess, dsFailure, setDsFailure,
  inspiration, setInspiration, conditions, setConditions,
  slotsUsed, setSlotsUsed,
  gp, setGp, cp, setCp, sp, setSp, ep, setEp, pp, setPp,
  equipment, setEquipment, patchSheet, customItems,
}: PlayProps) {
  const [rollHistory, setRollHistory] = useState<RollEntry[]>([]);
  // Rolagem disparada fora do painel de dados (perícias, ataques, saves) →
  // alimenta o toast 3D flutuante.
  const [fxRoll, setFxRoll] = useState<RollEntry | null>(null);
  const rollId = useRef(0);

  const [confirmRestore, setConfirmRestore] = useState(false);

  // Restaura a ficha por completo: PV no máximo, dados de vida, espaços de
  // magia e testes contra a morte zerados.
  function restoreSheet() {
    setHpCurrent(sheet.hpMax);
    setHitDiceUsed(0);
    setDsSuccess(0);
    setDsFailure(0);
    setSlotsUsed({});
    setConfirmRestore(false);
    patchSheet({
      hpCurrent: sheet.hpMax,
      hitDiceUsed: 0,
      deathSavesSuccess: 0,
      deathSavesFailure: 0,
      spellSlotsUsed: {},
    });
  }

  // Rest state
  const [restMode, setRestMode] = useState<"none" | "short" | "confirm-long">("none");
  const [restHitDice, setRestHitDice] = useState(1);

  const [aba, setAba] = useState<Aba>("combate");
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [addingItem, setAddingItem] = useState(false);

  // Inventory expansion + per-item attack attribute + quick actions
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [itemAtkAttr, setItemAtkAttr] = useState<Record<string, AbilityKey>>({});
  const [quickActionItemIds, setQuickActionItemIds] = useState<Set<string>>(new Set());

  const PROF_BONUS = proficiencyBonus(sheet.level);
  const hitDie = parseInt((sheet.hitDice ?? "d8").replace(/\d*d/, "")) || 8;
  const totalHitDice = sheet.level;
  const availableHitDice = totalHitDice - hitDiceUsed;
  const isDying = hpCurrent <= 0;
  const conMod = mod(scores.con);

  const strMod = mod(scores.str);
  const dexMod = mod(scores.dex);

  const spellAbilityMap: Record<string, AbilityKey> = {
    "Carisma": "cha", "Sabedoria": "wis", "Inteligência": "int",
  };
  // Atributo escolhido pelo jogador (persistido na ficha) > padrão da classe
  const spellAbilityKey: AbilityKey = spellAbilityMap[spellAbility] ?? "int";
  const spellAttackBonus = isCaster ? mod(scores[spellAbilityKey]) + PROF_BONUS : 0;
  const spellSaveDC = isCaster ? 8 + PROF_BONUS + mod(scores[spellAbilityKey]) : 0;

  // Weapon attacks from equipped items
  const weaponAttacks = equipment
    .filter((e) => e.equipped)
    .flatMap((e) => {
      const w = WEAPONS.find((w) => w.name.toLowerCase() === e.itemName.toLowerCase());
      if (!w) return [];
      const atkMod = w.finesse
        ? Math.max(strMod, dexMod) + PROF_BONUS
        : w.ranged
          ? dexMod + PROF_BONUS
          : strMod + PROF_BONUS;
      const dmgMod = w.finesse
        ? Math.max(strMod, dexMod)
        : w.ranged ? dexMod : strMod;
      return [{ id: e.id, name: e.itemName, w, atkMod, dmgMod }];
    });

  // Currency setters map
  const currencySetters: Record<string, [number, (v: number) => void]> = {
    cp: [cp, setCp], sp: [sp, setSp], ep: [ep, setEp], gp: [gp, setGp], pp: [pp, setPp],
  };

  // ── Dice ──────────────────────────────────────────────────────────────────
  /** Rolagens disparadas pela ficha: perícias, ataques, saves e dano. */
  function doRoll(label: string, die: DiceType, count: number, bonus: number) {
    const rolls = Array.from({ length: count }, () => rollDie(die));
    const total = rolls.reduce((a, b) => a + b, 0) + bonus;
    const entry: RollEntry = {
      id: ++rollId.current, label, dice: die, count, modifier: bonus, rolls, total,
      isCrit: die === 20 && rolls[0] === 20,
      isFumble: die === 20 && rolls[0] === 1,
    };
    setRollHistory((prev) => [entry, ...prev].slice(0, 5));
    return entry;
  }

  function rollItem(o: RollOutcome, label: string) {
    const s = summarizeOutcome(o);
    const entry: RollEntry = { id: ++rollId.current, label, dice: s.sides as DiceType, count: s.count, modifier: s.bonus, rolls: s.dice, total: o.total };
    setRollHistory((prev) => [entry, ...prev].slice(0, 5));
    setFxRoll(entry);
  }

  function quickRoll(label: string, bonus: number) {
    setFxRoll(doRoll(label, 20, 1, bonus));
  }

  function rollWeaponDamage(name: string, damage: string, dmgMod: number) {
    const [countStr, sidesStr] = damage.split("d");
    if (!sidesStr) {
      // flat damage (e.g. "1")
      const total = parseInt(damage) + dmgMod;
      const entry: RollEntry = { id: ++rollId.current, label: `${name} — Dano`, dice: parseInt(damage), count: 1, modifier: dmgMod, rolls: [parseInt(damage)], total };
        setRollHistory((prev) => [entry, ...prev].slice(0, 12));
      return;
    }
    const dieCount = parseInt(countStr) || 1;
    const dieSides = parseInt(sidesStr) as DiceType;
    setFxRoll(doRoll(`${name} — Dano`, dieSides, dieCount, dmgMod));
  }

  // ── HP ────────────────────────────────────────────────────────────────────
  function applyDamage(amount: number) {
    let remaining = amount;
    let newTemp = hpTemp;
    if (newTemp > 0) {
      const absorbed = Math.min(newTemp, remaining);
      newTemp -= absorbed;
      remaining -= absorbed;
      setHpTemp(newTemp);
      patchSheet({ hpTemp: newTemp });
    }
    const newHp = Math.max(0, hpCurrent - remaining);
    setHpCurrent(newHp);
    patchSheet({ hpCurrent: newHp });
    if (newHp === 0) {
      setDsSuccess(0); setDsFailure(0);
      patchSheet({ deathSavesSuccess: 0, deathSavesFailure: 0 });
    }
  }

  function applyHeal(amount: number) {
    const newHp = Math.min(sheet.hpMax, hpCurrent + amount);
    setHpCurrent(newHp);
    patchSheet({ hpCurrent: newHp });
    if (newHp > 0) { setDsSuccess(0); setDsFailure(0); patchSheet({ deathSavesSuccess: 0, deathSavesFailure: 0 }); }
  }

  function rollDeathSave() {
    // Usa o MESMO resultado exibido (antes rolava dois números distintos).
    const entry = doRoll("Resistência à Morte", 20, 1, 0);
    setFxRoll(entry);
    const roll = entry.rolls[0];
    if (roll === 20) { applyHeal(1); return; }
    if (roll === 1) {
      const newFail = Math.min(3, dsFailure + 2);
      setDsFailure(newFail); patchSheet({ deathSavesFailure: newFail });
    } else if (roll >= 10) {
      const newSucc = Math.min(3, dsSuccess + 1);
      setDsSuccess(newSucc); patchSheet({ deathSavesSuccess: newSucc });
    } else {
      const newFail = Math.min(3, dsFailure + 1);
      setDsFailure(newFail); patchSheet({ deathSavesFailure: newFail });
    }
  }

  // ── Rest ──────────────────────────────────────────────────────────────────
  function doShortRest() {
    const count = Math.min(restHitDice, availableHitDice);
    if (count <= 0) return;
    let total = 0;
    for (let i = 0; i < count; i++) total += rollDie(hitDie) + conMod;
    applyHeal(Math.max(0, total));
    const newUsed = hitDiceUsed + count;
    setHitDiceUsed(newUsed);
    patchSheet({ hitDiceUsed: newUsed });
    setRestMode("none");
  }

  function doLongRest() {
    const newHp = sheet.hpMax;
    setHpCurrent(newHp); patchSheet({ hpCurrent: newHp });
    setHpTemp(0); patchSheet({ hpTemp: 0 });
    const recovered = Math.max(1, Math.floor(totalHitDice / 2));
    const newUsed = Math.max(0, hitDiceUsed - recovered);
    setHitDiceUsed(newUsed); patchSheet({ hitDiceUsed: newUsed });
    const newSlots: SlotState = {};
    Object.entries(maxSlots).forEach(([k, max]) => { newSlots[k] = Array.from({ length: max }, () => false); });
    setSlotsUsed(newSlots); patchSheet({ spellSlotsUsed: newSlots });
    setDsSuccess(0); setDsFailure(0); patchSheet({ deathSavesSuccess: 0, deathSavesFailure: 0 });
    setRestMode("none");
  }

  // ── Spell slots ───────────────────────────────────────────────────────────
  function toggleSlot(level: string, index: number) {
    const current = slotsUsed[level] ?? Array.from({ length: maxSlots[level] ?? 0 }, () => false);
    const next = [...current];
    next[index] = !next[index];
    const newState = { ...slotsUsed, [level]: next };
    setSlotsUsed(newState);
    patchSheet({ spellSlotsUsed: newState });
  }

  // ── Inventory ─────────────────────────────────────────────────────────────
  async function addItemByName(itemName: string, quantity: number) {
    if (!itemName.trim() || addingItem) return;
    setAddingItem(true);
    try {
      const res = await fetch(`/api/dnd/characters/${characterId}/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemName: itemName.trim(), quantity }),
      });
      if (res.ok) {
        const item = await res.json();
        setEquipment([...equipment, item]);
      }
    } finally {
      setAddingItem(false);
    }
  }

  async function removeItem(id: string) {
    await fetch(`/api/dnd/characters/${characterId}/equipment/${id}`, { method: "DELETE" });
    setEquipment(equipment.filter((e) => e.id !== id));
  }

  async function toggleEquipped(item: SheetRow["equipment"][number]) {
    const updated = { ...item, equipped: !item.equipped };
    await fetch(`/api/dnd/characters/${characterId}/equipment/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ equipped: updated.equipped }),
    });
    setEquipment(equipment.map((e) => e.id === item.id ? updated : e));
  }

  function applyCoins(updates: Partial<Record<Coin, number>>) {
    for (const [k, v] of Object.entries(updates) as [Coin, number][]) currencySetters[k][1](v);
    patchSheet(updates);
  }

  function toggleCondition(c: string) {
    const v = conditions.includes(c) ? conditions.filter((x) => x !== c) : [...conditions, c];
    setConditions(v);
    patchSheet({ conditions: v });
  }

  const hpBarColor = hpColor(hpCurrent, sheet.hpMax);

  const historico: PlayRollEntry[] = rollHistory.map((r) => ({
    id: r.id,
    label: r.label,
    total: r.total,
    detail: `[${(r.allRolls ?? r.rolls).join(", ")}]${r.advantageMode ? (r.advantageMode === "advantage" ? " vantagem" : " desvantagem") : r.pickMode === "max" ? " maior" : ""}${r.modifier !== 0 ? ` ${signed(r.modifier)}` : ""}`,
    tone: r.isCrit ? ("crit" as const) : r.isFumble ? ("fumble" as const) : undefined,
    badge: r.isCrit ? "CRÍTICO" : r.isFumble ? "FALHA" : undefined,
  }));

  /** Resultado do painel compartilhado, no mesmo log das demais rolagens. */
  function handleDiceRoll(r: DiceResult) {
    const entry: RollEntry = {
      id: ++rollId.current, label: r.label, dice: r.sides, count: r.rolls.length,
      modifier: r.mod, rolls: r.rolls, total: r.total,
      isCrit: r.sides === 20 && r.kept === 20,
      isFumble: r.sides === 20 && r.kept === 1,
      ...(r.allRolls ? { allRolls: r.allRolls, advantageMode: r.advantageMode, advantagePickIdx: r.advantagePickIdx } : {}),
    };
    setRollHistory((prev) => [entry, ...prev].slice(0, 5));
    setFxRoll(entry);
  }

  const proficientList = Object.entries(SKILL_MAP).filter(([skill]) => proficientSkills.has(skill));

  const abas = [
    { id: "combate" as const, label: "Combate", icon: <Swords /> },
    { id: "pericias" as const, label: "Perícias", icon: <Target /> },
    ...(isCaster && spellConfig ? [{ id: "magias" as const, label: "Magias", icon: <Sparkles /> }] : []),
    { id: "mochila" as const, label: "Mochila", icon: <Backpack />, count: equipment.length },
  ];

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-5, 20px)" } as React.CSSProperties}>
      {/* Vitais */}
      <Panel tone="glow" pad="tight">
        <div className="k-stack">
          <VitalBar
            label="Pontos de Vida" color={hpBarColor} cur={hpCurrent} max={sheet.hpMax} temp={hpTemp} bigStep={5}
            onDelta={(d) => (d < 0 ? applyDamage(-d) : applyHeal(d))}
            onTemp={(t) => { setHpTemp(t); patchSheet({ hpTemp: t }); }}
            note={isDying ? "Inconsciente" : undefined}
            warn={isDying}
          />
          <div className="k-grid" style={{ "--k-min": "110px", "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
            <Stat label="Armadura" value={sheet.armorClass} />
            <Stat label="Iniciativa" value={signed(sheet.initiative)} />
            <Stat label="Deslocamento" value={`${String(sheet.speed).replace(".", ",")} m`} />
            <Stat
              label="Inspiração" value={inspiration ? "Com" : "Sem"} accent={inspiration}
              onClick={() => { const v = !inspiration; setInspiration(v); patchSheet({ inspiration: v }); }}
              title="Alternar inspiração"
            />
          </div>
          <div className="k-row k-row--between">
            <span className="k-small">Condições ativas: {conditions.length === 0 ? "nenhuma" : conditions.join(", ")}</span>
            <Button size="sm" variant="ghost" icon={<RotateCcw />} onClick={() => setConfirmRestore(true)}>Restaurar tudo</Button>
          </div>
        </div>
      </Panel>

      {isDying && (
        <Panel tone="ring" pad="tight" title="Inconsciente: testes contra a morte" actions={<Skull aria-hidden />}>
          <div className="k-row">
            <span className="ds-pips" aria-label={`${dsSuccess} sucessos`}>
              <b className="ds-good">Sucessos</b>
              {[0, 1, 2].map((i) => <i key={i} data-on={i < dsSuccess || undefined} data-kind="good" />)}
            </span>
            <span className="ds-pips" aria-label={`${dsFailure} falhas`}>
              <b className="ds-bad">Falhas</b>
              {[0, 1, 2].map((i) => <i key={i} data-on={i < dsFailure || undefined} data-kind="bad" />)}
            </span>
            <Button variant="danger" icon={<Dices />} onClick={rollDeathSave}>Rolar teste contra a morte</Button>
            {dsSuccess >= 3 && <Badge tone="good">Estabilizado</Badge>}
            {dsFailure >= 3 && <Badge tone="bad">Morto</Badge>}
          </div>
        </Panel>
      )}

      <div className="k-split" style={{ "--k-aside": "380px" } as React.CSSProperties}>
        {/* O que o personagem faz */}
        <div className="k-stack">
          <Tabs items={abas} value={aba} onChange={setAba} label="Seções do modo Jogar" />

          {aba === "combate" && (
            <>
              <Panel title="Ações rápidas" pad="tight">
                <div className="k-row">
                  <Button size="sm" variant="secondary" icon={<Target />} onClick={() => quickRoll("Iniciativa", dexMod)}>Iniciativa {signed(dexMod)}</Button>
                  {weaponAttacks.map((atk) => (
                    <span key={atk.id} className="ds-pair">
                      <Button size="sm" variant="secondary" icon={<Swords />} onClick={() => quickRoll(`Ataque — ${atk.name}`, atk.atkMod)}>{atk.name} {signed(atk.atkMod)}</Button>
                      <Button size="sm" variant="ghost" title={`Rolar dano: ${atk.w.damage}${atk.dmgMod >= 0 ? "+" : ""}${atk.dmgMod} ${atk.w.damageType}`} onClick={() => rollWeaponDamage(atk.name, atk.w.damage, atk.dmgMod)}>{atk.w.damage}</Button>
                    </span>
                  ))}
                  {equipment.filter((e) => quickActionItemIds.has(e.id)).map((e) => {
                    const w = WEAPONS.find((x) => x.name.toLowerCase() === e.itemName.toLowerCase());
                    const atkAttr: AbilityKey = itemAtkAttr[e.id] ?? (w?.finesse ? (scores.str >= scores.dex ? "str" : "dex") : w?.ranged ? "dex" : "str");
                    const atkBonus = mod(scores[atkAttr]) + PROF_BONUS;
                    return (
                      <span key={e.id} className="ds-pair">
                        <Button size="sm" variant="secondary" icon={<Zap />} onClick={() => quickRoll(`Ataque — ${e.itemName}`, atkBonus)}>{e.itemName} {signed(atkBonus)}</Button>
                        {w && <Button size="sm" variant="ghost" title={`Dano: ${w.damage}${signed(mod(scores[atkAttr]))} ${w.damageType}`} onClick={() => rollWeaponDamage(e.itemName, w.damage, mod(scores[atkAttr]))}>{w.damage}</Button>}
                      </span>
                    );
                  })}
                  {isCaster && (
                    <Button size="sm" variant="secondary" icon={<Sparkles />} onClick={() => quickRoll("Ataque Mágico", spellAttackBonus)}>Magia {signed(spellAttackBonus)} · CD {spellSaveDC}</Button>
                  )}
                </div>
                {proficientList.length > 0 && (
                  <p className="k-small">Perícias treinadas ficam na aba Perícias, a um toque.</p>
                )}
              </Panel>

              <Panel title="Atributos" pad="tight" eyebrow="Toque para testar">
                <div className="ds-orbs">
                  {ABILITIES.map((k) => (
                    <Orb
                      key={k}
                      label={ABILITY_SHORT[k]}
                      value={scores[k]}
                      mod={signed(mod(scores[k]))}
                      onClick={() => quickRoll(`Teste de ${ABILITY_LABELS[k]}`, mod(scores[k]))}
                      title={`Rolar teste de ${ABILITY_LABELS[k]}`}
                    />
                  ))}
                </div>
              </Panel>
            </>
          )}

          {aba === "pericias" && (
            <Panel title="Perícias" pad="tight" eyebrow="Toque para rolar um d20">
              <ul className="ds-rows ds-rows--2 ds-rows--btn">
                {Object.entries(SKILL_MAP).map(([skill, abilityKey]) => {
                  const prof = proficientSkills.has(skill);
                  const expert = expertiseSkills.has(skill);
                  const bonus = mod(scores[abilityKey]) + (expert ? PROF_BONUS * 2 : prof ? PROF_BONUS : 0);
                  return (
                    <li key={skill} data-prof={prof || undefined}>
                      <button type="button" onClick={() => quickRoll(skill, bonus)}>
                        <span>{expert ? "◆◆" : prof ? "◆" : "◇"} {skill} <small>{ABILITY_SHORT[abilityKey]}</small></span>
                        <b className="k-num">{signed(bonus)}</b>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}

          {aba === "magias" && isCaster && spellConfig && (
            <>
              <Panel title="Espaços de magia" pad="tight">
                <div className="k-stack">
                  <div className="k-row">
                    <Field label="Habilidade de conjuração" htmlFor="spell-ability">
                      <select
                        id="spell-ability"
                        className="k-input"
                        value={spellAbility}
                        onChange={(e) => { setSpellAbility(e.target.value); patchSheet({ spellAbility: e.target.value }); }}
                      >
                        {["Inteligência", "Sabedoria", "Carisma"].map((a) => <option key={a} value={a}>{a}</option>)}
                      </select>
                    </Field>
                    <Stat label="CD" value={spellSaveDC} accent />
                    <Stat label="Ataque" value={signed(spellAttackBonus)} />
                    <Stat label="Mod." value={signed(mod(scores[spellAbilityKey]))} />
                  </div>
                  {spellAbility !== spellConfig.ability && <p className="k-small">Padrão da classe: {spellConfig.ability}.</p>}
                  {Object.entries(maxSlots).map(([level, max]) => {
                    const slots = slotsUsed[level] ?? Array.from({ length: max }, () => false);
                    return (
                      <div key={level} className="ds-slotrow">
                        <b>Nível {level}</b>
                        <span className="k-row">
                          {Array.from({ length: max }).map((_, i) => {
                            const used = slots[i] ?? false;
                            return (
                              <button
                                key={i}
                                type="button"
                                className="ds-slot"
                                data-used={used || undefined}
                                aria-pressed={!used}
                                aria-label={`Espaço ${i + 1} do nível ${level}: ${used ? "gasto" : "disponível"}`}
                                onClick={() => toggleSlot(level, i)}
                              />
                            );
                          })}
                        </span>
                        <span className="k-small">{max - slots.filter(Boolean).length}/{max}</span>
                      </div>
                    );
                  })}
                </div>
              </Panel>
              <Panel title="Grimório" pad="tight">
                <SpellbookPanel characterId={characterId} classId={cls?.id ?? null} spells={spells} onSpellAdded={(spell) => setSpells([...spells, spell])} />
              </Panel>
            </>
          )}

          {aba === "mochila" && (
            <>
              <CustomItemsPanel characterId={characterId} initial={customItems} onRoll={rollItem} catalog="dnd" />
              <Panel
                title="Mochila"
                pad="tight"
                actions={<Button size="sm" variant="primary" icon={<Plus />} onClick={() => setShowItemPicker(true)}>Adicionar item</Button>}
              >
                {equipment.length === 0 ? (
                  <Empty icon={<Backpack />} title="Mochila vazia">Abra o catálogo e guarde o que o personagem carrega.</Empty>
                ) : (
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    {equipment.map((item) => {
                      const w = WEAPONS.find((x) => x.name.toLowerCase() === item.itemName.toLowerCase());
                      const catalogItem = ALL_PHB_ITEMS.find((i) => i.name.toLowerCase() === item.itemName.toLowerCase());
                      const isExpanded = expandedItemId === item.id;
                      const isQuick = quickActionItemIds.has(item.id);
                      const defaultAtk: AbilityKey = w?.finesse ? (scores.str >= scores.dex ? "str" : "dex") : w?.ranged ? "dex" : "str";
                      const atkAttr: AbilityKey = itemAtkAttr[item.id] ?? defaultAtk;
                      const atkBonus = mod(scores[atkAttr]) + PROF_BONUS;
                      return (
                        <div key={item.id} className="ds-item" data-on={item.equipped || undefined}>
                          <div
                            className="ds-item__row"
                            role="button"
                            tabIndex={0}
                            aria-expanded={isExpanded}
                            onKeyDown={activateOnKey(() => setExpandedItemId(isExpanded ? null : item.id))}
                            onClick={() => setExpandedItemId(isExpanded ? null : item.id)}
                          >
                            <Chip on={item.equipped} onClick={(e) => { e.stopPropagation(); toggleEquipped(item); }} title={item.equipped ? "Equipado: toque para guardar" : "Toque para equipar"}>
                              {item.equipped ? <Check /> : null}{item.equipped ? "Equipado" : "Guardado"}
                            </Chip>
                            <span className="ds-grow">
                              <b>{item.itemName}{isQuick && <Zap className="ds-inline-ic" aria-label="Ação rápida" />}</b>
                              {w && <span className="ds-meta">{w.damage} {w.damageType} · {w.category.includes("dist") ? "à distância" : "corpo a corpo"}{w.finesse ? " · acuidade" : ""}{w.range ? ` · ${w.range} m` : ""}</span>}
                            </span>
                            {item.quantity > 1 && <Badge>×{item.quantity}</Badge>}
                            <IconButton label={`Remover ${item.itemName}`} size="sm" onClick={(e) => { e.stopPropagation(); removeItem(item.id); }}><Trash2 /></IconButton>
                          </div>
                          {isExpanded && (
                            <div className="ds-item__more">
                              <div className="k-row">
                                {catalogItem?.group && <Badge>Tipo: {catalogItem.group}</Badge>}
                                {w && <Badge>Dano: {w.damage} {w.damageType}</Badge>}
                                {w && <Badge>{w.category}</Badge>}
                                {catalogItem?.cost && <Badge tone="gold">{catalogItem.cost}</Badge>}
                              </div>
                              <p className="k-text">{item.description || "Sem descrição registrada."}</p>
                              <div className="k-row" role="group" aria-label="Atributo de ataque">
                                <span className="k-small">Ataca com</span>
                                {ABILITIES.map((k) => (
                                  <Chip key={k} on={atkAttr === k} onClick={() => setItemAtkAttr((prev) => ({ ...prev, [item.id]: k }))}>{ABILITY_SHORT[k]}</Chip>
                                ))}
                                <span className="k-small">bônus {signed(atkBonus)}</span>
                              </div>
                              <div>
                                <Button
                                  size="sm"
                                  variant={isQuick ? "primary" : "secondary"}
                                  icon={<Zap />}
                                  onClick={() => {
                                    const next = new Set(quickActionItemIds);
                                    if (next.has(item.id)) next.delete(item.id); else next.add(item.id);
                                    setQuickActionItemIds(next);
                                  }}
                                >
                                  {isQuick ? "Tirar das ações rápidas" : "Pôr nas ações rápidas"}
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Panel>
            </>
          )}
        </div>

        {/* A mesa */}
        <div className="k-stack">
          <Panel title="Dados" tone="ring" pad="tight">
            <DicePanel theme={PLAY_THEME.dnd} features={{ qty: true, pickMode: true, advantage: true }} onRoll={handleDiceRoll} />
          </Panel>

          <Panel title="Histórico" pad="tight">
            <RollHistory log={historico} onClear={() => setRollHistory([])} />
          </Panel>

          <Panel title="Condições" pad="tight" eyebrow="Toque para marcar ou tirar">
            <div className="k-row" role="group" aria-label="Condições">
              {CONDITIONS.map((c) => <Chip key={c} on={conditions.includes(c)} onClick={() => toggleCondition(c)}>{c}</Chip>)}
            </div>
          </Panel>

          <Panel title="Descanso" pad="tight" eyebrow={`Dados de vida ${availableHitDice}/${totalHitDice} (d${hitDie})`}>
            {restMode === "none" && (
              <div className="k-row">
                <Button variant="secondary" icon={<Coffee />} onClick={() => setRestMode("short")} disabled={availableHitDice === 0 || isDying}>Curto · 1 hora</Button>
                <Button variant="primary" icon={<Moon />} onClick={() => setRestMode("confirm-long")} disabled={isDying && hpCurrent === 0}>Longo · 8 horas</Button>
              </div>
            )}
            {restMode === "short" && (
              <div className="k-stack">
                <p className="k-text">Quantos dados de vida gastar? Cada um cura d{hitDie} {signed(conMod)}.</p>
                <div className="k-row">
                  <IconButton label="Menos um dado" size="sm" onClick={() => setRestHitDice(Math.max(1, restHitDice - 1))}><Minus /></IconButton>
                  <b className="k-num">{Math.min(restHitDice, availableHitDice)}</b>
                  <IconButton label="Mais um dado" size="sm" onClick={() => setRestHitDice(Math.min(availableHitDice, restHitDice + 1))}><Plus /></IconButton>
                </div>
                <div className="k-row">
                  <Button variant="primary" icon={<Bed />} onClick={doShortRest}>Descansar</Button>
                  <Button variant="ghost" onClick={() => setRestMode("none")}>Cancelar</Button>
                </div>
              </div>
            )}
            {restMode === "confirm-long" && (
              <div className="k-stack">
                <Note>
                  Descanso longo devolve todos os PV e metade dos dados de vida (mínimo 1){isCaster ? " e todos os espaços de magia" : ""}.
                </Note>
                <div className="k-row">
                  <Button variant="primary" icon={<Moon />} onClick={doLongRest}>Confirmar descanso</Button>
                  <Button variant="ghost" onClick={() => setRestMode("none")}>Cancelar</Button>
                </div>
              </div>
            )}
          </Panel>

          <Panel title="Moedas" pad="tight">
            <CurrencyBox values={{ cp, sp, ep, gp, pp }} onChange={applyCoins} />
          </Panel>
        </div>
      </div>

      <RollToast roll={fxRoll} />

      <ItemPicker
        open={showItemPicker}
        onClose={() => setShowItemPicker(false)}
        equipment={equipment}
        adding={addingItem}
        onAdd={addItemByName}
      />

      <Dialog
        open={confirmRestore}
        onClose={() => setConfirmRestore(false)}
        title="Restaurar a ficha?"
        footer={<><Button variant="ghost" onClick={() => setConfirmRestore(false)}>Cancelar</Button><Button variant="primary" icon={<RotateCcw />} onClick={restoreSheet}>Restaurar tudo</Button></>}
      >
        <p className="k-text">PV, dados de vida, espaços de magia e testes contra a morte voltam ao máximo.</p>
      </Dialog>
    </div>
  );
}
