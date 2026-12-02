"use client";

import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { StepHeading } from "@/components/creation/WizardShell";
import { Glyph, CodexSection } from "@/components/creation/Codex";
import { useState } from "react";
import {
  ATTR_DICE, ATTR_LABELS, ATTR_ABBR,
  rollAttr, rollSorteForAge, applyAgeModifiers,
  calcPV, calcPM, calcMOV, calcDamageBonus, calcCorpo,
  half, fifth,
  type AttrKey, type CthulhuAttrs,
} from "@/lib/cthulhu/data";
import { randomCthulhuName } from "@/lib/cthulhu/names";
import type { WizardData } from "../CthulhuWizard";
import { ATTR_GLYPH } from "./glyphs";
import "../../cthulhu-responsive.css";
import "./cthulhu-steps.css";

const ATTR_KEYS: AttrKey[] = ["for", "con", "tam", "des", "apa", "int", "pod", "edu"];

interface Props {
  data: Partial<WizardData>;
  onChange: (p: Partial<WizardData>) => void;
}

type RollKey = AttrKey | "sorte";
const ROLL_KEYS: RollKey[] = [...ATTR_KEYS, "sorte"];

export function StepAttrs({ data, onChange }: Props) {
  const [name,    setName]    = useState(data.name ?? "");
  const [era,     setEra]     = useState<"1920s" | "modern">(data.era ?? "1920s");
  const [age,     setAge]     = useState(data.age ?? 25);
  // Valores rolados, antes dos modificadores de idade. Cada atributo rola uma
  // única vez — sozinho ou junto no "Rolar todos" — e fica guardado no
  // assistente, então voltar a este passo não libera rolar de novo.
  const [rolls,   setRolls]   = useState<Partial<CthulhuAttrs>>(data.rawRolls ?? {});
  const [rolling, setRolling] = useState<RollKey | "all" | null>(null);

  const rolledCount = ROLL_KEYS.filter((k) => rolls[k] !== undefined).length;
  const complete = rolledCount === ROLL_KEYS.length;
  const raw = complete ? (rolls as CthulhuAttrs) : null;
  const attrs = raw ? applyAgeModifiers(raw, age) : null;

  function emit(overrides: { n?: string; e?: "1920s" | "modern"; a?: number; r?: Partial<CthulhuAttrs> }) {
    const n = overrides.n ?? name;
    const e = overrides.e ?? era;
    const a = overrides.a ?? age;
    const r = overrides.r ?? rolls;
    const full = ROLL_KEYS.every((k) => r[k] !== undefined);
    onChange({ name: n, era: e, age: a, rawRolls: r, attrs: full ? applyAgeModifiers(r as CthulhuAttrs, a) : undefined });
  }

  function handleName(v: string) { setName(v); emit({ n: v }); }
  function handleEra(v: "1920s" | "modern") { setEra(v); emit({ e: v }); }
  function handleAge(v: number) { setAge(v); emit({ a: v }); }

  function rollValue(key: RollKey) {
    return key === "sorte" ? rollSorteForAge(age) : rollAttr(key);
  }

  /** Rola todos os que ainda não foram rolados (todos, se nenhum foi). */
  function doRollAll() {
    if (complete || rolling) return;
    setRolling("all");
    setTimeout(() => {
      const next = { ...rolls };
      for (const k of ROLL_KEYS) if (next[k] === undefined) next[k] = rollValue(k);
      setRolls(next);
      setRolling(null);
      emit({ r: next });
    }, 260);
  }

  function doRollOne(key: RollKey) {
    if (rolls[key] !== undefined || rolling) return;
    setRolling(key);
    setTimeout(() => {
      const next = { ...rolls, [key]: rollValue(key) };
      setRolls(next);
      setRolling(null);
      emit({ r: next });
    }, 220);
  }

  const diceLabel = (key: AttrKey) => {
    const { count, sides, add } = ATTR_DICE[key];
    return add > 0 ? `(${count}D${sides}+${add})×5` : `${count}D${sides}×5`;
  };


  const ageNote =
    age < 20 ? `Investigador jovem (${age} anos): EDU −5, FOR −3, TAM −2. Role a Sorte duas vezes e use o maior valor.`
    : age < 40 ? `Investigador adulto (${age} anos): 1 verificação de melhoria de EDU aplicada automaticamente.`
    : age < 50 ? `Investigador maduro (${age} anos): 2 melhorias de EDU, −5 em FOR/CON/DES total, −5 APA.`
    : age < 60 ? `Investigador experiente (${age} anos): 3 melhorias de EDU, −10 em FOR/CON/DES total, −10 APA.`
    : age < 70 ? `Investigador idoso (${age} anos): 4 melhorias de EDU, −20 em FOR/CON/DES total, −15 APA.`
    : age < 80 ? `Investigador veterano (${age} anos): 4 melhorias de EDU, −40 em FOR/CON/DES total, −20 APA.`
    : `Investigador ancião (${age} anos): 4 melhorias de EDU, −80 em FOR/CON/DES total, −25 APA.`;

  const summary = attrs ? [
    { label: "PV Máximo",  value: `${calcPV(attrs)}` },
    { label: "PM Máximo",  value: `${calcPM(attrs)}` },
    { label: "Sanidade",   value: `${attrs.pod}` },
    { label: "Sorte",      value: `${rolls.sorte ?? attrs.sorte}` },
    { label: "Movimento",  value: `${calcMOV(attrs, age)}` },
    { label: "Dano Extra", value: calcDamageBonus(attrs) },
    { label: "Corpo",      value: `${calcCorpo(attrs) > 0 ? "+" : ""}${calcCorpo(attrs)}` },
  ] : null;

  // Mesmo cartão para os oito atributos e para a Sorte: só o rótulo e o dado mudam.
  const cards = [
    ...ATTR_KEYS.map((key) => ({
      key: key as string,
      abbr: ATTR_ABBR[key],
      name: ATTR_LABELS[key],
      dice: diceLabel(key),
      // Antes de completar, mostra o valor rolado; completo, já com a idade aplicada.
      val: attrs?.[key] ?? rolls[key] ?? null,
      onRoll: () => doRollOne(key),
      disabled: rolls[key] !== undefined || rolling !== null,
      rollingNow: rolling === key || (rolling === "all" && rolls[key] === undefined),
    })),
    {
      key: "sorte",
      abbr: "SORTE",
      name: "Sorte",
      dice: age < 20 ? "melhor de 2× 3D6×5" : "3D6×5",
      val: rolls.sorte ?? null,
      onRoll: () => doRollOne("sorte"),
      disabled: rolls.sorte !== undefined || rolling !== null,
      rollingNow: rolling === "sorte" || (rolling === "all" && rolls.sorte === undefined),
    },
  ];

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 1 · Atributos"
        title={<>Gerar <em>Atributos</em></>}
        lead="Role os dados para determinar os valores base do investigador. Modificadores de idade são aplicados automaticamente."
      />

      <div className="ct-layout">
        <div className="ct-main">
          <CodexSection title="Investigador" badge="Obrigatório" act>
            <div className="ct-who">
              <div className="ct-field ct-who__name">
                <label className="ct-field__name" htmlFor="ct-name">Nome do investigador</label>
                <div className="cx-name">
                  <input
                    id="ct-name"
                    className="ui-input"
                    value={name}
                    onChange={(e) => handleName(e.target.value)}
                    placeholder="Ex.: Henry Armitage"
                  />
                  <Button variant="secondary" icon="dice" onClick={() => handleName(randomCthulhuName(era))} title="Gerar nome aleatório">
                    Aleatório
                  </Button>
                </div>
              </div>

              <div className="ct-field">
                <span className="ct-field__name" id="ct-era-l">Era</span>
                <div className="wz-seg" role="group" aria-labelledby="ct-era-l">
                  {([["1920s", "Anos 1920"], ["modern", "Moderno"]] as const).map(([v, label]) => (
                    <button key={v} type="button" className="wz-seg__btn" aria-pressed={era === v} onClick={() => handleEra(v)}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ct-field">
                <label className="ct-field__name" htmlFor="ct-age">Idade</label>
                <input
                  id="ct-age"
                  className="ui-input ct-age"
                  type="number" min={15} max={90}
                  value={age}
                  onChange={(e) => handleAge(Math.max(15, Math.min(90, parseInt(e.target.value) || 25)))}
                />
              </div>
            </div>
          </CodexSection>

          <CodexSection
            title="Atributos"
            badge="Obrigatório"
            aside={
              <span className="wz-counter" data-done={complete || undefined}>
                {rolledCount}/{ROLL_KEYS.length} rolados
              </span>
            }
            note={complete
              ? "Todos os atributos foram rolados — valores fixos para este personagem."
              : "Cada atributo rola uma única vez: um por um, ou todos de uma vez. Depois de rolado, o valor não muda."}
          >
            <div className="ct-roll-bar">
              <Button onClick={doRollAll} disabled={complete || rolling !== null} icon="dice">
                {rolling === "all" ? "Rolando…" : rolledCount === 0 ? "Rolar Todos os Atributos" : complete ? "Todos rolados" : "Rolar os Restantes"}
              </Button>
            </div>

            <div className="ct-attrs">
              {cards.map((c) => (
                <div key={c.key} className="ct-attr" data-filled={c.val !== null || undefined}>
                  <div className="ct-attr__top">
                    <Glyph name={ATTR_GLYPH[c.key]} size={32} on={c.val !== null} />
                    <div className="ct-attr__id">
                      <span className="ct-attr__abbr">{c.abbr}</span>
                      <span className="ct-attr__name">{c.name}</span>
                    </div>
                    <button
                      type="button"
                      className="ct-iconbtn"
                      onClick={c.onRoll}
                      disabled={c.disabled}
                      aria-label={c.val !== null ? `${c.name} já rolado` : `Rolar ${c.name}`}
                      title={c.val !== null ? `${c.name} já rolado` : `Rolar ${c.name}`}
                    >
                      <Icon name="dice" size={16} />
                    </button>
                  </div>
                  <div className="ct-attr__final">
                    <b data-rolling={c.rollingNow || undefined}>{c.val !== null ? c.val : "—"}</b>
                    <div className="ct-attr__fracs">
                      <span>{c.val !== null ? `½ ${half(c.val)}` : "½ —"}</span>
                      <span>{c.val !== null ? `⅕ ${fifth(c.val)}` : "⅕ —"}</span>
                    </div>
                  </div>
                  <span className="ct-attr__dice">{c.dice}</span>
                </div>
              ))}
            </div>
          </CodexSection>

          {complete && <p className="wz-callout">{ageNote}</p>}
        </div>

        {/* Resumo: fica à vista enquanto o jogador rola e ajusta a idade */}
        <aside className="ct-side" aria-label="Resumo">
          <div className="ct-sum">
            <h4 className="ct-sum__title">Resumo</h4>
            {summary ? (
              <div className="ct-sum__grid">
                {summary.map(({ label, value }) => (
                  <div key={label} className="wz-stat wz-stat--accent">
                    <span className="wz-stat__k">{label}</span>
                    <span className="wz-stat__v ct-sum__v">{value}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="cx-sec__note">Role os atributos para ver pontos de vida, sanidade, movimento e demais valores derivados.</p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
