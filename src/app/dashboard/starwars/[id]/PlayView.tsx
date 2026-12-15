"use client";

import { useRef, useState } from "react";
import { Dices, Plus, Swords, Backpack, Sparkles, Crosshair } from "lucide-react";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, SKILL_GRADE_BONUS, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SKILLS, SKILL_BY_ID } from "@/lib/starwars/skills";
import { planetSkillBonus, attributeDicePool } from "@/lib/starwars/creation";
import { getAvailableMilestones } from "@/lib/starwars/powers/registry";
import type { ClassAbility, ClassMilestone } from "@/lib/starwars/powers/types";
import { GENERAL_POWER_BY_ID } from "@/lib/starwars/powers/generalPowers";
import { ITEM_BY_ID, type StarWarsItem } from "@/lib/starwars/items";
import { damageLevelMultiplier, baseDamageValue, scaledDamage } from "@/lib/starwars/damage";
import type { RollOutcome } from "@/lib/dice/expression";
import { summarizeOutcome } from "@/lib/items/custom";
import { Badge, Button, Dialog, Empty, Field, Input, Note, Orb, Panel, Tabs, Textarea } from "@/components/kit";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { FreeConditionInput } from "@/components/play/ConditionPicker";
import { PLAY_THEME } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import {
  AbilityTags, GradeDot, ItemCatalog, OwnedItem, VitalControl, isSabreForm, resolveClassAbilities,
  type ClassPower, type EquipmentItem, type StarWarsSheetData, type VitalField, type VitalsNow,
} from "./sheetParts";

const T = PLAY_THEME.starwars;

type RollEntry = DiceFxRoll & { rolls: number[]; kept: number; bonus: number };
type DamageRow = { name: string; baseLabel: string; base: number; scales: boolean; notation?: string };
type PlayTab = "testes" | "habilidades" | "dano" | "mochila";

// Fora do componente: a aleatoriedade roda em handlers de evento, não no render.
const rollDie = (sides = 20) => Math.floor(Math.random() * sides) + 1;

type Props = VitalsNow & {
  characterId: string; customItems: unknown;
  sheet: StarWarsSheetData; attrs: Record<AttrKey, number>; skills: Record<string, SkillGrade>;
  generalPowerIds: string[]; classLevels: Record<string, number>; classPowers: ClassPower[];
  equipment: EquipmentItem[];
  addEquipment: (name: string, qty: number) => void; removeEquipment: (id: string) => void;
  addCatalogItem: (itemId: string) => void; setEquipmentQty: (id: string, qty: number) => void; toggleEquipped: (id: string) => void;
  adjust: (field: VitalField, delta: number) => void;
  setTempValue: (field: VitalField, value: number) => void;
  conditions: string[]; onConditions: (v: string[]) => void;
  notes: string; onNotes: (v: string) => void; onNotesBlur: () => void;
};

export function PlayView({
  characterId, customItems, sheet, attrs, skills, generalPowerIds, classLevels, classPowers,
  equipment, addEquipment, removeEquipment, addCatalogItem, setEquipmentQty, toggleEquipped,
  pvCur, peCur, ppCur, pvTemp, peTemp, ppTemp,
  adjust, setTempValue, conditions, onConditions, notes, onNotes, onNotesBlur,
}: Props) {
  const [tab, setTab] = useState<PlayTab>("testes");
  const [fxRoll, setFxRoll] = useState<RollEntry | null>(null);
  const [log, setLog] = useState<RollEntry[]>([]);
  const rollId = useRef(0);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQty, setNewItemQty] = useState(1);
  // Modificador global da ficha: o painel de dados mostra e edita, mas ele
  // também entra nas rolagens de perícia, atributo e habilidade.
  const [mod, setMod] = useState(0);
  const [rollChoice, setRollChoice] = useState<{ skillId: string; chosenAttr?: AttrKey } | null>(null);

  function push(entry: Omit<RollEntry, "id">) {
    const full: RollEntry = { ...entry, id: ++rollId.current };
    setFxRoll(full);
    setLog((l) => [full, ...l].slice(0, 5));
  }

  function doRoll(label: string, attr: AttrKey, bonus: number) {
    const pool = attributeDicePool(attrs[attr]);
    const rolls = Array.from({ length: pool.dice }, () => rollDie());
    const kept = pool.take === "highest" ? Math.max(...rolls) : Math.min(...rolls);
    push({ label, dice: 20, total: kept + bonus, rolls, kept, bonus, isCrit: kept === 20, isFumble: kept === 1 });
  }

  /** Resultado vindo do painel compartilhado, traduzido para o log do sistema. */
  function handleDiceRoll(r: DiceResult) {
    push({
      label: r.label, dice: r.sides, total: Math.max(1, r.total), rolls: r.rolls, kept: r.kept, bonus: r.mod,
      isCrit: r.sides === 20 && r.kept === 20, isFumble: r.sides === 20 && r.kept === 1,
    });
  }

  function skillTotal(skillId: string): number {
    return SKILL_GRADE_BONUS[skills[skillId] ?? "inexperiente"] + planetSkillBonus(sheet.planet, sheet.planetSkillChoice, skillId);
  }
  function rollSkillRow(skillId: string) {
    const skill = SKILL_BY_ID[skillId];
    if (!skill) return;
    if (skill.attrs.length === 1) { finalizeSkillRoll(skillId, skill.attrs[0], false); return; }
    setRollChoice({ skillId });
  }
  function chooseAttrForRoll(attr: AttrKey) {
    if (!rollChoice) return;
    if (attr === "sen" && rollChoice.skillId !== "dominio_forca") {
      setRollChoice({ ...rollChoice, chosenAttr: attr });
      return;
    }
    finalizeSkillRoll(rollChoice.skillId, attr, false);
    setRollChoice(null);
  }
  function choosePeSpend(spend: boolean) {
    if (!rollChoice?.chosenAttr) return;
    finalizeSkillRoll(rollChoice.skillId, rollChoice.chosenAttr, spend);
    setRollChoice(null);
  }
  function finalizeSkillRoll(skillId: string, attr: AttrKey, spendPe: boolean) {
    doRoll(SKILL_BY_ID[skillId].name, attr, skillTotal(skillId) + mod);
    if (spendPe) adjust("pe", -1);
  }

  function sabreRoll(a: ClassAbility | ClassMilestone, form: boolean) {
    // 6d6 × melhor atributo da perícia (mín. 1, para nunca zerar nem inverter o dano), escalado por
    // nível como qualquer habilidade de dano, + total da perícia Sabres de Luz fora da escala.
    // Forma: o resultado final é o dobro.
    const sabreSkill = SKILL_BY_ID["sabres_de_luz"];
    const bestAttr = sabreSkill.attrs.reduce((best, k) => (attrs[k] > attrs[best] ? k : best), sabreSkill.attrs[0]);
    const attrValue = Math.max(1, attrs[bestAttr]);
    const rolls = Array.from({ length: 6 }, () => rollDie(6));
    const diceSum = rolls.reduce((x, y) => x + y, 0);
    const skillBonus = skillTotal("sabres_de_luz");
    const scaled = scaledDamage(diceSum * attrValue, sheet.level) + skillBonus;
    const total = Math.max(0, form ? scaled * 2 + mod : scaled + mod);
    push({ label: `${form ? "Forma" : "Sabre"}: ${a.name}`, dice: 6, total, rolls, kept: diceSum, bonus: skillBonus + mod });
  }

  function activateAbility(a: ClassAbility | ClassMilestone) {
    if (a.weaponDamage === "sabre") {
      sabreRoll(a, isSabreForm(a));
      adjust("pe", -a.peCost);
      return;
    }
    if (a.dt !== undefined) {
      // Habilidade utilitária (não-combate): 1d20 + perícia declarada + mod, contra a DT cadastrada.
      // Habilidades antigas sem skillId caem no 1d20 + mod puro.
      const roll = rollDie();
      const skillBonus = a.skillId ? skillTotal(a.skillId) : 0;
      const skillLabel = a.skillId ? ` — ${SKILL_BY_ID[a.skillId]?.name}` : "";
      push({
        label: `Teste: ${a.name}${skillLabel} (DT ${a.dt})`, dice: 20, total: roll + skillBonus + mod, rolls: [roll], kept: roll, bonus: skillBonus + mod,
        isCrit: roll === 20, isFumble: roll === 1,
      });
      adjust("pe", -a.peCost);
      return;
    }
    if (!a.damageDice) return;
    const diceMatch = a.damageDice.match(/^(\d+)d(\d+)$/);
    if (!diceMatch) return;
    const n = parseInt(diceMatch[1], 10), sides = parseInt(diceMatch[2], 10);
    const rolls = Array.from({ length: n }, () => rollDie(sides));
    // Dano de habilidade de classe escala com o nível (Base × (1 + Nível/5)) — ver lib/starwars/damage.ts.
    const scaled = scaledDamage(rolls.reduce((x, y) => x + y, 0), sheet.level);
    push({ label: `${a.heal ? "Cura" : "Dano"}: ${a.name}`, dice: sides, total: Math.max(0, scaled + mod), rolls, kept: scaled, bonus: mod });
    adjust("pe", -a.peCost);
  }

  const ppAvailable = ppCur + ppTemp;
  const peAvailable = peCur + peTemp;

  // Área de Danos: dano já escalado pelo nível atual de toda habilidade com dano numérico e de todo item equipado.
  const abilityDamageRows: DamageRow[] = [];
  for (const [classId, lvl] of Object.entries(classLevels)) {
    const all: (ClassAbility | ClassMilestone)[] = [...resolveClassAbilities(classId, lvl, classPowers), ...getAvailableMilestones(classId, lvl)];
    for (const a of all) {
      if (isSabreForm(a)) abilityDamageRows.push({ name: a.name, baseLabel: "6d6 × atributo + perícia, dobrado", base: 0, scales: false });
      else if (a.weaponDamage === "sabre") abilityDamageRows.push({ name: a.name, baseLabel: "6d6 × atributo + perícia", base: 0, scales: false });
      else if (a.damageDice) {
        const base = baseDamageValue(a.damageDice);
        if (base !== null) abilityDamageRows.push({ name: `${a.heal ? "Cura" : "Dano"}: ${a.name}`, baseLabel: a.damageDice, base, scales: true, notation: a.damageDice });
      }
    }
  }
  const itemDamageRows: DamageRow[] = equipment
    .filter((e) => e.equipped && e.itemId)
    .map((e) => ITEM_BY_ID[e.itemId as string])
    .filter((item): item is StarWarsItem => !!item?.damage)
    .map((item): DamageRow | null => {
      const base = baseDamageValue(item.damage as string);
      return base !== null ? { name: item.name, baseLabel: item.damage as string, base, scales: true, notation: /^\d+d\d+$/.test(item.damage as string) ? (item.damage as string) : undefined } : null;
    })
    .filter((r): r is DamageRow => r !== null);

  function rollDamageRow(r: DamageRow) {
    const m = r.notation?.match(/^(\d+)d(\d+)$/);
    if (!m) return;
    const n = parseInt(m[1], 10), sides = parseInt(m[2], 10);
    const rolls = Array.from({ length: n }, () => rollDie(sides));
    const scaled = scaledDamage(rolls.reduce((x, y) => x + y, 0), sheet.level);
    push({ label: r.name, dice: sides, total: scaled, rolls, kept: scaled, bonus: 0 });
  }

  function rollItem(o: RollOutcome, label: string) {
    const s = summarizeOutcome(o);
    push({ label, dice: s.sides, total: o.total, rolls: s.dice, kept: o.total - s.bonus, bonus: s.bonus });
  }

  const historico: PlayRollEntry[] = log.map((r) => ({
    id: r.id,
    label: r.label,
    total: r.total,
    detail: `[${r.rolls.join(", ")}] → ${r.kept}${r.bonus ? ` ${r.bonus > 0 ? "+" : ""}${r.bonus}` : ""}`,
    tone: r.isCrit ? ("crit" as const) : r.isFumble ? ("fumble" as const) : undefined,
  }));

  const damageRow = (r: DamageRow, i: number) => {
    const inner = (
      <>
        <span className="sws-dmg__name">{r.notation && <Dices aria-hidden />}{r.name}</span>
        {r.scales
          ? <span className="k-small">Base {r.baseLabel} → <strong style={{ color: "var(--danger)" }}>{scaledDamage(r.base, sheet.level)}</strong></span>
          : <span className="k-small">{r.baseLabel}. Regra própria, não escala.</span>}
      </>
    );
    return r.notation
      ? <button key={i} type="button" className="sws-dmg" title="Rolar dano" onClick={() => rollDamageRow(r)}>{inner}</button>
      : <div key={i} className="sws-dmg">{inner}</div>;
  };

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <section className="sws-vitals" aria-label="Recursos">
        <VitalControl label="Vida" tone="auto" cur={pvCur} max={sheet.pvMax} temp={pvTemp} note={pvCur <= 0 ? "Incapacitado" : undefined}
          onDelta={(d) => adjust("pv", d)} onTemp={(v) => setTempValue("pv", v)} />
        <VitalControl label="Energia da Força" tone="mana" cur={peCur} max={sheet.peMax} temp={peTemp}
          onDelta={(d) => adjust("pe", d)} onTemp={(v) => setTempValue("pe", v)} />
        <VitalControl label="Poder" tone="warn" cur={ppCur} max={sheet.ppMax} temp={ppTemp}
          onDelta={(d) => adjust("pp", d)} onTemp={(v) => setTempValue("pp", v)} />
      </section>

      {pvCur <= 0 && (
        <Note tone="bad">Com 0 de Vida o personagem não age até ser estabilizado ou curado.</Note>
      )}

      <div className="k-split" style={{ "--k-aside": "380px" } as React.CSSProperties}>
        <div className="k-stack">
          <Tabs<PlayTab>
            label="Seções do modo Jogar"
            value={tab}
            onChange={setTab}
            items={[
              { id: "testes", label: "Testes", icon: <Crosshair /> },
              { id: "habilidades", label: "Habilidades", icon: <Sparkles /> },
              { id: "dano", label: "Dano", icon: <Swords /> },
              { id: "mochila", label: "Mochila", icon: <Backpack />, count: equipment.length },
            ]}
          />

          {tab === "testes" && (
            <>
              <Panel title="Atributos" eyebrow="Toque para rolar">
                <div className="sws-orbs">
                  {ATTR_KEYS.map((k) => {
                    const pool = attributeDicePool(attrs[k]);
                    return (
                      <Orb key={k} label={ATTR_ABBR[k]} value={attrs[k]} mod={`${pool.dice}d20`}
                        title={`Rolar ${ATTR_LABEL[k]}: ${pool.dice}d20, fica com o ${pool.take === "highest" ? "maior" : "menor"}`}
                        onClick={() => doRoll(ATTR_LABEL[k], k, mod)} />
                    );
                  })}
                </div>
              </Panel>
              <Panel title="Perícias" eyebrow="Toque para rolar com o bônus já somado">
                <div className="sws-skills">
                  {SKILLS.map((s) => {
                    const grade = skills[s.id] ?? "inexperiente";
                    const total = skillTotal(s.id);
                    return (
                      <button key={s.id} type="button" className="sws-skill" data-trained={grade !== "inexperiente"} onClick={() => rollSkillRow(s.id)}>
                        <GradeDot grade={grade} />
                        <span className="sws-skill__name">{s.name}</span>
                        <span className="sws-skill__val">{total >= 0 ? "+" : ""}{total}</span>
                      </button>
                    );
                  })}
                </div>
              </Panel>
            </>
          )}

          {tab === "habilidades" && (
            <>
              <Panel title="Habilidades de classe" eyebrow={`Energia disponível: ${peAvailable}`}>
                {Object.keys(classLevels).length === 0 && <p className="k-text">Sem classe, sem habilidades.</p>}
                <div className="k-stack" style={{ "--k-gap": "var(--sp-5)" } as React.CSSProperties}>
                  {Object.entries(classLevels).map(([classId, lvl]) => {
                    const all: (ClassAbility | ClassMilestone)[] = [...resolveClassAbilities(classId, lvl, classPowers), ...getAvailableMilestones(classId, lvl)];
                    return (
                      <div key={classId} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                        <span className="sws-group-title">{CLASS_BY_ID[classId]?.name ?? classId}</span>
                        {all.map((a) => {
                          const affordable = peAvailable >= a.peCost;
                          const usable = !!a.damageDice || a.weaponDamage === "sabre" || a.dt !== undefined;
                          const body = (
                            <>
                              <div className="sws-ability__head">
                                <strong className="sws-ability__name">{a.name}</strong>
                                {usable && <span className="k-small">{affordable ? "Toque para usar" : "Energia insuficiente"}</span>}
                              </div>
                              <p className="k-small" style={{ color: "var(--text-muted)" }}>{a.description}</p>
                              <AbilityTags a={a} />
                            </>
                          );
                          return usable ? (
                            <button key={a.name} type="button" className="sws-ability" data-usable="true" disabled={!affordable} onClick={() => activateAbility(a)}>{body}</button>
                          ) : (
                            <div key={a.name} className="sws-ability">{body}</div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </Panel>

              {generalPowerIds.length > 0 && (
                <Panel title="Poderes gerais" eyebrow={`Poder disponível: ${ppAvailable}`}>
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    {generalPowerIds.map((id) => {
                      const p = GENERAL_POWER_BY_ID[id];
                      if (!p) return null;
                      const affordable = ppAvailable >= p.cost;
                      return (
                        <button key={id} type="button" className="sws-ability" disabled={!affordable} onClick={() => adjust("pp", -p.cost)}>
                          <div className="sws-ability__head">
                            <strong className="sws-ability__name">{p.name}</strong>
                            <Badge tone="gold">{p.cost} PP</Badge>
                          </div>
                          <p className="k-small" style={{ color: "var(--text-muted)" }}>{p.description}</p>
                          <span className="k-small">{affordable ? "Toque para gastar o custo" : "Poder insuficiente"}</span>
                        </button>
                      );
                    })}
                  </div>
                </Panel>
              )}
            </>
          )}

          {tab === "dano" && (
            <Panel title="Quanto dói" eyebrow={`Nível ${sheet.level}: dano × ${damageLevelMultiplier(sheet.level).toFixed(1)}`}>
              <div className="k-stack">
                <p className="k-small">Dano final = base × (1 + nível ÷ 5). Toque numa linha com dados para rolar.</p>
                <span className="sws-group-title">Habilidades</span>
                <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                  {abilityDamageRows.length === 0 && <p className="k-small">Nenhuma habilidade com dano numérico por enquanto.</p>}
                  {abilityDamageRows.map(damageRow)}
                </div>
                <span className="sws-group-title">Itens equipados</span>
                <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                  {itemDamageRows.length === 0 && <p className="k-small">Nenhum item equipado causa dano. Equipe algo na aba Mochila.</p>}
                  {itemDamageRows.map(damageRow)}
                </div>
              </div>
            </Panel>
          )}

          {tab === "mochila" && (
            <>
              <Panel title="Carregando" eyebrow={`${equipment.length} ${equipment.length === 1 ? "item" : "itens"}`}>
                {equipment.length === 0 ? (
                  <Empty icon={<Backpack />} title="Nada na mochila">Pegue algo do catálogo abaixo ou registre um item avulso.</Empty>
                ) : (
                  <div className="sws-items">
                    {equipment.map((item) => (
                      <OwnedItem key={item.id} entry={item} onEquip={toggleEquipped} onQty={setEquipmentQty} onRemove={removeEquipment} />
                    ))}
                  </div>
                )}
              </Panel>
              <Panel title="Item avulso" eyebrow="Fora do catálogo">
                <form
                  className="sws-add"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!newItemName.trim()) return;
                    addEquipment(newItemName.trim(), newItemQty);
                    setNewItemName(""); setNewItemQty(1);
                  }}
                >
                  <Field label="Nome" htmlFor="sw-new-item"><Input id="sw-new-item" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} placeholder="Ex.: Comunicador roubado" /></Field>
                  <Field label="Qtd." htmlFor="sw-new-qty"><Input id="sw-new-qty" type="number" numeric min={1} value={newItemQty} onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value) || 1))} /></Field>
                  <Button type="submit" icon={<Plus />}>Guardar</Button>
                </form>
              </Panel>
              <CustomItemsPanel characterId={characterId} initial={customItems} onRoll={rollItem} />
              <Panel title="Catálogo">
                <ItemCatalog onAdd={addCatalogItem} />
              </Panel>
            </>
          )}
        </div>

        <aside className="k-stack">
          <Panel title="Dados" tone="glow">
            <div className="k-stack">
              <DicePanel theme={T} features={{ qty: true, pickMode: true }} mod={mod} onModChange={setMod} onRoll={handleDiceRoll} />
              <p className="k-small">O modificador acima entra também nos testes de atributo, perícia e habilidade. Atributos rolam pela regra própria do sistema: vários d20, ficando com o maior ou o menor.</p>
            </div>
          </Panel>
          <Panel title="Últimas rolagens">
            <RollHistory log={historico} onClear={() => setLog([])} />
          </Panel>
          <Panel title="Condições">
            <FreeConditionInput active={conditions} onChange={onConditions} />
          </Panel>
          <Panel title="Anotações da sessão">
            <Textarea
              aria-label="Anotações da sessão"
              value={notes}
              onChange={(e) => onNotes(e.target.value)}
              onBlur={onNotesBlur}
              rows={5}
              placeholder="Pistas, nomes, dívidas…"
            />
          </Panel>
        </aside>
      </div>

      <RollToast roll={fxRoll} color={T.accent} edgeColor={T.accentLight} emissive="#12202e" />

      <Dialog
        open={rollChoice !== null}
        onClose={() => setRollChoice(null)}
        title={rollChoice?.chosenAttr ? "Gastar 1 de Energia?" : `Rolar ${rollChoice ? SKILL_BY_ID[rollChoice.skillId]?.name : ""}`}
        footer={<Button variant="ghost" onClick={() => setRollChoice(null)}>Cancelar</Button>}
      >
        {rollChoice?.chosenAttr ? (
          <div className="sws-dlgchoice">
            <p className="k-text">{SKILL_BY_ID[rollChoice.skillId]?.name} vai rolar com {ATTR_LABEL[rollChoice.chosenAttr]} (Sensitividade). Quer pagar 1 ponto de Energia da Força por isso?</p>
            <Button variant="primary" block onClick={() => choosePeSpend(true)}>Sim, gastar 1 de Energia</Button>
            <Button block onClick={() => choosePeSpend(false)}>Não, rolar sem gastar</Button>
          </div>
        ) : rollChoice ? (
          <div className="sws-dlgchoice">
            <p className="k-text">Esta perícia aceita mais de um atributo. Qual deles entra no teste?</p>
            {SKILL_BY_ID[rollChoice.skillId]?.attrs.map((a) => (
              <Button key={a} block onClick={() => chooseAttrForRoll(a)}>{ATTR_LABEL[a]} ({attrs[a]})</Button>
            ))}
          </div>
        ) : null}
      </Dialog>
    </div>
  );
}
