"use client";

// ─── Ordem Paranormal — Modo Jogar ───────────────────────────────────────────
// Tudo em linhas: no alto, a mesa (vida, esforço, sanidade, defesa, dados,
// histórico e condições); embaixo, uma aba por assunto, com uma linha por teste.

import { useRef, useState, type CSSProperties } from "react";
import { Backpack, Brain, Crosshair, Dices, NotebookPen, ScrollText, Sparkles, Target, X, Zap } from "lucide-react";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, rollSkill, SKILLS, TRAIN_LABEL, type AttrKey } from "@/lib/ordem/data";
import { DAMAGE_TYPE_LABEL } from "@/lib/ordem/items";
import { ACCESSORY_CURSE_BY_ID, CURSE_PRICE, PROTECTION_CURSE_BY_ID, threatRange, WEAPON_CURSE_BY_ID } from "@/lib/ordem/modifications";
import { ELEMENT_LABEL_PT, maxRitualCircle, RITUAL_BY_ID, RITUAL_COST } from "@/lib/ordem/rituals";
import { lifeStatus, rollInsanity, SANITY_STATUS_LABEL, sanityStatus } from "@/lib/ordem/sanity";
import { parseDice, rollTerms } from "@/lib/dice/expression";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { DicePanel } from "@/components/play/DicePanel";
import { RollHistory } from "@/components/play/RollHistory";
import { VitalBar } from "@/components/play/VitalBar";
import { InfoRow, Line, RollRow, Rows } from "@/components/play/rows";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry } from "@/components/play/types";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { summarizeOutcome } from "@/lib/items/custom";
import { Button, Chip, IconButton, Select, Stat, Tabs, Textarea, type TabItem } from "@/components/kit";
import { attackLines, diceText, gearLines, roman, skillTest, testText, type AttackLine, type OrdemModel } from "../_ficha/model";
import type { InsanityData, Save, SheetState } from "../_ficha/state";

type Aba = "pericias" | "combate" | "rituais" | "habilidades" | "mente" | "mochila" | "diario";

// Condições do livro de regras: são marcadores, não mudam número nenhum sozinhas.
const CONDITIONS = [
  "Abalado", "Agarrado", "Apavorado", "Atordoado", "Caído", "Cego", "Confuso",
  "Debilitado", "Desprevenido", "Doente", "Em Chamas", "Enredado", "Envenenado",
  "Esmorecido", "Exausto", "Fascinado", "Fraco", "Frustrado", "Imóvel",
  "Inconsciente", "Indefeso", "Lento", "Ofuscado", "Paralisado", "Pasmo",
  "Petrificado", "Provocado", "Sangrando", "Sobrecarregado", "Surdo",
  "Surpreendido", "Vulnerável",
];

const POOLS = { pv: ["pvCurrent", "pvTemp"], pe: ["peCurrent", "peTemp"], san: ["sanCurrent", "sanTemp"] } as const;

export function PlayMode({ characterId, customItems, s, save, model: m, onSkillAttr }: {
  characterId: string; customItems: unknown; s: SheetState; save: Save; model: OrdemModel;
  onSkillAttr: (skillId: string, attr: AttrKey) => void;
}) {
  const [aba, setAba] = useState<Aba>("pericias");
  const [log, setLog] = useState<PlayRollEntry[]>([]);
  const [fx, setFx] = useState<DiceFxRoll | null>(null);
  const rollId = useRef(0);
  // Textos longos gravam ao sair do campo, não a cada tecla.
  const [notes, setNotes] = useState(s.notes);
  const [mindNotes, setMindNotes] = useState(s.insanity.notes);

  const life = lifeStatus(s.pvCurrent, s.pvMax);
  const sanity = sanityStatus(s.sanCurrent, s.sanMax);
  const attacks = attackLines(m);
  const gear = gearLines(m.kit);
  const rituals = m.rituals.map((id) => RITUAL_BY_ID[id]).filter(Boolean).sort((a, b) => a.circle - b.circle || a.name.localeCompare(b.name, "pt"));
  const curses = [
    ...m.kit.weapons.flatMap((c) => c.curses.map((id) => WEAPON_CURSE_BY_ID[id])),
    ...m.kit.protections.flatMap((c) => c.curses.map((id) => PROTECTION_CURSE_BY_ID[id])),
    ...m.kit.generals.flatMap((c) => c.curses.map((id) => ACCESSORY_CURSE_BY_ID[id])),
  ].filter(Boolean);
  const prices = [...new Set(curses.map((c) => CURSE_PRICE[c.element]))];

  const abas: TabItem<Aba>[] = [
    { id: "pericias", label: "Perícias", icon: <Target /> },
    { id: "combate", label: "Combate", icon: <Crosshair /> },
    ...(rituals.length > 0 ? [{ id: "rituais" as const, label: "Rituais", icon: <ScrollText /> }] : []),
    { id: "habilidades", label: "Habilidades", icon: <Sparkles /> },
    { id: "mente", label: "Mente", icon: <Brain /> },
    { id: "mochila", label: "Mochila", icon: <Backpack /> },
    { id: "diario", label: "Diário", icon: <NotebookPen /> },
  ];

  // ── Rolagens ──────────────────────────────────────────────────────────────
  function push(entry: Omit<PlayRollEntry, "id">, dice: number, isCrit?: boolean) {
    const id = ++rollId.current;
    setLog((prev) => [{ ...entry, id }, ...prev].slice(0, 6));
    setFx({ id, label: entry.label, dice, total: entry.total, isCrit });
  }

  /** `threat`: menor resultado no dado que ameaça crítico (só em ataque). */
  function test(label: string, attr: number, bonus: number, threat?: number) {
    const r = rollSkill(attr);
    const crit = threat !== undefined && !r.worstChosen && r.chosen >= threat;
    push({
      label, total: r.chosen + bonus, ...(crit ? { tone: "crit" as const, badge: "Ameaça de crítico" } : {}),
      detail: `[${r.dice.join(", ")}]${r.worstChosen ? " pior" : r.dice.length > 1 ? " maior" : ""}${bonus ? ` ${bonus > 0 ? "+" : "−"}${Math.abs(bonus)}` : ""}`,
    }, 20, crit);
  }

  // "1d8/1d10" (uma ou duas mãos) rola a primeira parte.
  function damage(expr: string, label: string) {
    const out = rollTerms(parseDice(expr.split("/")[0]));
    const r = summarizeOutcome(out);
    push({ label, total: out.total, detail: `${out.formula} [${r.dice.join(", ")}]` }, r.sides);
  }

  const attack = (a: AttackLine) => test(`Ataque: ${a.w.name}`, a.test.dice, a.bonus, threatRange(a.crit));

  /** Dano desconta os temporários antes dos pontos atuais. */
  function shift(pool: keyof typeof POOLS, d: number) {
    const [cur, temp] = POOLS[pool];
    const absorbed = d < 0 ? Math.min(s[temp], -d) : 0;
    save({ [cur]: s[cur] + d + absorbed, [temp]: s[temp] - absorbed });
  }
  const setMind = (patch: Partial<InsanityData>) => save({ insanity: { ...s.insanity, ...patch } });

  function trauma() {
    const { roll, effect } = rollInsanity();
    push({ label: "Insanidade", total: roll, detail: effect }, 20);
    if (!s.insanity.traumas.includes(effect)) setMind({ traumas: [...s.insanity.traumas, effect] });
  }

  return (
    <div className="k-stack ox-play" style={{ "--k-gap": "var(--sp-5, 20px)" } as CSSProperties}>
      {/* A mesa: o que serve a qualquer cena, sempre à vista. */}
      <div className="dl">
        <Line label="Pontos de Vida">
          <VitalBar
            label="Pontos de Vida" color={hpColor(s.pvCurrent, s.pvMax)} cur={s.pvCurrent} max={s.pvMax} temp={s.pvTemp} bigStep={5}
            onDelta={(d) => shift("pv", d)} onTemp={(v) => save({ pvTemp: v })} onMaxChange={(v) => save({ pvMax: v })}
            warn={life === "morrendo"} note={life === "morrendo" ? "Morrendo" : life === "machucado" ? "Machucado" : undefined}
          />
        </Line>
        {life === "morrendo" && (
          <Line label="Morrendo" tone="bad">
            <span className="k-text">O agente caiu e precisa que alguém o estabilize com Medicina ou cura.</span>
          </Line>
        )}
        <Line label="Pontos de Esforço" hint={`Até ${m.peTurn} por turno`}>
          <VitalBar
            label="Pontos de Esforço" color={PLAY_THEME.ordem.accentLight} cur={s.peCurrent} max={s.peMax} temp={s.peTemp} bigStep={5}
            onDelta={(d) => shift("pe", d)} onTemp={(v) => save({ peTemp: v })} onMaxChange={(v) => save({ peMax: v })}
          />
        </Line>
        <Line label="Sanidade" hint={SANITY_STATUS_LABEL[sanity]}>
          <VitalBar
            label="Sanidade" color="#a5b4fc" cur={s.sanCurrent} max={s.sanMax} temp={s.sanTemp} bigStep={5}
            onDelta={(d) => shift("san", d)} onTemp={(v) => save({ sanTemp: v })} onMaxChange={(v) => save({ sanMax: v })}
          />
        </Line>
        {sanity === "insano" && (
          <Line label="Insano" tone="bad"><span className="k-text">Sem Sanidade, o agente está entregue ao Outro Lado. Sorteie um efeito na aba Mente.</span></Line>
        )}
        <Line label="Números">
          <Stat label="Defesa" value={m.defense} />
          <Stat label="Deslocamento" value={`${m.move} m`} />
          <Stat label="Carga" value={`${m.load.used}/${m.load.capacity}`} sub={m.load.overloaded ? "sobrecarga" : undefined} />
          {rituals.length > 0 && <Stat label="DT dos rituais" value={10 + m.peTurn + m.attrs.pre} />}
        </Line>
        <Line label="Dados">
          <DicePanel row theme={PLAY_THEME.ordem} features={{ qty: true }} onRoll={(r) => push({ label: r.label, total: r.total, detail: `[${r.rolls.join(", ")}]` }, r.sides)} />
        </Line>
        <Line label="Histórico"><RollHistory log={log} max={5} onClear={() => setLog([])} /></Line>
        <Line label="Condições" hint="Clique ou toque para tirar">
          {s.conditions.map((c) => <Chip key={c} on onClick={() => save({ conditions: s.conditions.filter((x) => x !== c) })}>{c}</Chip>)}
          <Select className="dl-select" value="" aria-label="Marcar condição" onChange={(e) => save({ conditions: [...s.conditions, e.target.value] })}>
            <option value="">Marcar condição…</option>
            {CONDITIONS.filter((c) => !s.conditions.includes(c)).map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </Line>
      </div>

      <Tabs<Aba> label="Seções do modo Jogar" items={abas} value={aba} onChange={setAba} />

      {aba === "pericias" && (
        <>
          <Rows title="Atributos">
            {ATTR_KEYS.map((k) => (
              <RollRow key={k} bonus={diceText(m.attrs[k])} name={ATTR_LABEL[k]} meta={m.attrs[k] > 0 ? "Fica com o maior" : "Fica com o pior"} onRoll={() => test(ATTR_LABEL[k], m.attrs[k], 0)} />
            ))}
          </Rows>
          {[{ title: "Perícias treinadas", on: true }, { title: "Perícias sem treino", on: false }].map((g) => (
            <Rows key={g.title} title={g.title} hint="A sigla é o atributo do teste; mude se o mestre pedir outro">
              {SKILLS.filter((sk) => ((s.skills[sk.id] ?? "destreinado") !== "destreinado") === g.on).map((sk) => {
                const t = skillTest(m, sk);
                return (
                  <RollRow
                    key={sk.id} on={g.on} name={sk.name} disabled={t.blocked}
                    bonus={t.blocked ? "–" : testText(t.dice, t.bonus)}
                    meta={t.blocked ? "Só quem é treinado usa" : `${TRAIN_LABEL[t.degree]}${t.other ? ` · carga −${-t.other}` : ""}${sk.kit ? " · exige kit" : ""}`}
                    onRoll={() => test(sk.name, t.dice, t.bonus)}
                  >
                    <Select className="ox-attr" aria-label={`Atributo de ${sk.name}`} value={t.attr} onChange={(e) => onSkillAttr(sk.id, e.target.value as AttrKey)}>
                      {ATTR_KEYS.map((k) => <option key={k} value={k}>{ATTR_ABBR[k]}</option>)}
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
          <Rows title="Ataques" hint="Armas entram e saem na aba Editar">
            {attacks.map((a) => (
              <RollRow
                key={a.key} bonus={testText(a.test.dice, a.bonus)} name={a.w.name}
                meta={[a.skill.name, `crítico ${a.crit}`, a.w.range && `alcance ${a.w.range.toLowerCase()}`, DAMAGE_TYPE_LABEL[a.w.type], ...a.notes].filter(Boolean).join(" · ")}
                onRoll={() => attack(a)} damage={a.damage.expr} onDamage={() => damage(a.damage.expr, `Dano: ${a.w.name}`)}
              >
                <Button size="sm" title={a.damage.critExpr} onClick={() => damage(a.damage.critExpr, `Crítico: ${a.w.name}`)}>Crítico ×{a.damage.critMult}</Button>
              </RollRow>
            ))}
            {attacks.length === 0 && <InfoRow name="Nenhuma arma na ficha" meta="Adicione na aba Editar para rolar ataque e dano daqui." />}
          </Rows>
          <Rows title="Reação e resistência">
            {["iniciativa", "reflexos", "fortitude", "vontade"].map((id) => {
              const sk = SKILLS.find((x) => x.id === id)!;
              const t = skillTest(m, sk);
              return <RollRow key={id} on={t.train > 0} bonus={testText(t.dice, t.bonus)} name={sk.name} meta={`${ATTR_LABEL[t.attr]} · ${TRAIN_LABEL[t.degree]}`} onRoll={() => test(sk.name, t.dice, t.bonus)} />;
            })}
          </Rows>
        </>
      )}

      {aba === "rituais" && (
        <Rows title="Rituais conhecidos" hint={`Alcança até o ${maxRitualCircle(s.nex) ?? 1}º círculo · ${s.peCurrent + s.peTemp} PE disponíveis`}>
          {rituals.map((r) => {
            const cost = RITUAL_COST[r.circle];
            return (
              <InfoRow
                key={r.id} name={`${r.name} · ${ELEMENT_LABEL_PT[r.element]} ${r.circle}`}
                meta={<>
                  {[r.execution, `alcance ${r.range}`, r.target && `alvo: ${r.target}`, r.area && `área: ${r.area}`, r.duration, r.resistance].filter(Boolean).join(" · ")}
                  <br />{r.description}{r.upgrade && <><br />{r.upgrade}</>}{r.trueForm && <><br />{r.trueForm}</>}
                </>}
              >
                <Button size="sm" variant="secondary" icon={<Zap />} disabled={s.peCurrent + s.peTemp < cost} title="Desconta o custo dos pontos de esforço" onClick={() => shift("pe", -cost)}>Conjurar · {cost} PE</Button>
              </InfoRow>
            );
          })}
        </Rows>
      )}

      {aba === "habilidades" && m.traits.map((g) => (
        <Rows key={g.label} title={g.label} hint="">
          {g.items.map((t, i) => <InfoRow key={i} name={t.name} meta={t.text} />)}
        </Rows>
      ))}

      {aba === "mente" && (
        <div className="dl">
          <Line label="Efeitos de insanidade" hint="Sorteados em 1d20">
            <div className="k-stack" style={{ "--k-gap": "4px" } as CSSProperties}>
              {s.insanity.traumas.map((t) => (
                <div key={t} className="ox-trauma"><span>{t}</span><IconButton size="sm" label="Apagar este efeito" onClick={() => setMind({ traumas: s.insanity.traumas.filter((x) => x !== t) })}><X /></IconButton></div>
              ))}
              <div><Button size="sm" variant="secondary" icon={<Dices />} onClick={trauma}>Sortear um efeito</Button></div>
            </div>
          </Line>
          <Line label="Transtornos e gatilhos" hint="Salva ao sair do campo">
            <Textarea aria-label="Transtornos e gatilhos" rows={5} value={mindNotes} onChange={(e) => setMindNotes(e.target.value)} onBlur={() => setMind({ notes: mindNotes })} placeholder="Manias, medos, o que faz o agente perder o chão…" />
          </Line>
        </div>
      )}

      {aba === "mochila" && (
        <>
          <Rows title="Equipamento" hint={`${m.load.used} de ${m.load.capacity} espaços${m.load.overloaded ? " · sobrecarga" : ""}`}>
            {gear.map((g, i) => (
              <InfoRow key={`${g.id}-${i}`} name={g.name} meta={[g.extras.join(", "), g.text].filter(Boolean).join(". ")}>
                <span className="k-small">Categoria {roman(g.category)} · {g.spaces} {g.spaces === 1 ? "espaço" : "espaços"}</span>
              </InfoRow>
            ))}
            {gear.length === 0 && <InfoRow name="Mochila vazia" meta="Armas, proteções e itens entram pela aba Editar." />}
          </Rows>
          {prices.length > 0 && (
            <div className="dl">
              <Line label="Preço da maldição" tone="bad">
                <div className="k-stack" style={{ "--k-gap": "4px" } as CSSProperties}>{prices.map((p) => <p key={p} className="k-small">{p}</p>)}</div>
              </Line>
            </div>
          )}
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
            <Textarea aria-label="Diário da missão" rows={10} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => save({ notes })} placeholder="Pistas, nomes, contatos, o que o mestre disse…" />
          </Line>
        </div>
      )}

      <RollToast roll={fx} color={PLAY_THEME.ordem.accent} edgeColor={PLAY_THEME.ordem.accentLight} emissive={PLAY_THEME.ordem.dieEmissive} />
    </div>
  );
}
