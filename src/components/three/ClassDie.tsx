"use client";

import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { usePerformanceTier } from "./usePerformanceTier";

// three.js só entra quando o aparelho aguenta (lazy + ssr off).
const Scene = dynamic(() => import("./ClassDieScene"), { ssr: false, loading: () => null });

/**
 * Dado de vida 3D da classe (a esfera vira o dado). Sem WebGL ou com
 * "reduzir movimento", mostra o `fallback` (o brasão 2D da classe).
 */
export function ClassDie({ sides, replay, size, fallback }: {
  sides: number;
  /** Muda a cada classe escolhida, para refazer a transformação. */
  replay: string;
  size: number;
  fallback: ReactNode;
}) {
  const tier = usePerformanceTier();
  if (tier === null || tier === "off") return <>{fallback}</>;
  return <Scene sides={sides} replay={replay} size={size} />;
}
