"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Badge, Meter, Orb, Panel } from "@/components/kit";
import { systemVars } from "@/components/ui/systemTheme";
import { DieSvg } from "@/components/dice/DieSvg";
import { HERO_ROLL_MS } from "@/components/three/diceConstants";
import { usePerformanceTier } from "@/components/three/usePerformanceTier";
import { fillerFor, randomHeroSheet, type HeroSheet } from "./heroSheets";

// three.js só entra quando o aparelho aguenta (lazy + ssr off).
const HeroDie = dynamic(() => import("@/components/three/HeroDie"), { ssr: false });

// Ficha de vitrine da landing. Clicar no dado rola, sorteia outra ficha (quase
// sempre de outro sistema, com outro formato e outra cor) e cada valor gira como
// um rolo de caça-níquel, parando um por um de cima para baixo. O dado cai na
// face do valor que aparece no resultado.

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
    // O resultado da rolagem só para junto com o dado.
    if (key === "__roll") return rolling;
    return spin.order.indexOf(key) >= spin.stopped;
  };
  const reel = (k: string, v: string) => <Reel value={v} strip={spin?.strips[k] ?? []} spinning={isSpinning(k)} />;

  const skill = sheet.skills[0];
  const modNum = parseInt(skill.mod, 10) || 0;
  const big = sheet.die === "d100" ? dieValue : dieValue + modNum;
  const rollText = sheet.die === "d100" ? `d100 (${dieValue}) vs ${skill.mod}` : `${sheet.die} (${dieValue}) ${skill.mod}`;

  return (
    <div className={`lp-roller${spin ? " lp-roller--spin" : ""}`} style={systemVars(sheet.system)}>
      <Panel tone="ring" pad="none" className="lp-sheet">
        <div className="lp-sheet__top">
          <div className="lp-sheet__who">
            <span className="lp-sheet__sys">{sheet.sysLabel}</span>
            <strong className="lp-sheet__name">{reel("name", sheet.name)}</strong>
            <span className="lp-sheet__sub">{reel("subtitle", sheet.subtitle)}</span>
          </div>
          <div className="lp-sheet__def" title={sheet.defLabel}>
            <span>{sheet.defLabel}</span>
            <b>{reel("def", sheet.def)}</b>
          </div>
        </div>

        <div className="lp-sheet__bars">
          {sheet.bars.map((b, i) => (
            <Meter
              key={`${sheet.system}-${b.label}`}
              label={b.label}
              value={isSpinning(`bar${i}`) ? 0 : b.value}
              max={b.max}
              tone={i === 0 ? "auto" : /mana/i.test(b.label) ? "mana" : "accent"}
              display={reel(`bar${i}`, `${b.value} / ${b.max}`)}
            />
          ))}
        </div>

        <div className="lp-sheet__orbs">
          {sheet.stats.map((s, i) => (
            <Orb key={`${sheet.system}-${s.abbr}`} label={s.abbr} value={reel(`st${i}`, s.score)} mod={s.mod ? reel(`sm${i}`, s.mod) : undefined} />
          ))}
        </div>

        <ul className="lp-sheet__skills">
          {sheet.skills.map((sk, i) => (
            <li key={`${sheet.system}-${sk.name}`} data-prof={sk.prof || undefined}>
              <span className="lp-sheet__pip" aria-hidden />
              <span className="lp-sheet__skill">{sk.name}</span>
              <b>{reel(`sk${i}`, sk.mod)}</b>
            </li>
          ))}
        </ul>

        <div className="lp-sheet__foot">
          <Badge tone="accent">{reel("badge", sheet.badge)}</Badge>
          <button
            type="button"
            className={`lp-die${rolling ? " lp-die--rolling" : ""}`}
            onClick={roll}
            disabled={!!spin || rolling}
            aria-label="Rolar o dado e trocar de ficha"
          >
            <span className="lp-die__3d">
              {tier === "off" && <DieSvg sides={SIDES[sheet.die]} active size={84} result={dieValue} />}
              {tier && tier !== "off" && <HeroDie die={sheet.die} value={dieValue} rollId={rollId} system={sheet.system} />}
            </span>
          </button>
          <div className="lp-result">
            <span className="lp-result__n k-num">{reel("__roll", String(big))}</span>
            <span className="lp-result__t"><b>{skill.name}</b>{rolling ? sheet.die : rollText}</span>
            <span className="lp-result__hint">Clique no dado para trocar de ficha</span>
          </div>
        </div>
      </Panel>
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
