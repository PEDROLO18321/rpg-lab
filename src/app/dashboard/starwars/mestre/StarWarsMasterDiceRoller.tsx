"use client";

import { useId, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { Badge, Button, Chip, Field, Input, Panel, Segmented, Select } from "@/components/kit";
import { rollDie } from "@/components/dice/DieSvg";
import "./mesa.css";

const DICE_TYPES = [4, 6, 8, 10, 12, 20, 100] as const;
type DiceType = typeof DICE_TYPES[number];
type AdvantageMode = "normal" | "advantage" | "disadvantage";
type PickMode = "sum" | "max";

type RollResult = {
  id: number;
  total: number;
  formula: string;
  isCrit: boolean;
  isFumble: boolean;
};

function formatFormula(count: number, die: DiceType, modifier: number) {
  return `${count}d${die === 100 ? "%" : die}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : modifier) : ""}`;
}

/** Rolador do Mestre: fica na gaveta de dados da mesa, com histórico das últimas rolagens. */
export function StarWarsMasterDiceRoller() {
  const uid = useId();
  const rollId = useRef(0);
  const [selectedDie, setSelectedDie] = useState<DiceType>(20);
  const [diceCount, setDiceCount] = useState(1);
  const [diceModifier, setDiceModifier] = useState(0);
  const [advantage, setAdvantage] = useState<AdvantageMode>("normal");
  const [advExtraDice, setAdvExtraDice] = useState(1);
  const [pickMode, setPickMode] = useState<PickMode>("sum");
  const [history, setHistory] = useState<RollResult[]>([]);

  const lastRoll = history[0] ?? null;
  const usingAdv = selectedDie === 20 && advantage !== "normal";

  function doRoll() {
    const mode = selectedDie === 20 ? advantage : "normal";
    let rolls: number[];

    if (selectedDie === 20 && mode !== "normal") {
      const allRolls = Array.from({ length: 1 + advExtraDice }, () => rollDie(20));
      rolls = [mode === "advantage" ? Math.max(...allRolls) : Math.min(...allRolls)];
    } else {
      rolls = Array.from({ length: diceCount }, () => rollDie(selectedDie));
    }

    const diceTotal = pickMode === "max" && mode === "normal" && rolls.length > 1
      ? Math.max(...rolls)
      : rolls.reduce((sum, value) => sum + value, 0);

    const entry: RollResult = {
      id: ++rollId.current,
      total: diceTotal + diceModifier,
      formula: formatFormula(usingAdv ? 1 : diceCount, selectedDie, diceModifier) + (usingAdv ? (mode === "advantage" ? " (vantagem)" : " (desvantagem)") : ""),
      isCrit: selectedDie === 20 && rolls[0] === 20,
      isFumble: selectedDie === 20 && rolls[0] === 1,
    };
    setHistory((h) => [entry, ...h].slice(0, 8));
  }

  return (
    <div className="k-stack">
          <div className="k-stack">
            <div className="swm-dice" role="group" aria-label="Tipo de dado">
              {DICE_TYPES.map((die) => (
                <Chip key={die} on={selectedDie === die} onClick={() => setSelectedDie(die)}>{die === 100 ? "d%" : `d${die}`}</Chip>
              ))}
            </div>

            {selectedDie === 20 && (
              <div className="k-stack">
                <span className="k-field__label">Como rolar o d20</span>
                <Segmented
                  label="Modo do d20" value={advantage} onChange={setAdvantage}
                  options={[{ id: "normal", label: "Normal" }, { id: "advantage", label: "Vantagem" }, { id: "disadvantage", label: "Desvantagem" }]}
                />
              </div>
            )}

            <div className="swm-form3">
              {usingAdv ? (
                <Field label="Dados extras" htmlFor={`${uid}-x`} hint="Entre 1 e 5">
                  <Input id={`${uid}-x`} numeric type="number" min={1} max={5} value={advExtraDice} onChange={(e) => setAdvExtraDice(Math.max(1, Math.min(5, Number(e.target.value) || 1)))} />
                </Field>
              ) : (
                <Field label="Quantidade" htmlFor={`${uid}-q`}>
                  <Select id={`${uid}-q`} value={diceCount} onChange={(e) => setDiceCount(Number(e.target.value))}>
                    {[1, 2, 3, 4, 6, 8, 10, 12].map((count) => <option key={count} value={count}>{count}</option>)}
                  </Select>
                </Field>
              )}
              <Field label="Modificador" htmlFor={`${uid}-m`}>
                <Input id={`${uid}-m`} numeric type="number" value={diceModifier} onChange={(e) => setDiceModifier(Number(e.target.value) || 0)} />
              </Field>
              {!usingAdv && (
                <div className="k-field">
                  <span className="k-field__label">Contagem</span>
                  <Segmented label="Somar ou pegar o maior" value={diceCount <= 1 ? "sum" : pickMode} onChange={setPickMode} options={[{ id: "sum", label: "Soma" }, { id: "max", label: "Maior" }]} />
                </div>
              )}
            </div>

            <Button variant="primary" size="lg" block icon={<Dices />} onClick={doRoll}>
              Rolar {formatFormula(usingAdv ? 1 : diceCount, selectedDie, diceModifier)}
            </Button>
          </div>

        <div className="k-stack">
          <div className="swm-result" data-tone={lastRoll?.isCrit ? "crit" : lastRoll?.isFumble ? "bad" : undefined} role="status" aria-live="polite">
            {lastRoll ? (
              <>
                <span className="swm-result__n" key={lastRoll.id}>{lastRoll.total}</span>
                <span className="swm-result__line">{lastRoll.formula}</span>
                {lastRoll.isCrit && <Badge tone="gold">20 natural</Badge>}
                {lastRoll.isFumble && <Badge tone="bad">1 natural</Badge>}
              </>
            ) : <span className="k-text">Ainda sem rolagens. Escolha o dado e role.</span>}
          </div>
          {history.length > 1 && (
            <Panel title="Anteriores" pad="tight">
              <ul className="swm-log">
                {history.slice(1).map((h) => (
                  <li key={h.id}><span className="swm-log__k">{h.total}</span><span className="swm-log__v">{h.formula}</span></li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
    </div>
  );
}
