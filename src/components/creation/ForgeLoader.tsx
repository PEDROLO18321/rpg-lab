"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { BookOpen, Check, UserRound } from "lucide-react";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { forgeAttrs, PHASE_MS, type ForgePhase } from "./forgePhases";
import type { ForgeRun } from "./useForge";
import "./forge.css";

const TICK_MS = 85;

// Sorteio em andamento: a ficha se monta na frente do jogador. Os atributos giram como
// dados até travar no valor que saiu, e cada etapa escreve na ficha o que foi mesmo
// escolhido. Nada aqui é enfeite: sem resposta ainda, o campo fica em branco.
export function ForgeLoader({ system, noun, phases, run }: {
  system: PlaySystem;
  /** "personagem", "herói", "agente"... */
  noun: string;
  phases: ForgePhase[];
  run: ForgeRun;
}) {
  const { preview, detail, ready } = run;
  const spec = forgeAttrs(system);
  const count = spec.labels.length;
  const known = preview !== null;
  const [clock, setClock] = useState<{ since: number; spin: number[] }>(() => ({ since: 0, spin: spec.labels.map(() => spec.min) }));
  // Quem pede menos movimento vê os números trocarem devagar, sem piscar.
  const [calm] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const start = performance.now();
    const id = setInterval(() => {
      const spin = Array.from({ length: count }, () => spec.min + Math.floor(Math.random() * (spec.max - spec.min + 1)));
      setClock({ since: known ? performance.now() - start : 0, spin });
    }, calm ? 400 : TICK_MS);
    return () => clearInterval(id);
  }, [known, calm, count, spec.min, spec.max]);

  // Enquanto o servidor trabalha, para na subida de nível (ou na última escolha); a
  // conferência só vem com a ficha salva.
  const last = phases.length - 1;
  const hold = ready ? last : last - 1;
  const phase = known ? Math.min(Math.floor(clock.since / PHASE_MS), hold) : 0;
  const sealed = phase === last;
  const rolling = phases.findIndex((p) => p.id === "attrs");
  const locked = !known || phase < rolling ? 0 : phase > rolling ? count : Math.min(count, Math.ceil(((clock.since - rolling * PHASE_MS) / PHASE_MS) * (count + 0.5)));

  const current = phases[phase];
  const cols = count <= 6 ? count : count === 8 ? 4 : 5;
  const fmt = (n: number) => (spec.min < 0 && n > 0 ? `+${n}` : String(n));

  if (typeof document === "undefined") return null;
  return createPortal(
    <div className="fg-load" style={systemVars(system)} data-sealed={sealed || undefined}>
      <div className="fg-load__art" aria-hidden><Image src={SYSTEM_ART[system]} alt="" fill sizes="100vw" /></div>

      <div className="fg-load__in">
        <div className="fg-load__stage" aria-hidden>
          <svg className="fg-load__ring" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" /></svg>
          <svg className="fg-load__ring fg-load__ring--in" viewBox="0 0 200 200"><circle cx="100" cy="100" r="98" /></svg>

          <div className="fg-cast">
            {!sealed && <span className="fg-cast__scan" />}
            <div className="fg-cast__head">
              <span className="fg-cast__face"><UserRound /></span>
              <span className="fg-cast__id">
                <small>{noun}</small>
                {preview ? <strong className="fg-cast__write">{preview.name}</strong> : <span className="fg-cast__blank" />}
              </span>
            </div>

            <div className="fg-cast__attrs" style={{ "--cols": cols } as CSSProperties}>
              {spec.labels.map((label, i) => (
                <span key={label} className="fg-cast__attr" data-locked={i < locked || undefined}>
                  <span>{label}</span>
                  <b>{fmt(preview && i < locked ? preview.attrs[i] : clock.spin[i])}</b>
                </span>
              ))}
            </div>

            <dl className="fg-cast__rows">
              {phases.flatMap((p, at) => (p.fields ?? []).map((field, i) => {
                const value = p.id === "level" && !ready && detail ? detail : preview?.rows[p.id]?.[i];
                const on = known && at <= phase && value;
                return (
                  <div key={p.id + field} data-state={on ? "on" : known && at === phase ? "now" : "off"}>
                    <dt>{field}</dt>
                    <dd>{on ? <span key={value} className="fg-cast__write">{value}</span> : <span className="fg-cast__blank" />}</dd>
                  </div>
                );
              }))}
            </dl>
            {sealed && <span className="fg-cast__seal"><Check /></span>}
          </div>

          <svg className="fg-load__die" viewBox="0 0 100 100">
            <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" />
            <polyline points="50,4 50,34 92,28" />
            <polyline points="50,34 8,28" />
            <polygon points="50,34 78,66 22,66" />
            <polyline points="22,66 8,72" />
            <polyline points="78,66 92,72" />
            <polyline points="22,66 50,96 78,66" />
          </svg>
        </div>

        <div className="fg-load__now">
          <span className="k-eyebrow">{sealed ? "Ficha pronta" : `Sorteando seu ${noun}`}</span>
          <div role="status"><h2 key={current.id} className="fg-load__phase">{sealed && preview ? preview.name : current.title}</h2></div>
          <p key={`${current.id}-r`} className="fg-load__rule" aria-hidden>
            <BookOpen size={16} />
            <span>{sealed ? "Tudo conferido pelas regras. Abrindo a ficha." : current.rule}</span>
          </p>
          <ol className="fg-load__list" aria-hidden>
            {phases.map((p, i) => (
              <li key={p.id} data-state={i < phase || sealed ? "done" : i === phase ? "current" : "todo"}>
                <span className="fg-load__dot">{i < phase || sealed ? <Check /> : i + 1}</span>
                <span>{p.title}</span>
              </li>
            ))}
          </ol>
          <BattleBalloon system={system} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
