"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Crown, Dices } from "lucide-react";
import type { PlaySystem } from "@/components/play/theme";
import { useT } from "@/lib/i18n/client";
import { RollResultDie, type DiceFxRoll } from "@/components/three/DiceRollFx";
import { TUMBLE_MS } from "@/components/three/diceConstants";

export interface AdventureSystem { id: PlaySystem; name: string; art: string }


/**
 * Quadro de quem ainda não tem personagem: um d20 sorteia o sistema (ou a pessoa
 * escolhe num chip) e o botão leva direto à criação nele. Embaixo, o progresso
 * dos três primeiros passos, cada um com o seu atalho.
 */
export function FirstAdventure({ systems, mesaDone }: { systems: AdventureSystem[]; mesaDone: boolean }) {
  const t = useT();
  const [pick, setPick] = useState<number | null>(null);
  const [face, setFace] = useState(20);
  const [rolling, setRolling] = useState(false);
  const [fx, setFx] = useState<DiceFxRoll | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  function roll() {
    if (rolling || systems.length === 0) return;
    const target = Math.floor(Math.random() * systems.length);
    const final = 1 + Math.floor(Math.random() * 20);
    // O dado 3D gira por TUMBLE_MS e só então mostra o número.
    setFx({ id: Date.now(), label: "d20", dice: 20, total: final, isCrit: final === 20, isFumble: final === 1 });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPick(target); setFace(final); return;
    }
    setRolling(true);
    const start = performance.now();
    const step = () => {
      const left = TUMBLE_MS - (performance.now() - start);
      if (left <= 0) { setPick(target); setFace(final); setRolling(false); return; }
      setPick((p) => ((p ?? 0) + 1) % systems.length);
      // Os nomes passam rápido e desaceleram junto com o dado.
      timer.current = setTimeout(step, Math.min(left, 60 + (1 - left / TUMBLE_MS) ** 2 * 260));
    };
    step();
  }

  const chosen = pick === null ? null : systems[pick];
  const done = 1 + (mesaDone ? 1 : 0);
  const crit = !rolling && chosen && face === 20;
  const mesaHref = `/dashboard/${chosen?.id ?? systems[0]?.id ?? "dnd"}/mestre`;

  return (
    <div className="fa">
      <div className="fa-head">
        <div>
          <p className="k-eyebrow">{t({ pt: "Sua primeira aventura", en: "Your first adventure", es: "Tu primera aventura", zh: "你的第一次冒险" })}</p>
          <h2>{t({ pt: "Não sabe por onde começar? Role o dado.", en: "Not sure where to start? Roll the die.", es: "¿No sabes por dónde empezar? Tira el dado.", zh: "不知道从哪开始？掷个骰子吧。" })}</h2>
        </div>
        <span className="fa-ring" style={{ "--fa-p": done / 3 } as React.CSSProperties} role="img"
          aria-label={t({ pt: `${done} de 3 passos feitos`, en: `${done} of 3 steps done`, es: `${done} de 3 pasos hechos`, zh: `已完成 ${done}/3 步` })}>
          <span><b>{done}</b>/3</span>
        </span>
      </div>

      <div className="fa-stage" data-rolling={rolling || undefined} data-crit={crit || undefined}>
        <button type="button" className="fa-die" onClick={roll} disabled={rolling}
          aria-label={t({ pt: "Rolar o d20 para sortear um sistema", en: "Roll the d20 to pick a system", es: "Tirar el d20 para elegir un sistema", zh: "掷 d20 随机选择系统" })}>
          <RollResultDie
            sides={20}
            size={112}
            roll={fx}
            fallback={
              <svg viewBox="0 0 64 64" aria-hidden className="fa-die__svg">
                <polygon className="fa-die__out" points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5" />
                <polygon className="fa-die__in" points="32,16 46.5,41 17.5,41" />
                <path className="fa-die__edge" d="M32 3 32 16M57 17.5 46.5 41M7 17.5 17.5 41M32 61 46.5 41M32 61 17.5 41M57 46.5 46.5 41M7 46.5 17.5 41M57 17.5 32 16 7 17.5" />
                <text x="32" y="38" textAnchor="middle" className="fa-die__num">{fx ? face : "d20"}</text>
              </svg>
            }
          />
        </button>

        <div className="fa-result" aria-live="polite">
          {chosen ? (
            <>
              <span className="fa-result__art" key={`art-${chosen.id}-${rolling}`}><Image src={chosen.art} alt="" fill sizes="96px" /></span>
              <span className="fa-result__text" key={`txt-${chosen.id}-${rolling}`}>
                <small>{rolling
                  ? t({ pt: "Rolando…", en: "Rolling…", es: "Tirando…", zh: "掷骰中…" })
                  : crit
                  ? t({ pt: "Acerto crítico! O destino escolheu", en: "Natural 20! Fate picked", es: "¡Crítico! El destino eligió", zh: "大成功！命运选择了" })
                  : t({ pt: `Rolou ${face}. O destino escolheu`, en: `Rolled ${face}. Fate picked`, es: `Salió ${face}. El destino eligió`, zh: `掷出 ${face}，命运选择了` })}</small>
                <b>{chosen.name}</b>
              </span>
            </>
          ) : (
            <span className="fa-result__text">
              <small>{t({ pt: "Toque no dado", en: "Tap the die", es: "Toca el dado", zh: "点一下骰子" })}</small>
              <b>{t({ pt: "ou escolha abaixo", en: "or pick below", es: "o elige abajo", zh: "或在下方选择" })}</b>
            </span>
          )}
        </div>
      </div>

      <div className="fa-chips" role="group" aria-label={t({ pt: "Escolher sistema", en: "Choose a system", es: "Elegir sistema", zh: "选择系统" })}>
        {systems.map((s, i) => (
          <button key={s.id} type="button" aria-pressed={pick === i} disabled={rolling} onClick={() => { setPick(i); setFace(20); }}>{s.name}</button>
        ))}
      </div>

      <div className="fa-actions">
        {chosen && !rolling ? (
          <Link href={`/dashboard/${chosen.id}/new`} className="k-btn k-btn--primary k-btn--lg fa-go">
            {t({ pt: `Criar meu personagem em ${chosen.name}`, en: `Create my ${chosen.name} character`, es: `Crear mi personaje en ${chosen.name}`, zh: `在 ${chosen.name} 中创建角色` })}<ArrowRight aria-hidden />
          </Link>
        ) : (
          <button type="button" className="k-btn k-btn--primary k-btn--lg fa-go" onClick={roll} disabled={rolling}>
            <Dices aria-hidden />{rolling ? t({ pt: "Rolando…", en: "Rolling…", es: "Tirando…", zh: "掷骰中…" }) : t({ pt: "Rolar o d20", en: "Roll the d20", es: "Tirar el d20", zh: "掷 d20" })}
          </button>
        )}
      </div>

      <ol className="fa-steps">
        <li data-done><span className="fa-mark" aria-hidden><Check /></span>{t({ pt: "Conta criada", en: "Account created", es: "Cuenta creada", zh: "账户已创建" })}</li>
        <li><span className="fa-mark" aria-hidden>2</span>{t({ pt: "Primeiro personagem", en: "First character", es: "Primer personaje", zh: "第一个角色" })}</li>
        <li data-done={mesaDone || undefined}>
          <span className="fa-mark" aria-hidden>{mesaDone ? <Check /> : 3}</span>
          {mesaDone
            ? t({ pt: "Mesa aberta", en: "Campaign started", es: "Campaña abierta", zh: "战役已开启" })
            : <Link href={mesaHref}><Crown aria-hidden />{t({ pt: "Abrir uma mesa", en: "Start a campaign", es: "Abrir una campaña", zh: "开一个战役" })}</Link>}
        </li>
      </ol>
    </div>
  );
}
