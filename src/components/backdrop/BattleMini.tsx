"use client";

import { BattleScene } from "./battle/scene";
import { LiveBackdrop } from "./LiveBackdrop";

const make = (canvas: HTMLCanvasElement) => new BattleScene(canvas);

/** A batalha em miniatura, dentro do balão de carregamento. */
export default function BattleMini() {
  return <LiveBackdrop make={make} className="bb__scene" />;
}
