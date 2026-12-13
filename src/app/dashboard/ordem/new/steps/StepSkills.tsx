"use client";

import { useEffect } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { SKILLS, ATTR_ABBR } from "@/lib/ordem/data";
import { computeSkillPlan } from "@/lib/ordem/creation";
import { CodexSection } from "@/components/creation/Codex";
import { Icon } from "@/components/ui/Icon";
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
  const lockedSkills = SKILLS.filter((s) => locked.has(s.id));

  return (
    <div className="wz-stack">
      <Intro
        kicker="Dossiê do agente · Perícias"
        title={<>Treine as <em>Perícias</em></>}
        text="Perícias são as coisas em que seu agente é bom, como lutar, investigar ou persuadir. Escolha as que ele vai treinar. As garantidas pela origem e pela classe já vêm marcadas e não contam no limite."
      />

      {lockedSkills.length > 0 && (
        <CodexSection
          title="Já treinadas"
          badge="origem / classe"
          note="Concedidas automaticamente. Não podem ser removidas."
        >
          <div className="os-skills">
            {lockedSkills.map((s) => (
              <div key={s.id} className="os-skill" data-locked>
                <span className="os-skill__box" aria-hidden><Icon name="check" size={16} /></span>
                <span className="os-skill__name">{s.name}</span>
                <span className="os-skill__attr">{ATTR_ABBR[s.attr]}</span>
              </div>
            ))}
          </div>
        </CodexSection>
      )}

      <CodexSection
        act
        title={`Da classe — escolha ${need}`}
        badge="Obrigatório"
        aside={
          <span className="wz-counter" data-done={chosen.length === need ? "" : undefined}>
            {chosen.length}/{need} escolhidas
          </span>
        }
      >
        <div className="os-skills">
          {selectable.map((s) => {
            const on = chosen.includes(s.id);
            const disabled = full && !on;
            return (
              <button
                key={s.id}
                type="button"
                className="os-skill"
                aria-pressed={on}
                onClick={() => toggle(s.id)}
                disabled={disabled}
              >
                <span className="os-skill__box" aria-hidden>{on && <Icon name="check" size={16} />}</span>
                <span className="os-skill__name">{s.name}</span>
                <span className="os-skill__attr">{ATTR_ABBR[s.attr]}</span>
              </button>
            );
          })}
        </div>
      </CodexSection>
    </div>
  );
}
