"use client";

import { WizardShell } from "@/components/creation/WizardShell";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import "../cyberpunk-responsive.css";
import { INITIAL, buildPayload, type WizardData } from "./wizardModel";
import { StepRole } from "./steps/StepRole";
import { StepStats, sumStats } from "./steps/StepStats";
import { StepSkills, skillsStepValid } from "./steps/StepSkills";
import { StepLifepath } from "./steps/StepLifepath";
import { StepEquipment } from "./steps/StepEquipment";
import { StepReview, reviewProblems } from "./steps/StepReview";
import { COMPLETE_STAT_POINTS } from "@/lib/cyberpunk/data";

const STEPS = [
  { id: "role", label: "Papel" },
  { id: "stats", label: "Atributos" },
  { id: "skills", label: "Perícias" },
  { id: "lifepath", label: "Caminho de Vida" },
  { id: "equipment", label: "Equipamento" },
  { id: "review", label: "Revisão" },
];

/**
 * O que ainda falta no passo (texto do rodapé) ou null quando dá para avançar.
 * É a regra de avanço: o botão Próximo só libera com null.
 */
function missing(step: number, data: WizardData): string | null {
  if (step === 0) return data.name.trim().length > 0 ? null : "o nome do edgerunner";
  if (step === 1) {
    if (!data.stats) return "definir os atributos";
    if (data.method === "complete" && sumStats(data.stats) !== COMPLETE_STAT_POINTS) return "distribuir os pontos de atributo";
    return null;
  }
  if (step === 2) return skillsStepValid(data) ? null : "completar as perícias";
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
  const canAdvance = pending === null;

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
      if (!res.ok) throw new Error(json.error ?? "Erro ao salvar.");
      router.push(`/dashboard/cyberpunk/${json.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Erro ao salvar.");
      setSaving(false);
    }
  }

  const last = step === STEPS.length - 1;
  const blocked = last && reviewProblems(data).length > 0;

  return (
    <WizardShell
      system="cyberpunk"
      title="Novo Edgerunner"
      steps={STEPS}
      step={step}
      onStep={setStep}
      canAdvance={canAdvance}
      pending={pending}
      wide
      onBack={() => setStep((s) => Math.max(s - 1, 0))}
      onNext={() => setStep((s) => Math.min(s + 1, STEPS.length - 1))}
      finishLabel="Criar Edgerunner"
      finishDisabled={blocked}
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
    </WizardShell>
  );
}
