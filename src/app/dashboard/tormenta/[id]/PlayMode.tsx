"use client";

// ─── TORMENTA 20 — Modo Jogar ────────────────────────────────────────────────
// Tudo em linhas: no alto, a mesa (PV, PM, defesa, dados, histórico, condições e
// descanso); embaixo, uma aba por assunto, com uma linha por rolagem. As regras calculáveis vêm de src/lib/tormenta/play.ts.

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Backpack, BookOpen, Dices, Moon, NotebookPen, Plus, Sparkles, Swords, Target, Trash2, Zap } from "lucide-react";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, SKILLS, SKILL_BY_ID, skillBonus, type AttrKey, type Skill } from "@/lib/tormenta/data";
import { WEAPONS, WEAPON_BY_ID, ARMORS, GEAR, type Weapon } from "@/lib/tormenta/items";
import { CONDITIONS, CONDITION_BY_ID } from "@/lib/tormenta/conditions";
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
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { VitalBar } from "@/components/play/VitalBar";
import { InfoRow, Line, RollRow, Rows } from "@/components/play/rows";
import type { Trait } from "@/components/ficha/paper";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import type { RollOutcome } from "@/lib/dice/expression";
import { summarizeOutcome } from "@/lib/items/custom";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { Button, Chip, Dialog, Empty, IconButton, Input, Note, Segmented, Select, Stat, Tabs, Textarea, type TabItem } from "@/components/kit";
import { itemName } from "../_ficha/model";
import "./ficha.css";

// Literais para o three.js, que não lê variável CSS.
const ACCENT       = PLAY_THEME.tormenta.accent;
const ACCENT_LIGHT = PLAY_THEME.tormenta.accentLight;

type Aba = "combate" | "pericias" | "magias" | "mochila" | "poderes" | "diario";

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
  powers: Trait[];
  notes: string; setNotes: (v: string) => void;
  save: (patch: Record<string, unknown>) => void;
  characterId: string;
  customItems: unknown;
}

export function PlayMode({
  level, attrs, skillsData, defense, movement,
  pv, setPv, pm, setPm, conditions, setConditions, money, setMoney,
  weaponIds, setWeaponIds, equipment, setEquipment, spells, powers, notes, setNotes, save, characterId, customItems,
}: Props) {
  // Rolador
  const [rollHistory, setRollHistory] = useState<RollEntry[]>([]);
  const [fxRoll, setFxRoll] = useState<RollEntry | null>(null);
  const rollId = useRef(0);

  // Painéis
  const [aba, setAba] = useState<Aba>("combate");
  const [moneyInput, setMoneyInput] = useState("");
  const [restQuality, setRestQuality] = useState<RestQuality>("normal");
  // Atributo do teste de ataque por arma: a regra manda Luta (Força), mas armas
  // leves/de arremesso podem usar Destreza (adaga, poder Acuidade com Arma).
  const [weaponAttr, setWeaponAttr] = useState<Record<string, AttrKey>>({});

  const [showItemPicker, setShowItemPicker] = useState(false);
  const closePicker = useCallback(() => setShowItemPicker(false), []);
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

  /** Linha de perícia: "somente treinada" sem treino não pode ser testada. */
  function skillRow(id: string) {
    const s = SKILL_BY_ID[id];
    const trained = !!skillsData[s.id];
    const ev = skillValue(s);
    const blocked = s.trainedOnly && !trained;
    return {
      on: trained,
      bonus: <Eff base={ev.base} efetivo={ev.efetivo} />,
      name: s.name,
      meta: `${ATTR_LABEL[s.attr]}${trained ? " · treinada" : blocked ? " · exige treino" : ""}`,
      disabled: blocked,
      title: explicarOrigens(ev.origens) || undefined,
    };
  }
  const rollSkill = (id: string) => quickRoll(SKILL_BY_ID[id].name, skillValue(SKILL_BY_ID[id]).efetivo);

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

  const pickerItems =
    itemGroup === "Armas"
      ? WEAPONS.map((w) => ({ id: w.id, name: w.name, detail: `${w.damage} · ${w.critical} · M$ ${w.price}`, weapon: true }))
      : itemGroup === "Armaduras"
        ? ARMORS.map((a) => ({ id: a.id, name: a.name, detail: `Defesa +${a.defenseBonus} · M$ ${a.price}`, weapon: false }))
        : GEAR.map((g) => ({ id: g.id, name: g.name, detail: `M$ ${g.price} · ${g.description}`, weapon: false }));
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

  const abas: TabItem<Aba>[] = [
    { id: "combate", label: "Combate", icon: <Swords /> },
    { id: "pericias", label: "Perícias", icon: <Target /> },
    ...(knownSpells.length > 0 ? [{ id: "magias" as const, label: "Magias", icon: <Sparkles /> }] : []),
    { id: "poderes", label: "Poderes", icon: <Zap /> },
    { id: "mochila", label: "Mochila", icon: <Backpack />, count: weaponIds.length + equipment.length },
    { id: "diario", label: "Diário", icon: <NotebookPen /> },
  ];

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-5, 20px)" } as CSSProperties}>
      {/* A mesa: o que serve a qualquer cena, sempre à vista. */}
      <div className="dl">
        <Line label="Pontos de Vida">
          <VitalBar
            label="Pontos de Vida" color={hpColor(pv.cur, pv.max)} cur={pv.cur} max={pv.max} temp={pv.temp} min={deathAt} bigStep={5}
            onDelta={(d) => (d < 0 ? damagePv(-d) : healPv(d))}
            onTemp={setPvTemp}
            note={dead ? "Morto" : dying ? "Sangrando" : undefined}
            warn={dying}
          />
        </Line>

        {dying && (
          <Line label={dead ? "Morto" : "Sangrando"} tone="bad">
            <span className="k-text">
              {dead
                ? `PV em ${pv.cur}: a morte ocorre em ${deathAt} PV.`
                : `No início do seu turno, teste de Constituição (CD ${STABILIZE_DC}). Se falhar, perde 1d6 PV. Morte em ${deathAt} PV.`}
            </span>
            {!dead && <Button size="sm" variant="danger" icon={<Dices />} onClick={rollStabilize}>Testar Constituição</Button>}
          </Line>
        )}

        <Line label="Pontos de Mana">
          <VitalBar
            label="Pontos de Mana" color="#60a5fa" cur={pm.cur} max={pm.max} temp={pm.temp} bigStep={5}
            onDelta={(d) => (d < 0 ? spendPm(-d) : recoverPm(d))}
            onTemp={setPmTemp}
          />
        </Line>

        <Line label="Defesa">
          <EffStat label="Defesa" base={defesa.base} efetivo={defesa.efetivo} why={explicarOrigens(defesa.origens)} />
          <EffStat label="Deslocamento" base={desloc.base} efetivo={desloc.efetivo} unit=" m" why={desloc.origens.join("; ")} />
          <Stat label="Nível" value={level} />
        </Line>

        <Line label="Dados">
          <DicePanel row theme={PLAY_THEME.tormenta} features={{ qty: true, pickMode: true }} onRoll={handleDiceRoll} />
        </Line>

        <Line label="Histórico">
          <RollHistory log={historico} onClear={() => setRollHistory([])} />
        </Line>

        <Line label="Condições" hint="Toque para marcar ou tirar">
          <div className="k-row" role="group" aria-label="Condições" style={{ "--k-gap": "6px" } as CSSProperties}>
            {CONDITIONS.map((c) => <Chip key={c.id} on={conditions.includes(c.id)} title={c.desc} onClick={() => toggleCondition(c.id)}>{c.name}</Chip>)}
          </div>
        </Line>

        {conditions.length > 0 && (
          <Line label="Efeitos" hint="O que as condições mudam na ficha">
            <ConditionEffects cond={cond} derivadas={derivadas} marcadas={marcadas} defesa={defesa} desloc={desloc} skillValue={skillValue} onRepeat={repeatCondition} />
          </Line>
        )}

        <Line label="Descanso" hint="Oito horas de sono">
          <Select className="dl-select" value={restQuality} onChange={(e) => setRestQuality(e.target.value as RestQuality)} aria-label="Qualidade do descanso">
            {(Object.keys(REST_LABEL) as RestQuality[]).map((q) => <option key={q} value={q}>{REST_LABEL[q]}</option>)}
          </Select>
          <Button size="sm" variant="secondary" icon={<Moon />} onClick={doRest}>Descansar: +{restRecovery(level, restQuality)} PV e PM</Button>
        </Line>
      </div>

      <Tabs<Aba> label="Seções do modo Jogar" items={abas} value={aba} onChange={setAba} />

      {aba === "combate" && (
        <>
          <Rows title="Ataques">
            <RollRow {...skillRow("iniciativa")} onRoll={() => rollSkill("iniciativa")} />
            {weapons.map((w, i) => {
              const crit = parseCritical(w.critical);
              const { bonus, value, attr, skillName } = attackBonus(w);
              const dmgAttr = damageUsesStrength(w) ? attrs.for : 0;
              const rolls = !!parseDamageDice(w.damage);
              return (
                <RollRow
                  key={`${w.id}-${i}`}
                  bonus={<Eff base={value.base} efetivo={bonus} />}
                  name={w.name}
                  meta={[skillName, w.critical, w.damageType, w.range && `alcance ${w.range.toLowerCase()}`].filter(Boolean).join(" · ")}
                  title={explicarOrigens(value.origens) || undefined}
                  onRoll={() => rollAttack(w)}
                  damage={rolls ? `${w.damage}${dmgAttr !== 0 ? signed(dmgAttr) : ""}` : undefined}
                  onDamage={() => rollDamage(w, false)}
                >
                  {rolls && crit && <Button size="sm" variant="ghost" onClick={() => rollDamage(w, true)} title={`Margem de ameaça ${crit.threat}, multiplicador x${crit.multiplier}`}>Crítico x{crit.multiplier}</Button>}
                  {!isRanged(w) && (
                    <Segmented<AttrKey>
                      label={`Atributo do ataque com ${w.name}`}
                      value={attr}
                      onChange={(k) => setWeaponAttr((prev) => ({ ...prev, [w.id]: k }))}
                      options={(["for", "des"] as AttrKey[]).map((k) => ({ id: k, label: ATTR_ABBR[k] }))}
                    />
                  )}
                </RollRow>
              );
            })}
          </Rows>
          {weapons.length === 0 && (
            <Empty icon={<Swords />} title="Nenhuma arma na mochila" action={<Button onClick={() => { setItemGroup("Armas"); setShowItemPicker(true); }}>Adicionar arma</Button>}>
              Guarde uma arma na mochila para rolar ataque e dano daqui.
            </Empty>
          )}

          <Rows title="Resistências">
            {["fortitude", "reflexos", "vontade"].map((id) => <RollRow key={id} {...skillRow(id)} onRoll={() => rollSkill(id)} />)}
          </Rows>

          <Rows title="Atributos">
            {ATTR_KEYS.map((k) => {
              const ev = atributoSobCondicoes(k, attrs[k], cond);
              return (
                <RollRow
                  key={k} bonus={<Eff base={ev.base} efetivo={ev.efetivo} />} name={ATTR_LABEL[k]} meta={`Valor ${attrs[k]}`}
                  title={ev.origens.length ? explicarOrigens(ev.origens) : undefined}
                  onRoll={() => quickRoll(`Teste de ${ATTR_LABEL[k]}`, ev.efetivo)}
                />
              );
            })}
          </Rows>
        </>
      )}

      {aba === "pericias" && (
        <Rows title="Perícias" hint={`Metade do nível (+${halfLevel}), atributo e treino já somados${conditions.length > 0 ? "; riscado = sem condições" : ""}`}>
          {SKILLS.map((s) => <RollRow key={s.id} {...skillRow(s.id)} onRoll={() => rollSkill(s.id)} />)}
        </Rows>
      )}

      {aba === "magias" && (
        knownSpells.length === 0 ? (
          <Empty icon={<BookOpen />} title="Sem magias">Esta ficha ainda não conhece nenhuma magia.</Empty>
        ) : (
          <>
            {custoExtra !== 0 && <Note>{explicarOrigens(origensDoGrupo(cond.ativas, ["custoPM"]))}: todo custo em PM está {sinal(custoExtra)}.</Note>}
            <Rows title="Magias conhecidas" hint={`Lançar gasta PM. Restam ${pm.cur + pm.temp}.`}>
              {knownSpells.map((sp) => {
                const circle = sp.circle as 1 | 2 | 3 | 4 | 5;
                const legacy = sp.circle < 1;
                const cost = legacy ? 0 : spellPmCost(circle, custoExtra);
                const affordable = !legacy && pm.cur + pm.temp >= cost;
                return (
                  <InfoRow key={sp.id} name={legacy ? sp.name : `${sp.name} · ${sp.circle}º círculo, ${sp.school.toLowerCase()}`} meta={sp.description}>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => castSpell(circle)}
                      disabled={!affordable}
                      title={legacy ? "Custo desconhecido" : affordable ? `Gastar ${cost} PM` : "PM insuficiente"}
                    >
                      {legacy ? "— PM" : `Lançar · ${cost} PM`}
                    </Button>
                  </InfoRow>
                );
              })}
            </Rows>
          </>
        )
      )}

      {aba === "mochila" && (
        <>
          <div className="dl">
            <Line label="Moedas">
              <Stat label="M$" value={money} />
              <Input numeric type="number" className="dl-select" value={moneyInput} onChange={(e) => setMoneyInput(e.target.value)} placeholder="0" aria-label="Valor em moedas" />
              <Button size="sm" onClick={() => adjustMoney(1)}>Receber</Button>
              <Button size="sm" onClick={() => adjustMoney(-1)}>Gastar</Button>
            </Line>
          </div>
          <Rows title="Mochila" hint={<Button size="sm" variant="primary" icon={<Plus />} onClick={() => setShowItemPicker(true)}>Adicionar item</Button>}>
            {weaponIds.map((id, i) => {
              const w = WEAPON_BY_ID[id];
              return (
                <InfoRow key={`w-${id}-${i}`} on name={w?.name ?? id} meta={w && `Arma · ${w.damage} · ${w.critical}`}>
                  <IconButton label={`Remover ${w?.name ?? id}`} size="sm" onClick={() => removeWeapon(i)}><Trash2 /></IconButton>
                </InfoRow>
              );
            })}
            {equipment.map((e, i) => (
              <InfoRow key={`g-${e}-${i}`} name={itemName(e)}>
                <IconButton label={`Remover ${itemName(e)}`} size="sm" onClick={() => removeGear(i)}><Trash2 /></IconButton>
              </InfoRow>
            ))}
            {weaponIds.length === 0 && equipment.length === 0 && <InfoRow name="Nada carregado ainda" meta="Abra o catálogo e guarde o que o herói leva." />}
          </Rows>
          <div className="dl-own"><CustomItemsPanel characterId={characterId} initial={customItems} onRoll={rollItem} /></div>
        </>
      )}

      {aba === "poderes" && (
        <Rows title="Habilidades e poderes" hint="Raça, origem, classe e escolhas de nível">
          {powers.map((p, i) => <InfoRow key={`${p.name}-${i}`} name={p.name} meta={p.text} />)}
        </Rows>
      )}

      {aba === "diario" && (
        <div className="dl">
          <Line label="Diário" hint="Salva ao sair do campo">
            <Textarea
              rows={10}
              aria-label="Diário da campanha"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              onBlur={() => save({ notes })}
              placeholder="Pistas, nomes de NPCs, dívidas com o taverneiro…"
            />
          </Line>
        </div>
      )}

      <RollToast roll={fxRoll} color={ACCENT} edgeColor={ACCENT_LIGHT} emissive={PLAY_THEME.tormenta.dieEmissive} />

      <Dialog open={showItemPicker} onClose={closePicker} title="Guardar na mochila">
        <div className="k-stack">
          <Segmented<"Armas" | "Armaduras" | "Equipamento">
            label="Tipo de item"
            value={itemGroup}
            onChange={setItemGroup}
            options={(["Armas", "Armaduras", "Equipamento"] as const).map((g) => ({ id: g, label: g }))}
          />
          <Input value={itemSearch} onChange={(e) => setItemSearch(e.target.value)} placeholder="Buscar pelo nome…" aria-label="Buscar item" />
          <div className="k-list">
            {filteredItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="k-list__item"
                onClick={() => { if (item.weapon) addWeapon(item.id); else addGear(item.name); closePicker(); }}
              >
                <span><strong>{item.name}</strong> <span className="k-small">{item.detail}</span></span>
                <Plus aria-hidden width={16} height={16} />
              </button>
            ))}
            {filteredItems.length === 0 && <p className="k-text" style={{ padding: "var(--sp-4)" }}>Nenhum item com esse nome.</p>}
          </div>
        </div>
      </Dialog>
    </div>
  );
}

// ── Subcomponentes ────────────────────────────────────────────────────────────

/** Valor com condições: base riscada ao lado do efetivo quando diferem. */
function Eff({ base, efetivo }: { base: number; efetivo: number }) {
  if (base === efetivo) return <span>{signed(efetivo)}</span>;
  return (
    <span style={{ whiteSpace: "nowrap" }}>
      <s className="tfi-was">{signed(base)}</s>
      <span className={efetivo < base ? "tfi-down" : "tfi-up"}>{signed(efetivo)}</span>
    </span>
  );
}

function EffStat({ label, base, efetivo, unit = "", why }: { label: string; base: number; efetivo: number; unit?: string; why?: string }) {
  return (
    <Stat
      label={label}
      title={why || undefined}
      value={<>{base !== efetivo && <s className="tfi-was" style={{ fontSize: "0.6em" }}>{base}{unit}</s>}{efetivo}{unit}</>}
    />
  );
}

interface EffectRow { label: string; base?: number; efetivo: number; unit?: string; why: string }

function EffectLine({ label, base, efetivo, unit = "", why }: EffectRow) {
  return (
    <li>
      <b>
        {label}{" "}
        {base !== undefined
          ? <>{base !== efetivo && <s className="tfi-was">{base}{unit}</s>}{efetivo}{unit}</>
          : <span className={efetivo < 0 ? "tfi-down" : "tfi-up"}>{sinal(efetivo)}{unit}</span>}
      </b>
      {why && <span>{why}</span>}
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
    <div className="k-stack">
      {cond.avisos.length > 0 && (
        <Note tone="bad">
          <strong>Acúmulo de efeitos</strong>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {cond.avisos.map((a, i) => <li key={i}>{a}</li>)}
          </ul>
        </Note>
      )}

      {derivadas.length > 0 && (
        <div className="tfi-chips">
          {derivadas.map((d) => (
            <span key={d.id} title={CONDITION_BY_ID[d.id]?.desc} className="tfi-item">
              {d.nome} <span className="k-small">· {d.origem}</span>
            </span>
          ))}
        </div>
      )}

      {lines.length > 0 ? (
        <ul className="tfi-eff">{lines.map((l, i) => <EffectLine key={i} {...l} />)}</ul>
      ) : (
        <p className="k-small">Sem efeito numérico na ficha: aplique a regra descrita na condição.</p>
      )}

      {cond.restricoes.length > 0 && (
        <p className="k-text"><strong>Restrições:</strong> {cond.restricoes.map((x) => RESTRICAO_LABEL[x]).join("; ")}.</p>
      )}

      {repetiveis.length > 0 && (
        <div className="tfi-chips">
          <span className="k-small">Sofreu de novo?</span>
          {repetiveis.map((id) => {
            const c = CONDITION_BY_ID[id];
            return (
              <Button key={id} size="sm" onClick={() => onRepeat(id)} title={`${c.name} outra vez vira ${CONDITION_BY_ID[c.repetida ?? ""]?.name ?? "uma condição pior"}`}>
                +{c.name}
              </Button>
            );
          })}
        </div>
      )}
    </div>
  );
}
