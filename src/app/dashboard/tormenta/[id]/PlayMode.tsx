"use client";

// ─── TORMENTA 20 — Modo Jogar ────────────────────────────────────────────────
// Mesa do jogador: rolagens, PV/PM, condições, magias por PM, descanso e
// inventário. Mesma estrutura do modo Jogar de D&D, com os valores e as regras
// do T20 (ver src/lib/tormenta/play.ts para a parte calculável).

import { useRef, useState } from "react";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, SKILLS, SKILL_BY_ID, skillBonus, type AttrKey, type Skill } from "@/lib/tormenta/data";
import { WEAPONS, WEAPON_BY_ID, ARMORS, GEAR, type Weapon } from "@/lib/tormenta/items";
import { CONDITIONS, CONDITION_BY_ID, CATEGORY_COLOR } from "@/lib/tormenta/conditions";
import type { ChosenPower } from "@/lib/tormenta/leveling";
import {
  parseCritical, parseDamageDice, criticalDamageDice, attackSkillId, isRanged,
  damageUsesStrength, restRecovery, REST_LABEL, type RestQuality,
  deathThreshold, spendFromPool, recoverToMax, spellPmCost, STABILIZE_DC,
  condicoesNaFicha, periciaSobCondicoes, atributoSobCondicoes, defesaSobCondicoes,
  deslocamentoSobCondicoes, origensDoGrupo, explicarOrigens, sinal, RESTRICAO_LABEL,
  type ValorEfetivo, type OrigemMod,
} from "@/lib/tormenta/play";
import { RollToast } from "@/components/three/DiceRollFx";
import { rollDie } from "@/components/dice/DieSvg";
import { PlayShell, PlayVitals, PlayChips, PlayAlert } from "@/components/play/PlayShell";
import { Icon, type IconName } from "@/components/ui/Icon";
import { PlayCard } from "@/components/play/PlayCard";
import { VitalBar } from "@/components/play/VitalBar";
import { StatChip } from "@/components/play/StatChip";
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { ConditionPicker, ActiveConditionChips } from "@/components/play/ConditionPicker";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { useEscapeKey } from "@/lib/useEscapeKey";
import "../tormenta-responsive.css";
import type { RollOutcome } from "@/lib/dice/expression";
import { summarizeOutcome } from "@/lib/items/custom";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";

const ACCENT       = "#d92b34";
const ACCENT_LIGHT = "#ff7b80";
const ACCENT_DIM   = "rgba(217,43,52,0.12)";
const ACCENT_BORD  = "rgba(217,43,52,0.32)";
const MANA         = "#5b7fd4";

type DiceType = 4 | 6 | 8 | 10 | 12 | 20 | 100;

type RollEntry = {
  id: number;
  label: string;
  dice: number;
  count: number;
  modifier: number;
  rolls: number[];
  total: number;
  isCrit?: boolean;
  isFumble?: boolean;
  pickMode?: "max";
};

type Pool = { cur: number; max: number; temp: number };

function signed(n: number) { return n >= 0 ? `+${n}` : `${n}`; }

interface Props {
  level: number;
  attrs: Record<AttrKey, number>;
  skillsData: Record<string, boolean>;
  defense: number;
  movement: number;
  pv: Pool; setPv: (p: Pool) => void;
  pm: Pool; setPm: (p: Pool) => void;
  conditions: string[]; setConditions: (v: string[]) => void;
  money: number; setMoney: (v: number) => void;
  weaponIds: string[]; setWeaponIds: (v: string[]) => void;
  equipment: string[]; setEquipment: (v: string[]) => void;
  /** Magias já resolvidas no servidor (circle 0 = id antigo sem correspondência). */
  spells: { id: string; name: string; school: string; circle: number; description: string }[];
  powers: ChosenPower[];
  save: (patch: Record<string, unknown>) => void;
  characterId: string;
  customItems: unknown;
}

export function PlayMode({
  level, attrs, skillsData, defense, movement,
  pv, setPv, pm, setPm, conditions, setConditions, money, setMoney,
  weaponIds, setWeaponIds, equipment, setEquipment, spells, powers, save, characterId, customItems,
}: Props) {
  // Rolador
  const [rollHistory, setRollHistory] = useState<RollEntry[]>([]);
  const [fxRoll, setFxRoll] = useState<RollEntry | null>(null);
  const rollId = useRef(0);

  // Painéis
  const [skillsOpen, setSkillsOpen] = useState(true);
  const [powersOpen, setPowersOpen] = useState(false);
  const [moneyInput, setMoneyInput] = useState("");
  const [restQuality, setRestQuality] = useState<RestQuality>("normal");
  // Atributo do teste de ataque por arma: a regra manda Luta (Força), mas armas
  // leves/de arremesso podem usar Destreza (adaga, poder Acuidade com Arma).
  const [weaponAttr, setWeaponAttr] = useState<Record<string, AttrKey>>({});

  const [showItemPicker, setShowItemPicker] = useState(false);
  useEscapeKey(showItemPicker, () => setShowItemPicker(false));
  const [itemSearch, setItemSearch] = useState("");
  const [itemGroup, setItemGroup] = useState<"Armas" | "Armaduras" | "Equipamento">("Armas");

  // Condições -> números da ficha (acúmulo de efeitos em lib/tormenta/effects.ts).
  const marcadas = [...new Set(conditions)];
  const { r: cond, derivadas } = condicoesNaFicha(conditions);
  const custoExtra = cond.modificadores.custoPM;
  const defesa = defesaSobCondicoes(defense, cond);
  const desloc = deslocamentoSobCondicoes(movement, cond);

  /** Perícia = metade do nível + atributo + treino, depois as condições. */
  function skillValue(skill: Skill, attr: AttrKey = skill.attr): ValorEfetivo {
    return periciaSobCondicoes(skill, skillBonus(level, attrs[attr], !!skillsData[skill.id]), cond);
  }

  const halfLevel = Math.floor(level / 2);
  const deathAt = deathThreshold(pv.max);
  const dying = pv.cur <= 0;
  const dead = pv.cur <= deathAt;

  // ── Rolagens ──────────────────────────────────────────────────────────────
  function doRoll(
    label: string,
    die: DiceType,
    count: number,
    bonus: number,
    opts?: { threat?: number; pick?: "sum" | "max" },
  ): RollEntry {
    const rolls = Array.from({ length: count }, () => rollDie(die));
    const useMax = opts?.pick === "max" && rolls.length > 1;
    const raw = useMax ? Math.max(...rolls) : rolls.reduce((a, b) => a + b, 0);
    const threat = opts?.threat ?? 20;
    const entry: RollEntry = {
      id: ++rollId.current, label, dice: die, count, modifier: bonus, rolls,
      total: raw + bonus,
      isCrit: die === 20 && rolls[0] >= threat,
      isFumble: die === 20 && rolls[0] === 1,
      ...(useMax ? { pickMode: "max" as const } : {}),
    };
    setRollHistory((prev) => [entry, ...prev].slice(0, 5));
    return entry;
  }

  /** Resultado do painel compartilhado, no mesmo log das demais rolagens. */
  function handleDiceRoll(r: DiceResult) {
    const entry: RollEntry = {
      id: ++rollId.current, label: r.label, dice: r.sides, count: r.rolls.length,
      modifier: r.mod, rolls: r.rolls, total: r.total,
      isCrit: r.sides === 20 && r.kept === 20,
      isFumble: r.sides === 20 && r.kept === 1,
    };
    setRollHistory((prev) => [entry, ...prev].slice(0, 5));
    setFxRoll(entry);
  }

  function rollItem(o: RollOutcome, label: string) {
    const s = summarizeOutcome(o);
    const entry: RollEntry = { id: ++rollId.current, label, dice: s.sides as DiceType, count: s.count, modifier: s.bonus, rolls: s.dice, total: o.total };
    setRollHistory((prev) => [entry, ...prev].slice(0, 5));
    setFxRoll(entry);
  }

  function quickRoll(label: string, bonus: number, threat = 20) {
    setFxRoll(doRoll(label, 20, 1, bonus, { threat, pick: "sum" }));
  }

  function rollSkill(skillId: string, name: string) {
    const skill = SKILL_BY_ID[skillId];
    if (!skill) return;
    quickRoll(name, skillValue(skill).efetivo);
  }

  // ── Ataques ───────────────────────────────────────────────────────────────
  function attackBonus(weapon: Weapon): { bonus: number; value: ValorEfetivo; attr: AttrKey; skillName: string } {
    const skill = SKILL_BY_ID[attackSkillId(weapon)];
    const attr = weaponAttr[weapon.id] ?? skill.attr;
    const value = skillValue(skill, attr);
    return { bonus: value.efetivo, value, attr, skillName: skill.name };
  }

  function rollAttack(weapon: Weapon) {
    const crit = parseCritical(weapon.critical);
    const { bonus } = attackBonus(weapon);
    setFxRoll(doRoll(`${weapon.name} — Ataque`, 20, 1, bonus, { threat: crit?.threat ?? 20, pick: "sum" }));
  }

  function rollDamage(weapon: Weapon, critical: boolean) {
    const base = parseDamageDice(weapon.damage);
    if (!base) return;
    const crit = parseCritical(weapon.critical);
    const dice = critical && crit ? criticalDamageDice(base, crit.multiplier) : base;
    const bonus = damageUsesStrength(weapon) ? attrs.for : 0;
    setFxRoll(doRoll(
      `${weapon.name} — Dano${critical ? " crítico" : ""}`,
      dice.sides as DiceType, dice.count, bonus, { pick: "sum" },
    ));
  }

  // ── PV / PM ───────────────────────────────────────────────────────────────
  function damagePv(amount: number) {
    // Temporários primeiro; PV pode ficar negativo até o limiar de morte.
    const next = spendFromPool({ current: pv.cur, temp: pv.temp }, amount, deathAt);
    const p = { ...pv, cur: next.current, temp: next.temp };
    setPv(p);
    save({ pvCurrent: p.cur, pvTemp: p.temp });
  }

  function healPv(amount: number) {
    const cur = recoverToMax(pv.cur, amount, pv.max);
    const p = { ...pv, cur };
    setPv(p);
    // "Recobra a consciência e pode agir normalmente" ao voltar a 1 PV ou mais.
    const cleaned = cur > 0 ? conditions.filter((c) => c !== "sangrando" && c !== "inconsciente") : conditions;
    if (cleaned.length !== conditions.length) setConditions(cleaned);
    save({ pvCurrent: cur, ...(cleaned.length !== conditions.length ? { conditions: cleaned } : {}) });
  }

  function setPvTemp(temp: number) {
    const p = { ...pv, temp: Math.max(0, temp) };
    setPv(p);
    save({ pvTemp: p.temp });
  }

  function spendPm(amount: number) {
    const next = spendFromPool({ current: pm.cur, temp: pm.temp }, amount, 0);
    const p = { ...pm, cur: next.current, temp: next.temp };
    setPm(p);
    save({ pmCurrent: p.cur, pmTemp: p.temp });
  }

  function recoverPm(amount: number) {
    const cur = recoverToMax(pm.cur, amount, pm.max);
    const p = { ...pm, cur };
    setPm(p);
    save({ pmCurrent: cur });
  }

  function setPmTemp(temp: number) {
    const p = { ...pm, temp: Math.max(0, temp) };
    setPm(p);
    save({ pmTemp: p.temp });
  }

  /** Teste de Constituição (CD 15) do sangramento. */
  function rollStabilize() {
    const entry = doRoll("Estabilizar — Constituição", 20, 1, atributoSobCondicoes("con", attrs.con, cond).efetivo, { pick: "sum" });
    setFxRoll(entry);
    if (entry.total >= STABILIZE_DC) {
      const cleaned = conditions.filter((c) => c !== "sangrando");
      if (cleaned.length !== conditions.length) {
        setConditions(cleaned);
        save({ conditions: cleaned });
      }
    } else {
      damagePv(rollDie(6));
    }
  }

  function doRest() {
    const amount = restRecovery(level, restQuality);
    // Pontos temporários desaparecem no fim do dia.
    const nextPv = { ...pv, cur: recoverToMax(Math.max(pv.cur, 0), amount, pv.max), temp: 0 };
    const nextPm = { ...pm, cur: recoverToMax(pm.cur, amount, pm.max), temp: 0 };
    setPv(nextPv);
    setPm(nextPm);
    const cleaned = nextPv.cur > 0 ? conditions.filter((c) => c !== "sangrando" && c !== "inconsciente") : conditions;
    if (cleaned.length !== conditions.length) setConditions(cleaned);
    save({
      pvCurrent: nextPv.cur, pvTemp: 0, pmCurrent: nextPm.cur, pmTemp: 0,
      ...(cleaned.length !== conditions.length ? { conditions: cleaned } : {}),
    });
  }

  // ── Condições ─────────────────────────────────────────────────────────────
  function toggleCondition(id: string) {
    const v = conditions.includes(id) ? conditions.filter((c) => c !== id) : [...conditions, id];
    setConditions(v);
    save({ conditions: v });
  }

  /** Sofrer de novo a mesma condição: a regra a agrava (fatigado -> exausto). */
  function repeatCondition(id: string) {
    const v = [...conditions, id];
    setConditions(v);
    save({ conditions: v });
  }

  // ── Magias ────────────────────────────────────────────────────────────────
  const knownSpells = spells;

  function castSpell(circle: 1 | 2 | 3 | 4 | 5) {
    spendPm(spellPmCost(circle, custoExtra));
  }

  // ── Inventário ────────────────────────────────────────────────────────────
  function addWeapon(id: string) {
    const v = [...weaponIds, id];
    setWeaponIds(v);
    save({ weapons: v });
  }
  function removeWeapon(index: number) {
    const v = weaponIds.filter((_, i) => i !== index);
    setWeaponIds(v);
    save({ weapons: v });
  }
  function addGear(name: string) {
    const v = [...equipment, name];
    setEquipment(v);
    save({ equipment: v });
  }
  function removeGear(index: number) {
    const v = equipment.filter((_, i) => i !== index);
    setEquipment(v);
    save({ equipment: v });
  }

  function adjustMoney(sign: 1 | -1) {
    const amount = parseInt(moneyInput) || 0;
    if (amount === 0) return;
    const v = Math.max(0, money + sign * amount);
    setMoney(v);
    save({ money: v });
    setMoneyInput("");
  }

  const weapons = weaponIds.map((id) => WEAPON_BY_ID[id]).filter((w) => w != null);
  const pvColor = hpColor(pv.cur, pv.max);

  const pickerItems =
    itemGroup === "Armas"
      ? WEAPONS.map((w) => ({ id: w.id, name: w.name, detail: `${w.damage} · ${w.critical} · T$ ${w.price}`, weapon: true }))
      : itemGroup === "Armaduras"
        ? ARMORS.map((a) => ({ id: a.id, name: a.name, detail: `Defesa +${a.defenseBonus} · T$ ${a.price}`, weapon: false }))
        : GEAR.map((g) => ({ id: g.id, name: g.name, detail: `T$ ${g.price} · ${g.description}`, weapon: false }));
  const filteredItems = pickerItems.filter(
    (i) => itemSearch === "" || i.name.toLowerCase().includes(itemSearch.toLowerCase()),
  );

  const historico: PlayRollEntry[] = rollHistory.map((r) => ({
    id: r.id,
    label: r.label,
    total: r.total,
    detail: `[${r.rolls.join(", ")}]${r.pickMode === "max" ? " maior" : ""}${r.modifier !== 0 ? ` ${signed(r.modifier)}` : ""}`,
    tone: r.isCrit ? ("crit" as const) : r.isFumble ? ("fumble" as const) : undefined,
    badge: r.isCrit ? "CRÍTICO" : r.isFumble ? "FALHA" : undefined,
  }));

  return (
    <>
      <PlayShell
        system="tormenta"
        band={
          <>
            <PlayVitals>
              <VitalBar
                label="Pontos de Vida" color={pvColor} cur={pv.cur} max={pv.max} temp={pv.temp} bigStep={5} min={deathAt}
                onDelta={(d) => (d < 0 ? damagePv(-d) : healPv(d))}
                onTemp={(t) => setPvTemp(t)}
                note={dead ? "Morto" : dying ? "Sangrando" : undefined}
                warn={dying}
              />
              <VitalBar
                label="Pontos de Mana" color={MANA} cur={pm.cur} max={pm.max} temp={pm.temp} bigStep={5}
                onDelta={(d) => (d < 0 ? spendPm(-d) : recoverPm(d))}
                onTemp={(t) => setPmTemp(t)}
              />
            </PlayVitals>

            <PlayChips>
              <EffChip label="Defesa" base={defesa.base} efetivo={defesa.efetivo} why={explicarOrigens(defesa.origens)} />
              <EffChip label="Desloc." base={desloc.base} efetivo={desloc.efetivo} unit="m" why={desloc.origens.join("; ")} />
              <StatChip label="T$" value={money} />
              <StatChip label="Nível" value={level} />
            </PlayChips>

            {dying && (
              <PlayAlert title={<><Icon name="skull" size={16} className="sheet-ic" />{dead ? "Morto" : "Inconsciente e sangrando"}</>}>
                <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
                  <p style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
                    {dead
                      ? `PV em ${pv.cur} — a morte ocorre em ${deathAt} PV.`
                      : `No início do seu turno, teste de Constituição (CD ${STABILIZE_DC}). Falhando, perde 1d6 PV. Morte em ${deathAt} PV.`}
                  </p>
                  {!dead && (
                    <button onClick={rollStabilize}
                      style={{ padding: "6px 16px", borderRadius: "var(--radius)", background: "rgba(139,0,0,0.3)", border: "1px solid #8b0000", color: "#ff6b6b", fontWeight: 700, fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit" }}>
                      <Icon name="dice" size={16} className="sheet-ic" />Testar Constituição
                    </button>
                  )}
                </div>
              </PlayAlert>
            )}

            <ActiveConditionChips all={CONDITIONS} active={marcadas} onRemove={toggleCondition} categoryColor={CATEGORY_COLOR} />

            {conditions.length > 0 && (
              <ConditionEffects
                cond={cond}
                derivadas={derivadas}
                marcadas={marcadas}
                defesa={defesa}
                desloc={desloc}
                skillValue={skillValue}
                onRepeat={repeatCondition}
              />
            )}
          </>
        }
        left={
          <>
            <PlayCard>
              <p className="sheet-card__title" style={{ marginBottom: 10 }}>Atributos</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {ATTR_KEYS.map((k) => {
                  const ev = atributoSobCondicoes(k, attrs[k], cond);
                  const m = ev.efetivo;
                  return (
                    <button
                      key={k}
                      onClick={() => quickRoll(`Teste de ${ATTR_LABEL[k]}`, m)}
                      title={`Rolar teste de ${ATTR_LABEL[k]} (1d20 ${signed(m)})${ev.origens.length ? ` — ${explicarOrigens(ev.origens)}` : ""}`}
                      style={{ display: "flex", alignItems: "center", gap: 8, padding: "8px 10px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}
                    >
                      <span style={{ fontFamily: "var(--font-title), serif", fontSize: "1.3rem", fontWeight: 900, color: "var(--text)", minWidth: 28, textAlign: "center" }}>{signed(attrs[k])}</span>
                      <div style={{ minWidth: 0 }}>
                        <p style={{ fontSize: "0.64rem", fontWeight: 700, color: "var(--text-subtle)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{ATTR_ABBR[k]}</p>
                        {ev.efetivo !== ev.base && (
                          <p style={{ fontSize: "0.72rem", fontWeight: 700, color: ACCENT_LIGHT }}>teste {signed(m)}</p>
                        )}
                      </div>
                      <span aria-hidden style={{ marginLeft: "auto", color: "var(--text-subtle)", lineHeight: 0 }}><Icon name="dice" size={16} /></span>
                    </button>
                  );
                })}
              </div>
            </PlayCard>

            <PlayCard>
              <button
                onClick={() => setSkillsOpen((v) => !v)}
                aria-expanded={skillsOpen}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0, marginBottom: skillsOpen ? 6 : 0, fontFamily: "inherit" }}
              >
                <p className="sheet-card__title">Perícias</p>
                <span aria-hidden className="sheet-card__chev" data-open={skillsOpen}><Icon name="chevronDown" size={16} /></span>
              </button>
              {skillsOpen && (
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  {SKILLS.map((s) => {
                    const trained = !!skillsData[s.id];
                    const ev = skillValue(s);
                    const bonus = ev.efetivo;
                    const why = explicarOrigens(ev.origens);
                    // "Somente treinada": sem treinamento, o teste não pode ser feito.
                    const blocked = s.trainedOnly && !trained;
                    return (
                      <button
                        key={s.id}
                        onClick={() => rollSkill(s.id, s.name)}
                        disabled={blocked}
                        title={blocked ? `${s.name} é somente treinada — sem treinamento, não é possível testar` : `Rolar ${s.name} (1d20 ${signed(bonus)})${why ? ` — ${why}` : ""}`}
                        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "4px 8px", background: trained ? ACCENT_DIM : "transparent", border: "none", borderRadius: "var(--radius-xs)", cursor: blocked ? "not-allowed" : "pointer", opacity: blocked ? 0.45 : 1, fontFamily: "inherit" }}
                      >
                        <span style={{ fontSize: "0.7rem", color: trained ? ACCENT_LIGHT : "var(--text-muted)", fontWeight: trained ? 700 : 400, textAlign: "left" }}>
                          {trained ? "◆" : s.trainedOnly ? "✕" : "○"} {s.name}
                        </span>
                        <Eff base={ev.base} efetivo={bonus} style={{ fontSize: "0.76rem", fontWeight: 700, color: trained ? ACCENT_LIGHT : "var(--text-muted)", marginLeft: 4 }} />
                      </button>
                    );
                  })}
                  <p style={{ fontSize: "0.6rem", color: "var(--text-subtle)", marginTop: 4, lineHeight: 1.5 }}>
                    ◆ treinada (+{skillBonus(level, 0, true) - halfLevel}) · ✕ somente treinada · metade do nível (+{halfLevel}) e atributo já incluídos{conditions.length > 0 ? " · valor riscado = sem condições" : ""}
                  </p>
                </div>
              )}
            </PlayCard>

            <PlayCard>
              <p className="sheet-card__title" style={{ marginBottom: 10 }}>Ações Rápidas</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                <QuickActionBtn icon="zap" label="Iniciativa" onClick={() => rollSkill("iniciativa", "Iniciativa")} />
                <QuickActionBtn icon="shieldHalf" label="Fortitude" onClick={() => rollSkill("fortitude", "Fortitude")} />
                <QuickActionBtn icon="wind" label="Reflexos" onClick={() => rollSkill("reflexos", "Reflexos")} />
                <QuickActionBtn icon="brain" label="Vontade" onClick={() => rollSkill("vontade", "Vontade")} />
              </div>

              {weapons.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 12 }}>
                  {weapons.map((w, i) => {
                    const crit = parseCritical(w.critical);
                    const { bonus, value, attr, skillName } = attackBonus(w);
                    const dmgAttr = damageUsesStrength(w) ? attrs.for : 0;
                    const meleeLight = !isRanged(w);
                    return (
                      <div key={`${w.id}-${i}`} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "8px 10px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                          <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text)", flex: 1, minWidth: 110 }}>{w.name}</span>
                          <button onClick={() => rollAttack(w)} style={attackBtn} title={explicarOrigens(value.origens) || undefined}>
                            Ataque <Eff base={value.base} efetivo={bonus} />
                          </button>
                          {parseDamageDice(w.damage) && (
                            <>
                              <button onClick={() => rollDamage(w, false)} style={dmgBtn}>
                                Dano {w.damage}{dmgAttr !== 0 ? signed(dmgAttr) : ""}
                              </button>
                              {crit && (
                                <button onClick={() => rollDamage(w, true)} style={dmgBtn} title={`Margem de ameaça ${crit.threat} · multiplicador x${crit.multiplier}`}>
                                  Crítico x{crit.multiplier}
                                </button>
                              )}
                            </>
                          )}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 4, flexWrap: "wrap" }}>
                          <span style={{ fontSize: "0.64rem", color: "var(--text-subtle)" }}>
                            {skillName} · {w.critical} · {w.damageType ?? "—"}{w.range ? ` · alcance ${w.range}` : ""}
                          </span>
                          {meleeLight && (
                            <span style={{ display: "flex", gap: 4, alignItems: "center" }}>
                              {(["for", "des"] as AttrKey[]).map((k) => (
                                <button
                                  key={k}
                                  onClick={() => setWeaponAttr((prev) => ({ ...prev, [w.id]: k }))}
                                  title={`Usar ${ATTR_LABEL[k]} no teste de ataque`}
                                  style={{
                                    padding: "1px 7px", borderRadius: "var(--radius-xs)", fontSize: "0.6rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                                    background: attr === k ? ACCENT_DIM : "var(--surface)",
                                    border: `1px solid ${attr === k ? ACCENT_BORD : "var(--border)"}`,
                                    color: attr === k ? ACCENT_LIGHT : "var(--text-subtle)",
                                  }}
                                >
                                  {ATTR_ABBR[k]}
                                </button>
                              ))}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </PlayCard>

            {/* Magias */}
            {knownSpells.length > 0 && (
              <PlayCard>
                <p className="sheet-card__title" style={{ marginBottom: 10 }}>Magias — custo em PM</p>
                {custoExtra !== 0 && (
                  <p style={{ fontSize: "0.68rem", color: ACCENT_LIGHT, marginBottom: 8 }}>
                    {explicarOrigens(origensDoGrupo(cond.ativas, ["custoPM"]))}: todo custo em PM está {sinal(custoExtra)}.
                  </p>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {knownSpells.map((sp) => {
                    const circle = sp.circle as 1 | 2 | 3 | 4 | 5;
                    const legacy = sp.circle < 1;
                    const cost = legacy ? 0 : spellPmCost(circle, custoExtra);
                    const affordable = !legacy && pm.cur + pm.temp >= cost;
                    return (
                      <div key={sp.id} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "8px 10px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text)" }}>
                            {sp.name}
                            {!legacy && <span style={{ fontSize: "0.66rem", color: "var(--text-subtle)", fontWeight: 400 }}> · {sp.school} · {sp.circle}º círculo</span>}
                          </p>
                          <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: 2 }}>{sp.description}</p>
                        </div>
                        <button
                          onClick={() => castSpell(circle)}
                          disabled={!affordable}
                          title={legacy ? "Custo desconhecido" : affordable ? `Gastar ${cost} PM` : "PM insuficiente"}
                          style={{
                            flexShrink: 0, padding: "5px 10px", borderRadius: "var(--radius)",
                            background: affordable ? "rgba(91,127,212,0.16)" : "var(--surface)",
                            border: `1px solid ${affordable ? MANA : "var(--border)"}`,
                            color: affordable ? MANA : "var(--text-subtle)",
                            fontSize: "0.72rem", fontWeight: 700, cursor: affordable ? "pointer" : "not-allowed",
                            fontFamily: "inherit",
                          }}
                        >
                          {legacy ? "— PM" : `${cost} PM`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </PlayCard>
            )}

            <CustomItemsPanel characterId={characterId} initial={customItems} onRoll={rollItem} />

            {/* Inventário */}
            <PlayCard>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <p className="sheet-card__title">Inventário</p>
                <button
                  onClick={() => setShowItemPicker(true)}
                  style={{ padding: "4px 10px", borderRadius: "var(--radius)", background: ACCENT_DIM, border: `1px solid ${ACCENT_BORD}`, color: ACCENT_LIGHT, fontSize: "0.72rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                >
                  + Adicionar
                </button>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                {weaponIds.map((id, i) => (
                  <ItemChip key={`w-${id}-${i}`} label={WEAPON_BY_ID[id]?.name ?? id} onRemove={() => removeWeapon(i)} accent />
                ))}
                {equipment.map((name, i) => (
                  <ItemChip key={`g-${name}-${i}`} label={name} onRemove={() => removeGear(i)} />
                ))}
                {weaponIds.length === 0 && equipment.length === 0 && (
                  <p style={{ fontSize: "0.74rem", color: "var(--text-subtle)" }}>Nada carregado ainda.</p>
                )}
              </div>
            </PlayCard>
          </>
        }
        right={
          <>
            <PlayCard title="Rolagem de Dados" accent>
              <DicePanel
                theme={PLAY_THEME.tormenta}
                features={{ qty: true, pickMode: true }}
                onRoll={handleDiceRoll}
              />
            </PlayCard>

            <PlayCard title="Histórico">
              <RollHistory log={historico} onClear={() => setRollHistory([])} />
            </PlayCard>

            <PlayCard title="Condições">
              <ConditionPicker all={CONDITIONS} active={conditions} onToggle={toggleCondition} categoryColor={CATEGORY_COLOR} />
            </PlayCard>

            {/* Descanso */}
            <PlayCard>
              <p className="sheet-card__title" style={{ marginBottom: 10 }}>Descanso</p>
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: 8, lineHeight: 1.5 }}>
                Oito horas de sono recuperam PV e PM conforme o nível e a condição do descanso.
              </p>
              <select
                value={restQuality}
                onChange={(e) => setRestQuality(e.target.value as RestQuality)}
                aria-label="Condição do descanso"
                style={{ width: "100%", padding: "6px 8px", borderRadius: "var(--radius)", background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)", fontSize: "0.78rem", fontFamily: "inherit", marginBottom: 8 }}
              >
                {(Object.keys(REST_LABEL) as RestQuality[]).map((q) => (
                  <option key={q} value={q}>{REST_LABEL[q]}</option>
                ))}
              </select>
              <button
                onClick={doRest}
                style={{ width: "100%", padding: "8px", borderRadius: "var(--radius-lg)", background: ACCENT_DIM, border: `1px solid ${ACCENT_BORD}`, color: ACCENT_LIGHT, fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
              >
                <Icon name="moon" size={16} className="sheet-ic" />Descansar — +{restRecovery(level, restQuality)} PV e PM
              </button>
            </PlayCard>

            {/* Dinheiro */}
            <PlayCard>
              <p className="sheet-card__title" style={{ marginBottom: 10 }}>Tibares (T$)</p>
              <p style={{ fontFamily: "var(--font-title), serif", fontSize: "1.6rem", fontWeight: 900, color: ACCENT_LIGHT, textAlign: "center", marginBottom: 8 }}>
                T$ {money}
              </p>
              <div style={{ display: "flex", gap: 6 }}>
                <input
                  type="number"
                  value={moneyInput}
                  onChange={(e) => setMoneyInput(e.target.value)}
                  placeholder="0"
                  aria-label="Valor em tibares"
                  style={{ flex: 1, minWidth: 0, padding: "6px 8px", borderRadius: "var(--radius)", background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)", fontSize: "0.8rem", fontFamily: "inherit" }}
                />
                <button onClick={() => adjustMoney(1)} style={moneyBtn} title="Receber">+</button>
                <button onClick={() => adjustMoney(-1)} style={moneyBtn} title="Gastar">−</button>
              </div>
            </PlayCard>

            {/* Poderes */}
            {powers.length > 0 && (
              <PlayCard>
                <button
                  onClick={() => setPowersOpen((v) => !v)}
                  aria-expanded={powersOpen}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", background: "none", border: "none", cursor: "pointer", padding: 0, fontFamily: "inherit" }}
                >
                  <p className="sheet-card__title">Poderes ({powers.length})</p>
                  <span aria-hidden className="sheet-card__chev" data-open={powersOpen}><Icon name="chevronDown" size={16} /></span>
                </button>
                {powersOpen && (
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                    {powers.slice().sort((a, b) => a.level - b.level).map((p, i) => (
                      <div key={`${p.id}-${i}`} style={{ padding: "6px 8px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                        <p style={{ fontSize: "0.74rem", fontWeight: 700, color: "var(--text)" }}>
                          {p.name}
                          <span style={{ fontSize: "0.64rem", color: "var(--text-subtle)", fontWeight: 400 }}> · nível {p.level}</span>
                        </p>
                        <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", marginTop: 2, lineHeight: 1.45 }}>{p.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </PlayCard>
            )}
          </>
        }
      />

      <RollToast roll={fxRoll} color={ACCENT} edgeColor={ACCENT_LIGHT} emissive={PLAY_THEME.tormenta.dieEmissive} />

      {/* ── Catálogo de itens ──────────────────────────────────────────────── */}
      {showItemPicker && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Adicionar item ao inventário"
          style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(0,0,0,0.65)", backdropFilter: "blur(3px)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}
        >
          <div style={{ background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xl)", width: "100%", maxWidth: 560, maxHeight: "80vh", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "16px 20px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <h2 style={{ fontFamily: "var(--font-title), serif", fontSize: "1rem", fontWeight: 700, color: "var(--text)" }}>Equipamento</h2>
              <button onClick={() => setShowItemPicker(false)} aria-label="Fechar"
                style={{ background: "none", border: "none", color: "var(--text-muted)", lineHeight: 0, cursor: "pointer" }}><Icon name="close" size={20} /></button>
            </div>

            <div style={{ padding: "10px 20px", display: "flex", gap: 6, flexWrap: "wrap", borderBottom: "1px solid var(--border)" }}>
              {(["Armas", "Armaduras", "Equipamento"] as const).map((g) => (
                <button
                  key={g}
                  onClick={() => setItemGroup(g)}
                  style={{
                    padding: "4px 12px", borderRadius: "var(--radius)", fontSize: "0.74rem", fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                    background: itemGroup === g ? ACCENT_DIM : "var(--surface-2)",
                    border: `1px solid ${itemGroup === g ? ACCENT_BORD : "var(--border)"}`,
                    color: itemGroup === g ? ACCENT_LIGHT : "var(--text-muted)",
                  }}
                >
                  {g}
                </button>
              ))}
              <input
                value={itemSearch}
                onChange={(e) => setItemSearch(e.target.value)}
                placeholder="Buscar…"
                aria-label="Buscar item"
                style={{ flex: 1, minWidth: 120, padding: "5px 10px", borderRadius: "var(--radius)", background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text)", fontSize: "0.78rem", fontFamily: "inherit" }}
              />
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "10px 20px", display: "flex", flexDirection: "column", gap: 4 }}>
              {filteredItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { if (item.weapon) addWeapon(item.id); else addGear(item.name); setShowItemPicker(false); }}
                  style={{ display: "flex", alignItems: "center", gap: 10, padding: "7px 10px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", cursor: "pointer", textAlign: "left", fontFamily: "inherit" }}
                >
                  <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text)", flexShrink: 0 }}>{item.name}</span>
                  <span style={{ fontSize: "0.68rem", color: "var(--text-subtle)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.detail}</span>
                  <span style={{ marginLeft: "auto", color: ACCENT_LIGHT, fontSize: "0.9rem" }} aria-hidden>+</span>
                </button>
              ))}
              {filteredItems.length === 0 && (
                <p style={{ fontSize: "0.78rem", color: "var(--text-subtle)", textAlign: "center", padding: 20 }}>Nenhum item encontrado.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── Subcomponentes ────────────────────────────────────────────────────────────

const attackBtn: React.CSSProperties = {
  padding: "4px 10px", borderRadius: "var(--radius)", background: ACCENT_DIM,
  border: `1px solid ${ACCENT_BORD}`, color: ACCENT_LIGHT, fontSize: "0.72rem",
  fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
};

const dmgBtn: React.CSSProperties = {
  padding: "4px 10px", borderRadius: "var(--radius)", background: "var(--glass)", backdropFilter: "blur(var(--glass-blur))",
  border: "1px solid var(--border)", color: "var(--text-muted)", fontSize: "0.72rem",
  fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
};

const moneyBtn: React.CSSProperties = {
  width: 34, borderRadius: "var(--radius)", background: "var(--surface-2)",
  border: "1px solid var(--border)", color: "var(--text-muted)", fontSize: "1rem",
  cursor: "pointer", fontFamily: "inherit",
};

function QuickActionBtn({ label, icon, onClick }: { label: string; icon?: IconName; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{ padding: "6px 12px", borderRadius: "var(--radius)", background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-muted)", fontSize: "0.76rem", fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
    >
      {icon && <Icon name={icon} size={16} className="sheet-ic" />}
      {label}
    </button>
  );
}

function ItemChip({ label, onRemove, accent }: { label: string; onRemove: () => void; accent?: boolean }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.74rem", padding: "4px 8px", borderRadius: "var(--radius)", background: accent ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${accent ? ACCENT_BORD : "var(--border)"}`, color: accent ? ACCENT_LIGHT : "var(--text-muted)" }}>
      {label}
      <button onClick={onRemove} aria-label={`Remover ${label}`}
        style={{ background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 4, lineHeight: 0 }}><Icon name="close" size={16} /></button>
    </span>
  );
}

/** Valor com condições: base riscada ao lado do efetivo quando diferem. */
function Eff({ base, efetivo, style }: { base: number; efetivo: number; style?: React.CSSProperties }) {
  if (base === efetivo) return <span style={style}>{signed(efetivo)}</span>;
  return (
    <span style={{ ...style, whiteSpace: "nowrap" }}>
      <s style={{ opacity: 0.55, fontWeight: 400, marginRight: 4 }}>{signed(base)}</s>
      <span style={{ color: efetivo < base ? "#ff8a8a" : "#7fd49b" }}>{signed(efetivo)}</span>
    </span>
  );
}

/** Mesmo ladrilho do StatChip, com o valor base riscado e a origem no título. */
function EffChip({ label, base, efetivo, unit = "", why }: { label: string; base: number; efetivo: number; unit?: string; why?: string }) {
  const changed = base !== efetivo;
  return (
    <div className={`sheet-tile${changed ? " sheet-tile--warn" : ""}`} title={why || undefined}>
      <span className="sheet-tile__label">{label}</span>
      <span className="sheet-tile__value">
        {changed && <s style={{ opacity: 0.5, fontSize: "0.7em", marginRight: 4 }}>{base}{unit}</s>}
        {efetivo}{unit}
      </span>
    </div>
  );
}

interface EffectRow { label: string; base?: number; efetivo: number; unit?: string; why: string }

/** "Defesa 17 → 12" (ou só o ajuste, "+2"/"−5") com a origem embaixo. */
function EffectLine({ label, base, efetivo, unit = "", why }: EffectRow) {
  return (
    <li style={{ display: "flex", flexDirection: "column", gap: 1, minWidth: 0 }}>
      <span style={{ fontSize: "0.76rem", color: "var(--text)", fontWeight: 700 }}>
        {label}{" "}
        {base !== undefined
          ? <>{base !== efetivo && <s style={{ opacity: 0.55, fontWeight: 400 }}>{base}{unit}</s>} {efetivo}{unit}</>
          : <span style={{ color: efetivo < 0 ? "#ff8a8a" : "#7fd49b" }}>{sinal(efetivo)}{unit}</span>}
      </span>
      {why && <span style={{ fontSize: "0.66rem", color: "var(--text-subtle)", lineHeight: 1.4, overflowWrap: "anywhere" }}>{why}</span>}
    </li>
  );
}

type Grupo = Parameters<typeof origensDoGrupo>[1];

/**
 * O que as condições marcadas fazem com a ficha, em números: Defesa, testes,
 * deslocamento e PM, com a origem de cada ajuste e os avisos de acúmulo.
 */
function ConditionEffects({
  cond, derivadas, marcadas, defesa, desloc, skillValue, onRepeat,
}: {
  cond: ReturnType<typeof condicoesNaFicha>["r"];
  derivadas: ReturnType<typeof condicoesNaFicha>["derivadas"];
  marcadas: string[];
  defesa: ReturnType<typeof defesaSobCondicoes>;
  desloc: ReturnType<typeof deslocamentoSobCondicoes>;
  skillValue: (s: Skill) => ValorEfetivo;
  onRepeat: (id: string) => void;
}) {
  const grupo = (alvos: Grupo) => origensDoGrupo(cond.ativas, alvos);
  const soma = (o: OrigemMod[]) => o.filter((x) => !x.ignorado).reduce((a, x) => a + x.valor, 0);
  const lines: EffectRow[] = [];

  if (defesa.origens.length) lines.push({ label: "Defesa", base: defesa.base, efetivo: defesa.efetivo, why: explicarOrigens(defesa.origens) });
  for (const o of defesa.situacional) {
    lines.push({ label: o.alvo === "defesaCorpo" ? "Defesa contra corpo a corpo" : "Defesa contra distância", efetivo: o.valor, why: explicarOrigens([o]) });
  }
  for (const id of ["reflexos", "percepcao", "iniciativa"]) {
    const sk = SKILL_BY_ID[id];
    const v = skillValue(sk);
    if (v.efetivo !== v.base) lines.push({ label: sk.name, base: v.base, efetivo: v.efetivo, why: explicarOrigens(v.origens) });
  }
  const gerais: [string, Grupo][] = [
    ["Ataques", ["ataque"]],
    ["Ataques corpo a corpo", ["ataqueCorpo"]],
    ["Todas as perícias", ["pericias"]],
    ["Perícias físicas (For/Des/Con)", ["fisicas", "forDes"]],
    ["Perícias mentais (Int/Sab/Car)", ["mentais"]],
  ];
  for (const [label, alvos] of gerais) {
    const o = grupo(alvos);
    if (o.length) lines.push({ label, efetivo: soma(o), why: explicarOrigens(o) });
  }
  if (desloc.origens.length) lines.push({ label: "Deslocamento", base: desloc.base, efetivo: desloc.efetivo, unit: "m", why: desloc.origens.join("; ") });
  const pm = grupo(["custoPM"]);
  if (pm.length) lines.push({ label: "Custo em PM", efetivo: soma(pm), why: explicarOrigens(pm) });
  const armadura = grupo(["penalidadeArmadura"]);
  if (armadura.length) lines.push({ label: "Penalidade de armadura", efetivo: soma(armadura), why: explicarOrigens(armadura) });

  const repetiveis = marcadas.filter((id) => CONDITION_BY_ID[id]?.repetida);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "12px 14px", minWidth: 0 }}>
      <p className="sheet-card__title">Efeitos das condições na ficha</p>

      {cond.avisos.length > 0 && (
        <PlayAlert tone="warn" title={<><Icon name="alert" size={16} className="sheet-ic" />Acúmulo de efeitos</>}>
          <ul style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 2 }}>
            {cond.avisos.map((a, i) => (
              <li key={i} style={{ fontSize: "0.74rem", color: "var(--text)", overflowWrap: "anywhere" }}>{a}</li>
            ))}
          </ul>
        </PlayAlert>
      )}

      {derivadas.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {derivadas.map((d) => (
            <span key={d.id} title={CONDITION_BY_ID[d.id]?.desc}
              style={{ fontSize: "0.7rem", padding: "3px 8px", borderRadius: "var(--radius-xs)", border: "1px dashed var(--border-accent)", color: "var(--text-muted)", maxWidth: "100%", overflowWrap: "anywhere" }}>
              {d.nome} <span style={{ color: "var(--text-subtle)" }}>· {d.origem}</span>
            </span>
          ))}
        </div>
      )}

      {lines.length > 0 ? (
        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(220px, 100%), 1fr))", gap: 8 }}>
          {lines.map((l, i) => <EffectLine key={i} {...l} />)}
        </ul>
      ) : (
        <p style={{ fontSize: "0.72rem", color: "var(--text-subtle)" }}>Sem efeito numérico na ficha — aplique a regra descrita na condição.</p>
      )}

      {cond.restricoes.length > 0 && (
        <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", lineHeight: 1.5 }}>
          <strong>Restrições:</strong> {cond.restricoes.map((x) => RESTRICAO_LABEL[x]).join("; ")}.
        </p>
      )}

      {repetiveis.length > 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: "0.66rem", color: "var(--text-subtle)" }}>Sofreu de novo?</span>
          {repetiveis.map((id) => {
            const c = CONDITION_BY_ID[id];
            return (
              <button key={id} onClick={() => onRepeat(id)} style={{ ...dmgBtn, padding: "3px 8px", fontSize: "0.68rem" }}
                title={`${c.name} outra vez vira ${CONDITION_BY_ID[c.repetida ?? ""]?.name ?? "uma condição pior"}`}>
                +{c.name}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
