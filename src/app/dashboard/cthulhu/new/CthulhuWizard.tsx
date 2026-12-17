"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { ForgeFrame } from "@/components/creation/forge-ui";
import { useSteps } from "@/components/creation/useSteps";
import type { Live } from "@/components/ficha/paper";
import "./forja.css";
import { OCCUPATIONS, calcMOV, calcOccupationPoints, calcPM, calcPV } from "@/lib/cthulhu/data";
import type { CthulhuAttrs } from "@/lib/cthulhu/data";
import { StepAttrs }      from "./steps/StepAttrs";
import { StepSkills }     from "./steps/StepSkills";
import { StepBackground } from "./steps/StepBackground";
import { FREE_WEAPON_IDS, StepEquipment }  from "./steps/StepEquipment";
import { StepReview }     from "./steps/StepReview";
import { CthulhuSheet, type SheetPart } from "../_ficha/CthulhuSheet";
import { draftSheet, mergedPoints } from "../_ficha/model";

const STEPS: { id: SheetPart | "review"; label: string }[] = [
  { id: "attrs",      label: "Quem é" },
  { id: "skills",     label: "Ofício" },
  { id: "background", label: "Passado" },
  { id: "equipment",  label: "Bolsa" },
  { id: "review",     label: "Revisão" },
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
function missing(stepId: string, data: Partial<WizardData>): string | null {
  if (stepId === "attrs") {
    if (!data.name?.trim()) return "o nome do investigador";
    if (!data.attrs) return "rolar todas as características";
    if ((data.age ?? 0) < 15) return "uma idade a partir de 15 anos";
    return null;
  }
  if (stepId === "skills") {
    if (!data.occupationId || !data.attrs) return "escolher a ocupação";
    const occ = OCCUPATIONS.find((o) => o.id === data.occupationId);
    if (!occ) return "escolher a ocupação";
    const credit = data.occupationSkills?.nivel_credito ?? 0;
    if (credit < occ.creditRange[0] || credit > occ.creditRange[1]) {
      return `ajustar o Nível de Crédito (${occ.creditRange[0]} a ${occ.creditRange[1]})`;
    }
    const totalOcc = calcOccupationPoints(occ.formula, data.attrs);
    const usedOcc  = Object.values(data.occupationSkills ?? {}).reduce((a, b) => a + b, 0);
    if (usedOcc < totalOcc) return "gastar todos os pontos de ofício";
    const totalInt = data.attrs.int * 2;
    const usedInt  = Object.values(data.interestSkills ?? {}).reduce((a, b) => a + b, 0);
    if (usedInt < totalInt) return "gastar todos os pontos de interesse";
    return null;
  }
  return null;
}

export function CthulhuWizard() {
  const router = useRouter();
  const [data,      setData]      = useState<Partial<WizardData>>({ weapons: FREE_WEAPON_IDS });
  const [saving,    setSaving]    = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Cada etapa entrega os próprios blocos inteiros: mesclar aqui deixaria para
  // trás os pontos da ocupação trocada.
  const patch = (partial: Partial<WizardData>) => setData((prev) => ({ ...prev, ...partial }));

  const gaps = useMemo(() => STEPS.map((s) => missing(s.id, data)), [data]);
  const { id: stepId, go, frame, live } = useSteps(STEPS, gaps, 1);
  const sheet = useMemo(() => draftSheet(data), [data]);

  async function finish() {
    if (!data.attrs || !data.name?.trim()) return;
    setSaving(true);
    setSaveError(null);

    try {
      const a   = data.attrs;
      const age = data.age ?? 25;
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
          skills:     mergedPoints(data),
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
    <ForgeFrame
      {...frame}
      finishLabel="Criar investigador"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
      sheet={<CthulhuSheet model={sheet} live={live as Live<SheetPart>} />}
    >
      {stepId === "attrs" && <StepAttrs data={data} onChange={patch} />}
      {stepId === "skills" && <StepSkills data={data} onChange={patch} />}
      {stepId === "background" && <StepBackground data={data} onChange={patch} />}
      {stepId === "equipment" && <StepEquipment data={data} onChange={patch} />}
      {stepId === "review" && <StepReview data={data} sheet={sheet} onEdit={go} />}
      {saving && <BattleBalloon system="cthulhu" float />}
    </ForgeFrame>
  );
}
