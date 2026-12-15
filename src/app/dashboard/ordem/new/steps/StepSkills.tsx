"use client";

import { useEffect } from "react";
import { Check, Lock } from "lucide-react";
import { Badge, Chip, Panel } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
import { SKILLS, ATTR_ABBR } from "@/lib/ordem/data";
import { computeSkillPlan } from "@/lib/ordem/creation";
import { StepIntro } from "./parts";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepSkills({ data, onChange }: Props) {
  // Voltar e trocar origem ou classe pode travar perícias que já estavam
  // marcadas como livres; esta limpeza as remove da escolha livre.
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
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Perícias"
        title="No que ele é bom?"
        lead="Perícias são o que o agente sabe fazer: lutar, investigar, convencer. As que vêm da origem e da classe já estão marcadas e não gastam sua cota."
      />

      {lockedSkills.length > 0 && (
        <Panel title="Garantidas" eyebrow="Origem e classe">
          <p className="k-small of-note">Não podem ser removidas.</p>
          <div className="of-chips">
            {lockedSkills.map((s) => (
              <Badge key={s.id} tone="accent" icon={<Lock />}>{s.name} · {ATTR_ABBR[s.attr]}</Badge>
            ))}
          </div>
        </Panel>
      )}

      <Panel
        title={`Escolha ${need} perícias`}
        actions={<Badge tone={chosen.length === need ? "good" : "accent"}>{chosen.length} de {need}</Badge>}
      >
        <div className="of-chips">
          {selectable.map((s) => {
            const on = chosen.includes(s.id);
            return (
              <Chip key={s.id} on={on} disabled={full && !on} onClick={() => toggle(s.id)}>
                {on && <Check aria-hidden />}{s.name}<span className="of-chip__attr">{ATTR_ABBR[s.attr]}</span>
              </Chip>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}
