"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { ForgeFrame } from "@/components/creation/forge-ui";
import { useSteps } from "@/components/creation/useSteps";
import type { Live } from "@/components/ficha/paper";
import "./ordem-forge.css";
import {
  attrsValid, computeSkillPlan, buildTrainedSkills,
  type OrdemWizardData,
} from "@/lib/ordem/creation";
import { CLASS_BY_ID } from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { StepAttrs }       from "./steps/StepAttrs";
import { StepOrigin }      from "./steps/StepOrigin";
import { StepClass }       from "./steps/StepClass";
import { StepRituals }     from "./steps/StepRituals";
import { StepSkills }      from "./steps/StepSkills";
import { StepEquipment }   from "./steps/StepEquipment";
import { StepBackground }  from "./steps/StepBackground";
import { StepReview }      from "./steps/StepReview";

import { OrdemSheet, type SheetPart } from "../_ficha/OrdemSheet";
import { draftSheet, loadOf } from "../_ficha/model";

type StepDef = { id: SheetPart | "review"; label: string };

const STEPS_BASE: StepDef[] = [
  { id: "attrs",      label: "Quem é" },
  { id: "origin",     label: "Origem" },
  { id: "class",      label: "Classe" },
  { id: "skills",     label: "Perícias" },
  { id: "equipment",  label: "Equipamento" },
  { id: "background", label: "Descrição" },
  { id: "review",     label: "Revisão" },
];

const STEP_RITUAIS: StepDef = { id: "rituais", label: "Rituais" };

export type { OrdemWizardData };

const EMPTY_ATTRS: OrdemWizardData["attrs"] = { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };

/**
 * O que ainda falta no passo (texto do rodapé) ou null quando dá para avançar.
 * É a regra de avanço: o botão Avançar só libera com null.
 */
function missing(stepId: string, data: OrdemWizardData): string | null {
  if (stepId === "attrs") {
    if (!data.name.trim()) return "dar um nome ao agente";
    if (!attrsValid(data.attrs)) return "gastar todos os pontos de atributo";
    return null;
  }
  if (stepId === "origin") {
    const o = ORIGIN_BY_ID[data.originId];
    if (!o) return "escolher uma origem";
    if (o.chooseAny && data.originSkills.length !== o.chooseAny) return "marcar as perícias da origem";
    if (o.id === "cultista-arrependido" && !data.paranormalPowerId) return "escolher o poder paranormal";
    return null;
  }
  if (stepId === "class") {
    if (!data.classId) return "escolher uma classe";
    const c = CLASS_BY_ID[data.classId];
    const ok = c.fixedSkills
      .filter((f) => f.includes("|"))
      .every((f) => !!data.fixedChoices[f]);
    return ok ? null : "resolver as perícias da classe";
  }
  if (stepId === "rituais") {
    return data.startingRituals.length === 3 ? null : "escolher os 3 rituais";
  }
  if (stepId === "skills") {
    if (!data.classId) return "escolher uma classe";
    return data.trainedSkills.length === computeSkillPlan(data).need ? null : "completar as perícias treinadas";
  }
  if (stepId === "equipment") {
    const load = loadOf({ weapons: data.weapons, protections: data.protections, generals: data.generalItems }, data.attrs.for);
    return load.overCap ? "aliviar a carga" : null;
  }
  return null;
}

export function CharacterWizard() {
  const router = useRouter();
  const [data,      setData]      = useState<OrdemWizardData>({
    name: "",
    attrs: { ...EMPTY_ATTRS },
    originId: "",
    originSkills: [],
    paranormalPowerId: "",
    classId: "",
    fixedChoices: {},
    trainedSkills: [],
    startingRituals: [],
    weapons: [],
    protections: [],
    generalItems: [],
    background: { appearance: "", personality: "", history: "", objective: "" },
  });
  const [saving,    setSaving]    = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<OrdemWizardData>) {
    setData((prev) => ({ ...prev, ...partial }));
  }

  // A etapa de rituais só existe para ocultistas, logo depois da classe.
  const steps = useMemo<StepDef[]>(() => {
    if (data.classId === "ocultista") {
      return [
        ...STEPS_BASE.slice(0, 3),
        STEP_RITUAIS,
        ...STEPS_BASE.slice(3),
      ];
    }
    return STEPS_BASE;
  }, [data.classId]);

  const gaps = useMemo(() => steps.map((s) => missing(s.id, data)), [steps, data]);
  const { id: currentId, go, indexOf, frame, live } = useSteps(steps, gaps, 1);
  const sheet = useMemo(() => draftSheet(data), [data]);

  async function finish() {
    if (!data.name.trim() || !data.classId) return;
    setSaving(true);
    setSaveError(null);

    try {
      const inventory = [
        ...data.protections.map((c) => ({ kind: "protection", id: c.id, mods: c.mods, curses: c.curses })),
        ...data.generalItems.map((c) => ({ kind: "general", id: c.id, mods: c.mods, curses: c.curses })),
      ];

      const res = await fetch("/api/ordem/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:      data.name.trim(),
          origin:    data.originId || null,
          className: data.classId,
          nex:       5,
          attrs:     data.attrs,
          skills:    buildTrainedSkills(data),
          weapons:   data.weapons, // ConfiguredItem[] { id, mods, curses }
          inventory,
          rituals:   data.classId === "ocultista" && data.startingRituals.length
                       ? data.startingRituals
                       : null,
          paranormalPower: data.paranormalPowerId || null,
          background: data.background,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "A ficha não foi salva. Veja sua conexão e tente de novo.");
      router.push(`/dashboard/ordem/${json.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "A ficha não foi salva. Veja sua conexão e tente de novo.");
      setSaving(false);
    }
  }

  return (
    <ForgeFrame
      {...frame}
      finishLabel="Criar agente"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
      sheet={<OrdemSheet model={sheet} live={live as Live<SheetPart>} />}
    >
      {currentId === "attrs"      && <StepAttrs      data={data} onChange={patch} />}
      {currentId === "origin"     && <StepOrigin     data={data} onChange={patch} />}
      {currentId === "class"      && <StepClass      data={data} onChange={patch} />}
      {currentId === "rituais"    && <StepRituals    data={data} onChange={patch} />}
      {currentId === "skills"     && <StepSkills     data={data} onChange={patch} />}
      {currentId === "equipment"  && <StepEquipment  data={data} onChange={patch} />}
      {currentId === "background" && <StepBackground data={data} onChange={patch} />}
      {currentId === "review"     && <StepReview     sheet={sheet} indexOf={indexOf} onEdit={go} />}
      {saving && <BattleBalloon system="ordem" float />}
    </ForgeFrame>
  );
}
