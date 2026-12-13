"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { systemVars } from "@/components/ui/systemTheme";
import { DieSvg } from "@/components/dice/DieSvg";
import { HERO_ROLL_MS } from "@/components/three/diceConstants";
import { usePerformanceTier } from "@/components/three/usePerformanceTier";
import { fillerFor, randomHeroSheet, type HeroSheet } from "./heroSheets";

// three.js só entra quando o aparelho aguenta (lazy + ssr off).
const HeroDie = dynamic(() => import("@/components/three/HeroDie"), { ssr: false });

// Ficha flutuante da landing com o dado do sistema (d20, d10 ou d100). Clicar rola,
// sorteia outra ficha — muitas vezes de outro sistema, com outro layout e outra
// cor — e cada valor gira como um rolo de caça-níquel, parando um por um de cima
// para baixo. O dado para na face do valor que aparece no balão da rolagem.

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

const SIDES: Record<string, number> = { d20: 20, d10: 10, d100: 100 };

interface Spin { strips: Record<string, string[]>; order: string[]; stopped: number }

export function HeroRoller({ initial }: { initial: HeroSheet }) {
  const [sheet, setSheet] = useState(initial);
  const [spin, setSpin] = useState<Spin | null>(null);
  const tier = usePerformanceTier();
  const [rolling, setRolling] = useState(false);
  const [dieValue, setDieValue] = useState(14);
  const [rollId, setRollId] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function roll() {
    if (spin || rolling) return;
    const next = randomHeroSheet(sheet.system);
    setRollId((n) => n + 1);
    setRolling(true);

    const entries = reelEntries(next);
    const strips: Record<string, string[]> = {};
    for (const [k, v] of entries) strips[k] = fillerFor(v);
    strips.__roll = fillerFor("20");
    setSheet(next);
    setDieValue(randomInt(1, SIDES[next.die]));
    setSpin({ strips, order: entries.map(([k]) => k), stopped: 0 });

    timers.current.forEach(clearTimeout);
    timers.current = [setTimeout(() => setRolling(false), HERO_ROLL_MS)];
    entries.forEach((_, i) => {
      timers.current.push(setTimeout(() => setSpin((s) => (s ? { ...s, stopped: i + 1 } : s)), FIRST_STOP_MS + i * STEP_MS));
    });
    timers.current.push(setTimeout(() => setSpin(null), FIRST_STOP_MS + entries.length * STEP_MS + 120));
  }

  const isSpinning = (key: string) => {
    if (!spin) return false;
    // O balão da rolagem só para junto com o dado.
    if (key === "__roll") return rolling;
    return spin.order.indexOf(key) >= spin.stopped;
  };
  const reel = (k: string, v: string) => <Reel value={v} strip={spin?.strips[k] ?? []} spinning={isSpinning(k)} />;

  const skill = sheet.skills[0];
  const modNum = parseInt(skill.mod, 10) || 0;
  const big = sheet.die === "d100" ? dieValue : dieValue + modNum;
  const rollText = sheet.die === "d100" ? `d100 (${dieValue}) vs ${skill.mod}` : `${sheet.die} (${dieValue}) ${skill.mod}`;

  return (
    <div className="hv" style={systemVars(sheet.system)}>
      <div className={`hv__card${spin ? " hv__card--spin" : ""}`}>
        <Card variant="elevated" className="anim-scale-in grad-ring" style={{ animationDelay: "0.3s", padding: 24, boxShadow: "0 32px 80px rgba(0,0,0,0.55), 0 0 50px var(--accent-glow)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontFamily: "var(--font-title), serif", fontSize: "var(--fs-18)", fontWeight: 700, color: "var(--text)" }}>{reel("name", sheet.name)}</div>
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
                <div style={{ fontFamily: "var(--font-title), serif", fontSize: "var(--fs-22)", fontWeight: 700, color: "var(--text)", lineHeight: 1 }}>{reel(`st${i}`, s.score)}</div>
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
        <span className="hv__roll-t"><b>{skill.name}</b>{rolling ? sheet.die : rollText}</span>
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
          {tier === "off" && <DieSvg sides={SIDES[sheet.die]} active size={104} result={dieValue} />}
          {tier && tier !== "off" && <HeroDie die={sheet.die} value={dieValue} rollId={rollId} system={sheet.system} />}
        </span>
        <span className="hv__die-hint">Role!</span>
      </button>
      <span className="sr-only" aria-live="polite">{spin ? "" : `Ficha de ${sheet.sysLabel}: ${sheet.name}. ${skill.name}: ${rollText}`}</span>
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
