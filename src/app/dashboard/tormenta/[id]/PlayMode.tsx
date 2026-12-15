"use client";

// ─── TORMENTA 20 — Modo Jogar ────────────────────────────────────────────────
// Mesa do jogador: rolagens, PV/PM, condições, magias por PM, descanso e
// mochila. As regras calculáveis vêm de src/lib/tormenta/play.ts.

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { BookOpen, Brain, Dices, Moon, Plus, Shield, Swords, Wind, X, Zap } from "lucide-react";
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
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { ConditionPicker, ActiveConditionChips } from "@/components/play/ConditionPicker";
import { PLAY_THEME } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import type { RollOutcome } from "@/lib/dice/expression";
import { summarizeOutcome } from "@/lib/items/custom";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { Badge, Button, Dialog, Empty, IconButton, Input, Meter, Note, Orb, Panel, Segmented, Select, Stat, Tabs } from "@/components/kit";
import "./ficha.css";

// Literais para o three.js, que não lê variável CSS.
const ACCENT       = PLAY_THEME.tormenta.accent;
const ACCENT_LIGHT = PLAY_THEME.tormenta.accentLight;

type Aba = "testes" | "combate" | "magias" | "mochila" | "poderes";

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
  const [aba, setAba] = useState<Aba>("testes");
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

  const abas: { id: Aba; label: string; count?: number }[] = [
    { id: "testes", label: "Testes" },
    { id: "combate", label: "Combate", count: weapons.length },
    { id: "magias", label: "Magias", count: knownSpells.length },
    { id: "mochila", label: "Mochila", count: weaponIds.length + equipment.length },
    { id: "poderes", label: "Poderes", count: powers.length },
  ];

  return (
    <>
      <Panel tone="glow">
        <div className="k-stack">
          <div className="tfi-vitals">
            <PlayVital
              label="Pontos de Vida" tone="auto" cur={pv.cur} max={pv.max} temp={pv.temp}
              note={dead ? "Morto" : dying ? "Sangrando" : undefined}
              onDelta={(d) => (d < 0 ? damagePv(-d) : healPv(d))}
              onTemp={setPvTemp}
            />
            <PlayVital
              label="Pontos de Mana" tone="mana" cur={pm.cur} max={pm.max} temp={pm.temp}
              onDelta={(d) => (d < 0 ? spendPm(-d) : recoverPm(d))}
              onTemp={setPmTemp}
            />
          </div>
          <div className="tfi-stats">
            <EffStat label="Defesa" base={defesa.base} efetivo={defesa.efetivo} why={explicarOrigens(defesa.origens)} />
            <EffStat label="Desloc." base={desloc.base} efetivo={desloc.efetivo} unit="m" why={desloc.origens.join("; ")} />
            <Stat label="Tibares" value={`T$ ${money}`} />
            <Stat label="Nível" value={level} accent />
          </div>
        </div>
      </Panel>

      {dying && (
        <Note tone="bad">
          <div className="k-stack">
            <strong>{dead ? "Morto" : "Inconsciente e sangrando"}</strong>
            <span>
              {dead
                ? `PV em ${pv.cur}: a morte ocorre em ${deathAt} PV.`
                : `No início do seu turno, teste de Constituição (CD ${STABILIZE_DC}). Se falhar, perde 1d6 PV. Morte em ${deathAt} PV.`}
            </span>
            {!dead && <Button size="sm" variant="danger" icon={<Dices />} onClick={rollStabilize}>Testar Constituição</Button>}
          </div>
        </Note>
      )}

      {conditions.length > 0 && (
        <Panel title="Condições ativas" pad="tight">
          <div className="k-stack">
            <ActiveConditionChips all={CONDITIONS} active={marcadas} onRemove={toggleCondition} categoryColor={CATEGORY_COLOR} />
            <ConditionEffects cond={cond} derivadas={derivadas} marcadas={marcadas} defesa={defesa} desloc={desloc} skillValue={skillValue} onRepeat={repeatCondition} />
          </div>
        </Panel>
      )}

      <div className="k-split" style={{ "--k-aside": "360px" } as CSSProperties}>
        <div className="k-stack">
          <Tabs<Aba> label="Seções do modo Jogar" items={abas} value={aba} onChange={setAba} />

          {aba === "testes" && (
            <>
              <Panel title="Atributos" eyebrow="Toque para rolar 1d20 + valor" pad="tight">
                <div className="tfi-orbs">
                  {ATTR_KEYS.map((k) => {
                    const ev = atributoSobCondicoes(k, attrs[k], cond);
                    return (
                      <Orb
                        key={k}
                        label={ATTR_ABBR[k]}
                        value={signed(attrs[k])}
                        mod={ev.efetivo !== ev.base ? `teste ${signed(ev.efetivo)}` : undefined}
                        onClick={() => quickRoll(`Teste de ${ATTR_LABEL[k]}`, ev.efetivo)}
                        title={`Rolar teste de ${ATTR_LABEL[k]} (1d20 ${signed(ev.efetivo)})${ev.origens.length ? `: ${explicarOrigens(ev.origens)}` : ""}`}
                      />
                    );
                  })}
                </div>
              </Panel>

              <Panel title="Defesas e iniciativa" pad="tight">
                <div className="tfi-chips">
                  <Button icon={<Zap />} onClick={() => rollSkill("iniciativa", "Iniciativa")}>Iniciativa</Button>
                  <Button icon={<Shield />} onClick={() => rollSkill("fortitude", "Fortitude")}>Fortitude</Button>
                  <Button icon={<Wind />} onClick={() => rollSkill("reflexos", "Reflexos")}>Reflexos</Button>
                  <Button icon={<Brain />} onClick={() => rollSkill("vontade", "Vontade")}>Vontade</Button>
                </div>
              </Panel>

              <Panel
                title="Perícias"
                eyebrow={`treinada +${skillBonus(level, 0, true) - halfLevel} · metade do nível (+${halfLevel}) e atributo já incluídos${conditions.length > 0 ? " · riscado = sem condições" : ""}`}
                pad="tight"
              >
                <div className="tfi-skills">
                  {SKILLS.map((s) => {
                    const trained = !!skillsData[s.id];
                    const ev = skillValue(s);
                    // "Somente treinada": sem treinamento, o teste não pode ser feito.
                    const blocked = s.trainedOnly && !trained;
                    const why = explicarOrigens(ev.origens);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        className="tfi-skill"
                        data-on={trained || undefined}
                        disabled={blocked}
                        onClick={() => rollSkill(s.id, s.name)}
                        title={blocked ? `${s.name} é somente treinada: sem treinamento, não dá para testar` : `Rolar ${s.name} (1d20 ${signed(ev.efetivo)})${why ? `: ${why}` : ""}`}
                      >
                        <span>{s.name}{s.trainedOnly && !trained ? " (exige treino)" : ""}</span>
                        <b><Eff base={ev.base} efetivo={ev.efetivo} /></b>
                      </button>
                    );
                  })}
                </div>
              </Panel>
            </>
          )}

          {aba === "combate" && (
            weapons.length === 0 ? (
              <Empty icon={<Swords />} title="Nenhuma arma na mochila" action={<Button onClick={() => { setItemGroup("Armas"); setShowItemPicker(true); }}>Adicionar arma</Button>}>
                Guarde uma arma na mochila para rolar ataque e dano daqui.
              </Empty>
            ) : (
              <div className="k-stack">
                {weapons.map((w, i) => {
                  const crit = parseCritical(w.critical);
                  const { bonus, value, attr, skillName } = attackBonus(w);
                  const dmgAttr = damageUsesStrength(w) ? attrs.for : 0;
                  return (
                    <Panel key={`${w.id}-${i}`} title={w.name} eyebrow={`${skillName} · ${w.critical} · ${w.damageType ?? "sem tipo"}${w.range ? ` · alcance ${w.range}` : ""}`} pad="tight">
                      <div className="tfi-weapon">
                        <div className="tfi-weapon__acts">
                          <Button variant="primary" onClick={() => rollAttack(w)} title={explicarOrigens(value.origens) || undefined}>
                            Atacar <Eff base={value.base} efetivo={bonus} />
                          </Button>
                          {parseDamageDice(w.damage) && (
                            <>
                              <Button onClick={() => rollDamage(w, false)}>Dano {w.damage}{dmgAttr !== 0 ? signed(dmgAttr) : ""}</Button>
                              {crit && (
                                <Button onClick={() => rollDamage(w, true)} title={`Margem de ameaça ${crit.threat} · multiplicador x${crit.multiplier}`}>
                                  Crítico x{crit.multiplier}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                        {!isRanged(w) && (
                          <div className="k-row">
                            <span className="k-small">Atacar com</span>
                            <Segmented<AttrKey>
                              label={`Atributo do ataque com ${w.name}`}
                              value={attr}
                              onChange={(k) => setWeaponAttr((prev) => ({ ...prev, [w.id]: k }))}
                              options={(["for", "des"] as AttrKey[]).map((k) => ({ id: k, label: ATTR_ABBR[k] }))}
                            />
                          </div>
                        )}
                      </div>
                    </Panel>
                  );
                })}
              </div>
            )
          )}

          {aba === "magias" && (
            knownSpells.length === 0 ? (
              <Empty icon={<BookOpen />} title="Sem magias">Esta ficha ainda não conhece nenhuma magia.</Empty>
            ) : (
              <Panel title="Grimório" eyebrow="Lançar gasta PM">
                <div className="k-stack">
                  {custoExtra !== 0 && (
                    <Note>{explicarOrigens(origensDoGrupo(cond.ativas, ["custoPM"]))}: todo custo em PM está {sinal(custoExtra)}.</Note>
                  )}
                  {knownSpells.map((sp) => {
                    const circle = sp.circle as 1 | 2 | 3 | 4 | 5;
                    const legacy = sp.circle < 1;
                    const cost = legacy ? 0 : spellPmCost(circle, custoExtra);
                    const affordable = !legacy && pm.cur + pm.temp >= cost;
                    return (
                      <div key={sp.id} className="tfi-card tfi-spell">
                        <div>
                          <span className="tfi-card__name">{sp.name}</span>
                          {!legacy && <span className="tfi-card__meta"> · {sp.school} · {sp.circle}º círculo</span>}
                          <p className="tfi-card__text">{sp.description}</p>
                        </div>
                        <Button
                          size="sm"
                          variant={affordable ? "primary" : "secondary"}
                          onClick={() => castSpell(circle)}
                          disabled={!affordable}
                          title={legacy ? "Custo desconhecido" : affordable ? `Gastar ${cost} PM` : "PM insuficiente"}
                        >
                          {legacy ? "— PM" : `Lançar · ${cost} PM`}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </Panel>
            )
          )}

          {aba === "mochila" && (
            <>
              <Panel title="Mochila" actions={<Button size="sm" icon={<Plus />} onClick={() => setShowItemPicker(true)}>Adicionar item</Button>}>
                <div className="tfi-chips">
                  {weaponIds.map((id, i) => (
                    <span key={`w-${id}-${i}`} className="tfi-item" data-weapon>
                      {WEAPON_BY_ID[id]?.name ?? id}
                      <IconButton label={`Remover ${WEAPON_BY_ID[id]?.name ?? id}`} size="sm" onClick={() => removeWeapon(i)}><X /></IconButton>
                    </span>
                  ))}
                  {equipment.map((name, i) => (
                    <span key={`g-${name}-${i}`} className="tfi-item">
                      {name}
                      <IconButton label={`Remover ${name}`} size="sm" onClick={() => removeGear(i)}><X /></IconButton>
                    </span>
                  ))}
                  {weaponIds.length === 0 && equipment.length === 0 && <p className="k-text">Nada carregado ainda.</p>}
                </div>
              </Panel>
              <CustomItemsPanel characterId={characterId} initial={customItems} onRoll={rollItem} />
            </>
          )}

          {aba === "poderes" && (
            powers.length === 0 ? (
              <Empty icon={<Zap />} title="Nenhum poder ainda">Os poderes escolhidos ao evoluir aparecem aqui.</Empty>
            ) : (
              <div className="tfi-cards">
                {powers.slice().sort((a, b) => a.level - b.level).map((p, i) => (
                  <div key={`${p.id}-${i}`} className="tfi-card">
                    <span className="tfi-card__name">{p.name}</span>
                    <span className="tfi-card__meta">Nível {p.level}</span>
                    <span className="tfi-card__text">{p.description}</span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        <aside className="tfi-aside" aria-label="Mesa">
          <Panel title="Dados" pad="tight">
            <DicePanel theme={PLAY_THEME.tormenta} features={{ qty: true, pickMode: true }} onRoll={handleDiceRoll} />
          </Panel>
          <Panel title="Últimas rolagens" pad="tight">
            <RollHistory log={historico} onClear={() => setRollHistory([])} />
          </Panel>
          <Panel title="Condições" pad="tight">
            <ConditionPicker all={CONDITIONS} active={conditions} onToggle={toggleCondition} categoryColor={CATEGORY_COLOR} />
          </Panel>
          <Panel title="Descanso" pad="tight">
            <div className="k-stack">
              <p className="k-small">Oito horas de sono recuperam PV e PM conforme o nível e a qualidade do descanso.</p>
              <Select value={restQuality} onChange={(e) => setRestQuality(e.target.value as RestQuality)} aria-label="Qualidade do descanso">
                {(Object.keys(REST_LABEL) as RestQuality[]).map((q) => <option key={q} value={q}>{REST_LABEL[q]}</option>)}
              </Select>
              <Button variant="primary" block icon={<Moon />} onClick={doRest}>Descansar: +{restRecovery(level, restQuality)} PV e PM</Button>
            </div>
          </Panel>
          <Panel title="Tibares" pad="tight">
            <div className="k-stack">
              <p className="tfi-money">T$ {money}</p>
              <div className="tfi-row">
                <Input numeric type="number" value={moneyInput} onChange={(e) => setMoneyInput(e.target.value)} placeholder="0" aria-label="Valor em tibares" />
                <Button onClick={() => adjustMoney(1)} aria-label="Receber">Receber</Button>
                <Button onClick={() => adjustMoney(-1)} aria-label="Gastar">Gastar</Button>
              </div>
            </div>
          </Panel>
        </aside>
      </div>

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
    </>
  );
}

// ── Subcomponentes ────────────────────────────────────────────────────────────

/** Barra de PV/PM com ajuste rápido. onDelta recebe a variação; onTemp, o valor absoluto. */
function PlayVital({ label, tone, cur, max, temp, note, onDelta, onTemp }: {
  label: string; tone: "auto" | "mana"; cur: number; max: number; temp: number; note?: string;
  onDelta: (d: number) => void; onTemp: (v: number) => void;
}) {
  return (
    <div className="tfi-vital">
      <Meter label={label} value={cur} max={max} tone={tone} size="lg" display={`${cur}${temp > 0 ? ` +${temp}` : ""} / ${max}`} />
      {note && <Badge tone="bad">{note}</Badge>}
      <div className="tfi-vital__btns">
        {[-5, -1, 1, 5].map((d) => (
          <Button key={d} size="sm" aria-label={`${d < 0 ? "Tirar" : "Somar"} ${Math.abs(d)} em ${label}`} onClick={() => onDelta(d)}>
            {d > 0 ? `+${d}` : `−${Math.abs(d)}`}
          </Button>
        ))}
      </div>
      <div className="tfi-vital__temp">
        <span>Temporários</span>
        <Input numeric type="number" min={0} value={temp} onChange={(e) => onTemp(Number(e.target.value) || 0)} aria-label={`${label} temporários`} />
      </div>
    </div>
  );
}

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
