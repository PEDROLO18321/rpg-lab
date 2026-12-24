"use client";

// Rolador livre da mesa: escolhe a face, a quantidade e o modificador, e rola.
// O painel é dono do próprio estado e devolve o resultado pronto — cada ficha
// decide o que fazer com ele (empilhar no log, disparar o toast, aplicar numa regra).
//
// `features` liga o que só alguns sistemas usam: quantidade e soma/maior
// (D&D, Star Wars, Tormenta) e vantagem/desvantagem (só D&D — não é mecânica
// dos outros e não deve aparecer neles).

import { useRef, useState } from "react";
import { Dices, Minus, Plus } from "lucide-react";
import { Button, Segmented, Select } from "@/components/kit";
import { DieSvg, rollDie, DICE_SIDES } from "@/components/dice/DieSvg";
import { RollResultDie } from "@/components/three/DiceRollFx";
import type { PlayTheme } from "./theme";
import "./play.css";

export interface DiceResult {
  sides: number;
  /** Todos os dados que saíram, na ordem. */
  rolls: number[];
  /** O valor que valeu, antes do modificador. */
  kept: number;
  mod: number;
  total: number;
  /** "3d6+2", "d20 com vantagem". */
  label: string;
  /** Vantagem/desvantagem: todos os d20 rolados, para o detalhe da rolagem. */
  allRolls?: number[];
  advantageMode?: "advantage" | "disadvantage";
  /** Índice do dado escolhido, já na lista ordenada do maior para o menor. */
  advantagePickIdx?: number;
}

interface Props {
  theme: PlayTheme;
  features?: { qty?: boolean; pickMode?: boolean; advantage?: boolean };
  onRoll: (result: DiceResult) => void;
  /** Faces oferecidas. O Cthulhu joga d100; o D&D usa a lista inteira. */
  sidesList?: readonly number[];
  defaultSides?: number;
  /**
   * Modificador controlado por quem chama. No Star Wars ele não é só do
   * painel: o mesmo valor entra nas rolagens de perícia e de habilidade da
   * ficha inteira, então o estado precisa morar lá fora.
   */
  mod?: number;
  onModChange?: (value: number) => void;
  /** Tudo numa faixa só, em vez de empilhado (D&D). */
  row?: boolean;
}

type Advantage = "normal" | "advantage" | "disadvantage";

export function DicePanel({
  theme, features = {}, onRoll, sidesList = DICE_SIDES, defaultSides = 20,
  mod: modProp, onModChange, row = false,
}: Props) {
  const [sides, setSides] = useState(defaultSides);
  const [qty, setQty] = useState(1);
  const [pickMode, setPickMode] = useState<"sum" | "max">("sum");
  const [modLocal, setModLocal] = useState(0);
  const mod = modProp ?? modLocal;
  const setMod = onModChange ?? setModLocal;
  const [advantage, setAdvantage] = useState<Advantage>("normal");
  // A regra pede dois dados, mas a mesa às vezes acumula fontes de vantagem —
  // o D&D já oferecia até cinco dados extras e isso não se perde aqui.
  const [advExtra, setAdvExtra] = useState(1);
  const [last, setLast] = useState<{ id: number; label: string; dice: number; total: number; isCrit?: boolean; isFumble?: boolean } | null>(null);
  const rollId = useRef(0);

  const useQty = features.qty ?? false;
  const usePick = features.pickMode ?? false;
  const useAdv = (features.advantage ?? false) && sides === 20;

  function roll() {
    const count = useQty ? qty : 1;
    let rolls: number[];
    let kept: number;
    let label: string;

    let extras: Pick<DiceResult, "allRolls" | "advantageMode" | "advantagePickIdx"> = {};

    if (useAdv && advantage !== "normal") {
      rolls = Array.from({ length: count + advExtra }, () => rollDie(sides));
      const ordenado = [...rolls].sort((a, b) => b - a);
      const idx = advantage === "advantage" ? 0 : advExtra;
      kept = ordenado[Math.min(idx, ordenado.length - 1)];
      label = `d${sides} com ${advantage === "advantage" ? "vantagem" : "desvantagem"}`;
      extras = { allRolls: rolls, advantageMode: advantage, advantagePickIdx: idx };
    } else {
      rolls = Array.from({ length: count }, () => rollDie(sides));
      kept = usePick && pickMode === "max" && rolls.length > 1
        ? Math.max(...rolls)
        : rolls.reduce((a, b) => a + b, 0);
      label = `${count}d${sides === 100 ? "%" : sides}${mod !== 0 ? (mod > 0 ? `+${mod}` : mod) : ""}`;
    }

    const total = kept + mod;
    const result: DiceResult = { sides, rolls, kept, mod, total, label, ...extras };
    setLast({
      id: ++rollId.current, label, dice: sides, total,
      isCrit: sides === 20 && kept === 20,
      isFumble: sides === 20 && kept === 1,
    });
    onRoll(result);
  }

  const rollLabel = `${useQty ? qty : 1}d${sides === 100 ? "%" : sides}${mod !== 0 ? (mod > 0 ? `+${mod}` : mod) : ""}`;

  return (
    <div className={row ? "play-dice play-dice--row" : "play-dice"}>
      <div className="play-dice__faces" role="group" aria-label="Escolha o dado">
        {sidesList.map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setSides(d)}
            aria-label={d === 100 ? "Dado percentual" : `Dado de ${d} faces`}
            aria-pressed={sides === d}
            className="play-dice__face"
          >
            <DieSvg sides={d} active={sides === d} size={40} labelSize={32} accent={theme.accent} accentLight={theme.accentLight} accentDim={theme.accentDim} />
          </button>
        ))}
      </div>

      <div className="play-dice__stage">
        <RollResultDie
          sides={sides}
          size={row ? 72 : 112}
          roll={last && last.dice === sides ? last : null}
          color={theme.accent}
          edgeColor={theme.accentLight}
          emissive={theme.dieEmissive}
          resultColor={theme.dieResult}
          fallback={
            <DieSvg
              sides={sides} active size={row ? 64 : 104}
              accent={theme.accent} accentLight={theme.accentLight} accentDim={theme.accentDim}
              result={last && last.dice === sides ? last.total : null}
            />
          }
        />
      </div>

      {useAdv && (
        <div className="play-dice__line">
          <Segmented
            label="Vantagem ou desvantagem"
            value={advantage}
            onChange={setAdvantage}
            options={[
              { id: "normal", label: "Normal" },
              { id: "advantage", label: "Vantagem" },
              { id: "disadvantage", label: "Desvantagem" },
            ]}
          />
          {advantage !== "normal" && (
            <Stepper
              label={`Dados extras de ${advantage === "advantage" ? "vantagem" : "desvantagem"}`}
              value={advExtra}
              onChange={(n) => setAdvExtra(Math.max(1, Math.min(5, n)))}
            />
          )}
        </div>
      )}

      <div className="play-dice__line">
        {useQty && (
          <label className="play-dice__field">
            <span>Quantidade</span>
            <Select value={qty} onChange={(e) => setQty(parseInt(e.target.value))}>
              {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n} {n === 1 ? "dado" : "dados"}</option>)}
            </Select>
          </label>
        )}
        <Stepper label="Modificador" value={mod} onChange={setMod} visibleLabel />
        {usePick && qty > 1 && (
          <Segmented
            label="Como contar os dados"
            value={pickMode}
            onChange={setPickMode}
            options={[{ id: "sum", label: "Somar" }, { id: "max", label: "Maior" }]}
          />
        )}
      </div>

      <Button variant="primary" size={row ? undefined : "lg"} block={!row} icon={<Dices aria-hidden />} onClick={roll}>
        Rolar {rollLabel}
      </Button>
    </div>
  );
}

/** Controle −/+ com valor central. Fora do DicePanel para não remontar a cada render. */
function Stepper({
  label, value, onChange, visibleLabel,
}: {
  label: string; value: number; onChange: (n: number) => void; visibleLabel?: boolean;
}) {
  return (
    <div className="play-step" role="group" aria-label={label}>
      {visibleLabel && <span className="play-step__label">{label}</span>}
      <button type="button" className="k-iconbtn k-iconbtn--sm" aria-label={`${label}: diminuir`} onClick={() => onChange(value - 1)}><Minus /></button>
      <input type="number" className="k-input k-input--num play-step__value" aria-label={label} value={value} onChange={(e) => onChange(parseInt(e.target.value) || 0)} />
      <button type="button" className="k-iconbtn k-iconbtn--sm" aria-label={`${label}: aumentar`} onClick={() => onChange(value + 1)}><Plus /></button>
    </div>
  );
}
