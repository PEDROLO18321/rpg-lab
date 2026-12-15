"use client";

import { useEffect, useRef, useState } from "react";
import { Dices } from "lucide-react";
import { Chip, Meter, Monogram, Orb, Panel, Segmented, Stat } from "@/components/kit";
import { DieSvg } from "@/components/dice/DieSvg";
import { systemVars } from "@/components/ui/systemTheme";
import { DEMO_CHARS, type DemoSkill } from "./demoData";

// Demonstração sem cadastro: escolha uma ficha, escolha como rolar e toque numa
// perícia. A rolagem "embaralha" por menos de um segundo antes de assentar, igual
// à ficha de verdade. A aleatoriedade só roda em handler de clique.

type Mode = "normal" | "vantagem" | "desvantagem";
interface Roll { skill: string; mod: number; dice: number[]; kept: number; total: number; mode: Mode; rolling: boolean }

const ticksFor = () => 9 + Math.floor(Math.random() * 5);
const d20 = () => Math.floor(Math.random() * 20) + 1;
const fmt = (n: number) => (n >= 0 ? `+${n}` : String(n));

export function LiveDemo() {
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<Mode>("normal");
  const [roll, setRoll] = useState<Roll | null>(null);
  const [log, setLog] = useState<Roll[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);

  const char = DEMO_CHARS[idx];

  function rollSkill(sk: DemoSkill) {
    if (timer.current) clearInterval(timer.current);
    const count = mode === "normal" ? 1 : 2;
    let ticks = 0;
    const max = ticksFor();
    const make = (rolling: boolean): Roll => {
      const dice = Array.from({ length: count }, d20);
      const kept = mode === "desvantagem" ? Math.min(...dice) : Math.max(...dice);
      return { skill: sk.name, mod: sk.mod, dice, kept, total: kept + sk.mod, mode, rolling };
    };
    setRoll(make(true));
    timer.current = setInterval(() => {
      ticks++;
      const done = ticks >= max;
      const next = make(!done);
      setRoll(next);
      if (done) {
        if (timer.current) clearInterval(timer.current);
        setLog((l) => [next, ...l].slice(0, 5));
      }
    }, 65);
  }

  function pick(i: number) {
    if (timer.current) clearInterval(timer.current);
    setIdx(i);
    setRoll(null);
  }

  const settled = roll && !roll.rolling ? roll : null;
  const crit = settled?.kept === 20;
  const fumble = settled?.kept === 1;

  return (
    <div className="lp-demo" style={systemVars("dnd")}>
      <div className="lp-demo__chars" role="group" aria-label="Personagens de exemplo">
        {DEMO_CHARS.map((c, i) => (
          <Chip key={c.name} on={i === idx} onClick={() => pick(i)}>{c.name}</Chip>
        ))}
      </div>

      <div className="lp-demo__grid">
        <Panel tone="glow" className="lp-demo__sheet">
          <div className="lp-demo__who">
            <Monogram name={char.name} size={56} />
            <div>
              <h3 className="k-h2">{char.name}</h3>
              <p className="k-text">{char.subtitle} · {char.badge}</p>
            </div>
          </div>
          <div className="lp-demo__vitals">
            <Meter label="Pontos de vida" value={char.hp} max={char.hpMax} tone="auto" />
            <Stat label="CA" value={char.ac} />
          </div>
          <div className="lp-demo__orbs">
            {char.stats.map((st) => <Orb key={st.abbr} label={st.abbr} value={st.score} mod={st.mod} />)}
          </div>
        </Panel>

        <Panel title="Perícias" eyebrow="Toque para rolar" className="lp-demo__skills" actions={
          <Segmented label="Tipo de rolagem" value={mode} onChange={setMode} options={[{ id: "normal", label: "Normal" }, { id: "vantagem", label: "Vantagem" }, { id: "desvantagem", label: "Desvantagem" }]} />
        }>
          <div className="k-list">
            {char.skills.map((sk) => (
              <button key={sk.name} type="button" className="k-list__item" onClick={() => rollSkill(sk)} data-on={roll?.skill === sk.name || undefined}>
                <span className="k-row" style={{ gap: 10 }}>
                  <Dices size={16} aria-hidden />
                  {sk.name}
                  {sk.prof && <span className="lp-demo__prof">proficiente</span>}
                </span>
                <b className="k-num">{fmt(sk.mod)}</b>
              </button>
            ))}
          </div>

          <div className="lp-demo__result" aria-live="polite" data-crit={crit || undefined} data-fumble={fumble || undefined}>
            {roll ? (
              <>
                <DieSvg sides={20} active size={72} result={roll.kept} />
                <div className="lp-demo__total">
                  <span className="k-small">{roll.skill}</span>
                  <b className="k-num">{roll.total}</b>
                  <span className="k-small">
                    {roll.rolling ? "rolando…" : `${roll.dice.length > 1 ? `[${roll.dice.join(", ")}] ficou ${roll.kept}` : roll.kept} ${fmt(roll.mod)}`}
                  </span>
                  {crit && <span className="lp-demo__flag">Crítico!</span>}
                  {fumble && <span className="lp-demo__flag lp-demo__flag--bad">Falha crítica</span>}
                </div>
              </>
            ) : (
              <p className="k-text">O resultado aparece aqui. Escolha uma perícia acima.</p>
            )}
          </div>

          {log.length > 0 && (
            <ol className="lp-demo__log" aria-label="Últimas rolagens">
              {log.map((l, i) => <li key={i}><span>{l.skill}</span><b className="k-num">{l.total}</b></li>)}
            </ol>
          )}
        </Panel>
      </div>
    </div>
  );
}
