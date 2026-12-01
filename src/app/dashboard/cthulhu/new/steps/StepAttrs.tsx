"use client";

import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/ui/Button";
import { StepHeading } from "@/components/creation/WizardShell";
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

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Etapa 1"
        title={<>Gerar <em>Atributos</em></>}
        lead="Role os dados para determinar os valores base do investigador. Modificadores de idade são aplicados automaticamente."
      />

      <div className="ct-row-form">
        <label className="ct-field">
          <span className="ct-field__name">Nome do Investigador *</span>
          <div className="ct-inline">
            <input
              className="ui-input"
              value={name}
              onChange={(e) => handleName(e.target.value)}
              placeholder="Ex.: Henry Armitage"
            />
            <Button variant="secondary" onClick={() => handleName(randomCthulhuName(era))} title="Gerar nome aleatório">
              Aleatório
            </Button>
          </div>
        </label>

        <label className="ct-field">
          <span className="ct-field__name">Era</span>
          <select
            className="ui-input"
            value={era}
            onChange={(e) => handleEra(e.target.value as "1920s" | "modern")}
          >
            <option value="1920s">Anos 1920</option>
            <option value="modern">Moderno</option>
          </select>
        </label>

        <label className="ct-field">
          <span className="ct-field__name">Idade</span>
          <input
            className="ui-input"
            type="number" min={15} max={90}
            value={age}
            onChange={(e) => handleAge(Math.max(15, Math.min(90, parseInt(e.target.value) || 25)))}
            style={{ width: 88, textAlign: "center" }}
          />
        </label>
      </div>

      <div className="ct-roll-bar">
        <Button onClick={doRollAll} disabled={rollBlocked} icon="dice">
          {rolling === "all" ? "Rolando…" : "Rolar Todos os Atributos"}
        </Button>
        {hasRolled && (
          <span className="ct-roll-note">
            Atributos já foram rolados — valores fixos para este personagem.
          </span>
        )}
      </div>

      <div className="ct-attr-list">
        {ATTR_KEYS.map((key) => {
          const val       = attrs?.[key] ?? null;
          const isRolling = rolling === key || rolling === "all";

          return (
            <div key={key} className="cth-attr-row ct-attr" data-filled={val !== null}>
              <div>
                <span className="ct-attr__abbr">{ATTR_ABBR[key]}</span>
                <span className="ct-attr__dice">({diceLabel(key)})</span>
              </div>
              <span className="ct-attr__name">{ATTR_LABELS[key]}</span>
              <span className="ct-attr__val" data-empty={val === null} data-rolling={isRolling}>
                {val !== null ? val : "—"}
              </span>
              <span className="ct-attr__frac">{val !== null ? `½ ${half(val)}` : ""}</span>
              <span className="ct-attr__frac">{val !== null ? `⅕ ${fifth(val)}` : ""}</span>
              <button
                type="button"
                className="ct-iconbtn"
                onClick={() => doRollOne(key)}
                disabled={rollBlocked}
                title={hasRolled ? "Atributos já rolados" : "Rerolar este atributo"}
              >
                <Icon name="dice" size={16} />
              </button>
            </div>
          );
        })}

        <div className="cth-attr-row ct-attr" data-filled={raw?.sorte !== undefined}>
          <div>
            <span className="ct-attr__abbr ct-attr__abbr--muted">SORTE</span>
            <span className="ct-attr__dice">{age < 20 ? "(melhor de 2× 3D6×5)" : "(3D6×5)"}</span>
          </div>
          <span className="ct-attr__name">Sorte</span>
          <span className="ct-attr__val">{raw?.sorte !== undefined ? raw.sorte : "—"}</span>
          <span className="ct-attr__frac">{raw?.sorte !== undefined ? `½ ${half(raw.sorte)}` : ""}</span>
          <span className="ct-attr__frac">{raw?.sorte !== undefined ? `⅕ ${fifth(raw.sorte)}` : ""}</span>
          <button
            type="button"
            className="ct-iconbtn"
            onClick={doRollSorte}
            disabled={!raw || rollBlocked}
          >
            <Icon name="dice" size={16} />
          </button>
        </div>
      </div>

      {raw && (
        <div className="ct-note">
          {age < 20 && `Investigador jovem (${age} anos): EDU −5, FOR −3, TAM −2. Role a Sorte duas vezes e use o maior valor.`}
          {age >= 20 && age < 40 && `Investigador adulto (${age} anos): 1 verificação de melhoria de EDU aplicada automaticamente.`}
          {age >= 40 && age < 50 && `Investigador maduro (${age} anos): 2 melhorias de EDU, −5 em FOR/CON/DES total, −5 APA.`}
          {age >= 50 && age < 60 && `Investigador experiente (${age} anos): 3 melhorias de EDU, −10 em FOR/CON/DES total, −10 APA.`}
          {age >= 60 && age < 70 && `Investigador idoso (${age} anos): 4 melhorias de EDU, −20 em FOR/CON/DES total, −15 APA.`}
          {age >= 70 && age < 80 && `Investigador veterano (${age} anos): 4 melhorias de EDU, −40 em FOR/CON/DES total, −20 APA.`}
          {age >= 80 && `Investigador ancião (${age} anos): 4 melhorias de EDU, −80 em FOR/CON/DES total, −25 APA.`}
        </div>
      )}

      {attrs && (
        <div className="wz-grid" style={{ "--wz-min": "120px" } as React.CSSProperties}>
          {[
            { label: "PV Máximo",  value: `${calcPV(attrs)}` },
            { label: "PM Máximo",  value: `${calcPM(attrs)}` },
            { label: "Sanidade",   value: `${attrs.pod}` },
            { label: "Sorte",      value: `${raw?.sorte ?? attrs.sorte}` },
            { label: "Movimento",  value: `${calcMOV(attrs, age)}` },
            { label: "Dano Extra", value: calcDamageBonus(attrs) },
            { label: "Corpo",      value: `${calcCorpo(attrs) > 0 ? "+" : ""}${calcCorpo(attrs)}` },
          ].map(({ label, value }) => (
            <div key={label} className="wz-stat wz-stat--accent">
              <div className="wz-stat__k">{label}</div>
              <div className="wz-stat__v">{value}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
