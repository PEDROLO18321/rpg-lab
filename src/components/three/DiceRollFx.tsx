"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Dices } from "lucide-react";
import { usePerformanceTier } from "./usePerformanceTier";
import { TUMBLE_MS } from "./diceConstants";
import "./dice-fx.css";

// three.js entra só quando o tier permite (lazy + ssr off).
const Dice3D = dynamic(() => import("./Dice3D"), { ssr: false });

/** Subconjunto de RollEntry que os efeitos precisam. */
export type DiceFxRoll = {
  id: number;
  label: string;
  dice: number;
  total: number;
  isCrit?: boolean;
  isFumble?: boolean;
};

/**
 * Dado central dos painéis de rolagem: 3D que pula e gira ao rolar e só depois
 * revela o total em HTML (nítido e lido por leitor de tela). Crítico e falha
 * ganham um anel de luz ao assentar. Com o 3D desligado (tier "off") entra o
 * `fallback`.
 */
export function RollResultDie({
  sides,
  size,
  roll,
  fallback,
  color,
  edgeColor,
  emissive,
  resultColor,
  label,
}: {
  sides: number;
  size: number;
  roll: DiceFxRoll | null;
  fallback: React.ReactNode;
  color?: string;
  edgeColor?: string;
  emissive?: string;
  resultColor?: string;
  /** Rótulo do dado parado (ex.: "d%" quando a geometria usada é d10). Padrão: `d${sides}`. */
  label?: string;
}) {
  const tier = usePerformanceTier();
  // Derivado por id (sem setState síncrono em effect): rolagem nova fica
  // "não assentada" até o timeout do tumble marcar o id como assentado.
  const [settledId, setSettledId] = useState<number | null>(roll?.id ?? null);

  useEffect(() => {
    if (!roll) return;
    const t = setTimeout(() => setSettledId(roll.id), TUMBLE_MS);
    return () => clearTimeout(t);
  }, [roll]);

  const settled = !roll || settledId === roll.id;

  if (tier === null || tier === "off") return <>{fallback}</>;

  const showResult = roll != null && settled;
  const kind = roll?.isCrit ? "crit" : roll?.isFumble ? "fumble" : undefined;
  return (
    <div className="dfx-die" style={{ width: size, height: size }}>
      {showResult && kind && <span key={`ring-${roll.id}`} className="dfx-ring" data-kind={kind} aria-hidden />}
      <Dice3D sides={sides} size={size} rollToken={roll?.id ?? 0} color={color} edgeColor={edgeColor} emissive={emissive} />
      <div className="dfx-die__face" aria-live="polite">
        {showResult ? (
          <span
            key={roll.id}
            className="dfx-total"
            data-kind={kind}
            style={{ fontSize: size * 0.3, color: kind ? undefined : resultColor }}
          >
            {roll.total}
          </span>
        ) : !roll ? (
          <span className="dfx-idle" style={{ fontSize: size * 0.17, color: color ?? "var(--accent-light)" }}>
            {label ?? (sides === 100 ? "d%" : `d${sides}`)}
          </span>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Aviso flutuante de rolagem — resposta imediata a testes disparados fora do
 * painel de dados. Dado gira, mostra o total e some. Sem 3D, mostra só o total.
 */
type ToastPhase = "rolling" | "result" | "exit" | "done";

export function RollToast({ roll, color, edgeColor, emissive }: { roll: DiceFxRoll | null; color?: string; edgeColor?: string; emissive?: string }) {
  const tier = usePerformanceTier();
  // Fase derivada por id de rolagem: roll novo começa "rolling" sem precisar
  // de setState síncrono; os timeouts só avançam a fase (callbacks async).
  const [phaseFor, setPhaseFor] = useState<{ id: number; phase: ToastPhase } | null>(null);

  useEffect(() => {
    if (!roll) return;
    const settleMs = tier === "high" || tier === "low" ? TUMBLE_MS : 250;
    const t1 = setTimeout(() => setPhaseFor({ id: roll.id, phase: "result" }), settleMs);
    const t2 = setTimeout(() => setPhaseFor({ id: roll.id, phase: "exit" }), settleMs + 1600);
    const t3 = setTimeout(() => setPhaseFor({ id: roll.id, phase: "done" }), settleMs + 1950);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [roll, tier]);

  const phase: ToastPhase =
    roll && phaseFor?.id === roll.id ? phaseFor.phase : "rolling";
  if (!roll || phase === "done") return null;
  const visible = roll;

  const show3d = tier === "high" || tier === "low";
  const kind = visible.isCrit ? "crit" : visible.isFumble ? "fumble" : undefined;

  return (
    <div
      role="status"
      aria-live="polite"
      className="dfx-toast"
      data-phase={phase}
      data-kind={phase === "result" ? kind : undefined}
    >
      {show3d ? (
        <Dice3D sides={visible.dice} size={56} rollToken={visible.id} color={color} edgeColor={edgeColor} emissive={emissive} />
      ) : (
        <span className="dfx-toast__icon" aria-hidden><Dices size={22} /></span>
      )}
      <div className="dfx-toast__text">
        <span className="dfx-toast__label">{visible.label}</span>
        {phase === "rolling" ? (
          <span className="dfx-toast__wait">Rolando…</span>
        ) : (
          <span key={visible.id} className="dfx-total dfx-toast__total" data-kind={kind}>
            {visible.total}
            {visible.isCrit && <small>Crítico</small>}
            {visible.isFumble && <small>Falha crítica</small>}
          </span>
        )}
      </div>
    </div>
  );
}
