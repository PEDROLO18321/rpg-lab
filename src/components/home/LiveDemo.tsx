"use client";

import { useEffect, useRef, useState } from "react";
import { Segmented } from "@/components/kit";
import { DieSvg } from "@/components/dice/DieSvg";
import { PLAY_THEME } from "@/components/play/theme";
import { TUMBLE_MS } from "@/components/three/diceConstants";
import { RollResultDie, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { usePerformanceTier } from "@/components/three/usePerformanceTier";
import { useT } from "@/lib/i18n/client";
import { DEMO_CHARS, type DemoSkill } from "./demoData";

// Demonstração sem cadastro, em três colunas lidas da esquerda para a direita:
// personagem, perícia e resultado. O dado é o mesmo das fichas e mostra o valor
// natural ao assentar (um d20 não tem face 29; o total fica no texto ao lado);
// sem 3D, entra a silhueta e o valor sai na hora. Sorteio só em handler de clique.

type Mode = "normal" | "vantagem" | "desvantagem";
/** A parte DiceFxRoll vai para o dado; `total` aqui guarda o valor natural, só o texto soma o bônus. */
interface Roll extends DiceFxRoll { mod: number; rolled: number[]; value: number }

const DIE = PLAY_THEME.dnd;
const d20 = () => Math.floor(Math.random() * 20) + 1;
const fmt = (n: number) => (n >= 0 ? `+${n}` : String(n));

export function LiveDemo() {
  const [idx, setIdx] = useState(0);
  const [mode, setMode] = useState<Mode>("normal");
  const [roll, setRoll] = useState<Roll | null>(null);
  const [rolling, setRolling] = useState(false);
  const [onScreen, setOnScreen] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tier = usePerformanceTier();
  const t = useT();
  const has3d = tier === "high" || tier === "low";

  const stop = () => { if (timer.current) clearTimeout(timer.current); };
  useEffect(() => stop, []);

  useEffect(() => {
    // Longe da tela o dado sai da página: não carrega nem desenha à toa.
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "200px" });
    io.observe(stage.current!);
    return () => io.disconnect();
  }, []);

  function rollSkill(sk: DemoSkill) {
    stop();
    const rolled = Array.from({ length: mode === "normal" ? 1 : 2 }, d20);
    const value = mode === "desvantagem" ? Math.min(...rolled) : Math.max(...rolled);
    setRoll({ id: (roll?.id ?? 0) + 1, label: t(sk.name), dice: 20, total: value, isCrit: value === 20, isFumble: value === 1, mod: sk.mod, rolled, value });
    setRolling(has3d);
    if (has3d) timer.current = setTimeout(() => setRolling(false), TUMBLE_MS);
  }

  function pick(i: number) {
    stop();
    setIdx(i);
    setRoll(null);
    setRolling(false);
  }

  const note = roll?.isCrit ? t({ pt: "Crítico!", en: "Critical hit!", es: "¡Crítico!", zh: "大成功！" }) : roll?.isFumble ? t({ pt: "Falha crítica", en: "Critical fail", es: "Fallo crítico", zh: "大失败" }) : null;

  return (
    <div className="lp-demo">
      <div className="lp-demo__col" role="group" aria-labelledby="demo-char">
        <h3 id="demo-char" className="lp-demo__h">{t({ pt: "Personagem", en: "Character", es: "Personaje", zh: "角色" })}</h3>
        {DEMO_CHARS.map((c, i) => (
          <button key={c.name.pt} type="button" className="lp-demo__row" aria-pressed={i === idx} onClick={() => pick(i)}>
            <span><b>{t(c.name)}</b><small>{t(c.subtitle)}</small></span>
          </button>
        ))}
      </div>

      <div className="lp-demo__col" role="group" aria-labelledby="demo-skill">
        <h3 id="demo-skill" className="lp-demo__h">{t({ pt: "Perícia", en: "Skill", es: "Habilidad", zh: "技能" })}</h3>
        {DEMO_CHARS[idx].skills.map((sk) => (
          <button key={sk.name.pt} type="button" className="lp-demo__row" data-on={roll?.label === t(sk.name) || undefined} onClick={() => rollSkill(sk)}>
            <b>{t(sk.name)}</b><span className="lp-demo__mod">{fmt(sk.mod)}</span>
          </button>
        ))}
        <div className="lp-demo__mode">
          <Segmented label={t({ pt: "Tipo de rolagem", en: "Roll type", es: "Tipo de tirada", zh: "掷骰方式" })} value={mode} onChange={setMode} options={[{ id: "normal", label: t({ pt: "Normal", en: "Normal", es: "Normal", zh: "普通" }) }, { id: "vantagem", label: t({ pt: "Vantagem", en: "Advantage", es: "Ventaja", zh: "优势" }) }, { id: "desvantagem", label: t({ pt: "Desvantagem", en: "Disadvantage", es: "Desventaja", zh: "劣势" }) }]} />
        </div>
      </div>

      <div className="lp-demo__col lp-demo__out" aria-live="polite" aria-busy={rolling || undefined}>
        <h3 className="lp-demo__h">{t({ pt: "Resultado", en: "Result", es: "Resultado", zh: "结果" })}</h3>
        <div className="lp-demo__res">
          <div ref={stage} className="lp-demo__die" aria-hidden>
            {/* Parado, o mesmo contorno apagado nos dois tamanhos de tela; o 3D fica montado por baixo, escondido, para o primeiro giro não perder o estado. */}
            {!roll && <span style={{ gridArea: "1 / 1" }}><DieSvg sides={20} size={150} /></span>}
            {onScreen && (
              <div style={{ gridArea: "1 / 1", visibility: roll ? "visible" : "hidden" }}>
              <RollResultDie
                sides={20}
                size={190}
                roll={roll}
                color={DIE.accent}
                edgeColor={DIE.accentLight}
                emissive={DIE.dieEmissive}
                resultColor={DIE.dieResult}
                fallback={<DieSvg sides={20} active size={150} result={roll?.value} />}
              />
              </div>
            )}
          </div>
          <div className="lp-demo__text">
            {!roll ? (
              <p>{t({ pt: "Toque numa perícia para rolar.", en: "Tap a skill to roll.", es: "Toca una habilidad para tirar.", zh: "点一个技能来掷骰。" })}</p>
            ) : rolling ? (
              <p>{t({ pt: "Rolando", en: "Rolling", es: "Tirando", zh: "正在掷骰" })} {roll.label}…</p>
            ) : (
              <>
                <p>{roll.label}: {roll.rolled.length > 1 ? `[${roll.rolled.join(", ")}] ${t({ pt: "fica", en: "keeps", es: "queda", zh: "取" })} ${roll.value}` : roll.value} {fmt(roll.mod)} = <b>{roll.value + roll.mod}</b></p>
                {note && <strong className="lp-demo__note">{note}</strong>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
