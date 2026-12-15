"use client";

// Rolador do Mestre, na gaveta de dados da mesa. Dois modos: "Teste" (base + 1d10 que
// explode e implode, contra uma DV opcional) e "Dados" (NdX + bônus, para dano e tabelas).

import { useId, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { Badge, Button, Chip, Field, Input, Panel, Segmented, Select } from "@/components/kit";
import { rollCheck, beatsDv, rollD } from "@/lib/cyberpunk/rules";
import "./mesa.css";

const DICE = [4, 6, 8, 10, 12, 20, 100] as const;

interface Result {
  id: number;
  total: number;
  line: string;
  tone: "crit" | "fumble" | "success" | "fail" | null;
  badge: string | null;
}

export function CyberpunkMasterDiceRoller() {
  const uid = useId();
  const rollId = useRef(0);
  const [mode, setMode] = useState<"test" | "dice">("test");
  const [base, setBase] = useState(10);
  const [dv, setDv] = useState("");
  const [die, setDie] = useState<(typeof DICE)[number]>(6);
  const [count, setCount] = useState(2);
  const [bonus, setBonus] = useState(0);
  const [history, setHistory] = useState<Result[]>([]);
  const last = history[0] ?? null;

  function doRoll() {
    const id = ++rollId.current;
    let res: Result;
    if (mode === "test") {
      const r = rollCheck(base, 0, bonus);
      const target = dv.trim() === "" ? null : Number(dv);
      const hit = target === null ? null : beatsDv(r.total, target);
      const dice = r.kind === "explode" ? `d10 ${r.natural} + ${r.extra}` : r.kind === "implode" ? `d10 ${r.natural} − ${r.extra}` : `d10 ${r.natural}`;
      res = {
        id, total: r.total, line: `${dice} + base ${base}${bonus ? ` ${bonus > 0 ? "+" : ""}${bonus}` : ""}`,
        tone: r.kind === "explode" ? "crit" : r.kind === "implode" ? "fumble" : hit === null ? null : hit ? "success" : "fail",
        badge: hit === null ? (r.kind === "explode" ? "Explodiu" : r.kind === "implode" ? "Implodiu" : null) : hit ? `Acerta (DV ${target})` : `Erra (DV ${target})`,
      };
    } else {
      const rolls = Array.from({ length: count }, () => rollD(die));
      const total = rolls.reduce((a, b) => a + b, 0) + bonus;
      // Dois ou mais 6 num dado de dano abrem a tabela de ferimento crítico.
      const sixes = die === 6 ? rolls.filter((v) => v === 6).length : 0;
      res = { id, total, line: `[${rolls.join(", ")}]${bonus ? ` ${bonus > 0 ? "+" : ""}${bonus}` : ""}`, tone: sixes >= 2 ? "crit" : null, badge: sixes >= 2 ? "Crítico" : null };
    }
    setHistory((h) => [res, ...h].slice(0, 8));
  }

  const dataTone = last?.tone === "crit" ? "crit" : last?.tone === "success" ? "good" : last?.tone === "fumble" || last?.tone === "fail" ? "bad" : undefined;

  return (
    <div className="k-stack">
          <div className="k-stack">
            <Segmented label="Tipo de rolagem" value={mode} onChange={setMode} options={[{ id: "test", label: "Teste d10" }, { id: "dice", label: "Dados" }]} />

            {mode === "test" ? (
              <div className="cpm-form2">
                <Field label="Base" htmlFor={`${uid}-b`} hint="Atributo + perícia">
                  <Input id={`${uid}-b`} numeric type="number" value={base} onChange={(e) => setBase(Number(e.target.value) || 0)} />
                </Field>
                <Field label="DV" htmlFor={`${uid}-dv`} hint="Opcional">
                  <Input id={`${uid}-dv`} numeric type="number" value={dv} onChange={(e) => setDv(e.target.value)} />
                </Field>
                <Field label="Modificador" htmlFor={`${uid}-m`} className="cpm-wide">
                  <Input id={`${uid}-m`} numeric type="number" value={bonus} onChange={(e) => setBonus(Number(e.target.value) || 0)} />
                </Field>
              </div>
            ) : (
              <>
                <div className="cpm-dice" role="group" aria-label="Tipo de dado">
                  {DICE.map((d) => <Chip key={d} on={die === d} onClick={() => setDie(d)}>{d === 100 ? "d%" : `d${d}`}</Chip>)}
                </div>
                <div className="cpm-form2">
                  <Field label="Quantidade" htmlFor={`${uid}-q`}>
                    <Select id={`${uid}-q`} value={count} onChange={(e) => setCount(Number(e.target.value))}>{[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n} value={n}>{n}</option>)}</Select>
                  </Field>
                  <Field label="Bônus" htmlFor={`${uid}-bo`}>
                    <Input id={`${uid}-bo`} numeric type="number" value={bonus} onChange={(e) => setBonus(Number(e.target.value) || 0)} />
                  </Field>
                </div>
              </>
            )}

            <Button variant="primary" size="lg" block icon={<Dices />} onClick={doRoll}>
              {mode === "test" ? "Rolar teste" : `Rolar ${count}d${die === 100 ? "%" : die}`}
            </Button>
          </div>

        <div className="k-stack">
          <div className="cpm-result" data-tone={dataTone} role="status" aria-live="polite">
            {last ? (
              <>
                <span className="cpm-result__n" key={last.id}>{last.total}</span>
                <span className="cpm-result__line">{last.line}</span>
                {last.badge && <Badge tone={last.tone === "fail" || last.tone === "fumble" ? "bad" : last.tone === "success" ? "good" : "gold"}>{last.badge}</Badge>}
              </>
            ) : <span className="k-text">Ainda sem rolagens. Monte o teste e role.</span>}
          </div>
          {history.length > 1 && (
            <Panel title="Anteriores" pad="tight">
              <ul className="cpm-log">
                {history.slice(1).map((h) => (
                  <li key={h.id}><span className="cpm-log__k">{h.total}</span><span className="cpm-log__v">{h.line}</span></li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
    </div>
  );
}
