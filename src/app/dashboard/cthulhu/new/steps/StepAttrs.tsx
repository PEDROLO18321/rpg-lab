"use client";

import { useState } from "react";
import { Dices, Shuffle } from "lucide-react";
import { Badge, Button, Field, IconButton, Input, Note, Panel, Segmented, Stat } from "@/components/kit";
import {
  ATTR_DICE, ATTR_LABELS, ATTR_ABBR,
  rollAttr, rollSorteForAge, applyAgeModifiers,
  calcPV, calcPM, calcMOV, calcDamageBonus, calcCorpo,
  half, fifth,
  type AttrKey, type CthulhuAttrs,
} from "@/lib/cthulhu/data";
import { randomCthulhuName } from "@/lib/cthulhu/names";
import type { WizardData } from "../CthulhuWizard";
import "../forja.css";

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
  // Valores rolados, antes dos modificadores de idade. Cada característica rola
  // uma única vez — sozinha ou no "Rolar todas" — e fica guardada no assistente,
  // então voltar a esta etapa não libera rolar de novo.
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
    { label: "Pontos de Vida",  value: `${calcPV(attrs)}`, accent: true },
    { label: "Pontos de Magia", value: `${calcPM(attrs)}`, accent: true },
    { label: "Sanidade",        value: `${attrs.pod}` },
    { label: "Sorte",           value: `${rolls.sorte ?? attrs.sorte}` },
    { label: "Movimento",       value: `${calcMOV(attrs, age)}` },
    { label: "Dano extra",      value: calcDamageBonus(attrs) },
    { label: "Corpo",           value: `${calcCorpo(attrs) > 0 ? "+" : ""}${calcCorpo(attrs)}` },
  ] : null;

  // Mesma ficha para as oito características e para a Sorte: só rótulo e dado mudam.
  const tiles = [
    ...ATTR_KEYS.map((key) => ({
      key: key as string,
      abbr: ATTR_ABBR[key],
      name: ATTR_LABELS[key],
      dice: diceLabel(key),
      // Antes de completar mostra o valor rolado; completo, já com a idade aplicada.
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
    <div className="k-split" style={{ "--k-aside": "320px" } as React.CSSProperties}>
      <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
        <Panel eyebrow="Etapa 1" title="Quem é o investigador?">
          <div className="k-stack">
            <Field label="Nome" htmlFor="cf-name" hint="Obrigatório para seguir.">
              <div className="k-row" style={{ flexWrap: "nowrap" }}>
                <Input id="cf-name" value={name} onChange={(e) => handleName(e.target.value)} placeholder="Ex.: Henry Armitage" />
                <IconButton label="Sortear um nome" onClick={() => handleName(randomCthulhuName(era))}><Shuffle /></IconButton>
              </div>
            </Field>
            <div className="k-grid" style={{ "--k-min": "200px" } as React.CSSProperties}>
              <div className="k-field">
                <span className="k-field__label">Era</span>
                <Segmented label="Era" value={era} onChange={handleEra} options={[{ id: "1920s", label: "Anos 1920" }, { id: "modern", label: "Moderno" }]} />
              </div>
              <Field label="Idade" htmlFor="cf-age" hint="De 15 a 90 anos.">
                <Input
                  id="cf-age" type="number" min={15} max={90} numeric
                  defaultValue={age}
                  // Durante a digitação só vale idade completa ("3" ainda pode virar "32"); o ajuste ao limite é na saída.
                  onChange={(e) => { const n = parseInt(e.target.value); if (n >= 15 && n <= 90) handleAge(n); }}
                  onBlur={(e) => {
                    const n = Math.max(15, Math.min(90, parseInt(e.target.value) || age));
                    e.target.value = String(n);
                    if (n !== age) handleAge(n);
                  }}
                />
              </Field>
            </div>
          </div>
        </Panel>

        <Panel
          eyebrow="Etapa 1"
          title="Características"
          actions={
            <>
              <Badge tone={complete ? "good" : "neutral"}>{rolledCount}/{ROLL_KEYS.length} roladas</Badge>
              <Button variant="primary" size="sm" icon={<Dices />} onClick={doRollAll} disabled={complete || rolling !== null}>
                {rolling === "all" ? "Rolando…" : rolledCount === 0 ? "Rolar todas" : complete ? "Tudo rolado" : "Rolar as que faltam"}
              </Button>
            </>
          }
        >
          <p className="k-text" style={{ marginBottom: "var(--sp-4)" }}>
            {complete
              ? "Todas as características foram roladas e estão travadas para este investigador."
              : "Cada característica rola uma única vez, uma a uma ou todas juntas. Depois de rolada, o valor não muda."}
          </p>
          <div className="cf-tiles k-stagger">
            {tiles.map((c, i) => (
              <div key={c.key} className="cf-tile" data-filled={c.val !== null || undefined} style={{ "--i": i } as React.CSSProperties}>
                <span className="cf-tile__abbr">{c.abbr}</span>
                <span className="cf-tile__name">{c.name}</span>
                <span className="cf-tile__val" data-rolling={c.rollingNow || undefined}>{c.val !== null ? c.val : "—"}</span>
                <span className="cf-tile__frac">
                  <span>½ {c.val !== null ? half(c.val) : "—"}</span>
                  <span>⅕ {c.val !== null ? fifth(c.val) : "—"}</span>
                </span>
                <span className="cf-tile__dice">{c.dice}</span>
                <IconButton
                  size="sm"
                  label={c.val !== null ? `${c.name} já rolada` : `Rolar ${c.name}`}
                  onClick={c.onRoll}
                  disabled={c.disabled}
                >
                  <Dices />
                </IconButton>
              </div>
            ))}
          </div>
          {complete && <div style={{ marginTop: "var(--sp-4)" }}><Note>{ageNote}</Note></div>}
        </Panel>
      </div>

      <Panel as="aside" tone="glow" title="Ficha de bolso" className="cf-sticky">
        {summary ? (
          <div className="k-grid" style={{ "--k-min": "120px", "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
            {summary.map((s) => <Stat key={s.label} label={s.label} value={s.value} accent={s.accent} />)}
          </div>
        ) : (
          <p className="k-text">Role as características para ver Pontos de Vida, Sanidade, Movimento e os demais valores que dependem delas.</p>
        )}
      </Panel>
    </div>
  );
}
