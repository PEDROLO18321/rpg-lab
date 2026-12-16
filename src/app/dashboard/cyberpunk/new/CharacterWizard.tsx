"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { INITIAL, buildPayload, type WizardData } from "./wizardModel";
import { ForgeFrame, type ForgeStep } from "./ForgeFrame";
import { StepRole } from "./steps/StepRole";
import { StepStats, sumStats } from "./steps/StepStats";
import { StepSkills, skillsStepValid } from "./steps/StepSkills";
import { StepLifepath } from "./steps/StepLifepath";
import { StepEquipment } from "./steps/StepEquipment";
import { StepReview, reviewProblems } from "./steps/StepReview";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { COMPLETE_STAT_POINTS } from "@/lib/cyberpunk/data";

const STEPS: ForgeStep[] = [
  { id: "role", label: "Papel" },
  { id: "stats", label: "Atributos" },
  { id: "skills", label: "Perícias" },
  { id: "lifepath", label: "Passado" },
  { id: "equipment", label: "Equipamento" },
  { id: "review", label: "Conferência" },
];

/**
 * O que ainda falta na etapa (vai na barra de baixo) ou null quando dá para seguir.
 * É a regra de avanço: "Seguir" só libera com null.
 */
function missing(step: number, data: WizardData): string | null {
  if (step === 0) return data.name.trim().length > 0 ? null : "dar um nome ao edgerunner";
  if (step === 1) {
    if (!data.stats) return "definir os atributos";
    if (data.method === "complete" && sumStats(data.stats) !== COMPLETE_STAT_POINTS) return "gastar todos os pontos de atributo";
    return null;
  }
  if (step === 2) return skillsStepValid(data) ? null : "fechar as perícias";
  return null;
}

export function CharacterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<WizardData>(INITIAL);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => ({ ...prev, ...partial }));
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [step]);

  const pending = useMemo(() => missing(step, data), [step, data]);

  async function finish() {
    if (reviewProblems(data).length > 0) return;
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/cyberpunk/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(data)),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Não deu para salvar. Tente de novo em instantes.");
      router.push(`/dashboard/cyberpunk/${json.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Não deu para salvar. Tente de novo em instantes.");
      setSaving(false);
    }
  }

  const last = step === STEPS.length - 1;

  return (
    <ForgeFrame
      steps={STEPS}
      step={step}
      onStep={setStep}
      canAdvance={pending === null}
      pending={pending}
      onBack={() => setStep((s) => Math.max(s - 1, 0))}
      onNext={() => setStep((s) => Math.min(s + 1, STEPS.length - 1))}
      finishLabel="Criar edgerunner"
      finishDisabled={last && reviewProblems(data).length > 0}
      saving={saving}
      saveError={saveError}
      onFinish={finish}
    >
      {step === 0 && <StepRole data={data} onChange={patch} />}
      {step === 1 && <StepStats data={data} onChange={patch} />}
      {step === 2 && <StepSkills data={data} onChange={patch} />}
      {step === 3 && <StepLifepath data={data} onChange={patch} />}
      {step === 4 && <StepEquipment data={data} onChange={patch} />}
      {step === 5 && <StepReview data={data} onEdit={setStep} />}
      {saving && <BattleBalloon system="cyberpunk" float />}
    </ForgeFrame>
  );
}
