"use client";

// ─── Cthulhu — Modo Jogar ────────────────────────────────────────────────────
// Tudo em linhas: no alto, a mesa (vida, sanidade, magia, sorte, dados, histórico
// e estados); embaixo, uma aba por assunto, com uma linha por teste.

import { useCallback, useRef, useState, type CSSProperties } from "react";
import { Backpack, BookOpen, Brain, Crosshair, Dices, NotebookPen, Plus, RotateCcw, Target, Trash2, X } from "lucide-react";
import {
  ATTR_LABELS, CHECK_LABELS, SKILLS, WEAPONS, WEAPON_CATEGORY_LABELS,
  calcPM, fifth, half, resolveCheck, rollPercentileDice, rollWeaponDamage, type Weapon,
} from "@/lib/cthulhu/data";
import { CTHULHU_STATE_BY_ID, CTHULHU_STATES } from "@/lib/cthulhu/states";
import { RollToast, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { DicePanel } from "@/components/play/DicePanel";
import { RollHistory } from "@/components/play/RollHistory";
import { VitalBar } from "@/components/play/VitalBar";
import { InfoRow, Line, RollRow, Rows } from "@/components/play/rows";
import { PLAY_THEME, hpColor } from "@/components/play/theme";
import type { PlayRollEntry, RollTone } from "@/components/play/types";
import { CustomItemsPanel } from "@/components/items/CustomItemsPanel";
import { summarizeOutcome } from "@/lib/items/custom";
import { Button, Chip, Dialog, Field, IconButton, Input, Segmented, Select, Stat, Tabs, Textarea, type TabItem } from "@/components/kit";
import { ATTR_KEYS, buildOf, damageBonusOf, MIND_LABEL, skillTotal, totalById, weaponDamage } from "../_ficha/model";
import { attrsOf, type Save, type SheetState } from "../_ficha/state";
import { GRIMOIRE_CATALOG, MANIAS_LIST, PHOBIAS_LIST, type CthulhuSpell, type InsanityData } from "./grimorio";

type Aba = "pericias" | "combate" | "mente" | "feiticos" | "bolsa" | "diario";
const ABAS: TabItem<Aba>[] = [
  { id: "pericias", label: "Perícias", icon: <Target /> },
  { id: "combate", label: "Combate", icon: <Crosshair /> },
  { id: "mente", label: "Mente", icon: <Brain /> },
  { id: "feiticos", label: "Feitiços", icon: <BookOpen /> },
  { id: "bolsa", label: "Bolsa", icon: <Backpack /> },
  { id: "diario", label: "Diário", icon: <NotebookPen /> },
];

const TONE: Record<string, RollTone> = { critico: "crit", extremo: "success", dificil: "success", normal: "success", falha: "fail", desastre: "fumble" };
const EMPTY_SPELL: Omit<CthulhuSpell, "id"> = { name: "", mpCost: 1, sanCost: "1", castingTime: "1 rodada", notes: "" };
const SORTED = [...SKILLS].sort((a, b) => a.name.localeCompare(b.name, "pt"));

const fractions = (v: number) => `½ ${half(v)} · ⅕ ${fifth(v)}`;
const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

/** O temporário absorve a perda antes do valor atual. */
function shift(delta: number, cur: number, temp: number, max: number) {
  if (delta >= 0) return { cur: Math.min(max, cur + delta), temp };
  const absorbed = Math.min(temp, -delta);
  return { cur: Math.max(0, cur + delta + absorbed), temp: temp - absorbed };
}

export function PlayMode({ characterId, customItems, s, save }: { characterId: string; customItems: unknown; s: SheetState; save: Save }) {
  const [aba, setAba] = useState<Aba>("pericias");
  const [log, setLog] = useState<PlayRollEntry[]>([]);
  const [fx, setFx] = useState<DiceFxRoll | null>(null);
  const rollId = useRef(0);
  // Saldo de dados de dezenas extras: positivo é bônus, negativo é penalidade.
  // Um de cada se anula, então um único número representa a regra inteira.
  const [diceMod, setDiceMod] = useState(0);
  const [picking, setPicking] = useState<"arma" | "feitico" | "proprio" | null>(null);
  const closePicker = useCallback(() => setPicking(null), []);
  const [form, setForm] = useState(EMPTY_SPELL);
  // Textos longos gravam ao sair do campo, não a cada tecla.
  const [bag, setBag] = useState(s.equipment);
  const [notes, setNotes] = useState(s.notes);
  const [mindNotes, setMindNotes] = useState(s.insanityData.notes);

  const attrs = attrsOf(s);
  const pmMax = calcPM(attrs);
  const mind = s.insanityData;
  const states = mind.states ?? [];
  const sessionLimit = Math.floor(s.sanMax / 5);
  const mythos = totalById("mythos", attrs, s.skills);
  const weapons = WEAPONS.filter((w) => s.weapons.includes(w.id));
  const hasPoints = (id: string) => (s.skills[id] ?? 0) > 0;

  // ── Rolagens ──────────────────────────────────────────────────────────────
  function push(entry: Omit<PlayRollEntry, "id">, dice: number, flags?: { isCrit?: boolean; isFumble?: boolean }) {
    const id = ++rollId.current;
    setLog((prev) => [{ ...entry, id }, ...prev].slice(0, 6));
    setFx({ id, label: entry.label, dice, total: entry.total, ...flags });
  }

  function check(label: string, target: number) {
    const dice = rollPercentileDice(Math.max(0, diceMod), Math.max(0, -diceMod));
    const c = resolveCheck(target, dice.result);
    push({
      label, total: c.roll, tone: TONE[c.level], badge: CHECK_LABELS[c.level],
      detail: `alvo ${target}${dice.readings.length > 1 ? ` · leituras ${dice.readings.join(", ")}` : ""}`,
    }, 100, { isCrit: c.level === "critico", isFumble: c.level === "desastre" });
  }

  function damage(w: Weapon) {
    const parts = rollWeaponDamage(w, attrs);
    // Espingarda: cada faixa de distância tem o próprio dano, e vale só uma delas.
    push({
      label: `${w.name}: dano`, total: parts[0].result.total,
      detail: parts.map((p) => `${p.label ? `${p.label} ` : ""}${p.result.total} (${p.result.expr})`).join(" · "),
    }, parseInt(parts[0].result.expr.split(/[dD]/)[1] ?? "6", 10) || 6);
  }

  // ── Vida, sanidade, magia e sorte ─────────────────────────────────────────
  function changePv(d: number) { const n = shift(d, s.pvCurrent, s.pvTemp, s.pvMax); save({ pvCurrent: n.cur, pvTemp: n.temp }); }
  function changePm(d: number) { const n = shift(d, s.pmCurrent, s.pmTemp, pmMax); save({ pmCurrent: n.cur, pmTemp: n.temp }); }
  /** Perder 5 ou mais de uma vez abala; um quinto do máximo na sessão, pior. */
  function changeSan(d: number) {
    const n = shift(d, s.sanCurrent, s.sanTemp, s.sanMax);
    const patch: Partial<SheetState> = { sanCurrent: n.cur, sanTemp: n.temp };
    if (d < 0) {
      const sessionLoss = mind.sessionLoss - d;
      patch.insanityData = { ...mind, sessionLoss, status: sessionLoss >= sessionLimit ? "indef_insane" : d <= -5 ? "temp_insane" : mind.status };
    }
    save(patch);
  }
  const setMind = (patch: Partial<InsanityData>) => save({ insanityData: { ...mind, ...patch } });

  function learn(entry: Omit<CthulhuSpell, "id">) {
    save({ spellsData: [...s.spellsData, { ...entry, id: crypto.randomUUID() }] });
    closePicker();
  }

  const skillRow = (id: string) => {
    const sk = SKILLS.find((x) => x.id === id)!;
    const total = skillTotal(sk, attrs, s.skills);
    return { name: sk.name, bonus: `${total}%`, meta: fractions(total), on: hasPoints(id) };
  };
  const rollSkill = (id: string) => check(SKILLS.find((x) => x.id === id)!.name, totalById(id, attrs, s.skills));

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-5, 20px)" } as CSSProperties}>
      {/* A mesa: o que serve a qualquer cena, sempre à vista. */}
      <div className="dl">
        <Line label="Pontos de Vida">
          <VitalBar
            label="Pontos de Vida" color={hpColor(s.pvCurrent, s.pvMax)} cur={s.pvCurrent} max={s.pvMax} temp={s.pvTemp} bigStep={5}
            onDelta={changePv} onTemp={(v) => save({ pvTemp: v })} warn={s.pvCurrent === 0} note={s.pvCurrent === 0 ? "Inconsciente" : undefined}
          />
        </Line>
        {s.pvCurrent === 0 && (
          <Line label="Inconsciente" tone="bad">
            <span className="k-text">Primeiros Socorros estabilizam; sem socorro, o Guardião pede um teste de Constituição a cada rodada.</span>
            <Button size="sm" variant="danger" icon={<Dices />} onClick={() => check("Constituição", attrs.con)}>Testar Constituição</Button>
          </Line>
        )}
        <Line label="Sanidade" hint={`Perdeu ${mind.sessionLoss} na sessão; limite ${sessionLimit}`}>
          <VitalBar
            label="Sanidade" color="#a5b4fc" cur={s.sanCurrent} max={s.sanMax} temp={s.sanTemp} bigStep={5}
            onDelta={changeSan} onTemp={(v) => save({ sanTemp: v })}
          />
          <Button size="sm" variant="secondary" icon={<Dices />} onClick={() => check("Sanidade", s.sanCurrent)}>Testar Sanidade</Button>
        </Line>
        {mind.status !== "normal" && (
          <Line label={MIND_LABEL[mind.status]} tone="bad">
            <span className="k-text">Enquanto durar, o Guardião conduz as reações do investigador. Fobias e manias estão na aba Mente.</span>
          </Line>
        )}
        <Line label="Pontos de Magia">
          <VitalBar label="Pontos de Magia" color="#60a5fa" cur={s.pmCurrent} max={pmMax} temp={s.pmTemp} bigStep={5} onDelta={changePm} onTemp={(v) => save({ pmTemp: v })} />
        </Line>
        <Line label="Sorte">
          <VitalBar label="Sorte" color={PLAY_THEME.cthulhu.accentLight} cur={s.luck} max={99} bigStep={5} onDelta={(d) => save({ luck: Math.max(0, Math.min(99, s.luck + d)) })} />
          <Button size="sm" variant="secondary" icon={<Dices />} onClick={() => check("Sorte", s.luck)}>Testar Sorte</Button>
        </Line>
        <Line label="Bônus e penalidade" hint="Vale para todos os testes até zerar">
          <Segmented
            label="Dados de bônus ou penalidade"
            value={String(diceMod)}
            onChange={(v) => setDiceMod(Number(v))}
            options={[{ id: "-2", label: "−2" }, { id: "-1", label: "−1" }, { id: "0", label: "Normal" }, { id: "1", label: "+1" }, { id: "2", label: "+2" }]}
          />
        </Line>
        <Line label="Dados">
          <DicePanel
            row theme={PLAY_THEME.cthulhu} features={{ qty: true }} defaultSides={100}
            onRoll={(r) => push({ label: r.label, total: r.total, detail: `[${r.rolls.join(", ")}]` }, r.sides)}
          />
        </Line>
        <Line label="Histórico"><RollHistory log={log} max={5} onClear={() => setLog([])} /></Line>
        <Line label="Estados" hint="Clique ou toque para marcar ou tirar">
          <div className="k-row" role="group" aria-label="Estados" style={{ "--k-gap": "6px" } as CSSProperties}>
            {CTHULHU_STATES.map((st) => <Chip key={st.id} on={states.includes(st.id)} title={st.desc} onClick={() => setMind({ states: toggle(states, st.id) })}>{st.name}</Chip>)}
          </div>
        </Line>
        {states.length > 0 && (
          <Line label="Efeitos">
            <div className="k-stack" style={{ "--k-gap": "4px" } as CSSProperties}>
              {states.map((id) => CTHULHU_STATE_BY_ID[id] && <p key={id} className="k-small"><b>{CTHULHU_STATE_BY_ID[id].name}:</b> {CTHULHU_STATE_BY_ID[id].desc}</p>)}
            </div>
          </Line>
        )}
      </div>

      <Tabs<Aba> label="Seções do modo Jogar" items={ABAS} value={aba} onChange={setAba} />

      {aba === "pericias" && (
        <>
          <Rows title="Características">
            {ATTR_KEYS.map((k) => (
              <RollRow key={k} bonus={`${attrs[k]}%`} name={ATTR_LABELS[k]} meta={fractions(attrs[k])} onRoll={() => check(ATTR_LABELS[k], attrs[k])} />
            ))}
          </Rows>
          {[{ title: "Perícias com pontos", on: true }, { title: "Perícias no valor base", on: false }].map((g) => (
            <Rows key={g.title} title={g.title} hint="Marque as que deram certo: podem melhorar no fim da sessão">
              {SORTED.filter((sk) => hasPoints(sk.id) === g.on).map(({ id }) => {
                const marked = s.skillChecks.includes(id);
                return (
                  <RollRow key={id} {...skillRow(id)} onRoll={() => rollSkill(id)}>
                    <Chip on={marked} title="Usada com sucesso nesta sessão" onClick={() => save({ skillChecks: toggle(s.skillChecks, id) })}>{marked ? "Marcada" : "Marcar"}</Chip>
                  </RollRow>
                );
              })}
            </Rows>
          ))}
        </>
      )}

      {aba === "combate" && (
        <>
          <div className="dl">
            <Line label="Combate">
              <Stat label="Dano extra (DX)" value={damageBonusOf(attrs)} />
              <Stat label="Corpo" value={buildOf(attrs)} />
              <Stat label="Movimento" value={s.mov} />
            </Line>
          </div>
          <Rows title="Ataques" hint={<Button size="sm" variant="primary" icon={<Plus />} onClick={() => setPicking("arma")}>Adicionar arma</Button>}>
            {weapons.map((w) => {
              const total = totalById(w.skillId, attrs, s.skills);
              return (
                <RollRow
                  key={w.id} bonus={`${total}%`} name={w.name}
                  meta={`${w.skillName} · alcance ${w.range} · ${w.attacks} por rodada${w.ammo ? ` · ${w.ammo} balas` : ""}`}
                  onRoll={() => check(w.name, total)} damage={weaponDamage(w)} onDamage={() => damage(w)}
                >
                  <IconButton size="sm" label={`Remover ${w.name}`} onClick={() => save({ weapons: s.weapons.filter((x) => x !== w.id) })}><Trash2 /></IconButton>
                </RollRow>
              );
            })}
            {weapons.length === 0 && <InfoRow name="Nenhuma arma na ficha" meta="Adicione uma para rolar ataque e dano daqui." />}
          </Rows>
          <Rows title="Defesa e socorro">
            {["esquivar", "lutar_briga", "primeiros_socorros"].map((id) => <RollRow key={id} {...skillRow(id)} onRoll={() => rollSkill(id)} />)}
          </Rows>
        </>
      )}

      {aba === "mente" && (
        <div className="dl">
          <Line label="Estado mental">
            <Segmented<InsanityData["status"]>
              label="Estado mental" value={mind.status} onChange={(v) => setMind({ status: v })}
              options={[{ id: "normal", label: "Lúcido" }, { id: "temp_insane", label: "Temporário" }, { id: "indef_insane", label: "Indefinido" }]}
            />
          </Line>
          <Line label="Perder Sanidade" hint={`${mind.sessionLoss} de ${sessionLimit} nesta sessão`}>
            {[1, 2, 3, 5, 8].map((n) => <Button key={n} size="sm" onClick={() => changeSan(-n)}>−{n}</Button>)}
            <Button size="sm" variant="ghost" icon={<RotateCcw />} title="Zera a perda e volta ao estado lúcido" onClick={() => setMind({ sessionLoss: 0, status: "normal" })}>Nova sessão</Button>
          </Line>
          <TagLine title="Fobias" items={mind.phobias} suggestions={PHOBIAS_LIST} onChange={(v) => setMind({ phobias: v })} />
          <TagLine title="Manias" items={mind.manias} suggestions={MANIAS_LIST} onChange={(v) => setMind({ manias: v })} />
          <Line label="Diário de insanidade" hint="Salva ao sair do campo">
            <Textarea aria-label="Diário de insanidade" rows={5} value={mindNotes} onChange={(e) => setMindNotes(e.target.value)} onBlur={() => setMind({ notes: mindNotes })} placeholder="Surtos, alucinações, traumas…" />
          </Line>
        </div>
      )}

      {aba === "feiticos" && (
        <Rows
          title="Feitiços conhecidos"
          hint={<span className="k-row"><Button size="sm" variant="primary" icon={<BookOpen />} onClick={() => setPicking("feitico")}>Abrir o grimório</Button><Button size="sm" icon={<Plus />} onClick={() => setPicking("proprio")}>Feitiço próprio</Button></span>}
        >
          {s.spellsData.map((sp) => (
            <InfoRow key={sp.id} name={sp.name} meta={<>{sp.mpCost} PM · Sanidade −{sp.sanCost} · {sp.castingTime}{sp.notes && <><br />{sp.notes}</>}</>}>
              <Button size="sm" variant="secondary" icon={<Dices />} title="Testar Mythos de Cthulhu" onClick={() => check(`${sp.name}: conjurar`, mythos)}>Conjurar · {mythos}%</Button>
              <IconButton size="sm" label={`Esquecer ${sp.name}`} onClick={() => save({ spellsData: s.spellsData.filter((x) => x.id !== sp.id) })}><Trash2 /></IconButton>
            </InfoRow>
          ))}
          {s.spellsData.length === 0 && <InfoRow name="Nenhum feitiço aprendido" meta="Vêm de tomos, cultistas ou entidades. Conjurar gasta magia e pode custar Sanidade." />}
        </Rows>
      )}

      {aba === "bolsa" && (
        <>
          <div className="dl">
            <Line label="Pertences" hint="Um por linha; salva ao sair do campo">
              <Textarea aria-label="Pertences" rows={8} value={bag} onChange={(e) => setBag(e.target.value)} onBlur={() => save({ equipment: bag })} placeholder={"Lanterna elétrica\nKit de primeiros socorros\nCâmera fotográfica"} />
            </Line>
          </div>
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
            <Textarea aria-label="Diário da investigação" rows={10} value={notes} onChange={(e) => setNotes(e.target.value)} onBlur={() => save({ notes })} placeholder="Pistas, nomes, endereços, o que não devia ter sido lido…" />
          </Line>
        </div>
      )}

      <RollToast roll={fx} color={PLAY_THEME.cthulhu.accent} edgeColor={PLAY_THEME.cthulhu.accentLight} emissive={PLAY_THEME.cthulhu.dieEmissive} />

      <Dialog open={picking === "arma"} onClose={closePicker} title="Adicionar arma">
        <div className="k-list">
          {WEAPONS.filter((w) => !s.weapons.includes(w.id)).map((w) => (
            <button key={w.id} type="button" className="k-list__item" onClick={() => { save({ weapons: [...s.weapons, w.id] }); closePicker(); }}>
              <span><b>{w.name}</b><br /><span className="k-small">{WEAPON_CATEGORY_LABELS[w.category]} · {weaponDamage(w)} · {w.range}</span></span>
            </button>
          ))}
        </div>
      </Dialog>

      <Dialog open={picking === "feitico"} onClose={closePicker} title="Grimório">
        <div className="k-list">
          {GRIMOIRE_CATALOG.filter((e) => !s.spellsData.some((x) => x.name === e.name)).map((e) => (
            <button key={e.name} type="button" className="k-list__item" onClick={() => learn(e)}>
              <span><b>{e.name}</b><br /><span className="k-small">{e.mpCost} PM · Sanidade −{e.sanCost} · {e.castingTime}. {e.notes}</span></span>
            </button>
          ))}
        </div>
      </Dialog>

      <Dialog
        open={picking === "proprio"} onClose={closePicker} title="Feitiço próprio"
        footer={<>
          <Button variant="ghost" onClick={closePicker}>Cancelar</Button>
          <Button variant="primary" disabled={!form.name.trim()} onClick={() => { learn(form); setForm(EMPTY_SPELL); }}>Guardar feitiço</Button>
        </>}
      >
        <div className="k-stack">
          <Field label="Nome" htmlFor="sp-name"><Input id="sp-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Ex.: Chamar o que dorme" /></Field>
          <div className="k-grid" style={{ "--k-min": "120px" } as CSSProperties}>
            <Field label="Custo em PM" htmlFor="sp-mp"><Input id="sp-mp" type="number" min={0} value={form.mpCost} onChange={(e) => setForm((f) => ({ ...f, mpCost: Math.max(0, Number(e.target.value)) }))} /></Field>
            <Field label="Perda de Sanidade" htmlFor="sp-san"><Input id="sp-san" value={form.sanCost} onChange={(e) => setForm((f) => ({ ...f, sanCost: e.target.value }))} placeholder="Ex.: 1d6" /></Field>
            <Field label="Tempo" htmlFor="sp-time"><Input id="sp-time" value={form.castingTime} onChange={(e) => setForm((f) => ({ ...f, castingTime: e.target.value }))} /></Field>
          </div>
          <Field label="Efeito e requisitos" htmlFor="sp-notes"><Textarea id="sp-notes" rows={3} value={form.notes} onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))} /></Field>
        </div>
      </Dialog>
    </div>
  );
}

function TagLine({ title, items, suggestions, onChange }: { title: string; items: string[]; suggestions: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState("");
  const one = title.slice(0, -1).toLowerCase();
  function add(v: string) {
    const t = v.trim();
    if (t && !items.includes(t)) onChange([...items, t]);
    setText("");
  }
  return (
    <Line label={title}>
      {items.map((t) => (
        <span key={t} className="cs-tag">{t}<button type="button" aria-label={`Remover ${t}`} onClick={() => onChange(items.filter((x) => x !== t))}><X aria-hidden /></button></span>
      ))}
      <Select className="dl-select" value="" aria-label={`Escolher ${one} da lista`} onChange={(e) => add(e.target.value)}>
        <option value="">Escolher da lista…</option>
        {suggestions.filter((p) => !items.includes(p)).map((p) => <option key={p} value={p}>{p}</option>)}
      </Select>
      <Input className="dl-select" value={text} aria-label={`${title}: texto livre`} placeholder={`Outra ${one}…`} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") add(text); }} />
      <IconButton label={`Adicionar ${one}`} onClick={() => add(text)}><Plus /></IconButton>
    </Line>
  );
}
