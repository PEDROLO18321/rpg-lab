"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { Icon } from "@/components/ui/Icon";
import { forgeAttrs, type ForgePhase } from "./forgePhases";
import "./creation.css";

const PHASE_MS = 700;
const TICK_MS = 85;
const LOCK_MS = 260;

function roll(min: number, max: number) {
  return min + Math.floor(Math.random() * (max - min + 1));
}

function fmt(n: number, signed: boolean) {
  return signed && n > 0 ? `+${n}` : String(n);
}

// Tela de espera da geração automática: uma ficha se monta na frente do
// jogador. Os atributos giram como dados até travar, as linhas de regra entram
// uma a uma e a lista ao lado acompanha a etapa que o gerador está aplicando.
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
    }, TICK_MS);
    return () => clearInterval(id);
  }, [locked, spec.labels.length, spec.min, spec.max]);

  const current = phases[phase];
  const cols = spec.labels.length <= 6 ? (spec.labels.length === 5 ? 5 : 3) : spec.labels.length === 8 ? 4 : 5;

  return (
    <div className="forge" role="status" aria-live="polite" style={systemVars(system)}>
      <div className="forge__bg" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill sizes="100vw" className="forge__bg-img" />
      </div>

      <div className="forge__inner">
        <div className="forge__stage" aria-hidden>
          <svg className="forge__ring forge__ring--outer" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="96" />
          </svg>
          <svg className="forge__ring forge__ring--inner" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="96" />
          </svg>

          <div className="forge__sheet">
            <span className="forge__scan" />
            <div className="forge__sheet-head">
              <span className="forge__avatar"><Icon name="user" size={20} /></span>
              <span className="forge__head-lines">
                <span className="forge__line forge__line--name" />
                <span className="forge__line forge__line--sub" />
              </span>
            </div>

            <div className="forge__attrs" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
              {spec.labels.map((l, i) => (
                <span key={l} className="forge__attr" data-locked={i < locked || undefined}>
                  <span className="forge__attr-k">{l}</span>
                  <span className="forge__attr-v">{fmt(vals[i], signed)}</span>
                </span>
              ))}
            </div>

            <div className="forge__rows">
              {phases.slice(0, -1).map((p, i) => (
                <span key={p.id} className="forge__row" data-on={i < phase || undefined}>
                  <span className="forge__row-k">{p.title}</span>
                  <span className="forge__row-bar" />
                </span>
              ))}
            </div>

            <span className="forge__seal" data-on={phase === phases.length - 1 || undefined}>
              <Icon name="check" size={20} />
            </span>
          </div>

          <svg className="forge__die" viewBox="0 0 100 100">
            <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" />
            <polyline points="50,4 50,34 92,28" />
            <polyline points="50,34 8,28" />
            <polygon points="50,34 78,66 22,66" />
            <polyline points="22,66 8,72" />
            <polyline points="78,66 92,72" />
            <polyline points="22,66 50,96 78,66" />
          </svg>
        </div>

        <div className="forge__info">
          <p className="forge__kicker">Forjando seu {noun}</p>
          <h2 key={current.id} className="forge__phase">{current.title}</h2>
          <p key={`${current.id}-r`} className="forge__rule">
            <Icon name="book" size={16} />
            <span>{current.rule}</span>
          </p>
          {detail && <p className="forge__detail">{detail}</p>}

          <ol className="forge__steps">
            {phases.map((p, i) => (
              <li key={p.id} data-state={i < phase ? "done" : i === phase ? "current" : "todo"}>
                <span className="forge__step-dot">{i < phase ? <Icon name="check" size={16} /> : i + 1}</span>
                <span>{p.title}</span>
              </li>
            ))}
          </ol>
          <span className="forge__bar" aria-hidden><span /></span>
        </div>
      </div>
    </div>
  );
}
