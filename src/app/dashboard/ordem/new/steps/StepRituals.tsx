"use client";

import { useState, type CSSProperties } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Badge, Chip, Panel } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
import { RITUALS, ELEMENT_COLOR_UI, ELEMENT_LABEL_PT } from "@/lib/ordem/rituals";
import type { Element } from "@/lib/ordem/data";
import { StepIntro } from "./parts";

const ELEMENTS: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];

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

  return (
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Rituais"
        title="O que ele sabe invocar?"
        lead="Rituais são o poder sobrenatural do ocultista. Você começa conhecendo 3 rituais de 1º círculo, de qualquer elemento. Eles ditam o estilo de jogo, então escolha com calma."
      />

      <Panel
        title="Rituais de 1º círculo"
        actions={<Badge tone={full ? "good" : "accent"}>{chosen.length} de {MAX} escolhidos</Badge>}
      >
        <div className="k-stack">
          <div className="of-chips" role="group" aria-label="Filtrar por elemento">
            <Chip on={filter === "todos"} onClick={() => setFilter("todos")}>Todos</Chip>
            {ELEMENTS.map((el) => (
              <Chip key={el} on={filter === el} onClick={() => setFilter(el)}>{ELEMENT_LABEL_PT[el]}</Chip>
            ))}
          </div>

          <ul className="of-rituals">
            {visible.map((r) => {
              const on = chosen.includes(r.id);
              const disabled = full && !on;
              const open = expanded === r.id;
              return (
                <li key={r.id} className="of-ritual" data-on={on ? "" : undefined} style={{ "--of-el": ELEMENT_COLOR_UI[r.element] } as CSSProperties}>
                  <div className="of-ritual__row">
                    <button
                      type="button"
                      className="of-tick"
                      aria-pressed={on}
                      disabled={disabled}
                      aria-label={on ? `Tirar ${r.name} da lista` : `Levar ${r.name}`}
                      onClick={() => toggle(r.id)}
                    >
                      <Check aria-hidden />
                    </button>
                    <div className="of-ritual__main">
                      <span className="k-h3">{r.name}</span>
                      <span className="k-small">{ELEMENT_LABEL_PT[r.element]} · {r.execution} · {r.range}</span>
                    </div>
                    <button
                      type="button"
                      className="of-expand"
                      aria-expanded={open}
                      aria-label={`${open ? "Esconder" : "Ler"} detalhes de ${r.name}`}
                      onClick={() => setExpanded(open ? null : r.id)}
                    >
                      <ChevronDown aria-hidden />
                    </button>
                  </div>
                  {open && (
                    <div className="of-ritual__more k-stack">
                      <p className="k-text">{r.description}</p>
                      <dl className="of-facts">
                        {r.target && <div><dt>Alvo</dt><dd>{r.target}</dd></div>}
                        {r.area && <div><dt>Área</dt><dd>{r.area}</dd></div>}
                        {r.resistance && <div><dt>Resistência</dt><dd>{r.resistance}</dd></div>}
                        {r.upgrade && <div><dt>Aprimoramento</dt><dd>{r.upgrade}</dd></div>}
                      </dl>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </Panel>
    </div>
  );
}
