"use client";

import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { StepHeading } from "@/components/creation/WizardShell";
import { Glyph, CodexSection } from "@/components/creation/Codex";
import { useState } from "react";
import {
  ATTR_DICE, ATTR_LABELS, ATTR_ABBR,
  rollAttr, rollAll, rollSorteForAge, applyAgeModifiers,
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

export function StepAttrs({ data, onChange }: Props) {
  const [name,    setName]    = useState(data.name ?? "");
  const [era,     setEra]     = useState<"1920s" | "modern">(data.era ?? "1920s");
  const [age,     setAge]     = useState(data.age ?? 25);
  const [raw,       setRaw]       = useState<CthulhuAttrs | null>(data.attrs ?? null);
  const [rolling,   setRolling]   = useState<AttrKey | "all" | null>(null);
  const [hasRolled, setHasRolled] = useState(!!data.attrs);

  const attrs = raw ? applyAgeModifiers(raw, age) : null;

  function emit(overrides: { n?: string; e?: "1920s" | "modern"; a?: number; r?: CthulhuAttrs | null }) {
    const n = overrides.n ?? name;
    const e = overrides.e ?? era;
    const a = overrides.a ?? age;
    const r = overrides.r !== undefined ? overrides.r : raw;
    const computed = r ? applyAgeModifiers(r, a) : null;
    onChange({ name: n, era: e, age: a, ...(computed ? { attrs: computed } : {}) });
  }

  function handleName(v: string) { setName(v); emit({ n: v }); }
  function handleEra(v: "1920s" | "modern") { setEra(v); emit({ e: v }); }
  function handleAge(v: number) { setAge(v); emit({ a: v }); }

  function doRollAll() {
    if (hasRolled) return;
    setRolling("all");
    setTimeout(() => {
      const r = rollAll();
      r.sorte = rollSorteForAge(age);
      setRaw(r);
      setRolling(null);
      setHasRolled(true);
      emit({ r });
    }, 260);
  }

  function doRollOne(key: AttrKey) {
    if (hasRolled) return;
    setRolling(key);
    setTimeout(() => {
      const next = raw ? { ...raw } : rollAll();
      next[key] = rollAttr(key);
      setRaw(next);
      emit({ r: next });
      setRolling(null);
    }, 220);
  }

  function doRollSorte() {
    if (!raw || hasRolled) return;
    const next = { ...raw, sorte: rollSorteForAge(age) };
    setRaw(next);
    emit({ r: next });
  }

  const diceLabel = (key: AttrKey) => {
    const { count, sides, add } = ATTR_DICE[key];
    return add > 0 ? `(${count}D${sides}+${add})×5` : `${count}D${sides}×5`;
  };

  const rollBlocked = rolling !== null || hasRolled;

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
    { label: "Sorte",      value: `${raw?.sorte ?? attrs.sorte}` },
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
      val: attrs?.[key] ?? null,
      onRoll: () => doRollOne(key),
      disabled: rollBlocked,
      rollingNow: rolling === key || rolling === "all",
    })),
    {
      key: "sorte",
      abbr: "SORTE",
      name: "Sorte",
      dice: age < 20 ? "melhor de 2× 3D6×5" : "3D6×5",
      val: raw?.sorte !== undefined ? raw.sorte : null,
      onRoll: doRollSorte,
      disabled: !raw || rollBlocked,
      rollingNow: false,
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
              <span className="wz-counter" data-done={hasRolled || undefined}>
                {hasRolled ? "Atributos rolados" : "Aguardando rolagem"}
              </span>
            }
            note={hasRolled
              ? "Atributos já foram rolados — valores fixos para este personagem."
              : "As rolagens são definitivas: depois de rolar, os valores não mudam."}
          >
            <div className="ct-roll-bar">
              <Button onClick={doRollAll} disabled={rollBlocked} icon="dice">
                {rolling === "all" ? "Rolando…" : "Rolar Todos os Atributos"}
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
                      aria-label={hasRolled ? "Atributos já rolados" : `Rolar ${c.name}`}
                      title={hasRolled ? "Atributos já rolados" : `Rolar ${c.name}`}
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

          {raw && <p className="wz-callout">{ageNote}</p>}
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
