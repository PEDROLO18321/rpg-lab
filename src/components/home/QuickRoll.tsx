"use client";

import { useState } from "react";
import { DICE_SIDES, DieSvg, rollDie } from "@/components/dice/DieSvg";
import { PLAY_THEME } from "@/components/play/theme";
import { RollResultDie, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { useT } from "@/lib/i18n/client";

// Rolagem rápida do início: um toque, um dado, o mesmo 3D das fichas.

const DIE = PLAY_THEME.dnd;
const nameOf = (sides: number) => (sides === 100 ? "d%" : `d${sides}`);

export function QuickRoll() {
  const t = useT();
  const [roll, setRoll] = useState<DiceFxRoll | null>(null);
  const sides = roll?.dice ?? 20;

  function throwDie(s: number) {
    const total = rollDie(s);
    setRoll({ id: (roll?.id ?? 0) + 1, label: nameOf(s), dice: s, total, isCrit: s === 20 && total === 20, isFumble: s === 20 && total === 1 });
  }

  return (
    <div className="mh-roll">
      <div className="mh-roll__die">
        <RollResultDie
          sides={sides}
          size={150}
          roll={roll}
          color={DIE.accent}
          edgeColor={DIE.accentLight}
          emissive={DIE.dieEmissive}
          resultColor={DIE.dieResult}
          fallback={<DieSvg sides={sides} active size={120} result={roll?.total} />}
        />
      </div>
      <div className="mh-roll__side">
        <b>{t({ pt: "Rolagem rápida", en: "Quick roll", es: "Tirada rápida", zh: "快速掷骰" })}</b>
        <small>{t({ pt: "Toque num dado para rolar.", en: "Tap a die to roll.", es: "Toca un dado para tirar.", zh: "点一个骰子来掷。" })}</small>
        <div className="mh-roll__dice" role="group" aria-label={t({ pt: "Dados", en: "Dice", es: "Dados", zh: "骰子" })}>
          {DICE_SIDES.map((s) => (
            <button key={s} type="button" data-on={roll?.dice === s || undefined} onClick={() => throwDie(s)}>{nameOf(s)}</button>
          ))}
        </div>
      </div>
    </div>
  );
}
