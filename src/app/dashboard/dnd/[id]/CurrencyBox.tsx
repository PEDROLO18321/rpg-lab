"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button, Field, Input, Select, Stat } from "@/components/kit";
import { CP_VALUE, CURRENCY_LABEL } from "./sheetShared";

type Coin = "cp" | "sp" | "ep" | "gp" | "pp";
const COINS: Coin[] = ["cp", "sp", "ep", "gp", "pp"];
const RATES = [
  { from: "PL", to: "PO", rate: 10 },
  { from: "PO", to: "PE", rate: 2 },
  { from: "PE", to: "PP", rate: 5 },
  { from: "PP", to: "PC", rate: 10 },
];

// Bolsa de moedas: mostrar, somar/gastar e converter. Quem usa recebe só o
// que mudou (`onChange`) e decide como guardar e gravar.
export function CurrencyBox({ values, onChange, editable = true }: {
  values: Record<Coin, number>;
  onChange: (updates: Partial<Record<Coin, number>>) => void;
  editable?: boolean;
}) {
  const [input, setInput] = useState("");
  const [coin, setCoin] = useState<Coin>("gp");
  const [from, setFrom] = useState<Coin>("gp");
  const [to, setTo] = useState<Coin>("cp");
  const [amt, setAmt] = useState(1);

  function adjust() {
    const amount = parseInt(input) || 0;
    if (amount === 0) return;
    onChange({ [coin]: Math.max(0, values[coin] + amount) });
    setInput("");
  }

  const converted = Math.floor((amt * CP_VALUE[from]) / CP_VALUE[to]);
  const cannotConvert = from === to || values[from] < amt || converted === 0;
  function convert() {
    if (cannotConvert) return;
    onChange({ [from]: values[from] - amt, [to]: values[to] + converted });
  }

  return (
    <div className="k-stack">
      <div className="ds-coins">
        {COINS.map((c) => <Stat key={c} label={CURRENCY_LABEL[c]} value={values[c]} />)}
      </div>

      {editable && (
        <>
          <div className="ds-inline">
            <Field label="Moeda" htmlFor="coin-kind">
              <Select id="coin-kind" value={coin} onChange={(e) => setCoin(e.target.value as Coin)}>
                {COINS.map((c) => <option key={c} value={c}>{CURRENCY_LABEL[c]}</option>)}
              </Select>
            </Field>
            <Field label="Ganhar (+) ou gastar (−)" htmlFor="coin-amt">
              <Input id="coin-amt" type="number" value={input} placeholder="Ex.: -15" onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && adjust()} />
            </Field>
            <Button variant="primary" onClick={adjust}>Aplicar</Button>
          </div>

          <details className="ds-details">
            <summary>Trocar uma moeda por outra</summary>
            <div className="k-stack">
              <p className="k-small">1 PL = 10 PO · 1 PO = 2 PE = 10 PP = 100 PC · 1 PE = 5 PP</p>
              <div className="ds-inline">
                <Field label="Quantas" htmlFor="conv-amt">
                  <Input id="conv-amt" type="number" min={1} value={amt} onChange={(e) => setAmt(Math.max(1, parseInt(e.target.value) || 1))} />
                </Field>
                <Field label="De" htmlFor="conv-from">
                  <Select id="conv-from" value={from} onChange={(e) => setFrom(e.target.value as Coin)}>
                    {COINS.map((c) => <option key={c} value={c}>{CURRENCY_LABEL[c]}</option>)}
                  </Select>
                </Field>
                <Field label="Para" htmlFor="conv-to">
                  <Select id="conv-to" value={to} onChange={(e) => setTo(e.target.value as Coin)}>
                    {COINS.map((c) => <option key={c} value={c}>{CURRENCY_LABEL[c]}</option>)}
                  </Select>
                </Field>
              </div>
              {from !== to && <p className="k-text">{amt} {CURRENCY_LABEL[from]} viram <strong>{converted} {CURRENCY_LABEL[to]}</strong>.</p>}
              <Button variant="secondary" icon={<ArrowRight />} onClick={convert} disabled={cannotConvert}>Converter</Button>
            </div>
          </details>

          <details className="ds-details">
            <summary>Tabela de câmbio</summary>
            <ul className="ds-rates">
              {RATES.map((r) => <li key={r.from}>1 {r.from} <ArrowRight aria-hidden /> {r.rate} {r.to}</li>)}
            </ul>
          </details>
        </>
      )}
    </div>
  );
}
