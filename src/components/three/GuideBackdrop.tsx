"use client";

import dynamic from "next/dynamic";
import type { PlaySystem } from "@/components/play/theme";
import { usePerformanceTier } from "./usePerformanceTier";

const GuideScene = dynamic(() => import("./GuideScene"), { ssr: false });

/** Monta a cena 3D do guia só onde o aparelho aguenta (e sem movimento reduzido). */
export function GuideBackdrop({ system }: { system: PlaySystem }) {
  const tier = usePerformanceTier();
  if (tier === null || tier === "off") return null;
  return <GuideScene system={system} tier={tier} />;
}
