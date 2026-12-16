"use client";

import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { LiveBackdrop } from "./LiveBackdrop";
import { MIXED, PROPS } from "./props";
import { SkyScene } from "./skyScene";

const ASSORTED = MIXED.map(([s, draw]) => ({ color: PLAY_THEME[s].accent, draw }));

const MAKE = new Map<string, (canvas: HTMLCanvasElement) => SkyScene>();
function makerFor(system: PlaySystem | "all") {
  const things = system === "all" ? ASSORTED : PROPS[system].map((draw) => ({ color: PLAY_THEME[system].accent, draw }));
  if (!MAKE.has(system)) MAKE.set(system, (canvas) => new SkyScene(canvas, things));
  return MAKE.get(system)!;
}

/** Objetos flutuando atrás da página: os do sistema aberto ou, fora deles, sortidos. */
export function SkyBackdrop({ system }: { system: PlaySystem | "all" }) {
  return <LiveBackdrop make={makerFor(system)} className="sky-backdrop" />;
}

const makeHome = (canvas: HTMLCanvasElement) => new SkyScene(canvas, ASSORTED, PLAY_THEME.starwars.accent);

/** Início da conta: o dragão no meio de um objeto de cada sistema. */
export function HomeSky() {
  return <LiveBackdrop make={makeHome} className="home-sky" toggle />;
}
