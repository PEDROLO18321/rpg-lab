"use client";

import { useState } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { RITUALS } from "@/lib/ordem/rituals";
import type { Element } from "@/lib/ordem/data";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Icon } from "@/components/ui/Icon";
import { ELEMENT_GLYPH } from "./glyphs";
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
        kicker="Dossiê do agente · Rituais"
        title={<>Rituais <em>Iniciais</em></>}
        text="Rituais são os poderes sobrenaturais do Ocultista. Você começa conhecendo 3 rituais de 1º círculo (os mais simples), de qualquer elemento. Eles definem seu estilo de jogo."
      />

      <CodexSection
        act
        title="Rituais de 1º círculo"
        badge="Obrigatório"
        aside={
          <span className="wz-counter" data-done={full ? "" : undefined}>
            {chosen.length}/{MAX} escolhidos
          </span>
        }
      >
        {/* Filtro por elemento */}
        <div className="wz-chips">
          <button type="button" className="wz-chip wz-chip--sm" aria-pressed={filter === "todos"} onClick={() => setFilter("todos")}>
            Todos
          </button>
          {ELEMENTS.map((el) => (
            <button
              key={el.id}
              type="button"
              className="wz-chip wz-chip--sm os-filter"
              aria-pressed={filter === el.id}
              onClick={() => setFilter(el.id)}
              style={{ "--os-el": el.color } as React.CSSProperties}
            >
              <Icon name={ELEMENT_GLYPH[el.id]} size={16} />
              {el.label}
            </button>
          ))}
        </div>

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
                    aria-label={on ? `Remover ${r.name}` : `Adicionar ${r.name}`}
                  >
                    <Icon name="check" size={16} />
                  </button>

                  <Glyph name={ELEMENT_GLYPH[r.element] ?? "sparkles"} size={36} on={on} />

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
                    aria-label={`Ver detalhes de ${r.name}`}
                  >
                    <Icon name="chevronDown" size={16} />
                  </button>
                </div>

                {isOpen && (
                  <div className="os-ritual__more">
                    <p className="os-text">{r.description}</p>
                    {r.target && <p className="os-fact"><strong>Alvo:</strong> {r.target}</p>}
                    {r.area && <p className="os-fact"><strong>Área:</strong> {r.area}</p>}
                    {r.resistance && <p className="os-fact"><strong>Resistência:</strong> {r.resistance}</p>}
                    {r.upgrade && <p className="os-upgrade"><strong>Aprimoramento:</strong> {r.upgrade}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CodexSection>
    </div>
  );
}
