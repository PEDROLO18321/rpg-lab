"use client";

import { useRef, useState } from "react";
import { Dices } from "lucide-react";
import { Badge, Button, Field, Input, Select } from "@/components/kit";
import { rollDie } from "@/components/dice/DieSvg";
import "./mesa.css";

export interface Outcome { total: number; detail?: string; target?: number | null; verdict?: { text: string; good: boolean } | null }
interface Entry extends Outcome { id: number; formula: string }

const formula = (count: number, die: number, mod: number) =>
  `${count}d${die === 100 ? "%" : die}${mod !== 0 ? (mod > 0 ? `+${mod}` : mod) : ""}`;

/** Mesa de dados do mestre. As regras de leitura do resultado vêm de quem usa. */
export function DiceDesk({ dice, firstDie, counts, countLabel, target, resolve }: {
  dice: number[]; firstDie: number; counts: number[];
  countLabel: (die: number) => string;
  target: { die: number; label: string; placeholder: string; hint: (t: number) => string };
  resolve: (o: { die: number; rolls: number[]; modifier: number; target: number | null }) => Outcome;
}) {
  const seq = useRef(0);
  const [die, setDie] = useState(firstDie);
  const [count, setCount] = useState(1);
  const [modifier, setModifier] = useState(0);
  const [tgt, setTgt] = useState("");
  const [log, setLog] = useState<Entry[]>([]);
  const last = log[0];

  function roll() {
    const rolls = Array.from({ length: count }, () => rollDie(die));
    const t = die === target.die && tgt !== "" ? Number(tgt) : null;
    const out = resolve({ die, rolls, modifier, target: t });
    setLog((l) => [{ ...out, id: ++seq.current, formula: formula(count, die, modifier) }, ...l].slice(0, 8));
  }

  return (
    <div className="k-stack">
          <div className="k-stack">
            <div className="mesa-dice" role="group" aria-label="Tipo de dado">
              {dice.map((d) => (
                <button key={d} type="button" className="mesa-die" aria-pressed={die === d} onClick={() => setDie(d)}>{d === 100 ? "d%" : `d${d}`}</button>
              ))}
            </div>
            <div className="mesa-cols">
              <Field label={countLabel(die)} htmlFor="dado-qtd">
                <Select id="dado-qtd" value={count} onChange={(e) => setCount(Number(e.target.value))}>
                  {counts.map((n) => <option key={n} value={n}>{n}</option>)}
                </Select>
              </Field>
              <Field label="Bônus (soma ao resultado)" htmlFor="dado-bonus">
                <Input id="dado-bonus" numeric type="number" value={modifier} onChange={(e) => setModifier(Number(e.target.value) || 0)} />
              </Field>
              {die === target.die && (
                <Field label={target.label} htmlFor="dado-alvo" hint={tgt ? target.hint(Number(tgt)) : "Opcional: o resultado já sai julgado."} className="mesa-span">
                  <Input id="dado-alvo" numeric type="number" min={1} value={tgt} placeholder={target.placeholder} onChange={(e) => setTgt(e.target.value)} />
                </Field>
              )}
            </div>
            <Button variant="primary" size="lg" block icon={<Dices />} onClick={roll}>Rolar {formula(count, die, modifier)}</Button>
          </div>

        <div className="k-stack">
          <div className="mesa-result" data-tone={last?.verdict ? (last.verdict.good ? "good" : "bad") : undefined} role="status" aria-live="polite">
            {last ? (
              <>
                <span className="k-small">{last.formula}</span>
                <span className="mesa-result__n" key={last.id}>{last.total}</span>
                {last.detail && <span className="k-small">{last.detail}</span>}
                {last.target != null && <span className="k-small">contra {last.target}</span>}
                {last.verdict && <Badge tone={last.verdict.good ? "good" : "bad"}>{last.verdict.text}</Badge>}
              </>
            ) : (
              <p className="k-text">Escolha o dado e role. O resultado aparece aqui, em tamanho de mesa.</p>
            )}
          </div>
          {log.length > 1 && (
            <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
              <span className="k-eyebrow">Rolagens anteriores</span>
              <div className="mesa-trail">
                {log.slice(1).map((e) => <Badge key={e.id} tone={e.verdict ? (e.verdict.good ? "good" : "bad") : "neutral"}>{e.formula} = {e.total}</Badge>)}
              </div>
            </div>
          )}
        </div>
    </div>
  );
}
