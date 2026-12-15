"use client";

// Histórico de rolagens, igual em todos os sistemas. O que cada regra tem de
// próprio chega pronto em `detail` e `badge` (ver types.ts).

import { Button } from "@/components/kit";
import type { PlayRollEntry, RollTone } from "./types";
import "./play.css";

const TONE_COLOR: Record<RollTone, string> = {
  crit: "var(--gold)",
  fumble: "var(--danger)",
  success: "var(--green)",
  fail: "var(--text-muted)",
};

export function RollHistory({
  log, max = 6, onClear,
}: {
  log: PlayRollEntry[];
  max?: number;
  onClear?: () => void;
}) {
  if (log.length === 0) {
    return <p className="k-small">A mesa está quieta. Faça uma rolagem e ela aparece aqui.</p>;
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <ol className="play-log" aria-label="Últimas rolagens">
        {log.slice(0, max).map((e, i) => (
          <li key={e.id} className="play-log__row" data-latest={i === 0 || undefined} data-tone={e.tone}>
            <span className="play-log__total" style={{ color: e.tone ? TONE_COLOR[e.tone] : undefined }}>{e.total}</span>
            <span className="play-log__text">
              <b>{e.label}</b>
              {e.detail && <small>{e.detail}</small>}
            </span>
            {e.badge && <span className="play-log__badge" style={{ color: e.tone ? TONE_COLOR[e.tone] : undefined }}>{e.badge}</span>}
          </li>
        ))}
      </ol>
      {onClear && (
        <Button variant="ghost" size="sm" onClick={onClear} style={{ alignSelf: "flex-end" }}>
          Apagar histórico
        </Button>
      )}
    </div>
  );
}
