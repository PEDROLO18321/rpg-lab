"use client";

import { useCallback } from "react";
import { CreationScene } from "./creationScene";
import { LiveBackdrop } from "./LiveBackdrop";

// Fundo de todas as telas de criação de personagem, na cor do sistema.
export function CreationBackdrop({ color }: { color: string }) {
  const make = useCallback((canvas: HTMLCanvasElement) => new CreationScene(canvas, color), [color]);
  return <LiveBackdrop make={make} className="creation-backdrop" />;
}
