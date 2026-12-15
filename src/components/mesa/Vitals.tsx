"use client";

import { Minus, Plus, X } from "lucide-react";
import { Chip, IconButton, Meter } from "@/components/kit";
import "./mesa.css";

/** Um vital de combatente com passo de 1 e barra. `onStep` recebe a variação. */
export function VitalStepper({ label, who, cur, max, tone, onStep }: {
  label: string; who: string; cur: number; max: number;
  tone: "auto" | "accent" | "mana"; onStep: (delta: number) => void;
}) {
  return (
    <div className="mesa-vital">
      <div className="mesa-vital__top">
        <span className="mesa-vital__label">{label}</span>
        <span className="mesa-vital__ctl">
          <IconButton size="sm" label={`Tirar 1 de ${label} de ${who}`} onClick={() => onStep(-1)}><Minus /></IconButton>
          <span className="mesa-vital__val">{cur}/{max}</span>
          <IconButton size="sm" label={`Dar 1 de ${label} a ${who}`} onClick={() => onStep(1)}><Plus /></IconButton>
        </span>
      </div>
      <Meter value={cur} max={max} tone={tone} />
    </div>
  );
}

export interface CondOption { id: string; name: string; desc: string; tone?: string }

/** Estados aplicados (como marcas que se removem) e o seletor para aplicar/tirar. */
export function ConditionTags({ who, active, options, onToggle }: {
  who: string; active: string[]; options: CondOption[]; onToggle: (id: string) => void;
}) {
  const byId = new Map(options.map((o) => [o.id, o]));
  const shown = active.map((id) => byId.get(id)).filter((o): o is CondOption => !!o);
  if (shown.length === 0) return null;
  return (
    <div className="mesa-unit__conds">
      {shown.map((o) => (
        <span key={o.id} className="mesa-tag" title={o.desc} style={o.tone ? ({ "--tone": o.tone } as React.CSSProperties) : undefined}>
          {o.name}
          <button type="button" aria-label={`Tirar ${o.name} de ${who}`} onClick={() => onToggle(o.id)}><X /></button>
        </span>
      ))}
    </div>
  );
}

export function ConditionPicker({ who, active, options, onToggle }: {
  who: string; active: string[]; options: CondOption[]; onToggle: (id: string) => void;
}) {
  return (
    <div className="mesa-unit__panel">
      <span className="k-eyebrow">Estados de {who}</span>
      <div className="mesa-trail" role="group" aria-label={`Estados de ${who}`}>
        {options.map((o) => (
          <Chip key={o.id} on={active.includes(o.id)} title={o.desc} onClick={() => onToggle(o.id)}>{o.name}</Chip>
        ))}
      </div>
    </div>
  );
}
