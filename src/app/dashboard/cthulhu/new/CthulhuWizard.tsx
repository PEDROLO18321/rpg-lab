"use client";

import { WizardShell } from "@/components/creation/WizardShell";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import "../cthulhu-responsive.css";
import { OCCUPATIONS, calcOccupationPoints } from "@/lib/cthulhu/data";
import type { CthulhuAttrs } from "@/lib/cthulhu/data";
import { StepAttrs }      from "./steps/StepAttrs";
import { StepSkills }     from "./steps/StepSkills";
import { StepBackground } from "./steps/StepBackground";
import { StepEquipment }  from "./steps/StepEquipment";
import { StepReview }     from "./steps/StepReview";

const STEPS = [
  { id: "attrs",      label: "Atributos"    },
  { id: "skills",     label: "Perícias"     },
  { id: "background", label: "Antecedentes" },
  { id: "equipment",  label: "Equipamento"  },
  { id: "review",     label: "Revisão"      },
];

export interface BackgroundData {
  personalDescription:  string;
  ideology:             string;
  significantPeople:    string;
  meaningfulLocations:  string;
  treasuredPossessions: string;
  traits:               string;
  backstory:            string;
  injuries:             string;
}

export interface WizardData {
  name:             string;
  era:              "1920s" | "modern";
  age:              number;
  attrs:            CthulhuAttrs;
  /** Rolagens antes da idade; guarda o que já foi rolado (cada atributo rola uma vez). */
  rawRolls:         Partial<CthulhuAttrs>;
  occupationId:     string;
  occupationSkills: Record<string, number>;
  interestSkills:   Record<string, number>;
  background:       Partial<BackgroundData>;
  equipment:        string;
  weapons:          string[];
}


/**
 * O que ainda falta no passo (texto do rodapé) ou null quando dá para avançar.
 * É a regra de avanço: o botão Próximo só libera com null.
 */
function missing(step: number, data: Partial<WizardData>): string | null {
  if (step === 0) {
    if (!data.name?.trim()) return "o nome do investigador";
    if (!data.attrs) return "rolar os atributos";
    if ((data.age ?? 0) < 15) return "uma idade a partir de 15 anos";
    return null;
  }
  if (step === 1) {
    if (!data.occupationId || !data.attrs) return "escolher a ocupação";
    const occ = OCCUPATIONS.find((o) => o.id === data.occupationId);
    if (!occ) return "escolher a ocupação";
    const credit = data.occupationSkills?.nivel_credito ?? 0;
    if (credit < occ.creditRange[0] || credit > occ.creditRange[1]) {
      return `ajustar o Nível de Crédito (${occ.creditRange[0]} a ${occ.creditRange[1]})`;
    }
    const totalOcc = calcOccupationPoints(occ.formula, data.attrs);
    const usedOcc  = Object.values(data.occupationSkills ?? {}).reduce((a, b) => a + b, 0);
    if (usedOcc < totalOcc) return "distribuir os pontos ocupacionais";
    const totalInt = data.attrs.int * 2;
    const usedInt  = Object.values(data.interestSkills ?? {}).reduce((a, b) => a + b, 0);
    if (usedInt < totalInt) return "distribuir os pontos de interesse";
    return null;
  }
  return null;
}

export function CthulhuWizard() {
  const router = useRouter();
  const [step,      setStep]      = useState(0);
  const [data,      setData]      = useState<Partial<WizardData>>({});
  const [saving,    setSaving]    = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => ({
      ...prev, ...partial,
      ...(partial.background      ? { background:      { ...prev.background,      ...partial.background      } } : {}),
      ...(partial.occupationSkills ? { occupationSkills: { ...prev.occupationSkills, ...partial.occupationSkills } } : {}),
      ...(partial.interestSkills   ? { interestSkills:   { ...prev.interestSkills,   ...partial.interestSkills   } } : {}),
    }));
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [step]);

  const pending = useMemo(() => missing(step, data), [step, data]);
  const canAdvance = pending === null;

  function next() { setStep((s) => Math.min(s + 1, STEPS.length - 1)); }
  function back() { setStep((s) => Math.max(s - 1, 0)); }

  async function finish() {
    if (!data.attrs || !data.name?.trim()) return;
    setSaving(true);
    setSaveError(null);

    try {
      const { calcPV, calcPM, calcMOV } = await import("@/lib/cthulhu/data");
      const a   = data.attrs;
      const age = data.age ?? 25;

      const merged: Record<string, number> = {};
      for (const [k, v] of Object.entries(data.occupationSkills ?? {})) merged[k] = (merged[k] ?? 0) + v;
      for (const [k, v] of Object.entries(data.interestSkills   ?? {})) merged[k] = (merged[k] ?? 0) + v;

      const pvMax = calcPV(a);

      const res = await fetch("/api/cthulhu/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:       data.name.trim(),
          era:        data.era ?? "1920s",
          age,
          occupation: data.occupationId ?? "",
          atribFor:   a.for,  atribCon: a.con, atribTam: a.tam, atribDes: a.des,
          atribApa:   a.apa,  atribInt: a.int, atribPod: a.pod, atribEdu: a.edu,
          sanCurrent: a.pod,
          sanMax:     99,
          pvMax,
          pvCurrent:  pvMax,
          luck:       a.sorte,
          mov:        calcMOV(a, age),
          pmCurrent:  calcPM(a),
          skills:     merged,
          background: data.background ?? {},
          weapons:    data.weapons ?? [],
          equipment:  data.equipment?.trim() || null,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao salvar.");
      router.push(`/dashboard/cthulhu/${json.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Erro ao salvar.");
      setSaving(false);
    }
  }


  return (
    <WizardShell
      system="cthulhu"
      title="Novo Investigador"
      steps={STEPS}
      step={step}
      onStep={setStep}
      canAdvance={canAdvance}
      pending={pending}
      wide
      onBack={back}
      onNext={next}
      finishLabel="Criar Investigador"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
    >
      {step === 0 && <StepAttrs data={data} onChange={patch} />}
      {step === 1 && <StepSkills data={data} onChange={patch} />}
      {step === 2 && <StepBackground data={data} onChange={patch} />}
      {step === 3 && <StepEquipment data={data} onChange={patch} />}
      {step === 4 && <StepReview data={data} onEdit={setStep} />}
    </WizardShell>
  );
}
