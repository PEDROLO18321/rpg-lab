"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { ForgeFrame } from "@/components/creation/forge-ui";
import { useSteps } from "@/components/creation/useSteps";
import type { Live } from "@/components/ficha/paper";
import { COMPLETE_STAT_POINTS } from "@/lib/cyberpunk/data";
import { CyberpunkSheet, type SheetPart } from "../_ficha/CyberpunkSheet";
import { INITIAL, buildPayload, draftSheet, equipmentBudget, equipmentCost, reviewProblems, statTotal, type WizardData } from "./wizardModel";
import { StepRole } from "./steps/StepRole";
import { StepStats } from "./steps/StepStats";
import { StepSkills, skillsStepValid } from "./steps/StepSkills";
import { StepLifepath } from "./steps/StepLifepath";
import { StepEquipment } from "./steps/StepEquipment";
import { StepReview } from "./steps/StepReview";
import "./forge.css";

type StepDef = { id: SheetPart | "review"; label: string };

const STEPS: StepDef[] = [
  { id: "role", label: "Papel" },
  { id: "stats", label: "Atributos" },
  { id: "skills", label: "Perícias" },
  { id: "lifepath", label: "Passado" },
  { id: "equipment", label: "Equipamento" },
  { id: "review", label: "Revisão" },
];

/**
 * O que ainda falta na etapa (vai na barra de baixo) ou null quando dá para seguir.
 * É a regra de avanço: o botão só libera com null.
 */
function missing(id: StepDef["id"], data: WizardData): string | null {
  switch (id) {
    case "role": return data.name.trim() ? null : "dar um nome ao edgerunner";
    case "stats":
      if (!data.stats) return "definir os atributos";
      return data.method === "complete" && statTotal(data.stats) !== COMPLETE_STAT_POINTS ? "gastar todos os pontos de atributo" : null;
    case "skills": return skillsStepValid(data) ? null : "fechar as perícias";
    case "equipment": return equipmentCost(data) > equipmentBudget(data) ? "caber no orçamento" : null;
    case "review": return reviewProblems(data).length > 0 ? "resolver os avisos" : null;
    default: return null;
  }
}

export function CharacterWizard() {
  const router = useRouter();
  const [data, setData] = useState<WizardData>(INITIAL);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => ({ ...prev, ...partial }));
  }

  const gaps = useMemo(() => STEPS.map((s) => missing(s.id, data)), [data]);
  const { id, go, indexOf, frame, live } = useSteps(STEPS, gaps, 1);
  const sheet = useMemo(() => draftSheet(data), [data]);

  async function finish() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/cyberpunk/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload(data)),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "A ficha não foi salva. Veja sua conexão e tente de novo.");
      router.push(`/dashboard/cyberpunk/${json.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "A ficha não foi salva. Veja sua conexão e tente de novo.");
      setSaving(false);
    }
  }

  return (
    <ForgeFrame
      {...frame}
      finishLabel="Criar edgerunner"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
      sheet={<CyberpunkSheet sh={sheet} started={!!data.stats} live={live as Live<SheetPart>} />}
    >
      {id === "role" && <StepRole data={data} onChange={patch} />}
      {id === "stats" && <StepStats data={data} onChange={patch} />}
      {id === "skills" && <StepSkills data={data} onChange={patch} />}
      {id === "lifepath" && <StepLifepath data={data} onChange={patch} />}
      {id === "equipment" && <StepEquipment data={data} onChange={patch} />}
      {id === "review" && <StepReview sheet={sheet} problems={reviewProblems(data)} indexOf={indexOf} onEdit={go} />}
      {saving && <BattleBalloon system="cyberpunk" float />}
    </ForgeFrame>
  );
}
