"use client";

import { WizardShell } from "@/components/creation/WizardShell";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { attrPointsRemaining, type AttrKey, type StarWarsAttrs, type Path } from "@/lib/starwars/data";
import { finalAttrs, trainedSkillCount, planetSkillNeedsChoice } from "@/lib/starwars/creation";
import { getClassAbilities } from "@/lib/starwars/powers/registry";
import { SW } from "../ui";
import { StepSpecies } from "./steps/StepSpecies";
import { StepPlanet } from "./steps/StepPlanet";
import { StepPath } from "./steps/StepPath";
import { StepClass } from "./steps/StepClass";
import { StepAttrs } from "./steps/StepAttrs";
import { StepSkills } from "./steps/StepSkills";
import { StepDesc } from "./steps/StepDesc";
import { StepReview } from "./steps/StepReview";
import "../starwars-responsive.css";

export const ACCENT       = SW.accent;
export const ACCENT_LIGHT = SW.accentLight;
export const ACCENT_DIM   = SW.accentDim;
export const ACCENT_BORD  = SW.accentBord;

const STEPS = [
  { id: "species", label: "Espécie",  num: "01" },
  { id: "planet",  label: "Planeta",  num: "02" },
  { id: "class",   label: "Classe",   num: "03" },
  { id: "attrs",   label: "Atributos", num: "04" },
  { id: "skills",  label: "Perícias", num: "05" },
  { id: "path",    label: "Caminho",  num: "06" },
  { id: "desc",    label: "Descrição", num: "07" },
  { id: "review",  label: "Revisão",  num: "08" },
];

export interface DescData {
  organization: string;
  appearance:   string;
  personality:  string;
  history:      string;
  objective:    string;
}

export interface WizardData {
  charName:      string;
  speciesId:     string;
  humanChoice:   { plus2: AttrKey[]; plus1: AttrKey[]; minus1: AttrKey[] };
  planetId:      string;
  planetSkillChoice: string;
  pathId:        Path;
  classId:       string;
  classAbilityChoice: string; // habilidade de nível 1 escolhida (quando a classe oferece mais de uma opção)
  attrBases:     StarWarsAttrs;
  skillChoices:  string[]; // ids das perícias que viram Iniciante
  desc:          Partial<DescData>;
}

const DEFAULT_ATTRS: StarWarsAttrs = { agi: 0, int: 0, forca: 0, vig: 0, pre: 0, sen: 0 };
const DEFAULT_HUMAN_CHOICE = { plus2: [] as AttrKey[], plus1: [] as AttrKey[], minus1: [] as AttrKey[] };


export function CharacterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Partial<WizardData>>({ attrBases: DEFAULT_ATTRS, humanChoice: DEFAULT_HUMAN_CHOICE });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => ({
      ...prev,
      ...partial,
      ...(partial.desc ? { desc: { ...prev.desc, ...partial.desc } } : {}),
    }));
  }

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [step]);

  function next() { setStep((s) => Math.min(s + 1, STEPS.length - 1)); }
  function back() { setStep((s) => Math.max(s - 1, 0)); }

  const species = data.speciesId ? SPECIES_BY_ID[data.speciesId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;

  const attrsFinal = useMemo(() => {
    if (!data.speciesId) return data.attrBases ?? DEFAULT_ATTRS;
    return finalAttrs(data.attrBases ?? DEFAULT_ATTRS, data.speciesId, data.humanChoice ?? DEFAULT_HUMAN_CHOICE);
  }, [data.attrBases, data.speciesId, data.humanChoice]);

  const skillCount = useMemo(() => {
    if (!data.classId) return 0;
    return trainedSkillCount(data.classId, attrsFinal.int);
  }, [data.classId, attrsFinal]);

  // O que falta no passo atual (ou null). Mesmas condições de antes, só que agora
  // o rodapé diz ao jogador o que falta em vez de só travar o botão.
  const pending = useMemo<string | null>(() => {
    if (step === 0) {
      if (!species) return "escolher a espécie";
      if (!data.charName?.trim()) return "dar um nome ao personagem";
      if (species.attrFreeChoice) {
        const hc = data.humanChoice ?? DEFAULT_HUMAN_CHOICE;
        if (hc.plus2.length !== species.attrFreeChoice.plus2
          || hc.plus1.length !== species.attrFreeChoice.plus1
          || hc.minus1.length !== species.attrFreeChoice.minus1) return "distribuir os atributos livres";
      }
      return null;
    }
    if (step === 1) {
      if (!data.planetId) return "escolher o planeta";
      if (planetSkillNeedsChoice(data.planetId) && !data.planetSkillChoice) return "escolher a perícia do +5";
      return null;
    }
    if (step === 2) {
      if (!cls) return "escolher a classe";
      const firstAbilities = getClassAbilities(cls.id).filter((a) => a.level === 1);
      if (firstAbilities.length > 1 && !data.classAbilityChoice) return "escolher a habilidade de nível 1";
      return null;
    }
    if (step === 3) {
      const left = attrPointsRemaining(data.attrBases ?? DEFAULT_ATTRS);
      return left === 0 ? null : "distribuir todos os pontos de atributo";
    }
    if (step === 4) return (data.skillChoices?.length ?? 0) === skillCount ? null : "escolher as perícias";
    if (step === 5) return data.pathId ? null : "escolher o Caminho";
    return null;
  }, [step, data, species, cls, skillCount]);
  const canAdvance = pending === null;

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
      if (!res.ok) throw new Error(json.error ?? "Erro ao salvar");
      router.push(`/dashboard/starwars/${json.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar");
      setSaving(false);
    }
  }


  return (
    <WizardShell
      system="starwars"
      title="Novo Personagem"
      steps={STEPS}
      step={step}
      onStep={setStep}
      canAdvance={canAdvance}
      pending={pending}
      wide
      onBack={back}
      onNext={next}
      finishLabel="Criar Personagem"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
    >
      {step === 0 && (
        <StepSpecies
          charName={data.charName ?? ""}
          speciesId={data.speciesId ?? null}
          humanChoice={data.humanChoice ?? DEFAULT_HUMAN_CHOICE}
          onChange={patch}
        />
      )}
      {step === 1 && (
        <StepPlanet planetId={data.planetId ?? null} planetSkillChoice={data.planetSkillChoice ?? null} onChange={patch} />
      )}
      {step === 2 && (
        <StepClass classId={data.classId ?? null} classAbilityChoice={data.classAbilityChoice ?? null} onChange={patch} />
      )}
      {step === 3 && (
        <StepAttrs attrBases={data.attrBases ?? DEFAULT_ATTRS} attrsFinal={attrsFinal} speciesId={data.speciesId ?? null} onChange={patch} />
      )}
      {step === 4 && (
        <StepSkills
          classId={data.classId ?? null}
          speciesId={data.speciesId ?? null}
          planetId={data.planetId ?? null}
          planetSkillChoice={data.planetSkillChoice ?? null}
          skillCount={skillCount}
          skillChoices={data.skillChoices ?? []}
          onChange={patch}
        />
      )}
      {step === 5 && (
        <StepPath pathId={data.pathId ?? null} onChange={patch} />
      )}
      {step === 6 && (
        <StepDesc desc={data.desc ?? {}} onChange={patch} />
      )}
      {step === 7 && (
        <StepReview data={data} attrsFinal={attrsFinal} skillCount={skillCount} onEdit={setStep} />
      )}
    </WizardShell>
  );
}
