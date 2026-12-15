"use client";

import { Dices } from "lucide-react";
import "@/components/sheet/sheet.css";

// Recurso de jogo (PV, PM, PE, Sanidade, Pontos de Poder, Sorte) com controles
// rápidos embaixo: dano à esquerda, cura à direita. Regra comum a todos os
// sistemas: o dano consome os pontos temporários antes dos atuais.

interface Props {
  label: string;
  /** Cor da barra e do número — semântica do recurso, não do sistema. */
  color: string;
  cur: number;
  max: number;
  temp?: number;
  /** Dano e cura. Recebe a VARIAÇÃO já com sinal (−3, +1). */
  onDelta: (delta: number) => void;
  /** Linha de temporários. Recebe o VALOR ABSOLUTO novo, não a variação. */
  onTemp?: (value: number) => void;
  /** Máximo editável no próprio cartão (Ordem). */
  onMaxChange?: (value: number) => void;
  /** Passo largo extra, ±N (Star Wars, Sorte do Cthulhu). */
  bigStep?: number;
  /** Mostra o dado: o recurso é testável (Sanidade e Sorte). */
  onRoll?: () => void;
  /** Aviso contextual: "Morrendo!", "Limite 3 PE/turno". */
  note?: string;
  warn?: boolean;
  /** Piso do valor atual. O Tormenta deixa o PV passar de zero. */
  min?: number;
}

export function VitalBar({
  label, color, cur, max, temp = 0,
  onDelta, onTemp, onMaxChange, bigStep, onRoll, note, warn, min = 0,
}: Props) {
  const pct = Math.max(0, Math.min(100, (Math.max(0, cur) / Math.max(1, max)) * 100));
  const canLower = cur > min || temp > 0;

  return (
    <div className="vital" data-warn={warn || undefined}>
      <div className="vital__top">
        <span className="vital-card__label">{label}</span>
        <span className="k-row" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
          {note && <span className="vital__note" data-warn={warn || undefined}>{note}</span>}
          {onRoll && (
            <button type="button" className="k-iconbtn k-iconbtn--sm" onClick={onRoll} aria-label={`Rolar teste de ${label}`} title={`Rolar teste de ${label}`}>
              <Dices />
            </button>
          )}
        </span>
      </div>

      <div className="vital__read">
        <span key={cur} className="vital-card__num" style={{ color }}>{cur}</span>
        {temp > 0 && <span className="vital__temp">+{temp} temp.</span>}
        <span className="vital__sep" aria-hidden>/</span>
        {onMaxChange ? (
          <input
            className="vital__maxin"
            inputMode="numeric"
            value={max}
            onChange={(e) => { const v = parseInt(e.target.value, 10); onMaxChange(Number.isFinite(v) ? v : 0); }}
            aria-label={`${label} máximo`}
          />
        ) : (
          <span className="vital-card__max">{max}</span>
        )}
      </div>

      <div className="vital-card__bar" aria-hidden>
        <div style={{ width: `${pct}%`, background: color, color }} />
      </div>

      <div className="vital__controls">
        {bigStep && <button type="button" className="vital__btn" data-kind="down" onClick={() => onDelta(-bigStep)} disabled={!canLower} aria-label={`${label}: tirar ${bigStep}`}>−{bigStep}</button>}
        <button type="button" className="vital__btn" data-kind="down" onClick={() => onDelta(-1)} disabled={!canLower} aria-label={`${label}: tirar 1`}>−1</button>
        <button type="button" className="vital__btn" data-kind="up" onClick={() => onDelta(1)} aria-label={`${label}: recuperar 1`}>+1</button>
        {bigStep && <button type="button" className="vital__btn" data-kind="up" onClick={() => onDelta(bigStep)} aria-label={`${label}: recuperar ${bigStep}`}>+{bigStep}</button>}
      </div>

      {onTemp && (
        <div className="vital__tempbar">
          <span className="vital__templabel">Temporário</span>
          <span className="vital__tempctl">
            <button type="button" className="vital__tempbtn" onClick={() => onTemp(Math.max(0, temp - 1))} aria-label={`${label} temporário: tirar 1`}>−</button>
            <output className="vital__tempval" aria-label={`${label} temporário`}>{temp}</output>
            <button type="button" className="vital__tempbtn" onClick={() => onTemp(temp + 1)} aria-label={`${label} temporário: somar 1`}>+</button>
          </span>
        </div>
      )}
    </div>
  );
}
