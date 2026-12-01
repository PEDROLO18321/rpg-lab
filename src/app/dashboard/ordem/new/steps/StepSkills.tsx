"use client";

import { useEffect } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { SKILLS, ATTR_ABBR } from "@/lib/ordem/data";
import { computeSkillPlan } from "@/lib/ordem/creation";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepSkills({ data, onChange }: Props) {
  // Reconciliação: remove perícias livres que viraram travadas (origem/classe
  // alteradas ao voltar). Hook sempre executado, antes de qualquer early return.
  useEffect(() => {
    const { locked } = computeSkillPlan(data);
    const pruned = data.trainedSkills.filter((id) => !locked.has(id));
    if (pruned.length !== data.trainedSkills.length) onChange({ trainedSkills: pruned });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.originId, data.originSkills, data.classId, data.fixedChoices]);

  if (!data.classId) return null;

  const { locked, need } = computeSkillPlan(data);
  const chosen = data.trainedSkills;
  const full = chosen.length >= need;

  function toggle(id: string) {
    const has = chosen.includes(id);
    if (has) onChange({ trainedSkills: chosen.filter((s) => s !== id) });
    else if (!full) onChange({ trainedSkills: [...chosen, id] });
  }

  const selectable = SKILLS.filter((s) => !locked.has(s.id));

  return (
    <div className="wz-stack">
      <Intro
        title="Perícias"
        text="Escolha as perícias treinadas da sua classe. Perícias garantidas pela origem e pela classe já estão marcadas e não contam no limite."
      />

      {/* Contador */}
      <div className="wz-card os-points">
        <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Perícias escolhidas</span>
        <span className="wz-counter" data-done={full ? "" : undefined}>
          {chosen.length}/{need}
        </span>
      </div>

      {/* Travadas */}
      {locked.size > 0 && (
        <div>
          <p className="wz-label">Já treinadas (origem / classe)</p>
          <div className="wz-chips" style={{ gap: 6 }}>
            {SKILLS.filter((s) => locked.has(s.id)).map((s) => (
              <span key={s.id} className="wz-tag wz-tag--accent" style={{ padding: "5px 12px", fontSize: "0.76rem" }}>
                ✓ {s.name}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Selecionáveis */}
      <div>
        <p className="wz-label">Disponíveis</p>
        <div className="wz-grid" style={{ "--wz-min": "160px", gap: 8 } as React.CSSProperties}>
          {selectable.map((s) => {
            const on = chosen.includes(s.id);
            const disabled = full && !on;
            return (
              <button
                key={s.id}
                type="button"
                className="wz-chip os-skill"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                disabled={disabled}
              >
                <span>{s.name}</span>
                <span className="os-skill__attr">{ATTR_ABBR[s.attr]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
