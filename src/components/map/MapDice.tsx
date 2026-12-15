"use client";

import { useState } from "react";
import { DICE_SIDES, DieSvg, rollDie } from "@/components/dice/DieSvg";

/** Bandeja de dados sobre o mapa: um toque rola e o dado mostra o resultado. */
export function MapDice() {
  const [roll, setRoll] = useState<{ n: number; sides: number; value: number } | null>(null);
  return (
    <div className="mt-float mt-dice" role="group" aria-label="Bandeja de dados">
      {DICE_SIDES.map((sides) => (
        <button key={sides} type="button" aria-label={`Rolar d${sides}`} onClick={() => setRoll((r) => ({ n: (r?.n ?? 0) + 1, sides, value: rollDie(sides) }))}>
          <DieSvg key={roll?.sides === sides ? roll.n : 0} sides={sides} size={40} active={roll?.sides === sides} result={roll?.sides === sides ? roll.value : null} />
        </button>
      ))}
      <output className="sr-only">{roll && `d${roll.sides}: ${roll.value}`}</output>
    </div>
  );
}
