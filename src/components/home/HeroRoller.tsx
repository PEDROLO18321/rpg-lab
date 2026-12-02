"use client";

import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import { RollResultDie } from "@/components/three/DiceRollFx";
import { PLAY_THEME } from "@/components/play/theme";
import { fillerFor, randomHeroSheet, type HeroSheet } from "./heroSheets";

// Ficha flutuante da landing com um d6 de verdade: o mesmo dado 3D das fichas
// (cubo em CSS só sem WebGL / com "reduzir movimento"). Clicar no dado rola, sorteia outra ficha — muitas vezes de outro sistema, com
// outro layout e outra cor — e cada valor gira como um rolo de caça-níquel,
// parando um por um de cima para baixo até a ficha assentar.

const FACE_ROT: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 }, 2: { x: 0, y: -90 }, 3: { x: -90, y: 0 },
  4: { x: 90, y: 0 }, 5: { x: 0, y: 90 }, 6: { x: 0, y: 180 },
};
const PIPS: Record<number, number[]> = {
  1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
};
const CUBE_MS = 1100;
const FIRST_STOP_MS = 650;
const STEP_MS = 115;

const randomInt = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

/** Campos que giram, na ordem em que param. */
function reelEntries(s: HeroSheet): [string, string][] {
  return [
    ["name", s.name],
    ["subtitle", s.subtitle],
    ["def", s.def],
    ...s.bars.map((b, i): [string, string] => [`bar${i}`, `${b.value} / ${b.max}`]),
    ...s.stats.flatMap((st, i): [string, string][] => [[`st${i}`, st.score], ...(st.mod ? [[`sm${i}`, st.mod] as [string, string]] : [])]),
    ...s.skills.map((sk, i): [string, string] => [`sk${i}`, sk.mod]),
    ["badge", s.badge],
  ];
}

function rollFor(s: HeroSheet) {
  const sides = s.die === "d100" ? 100 : s.die === "d10" ? 10 : 20;
  return randomInt(1, sides);
}

interface Spin { strips: Record<string, string[]>; order: string[]; stopped: number }

export function HeroRoller({ initial }: { initial: HeroSheet }) {
  const [sheet, setSheet] = useState(initial);
  const [spin, setSpin] = useState<Spin | null>(null);
  const [cube, setCube] = useState({ x: 0, y: 0 });
  const [rolling, setRolling] = useState(false);
  const [dieValue, setDieValue] = useState(14);
  // Objeto estável entre renders: os rolos re-renderizam a cada 115 ms e um
  // objeto novo reiniciaria a espera do dado para mostrar o número.
  const [d6, setD6] = useState<{ id: number; label: string; dice: number; total: number } | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function roll() {
    if (spin || rolling) return;
    const next = randomHeroSheet(sheet.system);
    const face = randomInt(1, 6);
    const target = FACE_ROT[face];
    const base = (v: number) => Math.ceil(v / 360) * 360 + 720;
    setCube((c) => ({ x: base(c.x) + target.x, y: base(c.y) + target.y }));
    setD6((d) => ({ id: (d?.id ?? 0) + 1, label: "d6", dice: 6, total: face }));
    setRolling(true);

    const entries = reelEntries(next);
    const strips: Record<string, string[]> = {};
    for (const [k, v] of entries) strips[k] = fillerFor(v);
    strips.__roll = fillerFor("20");
    setSheet(next);
    setDieValue(rollFor(next));
    setSpin({ strips, order: entries.map(([k]) => k), stopped: 0 });

    timers.current.forEach(clearTimeout);
    timers.current = [setTimeout(() => setRolling(false), CUBE_MS)];
    entries.forEach((_, i) => {
      timers.current.push(setTimeout(() => setSpin((s) => (s ? { ...s, stopped: i + 1 } : s)), FIRST_STOP_MS + i * STEP_MS));
    });
    timers.current.push(setTimeout(() => setSpin(null), FIRST_STOP_MS + entries.length * STEP_MS + 120));
  }

  // Campo fora da ordem (o balão da rolagem) gira até o fim.
  const isSpinning = (key: string) => {
    if (!spin) return false;
    const i = spin.order.indexOf(key);
    return i < 0 || i >= spin.stopped;
  };
  const reel = (k: string, v: string) => <Reel value={v} strip={spin?.strips[k] ?? []} spinning={isSpinning(k)} />;

  const skill = sheet.skills[0];
  const modNum = parseInt(skill.mod, 10) || 0;
  const big = sheet.die === "d100" ? dieValue : dieValue + modNum;
  const rollText = sheet.die === "d100" ? `d100 (${dieValue}) vs ${skill.mod}` : `${sheet.die} (${dieValue}) ${skill.mod}`;

  return (
    <div className="hv" style={systemVars(sheet.system)}>
      <div className={`hv__card${spin ? " hv__card--spin" : ""}`}>
        <Card variant="elevated" className="anim-scale-in" style={{ animationDelay: "0.3s", padding: 24, boxShadow: "0 32px 80px rgba(0,0,0,0.55), 0 0 50px var(--accent-glow)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "var(--fs-18)", fontWeight: 700, color: "var(--text)" }}>{reel("name", sheet.name)}</div>
              <div style={{ fontSize: "var(--fs-13)", color: "var(--text-muted)", marginTop: 2 }}>{reel("subtitle", sheet.subtitle)}</div>
            </div>
            <div style={{ textAlign: "center", flexShrink: 0 }}>
              <div style={{ fontSize: "var(--fs-12)", color: "var(--text-subtle)", marginBottom: 3 }}>{sheet.defLabel}</div>
              <div style={{ minWidth: 40, height: 40, padding: "0 6px", background: "var(--accent-dim)", border: "1px solid var(--border-accent)", borderRadius: "var(--r-md)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "var(--fs-16)", fontWeight: 700, color: "var(--accent-light)" }}>{reel("def", sheet.def)}</div>
            </div>
          </div>

          {sheet.bars.map((b, i) => {
            const pct = isSpinning(`bar${i}`) ? 0 : Math.round((b.value / b.max) * 100);
            return (
              <div key={`${sheet.system}-${b.label}`} style={{ marginBottom: i === sheet.bars.length - 1 ? 18 : 12 }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                  <span className="demo-label">{b.label}</span>
                  <span style={{ fontSize: "var(--fs-13)", fontWeight: 700, color: b.color }}>{reel(`bar${i}`, `${b.value} / ${b.max}`)}</span>
                </div>
                <div style={{ height: 6, background: "var(--surface-3)", borderRadius: 3, overflow: "hidden" }}>
                  <div className="hv__bar" style={{ width: `${pct}%`, background: b.color }} />
                </div>
              </div>
            );
          })}

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, marginBottom: 18 }}>
            {sheet.stats.map((s, i) => (
              <div key={`${sheet.system}-${s.abbr}`} style={{ background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--r-md)", padding: "10px 0", textAlign: "center" }}>
                <div style={{ fontSize: "var(--fs-12)", color: "var(--text-subtle)", letterSpacing: "0.08em", marginBottom: 3 }}>{s.abbr}</div>
                <div style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "var(--fs-22)", fontWeight: 700, color: "var(--text)", lineHeight: 1 }}>{reel(`st${i}`, s.score)}</div>
                {s.mod && <div style={{ fontSize: "var(--fs-13)", color: "var(--accent-light)", fontWeight: 600, marginTop: 3 }}>{reel(`sm${i}`, s.mod)}</div>}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
            {sheet.skills.map((sk, i) => (
              <div key={`${sheet.system}-${sk.name}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: sk.prof ? "var(--accent)" : "var(--surface-3)", border: sk.prof ? "none" : "1px solid var(--border)", flexShrink: 0 }} />
                  <span style={{ fontSize: "var(--fs-13)", color: "var(--text-muted)" }}>{sk.name}</span>
                </div>
                <span style={{ fontSize: "var(--fs-13)", fontWeight: 700, color: sk.prof ? "var(--accent-light)" : "var(--text-muted)" }}>{reel(`sk${i}`, sk.mod)}</span>
              </div>
            ))}
          </div>

          <div style={{ borderTop: "1px solid var(--border)", paddingTop: 14, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
            <span style={{ fontSize: "var(--fs-12)", color: "var(--text-subtle)" }}>{sheet.sysLabel}</span>
            <span className="ui-badge ui-badge--accent">{reel("badge", sheet.badge)}</span>
          </div>
        </Card>
      </div>

      <div className="hv__chip hv__chip--saved float" aria-hidden>
        <Icon name="cloud" size={16} />Salvo na nuvem
      </div>
      <div className="hv__chip hv__chip--roll float" style={{ animationDelay: "1.2s" }} aria-hidden>
        <span className="hv__roll-n">{reel("__roll", String(big))}</span>
        <span className="hv__roll-t"><b>{skill.name}</b>{rollText}</span>
      </div>

      <button
        type="button"
        className={`hv__die${rolling ? " hv__die--rolling" : ""}`}
        onClick={roll}
        disabled={!!spin || rolling}
        aria-label="Rolar o dado e sortear outra ficha"
        title="Role o dado"
      >
        <span className="hv__die3d">
          <RollResultDie
            sides={6}
            size={84}
            roll={d6}
            color={PLAY_THEME[sheet.system].accent}
            edgeColor={PLAY_THEME[sheet.system].accentLight}
            emissive={PLAY_THEME[sheet.system].dieEmissive}
            resultColor={PLAY_THEME[sheet.system].dieResult}
            label=" "
            fallback={
              <span className="d6-stage">
                <span className="d6" style={{ transform: `rotateX(${cube.x}deg) rotateY(${cube.y}deg)` }}>
                  {[1, 2, 3, 4, 5, 6].map((f) => (
                    <span key={f} className={`d6__face d6__face--${f}`}>
                      {Array.from({ length: 9 }, (_, i) => (
                        <span key={i} className={PIPS[f].includes(i) ? "d6__pip" : undefined} />
                      ))}
                    </span>
                  ))}
                </span>
              </span>
            }
          />
        </span>
        <span className="hv__die-hint">Role!</span>
      </button>
      <span className="sr-only" aria-live="polite">{spin ? "" : `Ficha de ${sheet.sysLabel}: ${sheet.name}`}</span>
    </div>
  );
}

function Reel({ value, strip, spinning }: { value: string; strip: string[]; spinning: boolean }) {
  if (!spinning) return <span key={value} className="reel reel--land">{value}</span>;
  return (
    <span className="reel reel--spin">
      <span className="reel__ghost">{value}</span>
      <span className="reel__strip" aria-hidden>
        {[...strip, ...strip].map((v, i) => <span key={i}>{v}</span>)}
      </span>
    </span>
  );
}
