"use client";

import { useEffect } from "react";
import { Check, Lock } from "lucide-react";
import { Badge, Chip } from "@/components/kit";
import { Block, Counter, StepIntro } from "@/components/creation/forge-ui";
import type { OrdemWizardData } from "../CharacterWizard";
import { SKILLS, ATTR_ABBR } from "@/lib/ordem/data";
import { computeSkillPlan } from "@/lib/ordem/creation";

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
    <div className="dfg-step">
      <StepIntro
        title="No que ele é bom?"
        lead="Perícias são o que o agente sabe fazer: lutar, investigar, convencer. As que vêm da origem e da classe já estão marcadas e não gastam sua cota."
      />

      {lockedSkills.length > 0 && (
        <Block title="Garantidas pela origem e pela classe">
          <div className="of-chips">
            {lockedSkills.map((s) => (
              <Badge key={s.id} tone="accent" icon={<Lock />}>{s.name} · {ATTR_ABBR[s.attr]}</Badge>
            ))}
          </div>
        </Block>
      )}

      <Block title={`Escolha ${need} perícias`} aside={<Counter n={chosen.length} of={need} />}>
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
      </Block>
    </div>
  );
}
