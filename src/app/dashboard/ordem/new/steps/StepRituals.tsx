"use client";

import { useState } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { RITUALS } from "@/lib/ordem/rituals";
import type { Element } from "@/lib/ordem/data";
import { Icon } from "@/components/ui/Icon";
import "./ordem-steps.css";

const ELEMENTS: { id: Element; label: string; color: string }[] = [
  { id: "conhecimento", label: "Conhecimento", color: "#9b7fd4" },
  { id: "energia",      label: "Energia",      color: "#4db8d4" },
  { id: "morte",        label: "Morte",        color: "#7fba7f" },
  { id: "sangue",       label: "Sangue",       color: "#d45f5f" },
  { id: "medo",         label: "Medo",         color: "#8a8a8a" },
];

const CIRCLE1 = RITUALS.filter((r) => r.circle === 1);
const MAX = 3;

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepRituals({ data, onChange }: Props) {
  const [filter, setFilter] = useState<Element | "todos">("todos");
  const [expanded, setExpanded] = useState<string | null>(null);

  const chosen = data.startingRituals;
  const full = chosen.length >= MAX;

  function toggle(id: string) {
    if (chosen.includes(id)) {
      onChange({ startingRituals: chosen.filter((r) => r !== id) });
    } else if (!full) {
      onChange({ startingRituals: [...chosen, id] });
    }
  }

  const visible = filter === "todos" ? CIRCLE1 : CIRCLE1.filter((r) => r.element === filter);
  const elemColor = (el: Element) => ELEMENTS.find((e) => e.id === el)?.color ?? "#ffffff";

  return (
    <div className="wz-stack">
      <Intro
        title="Rituais Iniciais"
        text="Escolhido pelo Outro Lado: você começa conhecendo 3 rituais de 1º círculo, de qualquer elemento. Escolha com cuidado — eles definem seu estilo de conjuração."
      />

      {/* Contador */}
      <div className="wz-card os-points">
        <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Rituais escolhidos</span>
        <span className="wz-counter" data-done={full ? "" : undefined}>
          {chosen.length}/{MAX}
        </span>
      </div>

      {/* Filtro por elemento */}
      <div className="wz-chips" style={{ gap: 6 }}>
        <button type="button" className="wz-chip wz-chip--sm" aria-pressed={filter === "todos"} onClick={() => setFilter("todos")}>
          Todos
        </button>
        {ELEMENTS.map((el) => (
          <button
            key={el.id}
            type="button"
            className="wz-chip wz-chip--sm"
            aria-pressed={filter === el.id}
            onClick={() => setFilter(el.id)}
            style={{ "--os-el": el.color } as React.CSSProperties}
          >
            <span className="os-filter-dot" />
            {el.label}
          </button>
        ))}
      </div>

      {/* Lista de rituais */}
      <div className="os-rituals">
        {visible.map((r) => {
          const on = chosen.includes(r.id);
          const disabled = full && !on;
          const isOpen = expanded === r.id;
          const color = elemColor(r.element);

          return (
            <div
              key={r.id}
              className="os-ritual"
              data-selected={on ? "" : undefined}
              data-disabled={disabled ? "" : undefined}
            >
              <div className="os-ritual__row">
                <button
                  type="button"
                  className="os-box"
                  onClick={() => toggle(r.id)}
                  disabled={disabled}
                  aria-pressed={on}
                  aria-label={on ? "Remover ritual" : "Adicionar ritual"}
                >
                  <Icon name="check" size={16} />
                </button>

                {/* Nome + elemento */}
                <div className="os-ritual__main">
                  <span className="os-ritual__name">{r.name}</span>
                  <span className="os-ritual__el" style={{ color }}>{r.element}</span>
                </div>

                <div className="os-ritual__tags">
                  <span className="wz-tag">{r.execution}</span>
                  <span className="wz-tag">{r.range}</span>
                </div>

                <button
                  type="button"
                  className="os-expand"
                  onClick={() => setExpanded(isOpen ? null : r.id)}
                  aria-expanded={isOpen}
                >
                  <Icon name="chevronDown" size={16} />
                </button>
              </div>

              {isOpen && (
                <div className="os-ritual__more">
                  <p className="os-text">{r.description}</p>
                  {r.target && (
                    <p className="os-fact"><strong>Alvo:</strong> {r.target}</p>
                  )}
                  {r.area && (
                    <p className="os-fact"><strong>Área:</strong> {r.area}</p>
                  )}
                  {r.resistance && (
                    <p className="os-fact"><strong>Resistência:</strong> {r.resistance}</p>
                  )}
                  {r.upgrade && (
                    <p className="os-upgrade">↑ {r.upgrade}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
