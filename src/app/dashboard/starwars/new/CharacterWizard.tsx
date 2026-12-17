"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { ForgeFrame } from "@/components/creation/forge-ui";
import { useSteps } from "@/components/creation/useSteps";
import type { Live } from "@/components/ficha/paper";
import { StarWarsSheet, type SheetPart } from "../_ficha/StarWarsSheet";
import { INITIAL, draftSheet, missing, tidySkills, type WizardData } from "./wizardModel";
import { StepSpecies } from "./steps/StepSpecies";
import { StepPlanet } from "./steps/StepPlanet";
import { StepPath } from "./steps/StepPath";
import { StepClass } from "./steps/StepClass";
import { StepAttrs } from "./steps/StepAttrs";
import { StepSkills } from "./steps/StepSkills";
import { StepDesc } from "./steps/StepDesc";
import { StepReview } from "./steps/StepReview";
import "./forge.css";

const STEPS: { id: SheetPart | "review"; label: string }[] = [
  { id: "species", label: "Espécie" },
  { id: "planet", label: "Planeta" },
  { id: "class", label: "Classe" },
  { id: "attrs", label: "Atributos" },
  { id: "skills", label: "Perícias" },
  { id: "path", label: "Caminho" },
  { id: "desc", label: "História" },
  { id: "review", label: "Revisão" },
];

export function CharacterWizard() {
  const router = useRouter();
  const [data, setData] = useState<WizardData>(INITIAL);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const patch = (partial: Partial<WizardData>) => setData((prev) => tidySkills({ ...prev, ...partial }));

  const gaps = useMemo(() => STEPS.map((s) => missing(s.id, data)), [data]);
  const { id, go, indexOf, frame, live } = useSteps(STEPS, gaps, 3);
  const sheet = useMemo(() => draftSheet(data), [data]);

  async function finish() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/starwars/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Não foi possível criar o personagem. Tente de novo.");
      router.push(`/dashboard/starwars/${json.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Não foi possível criar o personagem. Tente de novo.");
      setSaving(false);
    }
  }

  return (
    <ForgeFrame
      {...frame}
      finishLabel="Criar personagem"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
      sheet={<StarWarsSheet sh={sheet} started={!!data.speciesId && !!data.classId} live={live as Live<SheetPart>} />}
    >
      {id === "species" && <StepSpecies data={data} onChange={patch} />}
      {id === "planet" && <StepPlanet data={data} onChange={patch} />}
      {id === "class" && <StepClass data={data} onChange={patch} />}
      {id === "attrs" && <StepAttrs data={data} onChange={patch} />}
      {id === "skills" && <StepSkills data={data} onChange={patch} />}
      {id === "path" && <StepPath data={data} onChange={patch} />}
      {id === "desc" && <StepDesc data={data} onChange={patch} />}
      {id === "review" && <StepReview sheet={sheet} indexOf={indexOf} onEdit={go} />}
      {saving && <BattleBalloon system="starwars" float />}
    </ForgeFrame>
  );
}
