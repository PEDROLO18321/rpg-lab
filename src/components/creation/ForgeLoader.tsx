"use client";

import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Check } from "lucide-react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { forgeAttrs, type ForgePhase } from "./forgePhases";
import "./forge.css";

const PHASE_MS = 700;
const TICK_MS = 85;
const LOCK_MS = 260;

function roll(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function fmt(n: number, signed: boolean) {
  return signed && n > 0 ? `+${n}` : String(n);
}

// Espera da forja automática: as runas de atributo giram como dados até travar,
// enquanto a lista ao lado acompanha a etapa que o gerador está aplicando. Os
// números são decoração (aria-hidden); só o nome da etapa é anunciado.
export function ForgeLoader({
  system, noun, phases, detail,
}: {
  system: PlaySystem;
  /** "personagem", "herói", "agente"... */
  noun: string;
  phases: ForgePhase[];
  /** Progresso real, quando houver (ex.: "Nível 7 de 12"). */
  detail?: string | null;
}) {
  const spec = forgeAttrs(system);
  const signed = spec.min < 0;
  const [phase, setPhase] = useState(0);
  const [locked, setLocked] = useState(0);
  const [vals, setVals] = useState<number[]>(() => spec.labels.map(() => spec.min));
  // Quem pede menos movimento vê os números trocarem devagar, sem piscar.
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const id = setInterval(() => setPhase((p) => Math.min(p + 1, phases.length - 1)), PHASE_MS);
    return () => clearInterval(id);
  }, [phases.length]);

  useEffect(() => {
    const id = setInterval(() => setLocked((l) => Math.min(l + 1, spec.labels.length)), LOCK_MS);
    return () => clearInterval(id);
  }, [spec.labels.length]);

  useEffect(() => {
    if (locked >= spec.labels.length) return;
    const id = setInterval(() => {
      setVals((v) => v.map((x, i) => (i < locked ? x : roll(spec.min, spec.max))));
    }, calm ? 600 : TICK_MS);
    return () => clearInterval(id);
  }, [locked, calm, spec.labels.length, spec.min, spec.max]);

  const current = phases[phase];
  const cols = spec.labels.length <= 6 ? (spec.labels.length === 5 ? 5 : 3) : spec.labels.length === 8 ? 4 : 5;
  const pct = Math.round(((phase + 1) / phases.length) * 100);

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fg-load" style={systemVars(system)}>
      <div className="fg-load__card">
        <div className="fg-load__now">
          <span className="k-eyebrow">Forja em andamento</span>
          <p className="k-text" style={{ margin: 0 }}>Montando seu {noun}. Pode levar alguns segundos.</p>
          <div role="status">
            <h2 key={current.id} className="fg-load__phase">{current.title}</h2>
          </div>
          <p key={`${current.id}-r`} className="fg-load__rule" aria-hidden>
            <BookOpen size={16} />
            <span>{current.rule}</span>
          </p>
          {detail && <p className="fg-load__detail">{detail}</p>}

          <div className="fg-load__runes" aria-hidden style={{ "--cols": cols } as CSSProperties}>
            {spec.labels.map((l, i) => (
              <span key={l} className="fg-rune" data-locked={i < locked || undefined}>
                <span>{l}</span>
                <span>{fmt(vals[i], signed)}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="fg-load__track" aria-hidden>
          <div className="fg-load__bar"><span style={{ width: `${pct}%` }} /></div>
          <ol className="fg-load__list">
            {phases.map((p, i) => (
              <li key={p.id} data-state={i < phase ? "done" : i === phase ? "current" : "todo"}>
                <span className="fg-load__dot">{i < phase ? <Check /> : i + 1}</span>
                <span>{p.title}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>,
    document.body,
  );
}
