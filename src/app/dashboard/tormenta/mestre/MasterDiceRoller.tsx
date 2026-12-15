"use client";

import { useId, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { Button, Chip, Field, Input, Segmented, Select } from "@/components/kit";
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
  return `${count}d${die}${modifier !== 0 ? (modifier > 0 ? `+${modifier}` : modifier) : ""}`;
}

// Dados soltos do mestre. Vive na gaveta (DiceDrawer) que flutua sobre a Mesa.
export function MasterDiceRoller() {
  const rollId = useRef(0);
  const [selectedDie, setSelectedDie] = useState<DiceType>(20);
  const [diceCount, setDiceCount] = useState(1);
  const [diceModifier, setDiceModifier] = useState(0);
  const [advantage, setAdvantage] = useState<AdvantageMode>("normal");
  const [advExtraDice, setAdvExtraDice] = useState(1);
  const [pickMode, setPickMode] = useState<PickMode>("sum");
  const [history, setHistory] = useState<RollResult[]>([]);
  const ids = { count: useId(), mod: useId(), extra: useId() };

  const advActive = selectedDie === 20 && advantage !== "normal";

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

    const result: RollResult = {
      id: ++rollId.current,
      total: diceTotal + diceModifier,
      formula: formatFormula(advActive ? 1 : diceCount, selectedDie, diceModifier),
      isCrit: selectedDie === 20 && rolls[0] === 20,
      isFumble: selectedDie === 20 && rolls[0] === 1,
    };
    setHistory((h) => [result, ...h].slice(0, 6));
  }

  const last = history[0];

  return (
    <div className="k-stack">
      <div className="k-row" role="group" aria-label="Tipo de dado">
        {DICE_TYPES.map((die) => (
          <Chip key={die} on={selectedDie === die} onClick={() => setSelectedDie(die)}>{die === 100 ? "d%" : `d${die}`}</Chip>
        ))}
      </div>

      {selectedDie === 20 && (
        <Segmented<AdvantageMode>
          label="Modo do d20"
          value={advantage}
          onChange={setAdvantage}
          options={[{ id: "normal", label: "Normal" }, { id: "advantage", label: "Vantagem" }, { id: "disadvantage", label: "Desvantagem" }]}
        />
      )}

      <div className="mz-dice__grid">
        {advActive && (
          <Field label="Dados extras" htmlFor={ids.extra}>
            <Input id={ids.extra} type="number" numeric min={1} max={5} value={advExtraDice} onChange={(e) => setAdvExtraDice(Math.max(1, Math.min(5, Number(e.target.value) || 1)))} />
          </Field>
        )}
        <Field label="Quantidade" htmlFor={ids.count}>
          <Select id={ids.count} value={diceCount} disabled={advActive} onChange={(e) => setDiceCount(Number(e.target.value))}>
            {[1, 2, 3, 4, 6, 8, 10, 12].map((count) => <option key={count} value={count}>{count}</option>)}
          </Select>
        </Field>
        <Field label="Modificador" htmlFor={ids.mod}>
          <Input id={ids.mod} type="number" numeric value={diceModifier} onChange={(e) => setDiceModifier(Number(e.target.value) || 0)} />
        </Field>
      </div>

      {!advActive && diceCount > 1 && (
        <Segmented<PickMode>
          label="Como contar vários dados"
          value={pickMode}
          onChange={setPickMode}
          options={[{ id: "sum", label: "Somar todos" }, { id: "max", label: "Só o maior" }]}
        />
      )}

      <Button variant="primary" size="lg" block icon={<Dices />} onClick={doRoll}>
        Rolar {formatFormula(advActive ? 1 : diceCount, selectedDie, diceModifier)}
      </Button>

      <div className="mz-dice__out" aria-live="polite">
        {last ? (
          <>
            <span className="k-small">{last.formula}</span>
            <span key={last.id} className="k-num mz-dice__total" data-crit={last.isCrit || undefined} data-fumble={last.isFumble || undefined}>{last.total}</span>
            {last.isCrit && <span className="k-eyebrow">Crítico</span>}
            {last.isFumble && <span className="k-eyebrow mz-bad">Falha crítica</span>}
          </>
        ) : (
          <span className="k-small">Escolha os dados e role.</span>
        )}
      </div>

      {history.length > 1 && (
        <ol className="mz-dice__hist" aria-label="Rolagens anteriores">
          {history.slice(1).map((h) => <li key={h.id}><span>{h.formula}</span><b className="k-num">{h.total}</b></li>)}
        </ol>
      )}
    </div>
  );
}
