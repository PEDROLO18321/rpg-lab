"use client";

// ─── Star Wars: Além da Fronteira — Modo Jogar ───────────────────────────────
// Tudo em linhas: no alto, a mesa (vida, energia, poder, dados, histórico e
// condições); embaixo, uma aba por assunto, com uma linha por teste.

import { useRef, useState, type CSSProperties } from "react";
import { Backpack, Crosshair, NotebookPen, Sparkles, Target, Wand2, Zap } from "lucide-react";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, type AttrKey } from "@/lib/starwars/data";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { attributeDicePool } from "@/lib/starwars/creation";
import { GENERAL_POWER_BY_ID, ppMaxPerTurn } from "@/lib/starwars/powers/generalPowers";
import { scaledDamage } from "@/lib/starwars/damage";
import { summarizeOutcome } from "@/lib/items/custom";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { DicePanel } from "@/components/play/DicePanel";
import { FreeConditionInput } from "@/components/play/ConditionPicker";
import { RollHistory } from "@/components/play/RollHistory";
import { VitalBar } from "@/components/play/VitalBar";
import { InfoRow, Line, RollRow, Rows } from "@/components/play/rows";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { Button, Select, Stat, Tabs, Textarea, type TabItem } from "@/components/kit";
import {
  abilityFacts, abilityGroups, bestAttr, damageFactor, diceText, isSabreForm, num, signed, skillTest, skillTests, weaponLines, type Ability,
} from "../_ficha/model";
import type { Save, SheetState } from "../_ficha/state";
import { Pack } from "./Pack";

type Aba = "pericias" | "combate" | "habilidades" | "poderes" | "mochila" | "diario";
type Pool = "pv" | "pe" | "pp";

const T = PLAY_THEME.starwars;
const DICE = /^(\d+)d(\d+)$/;
// Fora do componente: a aleatoriedade roda nos cliques, não no desenho da tela.
const rollMany = (n: number, sides: number) => Array.from({ length: n }, () => Math.floor(Math.random() * sides) + 1);
const sum = (rolls: number[]) => rolls.reduce((a, b) => a + b, 0);
const plus = (n: number) => (n ? ` ${signed(n)}` : "");
const harms = (a: Ability) => !!a.damageDice || a.weaponDamage === "sabre";

export function PlayMode({ characterId, customItems, s, save }: { characterId: string; customItems: unknown; s: SheetState; save: Save }) {
  const [aba, setAba] = useState<Aba>("pericias");
  const [log, setLog] = useState<PlayRollEntry[]>([]);
  const [fx, setFx] = useState<DiceFxRoll | null>(null);
  const rollId = useRef(0);
  const [notes, setNotes] = useState(s.notes); // grava ao sair do campo
  // Vale para as rolagens livres e para todo teste, habilidade e dano abaixo.
  const [mod, setMod] = useState(0);
  // Atributo trocado por perícia nesta sessão; sem troca, usa o melhor.
  const [skillAttr, setSkillAttr] = useState<Record<string, AttrKey>>({});

  const down = s.pvCurrent <= 0;
  const energy = s.peCurrent + s.peTemp;
  const power = s.ppCurrent + s.ppTemp;
  const weapons = weaponLines(s);
  const groups = abilityGroups(s);
  const techniques = groups.flatMap((g) => g.items.filter(harms).map((a) => ({ a, from: groups.length > 1 ? g.label : "" })));
  const powers = s.generalPowers.map((id) => GENERAL_POWER_BY_ID[id]).filter(Boolean);

  const abas: TabItem<Aba>[] = [
    { id: "pericias", label: "Perícias", icon: <Target /> },
    { id: "combate", label: "Combate", icon: <Crosshair /> },
    { id: "habilidades", label: "Habilidades", icon: <Sparkles /> },
    ...(powers.length > 0 ? [{ id: "poderes" as const, label: "Poderes", icon: <Wand2 /> }] : []),
    { id: "mochila", label: "Mochila", icon: <Backpack /> },
    { id: "diario", label: "Diário", icon: <NotebookPen /> },
  ];

  // ── Rolagens ──────────────────────────────────────────────────────────────
  /** `natural`: o número que valeu num d20, para marcar o 20 e o 1. */
  function push(entry: Omit<PlayRollEntry, "id" | "tone">, dice: number, natural?: number) {
    const id = ++rollId.current;
    const isCrit = natural === 20;
    const isFumble = natural === 1;
    setLog((prev) => [{ ...entry, id, tone: isCrit ? ("crit" as const) : isFumble ? ("fumble" as const) : undefined }, ...prev].slice(0, 6));
    setFx({ id, label: entry.label, dice, total: entry.total, isCrit, isFumble });
  }

  /** Teste da regra: N d20 pelo atributo, fica com o maior (ou o menor), mais o bônus. */
  function test(label: string, attr: AttrKey, bonus: number) {
    const pool = attributeDicePool(s[attr]);
    const rolls = rollMany(pool.dice, 20);
    const kept = pool.take === "highest" ? Math.max(...rolls) : Math.min(...rolls);
    push({ label, total: kept + bonus + mod, detail: `[${rolls.join(", ")}] → ${kept}${plus(bonus + mod)}` }, 20, kept);
  }

  /** Dano e cura em dados crescem com o nível. */
  function damage(label: string, expr: string) {
    const m = expr.match(DICE);
    if (!m) return;
    const rolls = rollMany(+m[1], +m[2]);
    const total = scaledDamage(sum(rolls), s.level);
    push({ label, total: Math.max(0, total + mod), detail: `[${rolls.join(", ")}] ${damageFactor(s.level)} = ${total}${plus(mod)}` }, +m[2]);
  }

  // 6d6 × melhor atributo do sabre (no mínimo 1), com a escala do nível, mais a
  // perícia inteira por fora. Forma de sabre: o resultado dobra.
  function sabre(a: Ability) {
    const value = Math.max(1, s[bestAttr(s, SKILL_BY_ID.sabres_de_luz.attrs)]);
    const rolls = rollMany(6, 6);
    const skill = skillTest(s, "sabres_de_luz").total;
    const form = isSabreForm(a);
    const hit = (scaledDamage(sum(rolls) * value, s.level) + skill) * (form ? 2 : 1);
    push({ label: a.name, total: Math.max(0, hit + mod), detail: `[${rolls.join(", ")}] × ${value} ${damageFactor(s.level)}${plus(skill)}${form ? ", em dobro" : ""}${plus(mod)}` }, 6);
  }

  function roll(a: Ability) {
    if (a.weaponDamage === "sabre") sabre(a);
    else if (a.dt !== undefined) {
      // Habilidade fora de combate: 1d20 + perícia declarada contra a DT.
      const [die] = rollMany(1, 20);
      const bonus = (a.skillId ? skillTest(s, a.skillId).total : 0) + mod;
      push({ label: a.name, total: die + bonus, detail: `[${die}]${plus(bonus)} contra DT ${a.dt}`, badge: die + bonus >= a.dt ? "Passou" : "Não passou" }, 20, die);
    } else if (a.damageDice) damage(`${a.heal ? "Cura" : a.healOrDamage ? "Cura ou dano" : "Dano"}: ${a.name}`, a.damageDice);
  }

  /** Gasto e dano descontam os temporários antes dos pontos atuais, e nada passa de zero nem do máximo. */
  function shift(pool: Pool, d: number) {
    const cur = s[`${pool}Current`];
    const temp = s[`${pool}Temp`];
    const absorbed = d < 0 ? Math.min(temp, -d) : 0;
    save({ [`${pool}Current`]: Math.max(0, Math.min(s[`${pool}Max`], cur + d + absorbed)), [`${pool}Temp`]: temp - absorbed });
  }

  const vital = (pool: Pool, label: string, color: string, extra?: { warn: boolean; note?: string }) => (
    <VitalBar
      label={label} color={color} cur={s[`${pool}Current`]} max={s[`${pool}Max`]} temp={s[`${pool}Temp`]} bigStep={5}
      onDelta={(d) => shift(pool, d)} onTemp={(v) => save({ [`${pool}Temp`]: Math.max(0, v) })} {...extra}
    />
  );

  const abilityRow = (a: Ability, from: string) => {
    const poor = energy < a.peCost;
    return (
      <RollRow
        key={`${from}${a.name}`} on bonus={`${a.peCost} PE`} name={a.name} disabled={poor}
        title={poor ? "Energia insuficiente" : "Rola e desconta a Energia"}
        meta={<>{[from, abilityFacts(a, s.level)].filter(Boolean).join(" · ")}<br />{a.description}</>}
        onRoll={() => { roll(a); if (a.peCost) shift("pe", -a.peCost); }}
      >
        {a.peCost > 0 && <Button size="sm" title="Rola de novo, sem descontar Energia" onClick={() => roll(a)}>Só rolar</Button>}
      </RollRow>
    );
  };

  return (
    <div className="k-stack wx-play" style={{ "--k-gap": "var(--sp-5, 20px)" } as CSSProperties}>
      {/* A mesa: o que serve a qualquer cena, sempre à vista. */}
      <div className="dl">
        <Line label="Vida">{vital("pv", "Vida", hpColor(s.pvCurrent, s.pvMax), { warn: down, note: down ? "Incapacitado" : undefined })}</Line>
        {down && <Line label="Incapacitado" tone="bad"><span className="k-text">Com 0 de Vida o personagem não age até ser estabilizado ou curado.</span></Line>}
        <Line label="Energia da Força" hint="Paga habilidades">{vital("pe", "Energia da Força", T.accentLight)}</Line>
        <Line label="Poder" hint={`Até ${ppMaxPerTurn(s.level)} por turno`}>{vital("pp", "Poder", "#fbbf24")}</Line>
        <Line label="Números">
          <Stat label="Nível" value={s.level} />
          <Stat label="Dano pelo nível" value={damageFactor(s.level)} />
          {s.sabreForm && <Stat label="Forma de sabre" value={s.sabreForm} />}
        </Line>
        <Line label="Dados" hint="O modificador vale para tudo abaixo">
          <DicePanel
            row theme={T} features={{ qty: true, pickMode: true }} mod={mod} onModChange={setMod}
            onRoll={(r) => push({ label: r.label, total: r.total, detail: `[${r.rolls.join(", ")}] → ${r.kept}${plus(r.mod)}` }, r.sides, r.sides === 20 ? r.kept : undefined)}
          />
        </Line>
        <Line label="Histórico"><RollHistory log={log} max={5} onClear={() => setLog([])} /></Line>
        <Line label="Condições" hint="Clique ou toque para tirar"><FreeConditionInput active={s.conditions} onChange={(conditions) => save({ conditions })} /></Line>
      </div>

      <Tabs<Aba> label="Seções do modo Jogar" items={abas} value={aba} onChange={setAba} />

      {aba === "pericias" && (
        <>
          <Rows title="Atributos">
            {ATTR_KEYS.map((k) => (
              <RollRow
                key={k} bonus={diceText(s[k])} name={ATTR_LABEL[k]} onRoll={() => test(ATTR_LABEL[k], k, 0)}
                meta={`Valor ${num(s[k])}: fica com o ${attributeDicePool(s[k]).take === "highest" ? "maior" : "menor"}`}
              />
            ))}
          </Rows>
          {[{ title: "Perícias com grau", on: true }, { title: "Perícias sem grau", on: false }].map((g) => (
            <Rows key={g.title} title={g.title} hint="A sigla é o atributo do teste; troque pela que combina com a cena">
              {skillTests(s).filter((t) => (t.grade !== "inexperiente") === g.on).map((t) => {
                const attr = skillAttr[t.skill.id] ?? bestAttr(s, t.skill.attrs);
                // Pela regra, Sensitividade fora do Domínio da Força pode custar 1 de Energia.
                const sensing = attr === "sen" && t.skill.id !== "dominio_forca";
                return (
                  <RollRow
                    key={t.skill.id} on={g.on} name={t.skill.name} bonus={`${diceText(s[attr])} ${signed(t.total)}`}
                    meta={`${t.gradeLabel}${t.planet ? ` · ${signed(t.planet)} do mundo natal` : ""}`}
                    onRoll={() => test(t.skill.name, attr, t.total)}
                  >
                    {sensing && (
                      <Button
                        size="sm" variant="secondary" icon={<Zap />} disabled={energy < 1} title="Rola e gasta 1 ponto de Energia da Força"
                        onClick={() => { test(t.skill.name, attr, t.total); shift("pe", -1); }}
                      >
                        Com 1 PE
                      </Button>
                    )}
                    <Select
                      className="wx-attr" aria-label={`Atributo de ${t.skill.name}`} value={attr} disabled={t.skill.attrs.length === 1}
                      onChange={(e) => setSkillAttr({ ...skillAttr, [t.skill.id]: e.target.value as AttrKey })}
                    >
                      {t.skill.attrs.map((k) => <option key={k} value={k}>{ATTR_ABBR[k]}</option>)}
                    </Select>
                  </RollRow>
                );
              })}
            </Rows>
          ))}
        </>
      )}

      {aba === "combate" && (
        <>
          <Rows title="Armas em mãos" hint="Clique ou toque na linha para o teste de acerto">
            {weapons.map((w) => {
              const expr = w.item.damage!;
              const rollable = DICE.test(expr);
              return (
                <RollRow
                  key={w.entry.id} bonus={`${diceText(s[w.attr])} ${signed(w.bonus)}`} name={w.entry.name}
                  meta={[w.item.skill && SKILL_BY_ID[w.item.skill]?.name, w.attrLabel, w.item.range, w.item.damageType, !rollable && `dano ${expr}`, w.item.special].filter(Boolean).join(" · ")}
                  onRoll={() => test(`Ataque: ${w.entry.name}`, w.attr, w.bonus)}
                  damage={rollable ? w.damage : undefined} onDamage={() => damage(`Dano: ${w.entry.name}`, expr)}
                />
              );
            })}
            {weapons.length === 0 && <InfoRow name="Nenhuma arma equipada" meta="Equipe uma na aba Mochila para rolar ataque e dano daqui." />}
          </Rows>
          <Rows title="Golpes e técnicas" hint={`${energy} de Energia · tocar rola e desconta o custo`}>
            {techniques.map(({ a, from }) => abilityRow(a, from))}
            {techniques.length === 0 && <InfoRow name="Nenhuma habilidade de dano ou cura" meta="Elas chegam conforme a classe evolui." />}
          </Rows>
        </>
      )}

      {aba === "habilidades" && (
        <>
          {groups.map((g) => {
            const rest = g.items.filter((a) => !harms(a));
            return (
              <Rows key={g.classId} title={g.label} hint={`${energy} de Energia · tocar rola e desconta o custo`}>
                {rest.map((a) => (a.dt !== undefined ? abilityRow(a, "") : (
                  <InfoRow key={a.name} name={a.name} meta={a.description}>
                    {a.peCost > 0 && <Button size="sm" variant="secondary" icon={<Zap />} disabled={energy < a.peCost} onClick={() => shift("pe", -a.peCost)}>Usar · {a.peCost} PE</Button>}
                  </InfoRow>
                )))}
                {rest.length === 0 && <InfoRow name="Só golpes e técnicas por enquanto" meta="Estão na aba Combate." />}
              </Rows>
            );
          })}
          {groups.length === 0 && <Rows title="Habilidades" hint=""><InfoRow name="Sem classe, sem habilidades" meta="Evolua o personagem para abrir a primeira." /></Rows>}
        </>
      )}

      {aba === "poderes" && (
        <Rows title="Poderes gerais" hint={`${power} de Poder · até ${ppMaxPerTurn(s.level)} por turno`}>
          {powers.map((p) => (
            <InfoRow key={p.id} name={p.name} meta={<>{p.sustain === "sustentado" ? "Sustentado" : "Instantâneo"}<br />{p.description}</>}>
              <Button size="sm" variant="secondary" icon={<Zap />} disabled={power < p.cost} title="Desconta o custo dos pontos de Poder" onClick={() => shift("pp", -p.cost)}>Usar · {p.cost} PP</Button>
            </InfoRow>
          ))}
        </Rows>
      )}

      {aba === "mochila" && (
        <>
          <Pack items={s.equipment} onChange={(equipment) => save({ equipment })} />
          <div className="dl-own">
            <CustomItemsPanel
              characterId={characterId} initial={customItems}
              onRoll={(o, label) => { const r = summarizeOutcome(o); push({ label, total: o.total, detail: `${o.formula} [${r.dice.join(", ")}]` }, r.sides); }}
            />
          </div>
        </>
      )}

      {aba === "diario" && (
        <div className="dl">
          <Line label="Diário" hint="Salva ao sair do campo">
            <Textarea aria-label="Diário de bordo" rows={10} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => save({ notes })} placeholder="Pistas, nomes, dívidas, coordenadas…" />
          </Line>
        </div>
      )}

      <RollToast roll={fx} color={T.accent} edgeColor={T.accentLight} emissive={T.dieEmissive} />
    </div>
  );
}
