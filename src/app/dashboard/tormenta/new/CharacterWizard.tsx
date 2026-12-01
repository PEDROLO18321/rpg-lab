"use client";

import { WizardShell } from "@/components/creation/WizardShell";
import "../tormenta-responsive.css";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { podeSerDevoto } from "@/lib/tormenta/gods";
import { type AttrKey, type TormentaAttrs } from "@/lib/tormenta/data";
import {
  ZERO_ATTRS, attrsValid, rolledAttrsValid, finalAttrsFor, grantedPowerCount, resolveClassFixedSkills,
  startingSpellCount, validateRaceSelection, type AttrMethod,
} from "@/lib/tormenta/creation";
import { StepRace } from "./steps/StepRace";
import { StepClass } from "./steps/StepClass";
import { StepGod } from "./steps/StepGod";
import { StepOrigin } from "./steps/StepOrigin";
import { StepAttrs } from "./steps/StepAttrs";
import { StepSpells } from "./steps/StepSpells";
import { StepEquipment } from "./steps/StepEquipment";
import { StepDesc } from "./steps/StepDesc";
import { StepReview } from "./steps/StepReview";

export const ACCENT       = "#a01818";
export const ACCENT_LIGHT = "#d56c6c";
export const ACCENT_DIM   = "rgba(160,24,24,0.12)";
export const ACCENT_BORD  = "rgba(160,24,24,0.35)";

const STEPS = [
  { id: "race",      label: "Raça"       },
  { id: "class",     label: "Classe"     },
  { id: "god",       label: "Deuses"     },
  { id: "origin",    label: "Origem"     },
  { id: "attrs",     label: "Atributos"  },
  { id: "spells",    label: "Magias"     },
  { id: "equipment", label: "Equipamento"},
  { id: "desc",      label: "Descrição"  },
  { id: "review",    label: "Revisão"    },
];

export interface DescData {
  appearance:  string;
  personality: string;
  history:     string;
  objective:   string;
}

export interface WizardData {
  charName:             string;
  raceId:                string;
  raceVariantId:          string;
  racialAttrChoices:      AttrKey[];
  raceOption:             number | null;
  raceSize:               string | null;
  raceTraitPicks:         Record<string, string[]>;
  classId:                string;
  pathId:                 string;
  schoolsChosen:          string[];
  godId:                  string | null;
  grantedPowerChoices:    string[];
  originId:               string;
  originSkillChoices:     string[];
  originPowerChoices:     string[];
  classSkillChoices:      string[];
  classFixedChoice:       Record<string, string>;
  intBonusSkillChoices:   string[];
  attrMethod:             AttrMethod;
  attrBases:              TormentaAttrs;
  attrRolls:              number[];
  attrRollAssign:         Partial<Record<AttrKey, number>>;
  selectedSpells:         string[];
  weaponId:               string;
  armorId:                string;
  shieldId:               string;
  desc:                   Partial<DescData>;
}

const DEFAULT_ATTRS: TormentaAttrs = ZERO_ATTRS;


export function CharacterWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Partial<WizardData>>({ attrBases: DEFAULT_ATTRS, attrMethod: "pontos" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => ({
      ...prev,
      ...partial,
      ...(partial.desc ? { desc: { ...prev.desc, ...partial.desc } } : {}),
      ...(partial.classFixedChoice && Object.keys(partial.classFixedChoice).length ? { classFixedChoice: { ...prev.classFixedChoice, ...partial.classFixedChoice } } : {}),
    }));
  }

  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, [step]);

  function next() { setStep((s) => Math.min(s + 1, STEPS.length - 1)); }
  function back() { setStep((s) => Math.max(s - 1, 0)); }

  const race = data.raceId ? RACE_BY_ID[data.raceId] : undefined;
  const cls  = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;

  const finalAttrs = finalAttrsFor(data.attrBases ?? DEFAULT_ATTRS, data.raceId, data);
  const resolvedClassFixed = cls ? resolveClassFixedSkills(cls.id, data.classFixedChoice ?? {}) : [];

  const canAdvance = useMemo(() => {
    const id = STEPS[step].id;
    if (id === "race") {
      if (!data.charName?.trim() || !race) return false;
      return validateRaceSelection(race, data).length === 0;
    }
    if (id === "class") {
      if (!cls) return false;
      if (cls.paths && !data.pathId) return false;
      if (cls.spellcasting?.schoolChoiceCount && (data.schoolsChosen?.length ?? 0) !== cls.spellcasting.schoolChoiceCount) return false;
      return true;
    }
    if (id === "god") {
      if (!cls || !race) return false;
      if (!data.godId) return !cls.godChoice || cls.godChoice.allowNone;
      if (!podeSerDevoto(data.godId, race.id, cls.id)) return false;
      return (data.grantedPowerChoices?.length ?? 0) === grantedPowerCount(cls.id, data.godId);
    }
    if (id === "origin") {
      if (race?.noOrigin) return true;
      if (!origin) return false;
      return (data.originSkillChoices?.length ?? 0) + (data.originPowerChoices?.length ?? 0) === origin.benefitCount;
    }
    if (id === "attrs") {
      const attrs = data.attrBases ?? DEFAULT_ATTRS;
      if (data.attrMethod === "rolagem") {
        if (Object.keys(data.attrRollAssign ?? {}).length !== 6 || !rolledAttrsValid(attrs)) return false;
      } else if (!attrsValid(attrs)) return false;
      if (!cls) return false;
      const fixedNeedsChoice = cls.skillsFixed.some((f) => f.includes("|") && !data.classFixedChoice?.[f]);
      if (fixedNeedsChoice) return false;
      if ((data.classSkillChoices?.length ?? 0) !== cls.skillChoiceCount) return false;
      if ((data.intBonusSkillChoices?.length ?? 0) !== Math.max(0, finalAttrs.int)) return false;
      return true;
    }
    if (id === "spells") {
      if (!cls) return false;
      return (data.selectedSpells?.length ?? 0) === startingSpellCount(cls.id, data.pathId);
    }
    if (id === "equipment") {
      return !!data.weaponId;
    }
    return true;
  }, [step, data, race, cls, origin, finalAttrs.int]);

  async function finish() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/tormenta/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao salvar");
      router.push(`/dashboard/tormenta/${json.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar");
      setSaving(false);
    }
  }

  const stepId = STEPS[step].id;

  return (
    <WizardShell
      system="tormenta"
      title="Novo Herói"
      steps={STEPS}
      step={step}
      onStep={setStep}
      canAdvance={canAdvance}
      onBack={back}
      onNext={next}
      finishLabel="Criar Herói"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
    >
      {stepId === "race" && (
        <StepRace
          raceId={data.raceId ?? null}
          raceVariantId={data.raceVariantId ?? null}
          racialAttrChoices={data.racialAttrChoices ?? []}
          raceOption={data.raceOption ?? null}
          raceSize={data.raceSize ?? null}
          raceTraitPicks={data.raceTraitPicks ?? {}}
          charName={data.charName ?? ""}
          onChange={patch}
        />
      )}
      {stepId === "class" && (
        <StepClass
          classId={data.classId ?? null}
          pathId={data.pathId ?? null}
          schoolsChosen={data.schoolsChosen ?? []}
          onChange={patch}
        />
      )}
      {stepId === "god" && (
        <StepGod
          raceId={data.raceId ?? null}
          classId={data.classId ?? null}
          godId={data.godId ?? null}
          grantedPowerChoices={data.grantedPowerChoices ?? []}
          onChange={patch}
        />
      )}
      {stepId === "origin" && (
        <StepOrigin
          originId={data.originId ?? null}
          originSkillChoices={data.originSkillChoices ?? []}
          originPowerChoices={data.originPowerChoices ?? []}
          classFixedSkills={cls ? cls.skillsFixed.filter((f) => !f.includes("|")) : []}
          noOrigin={!!race?.noOrigin}
          onChange={patch}
        />
      )}
      {stepId === "attrs" && (
        <StepAttrs
          attrMethod={data.attrMethod ?? "pontos"}
          attrBases={data.attrBases ?? DEFAULT_ATTRS}
          attrRolls={data.attrRolls ?? []}
          attrRollAssign={data.attrRollAssign ?? {}}
          finalAttrs={finalAttrs}
          classId={data.classId ?? null}
          classFixedChoice={data.classFixedChoice ?? {}}
          classSkillChoices={data.classSkillChoices ?? []}
          originSkillChoices={data.originSkillChoices ?? []}
          intBonusSkillChoices={data.intBonusSkillChoices ?? []}
          resolvedClassFixed={resolvedClassFixed}
          onChange={patch}
        />
      )}
      {stepId === "spells" && (
        <StepSpells
          classId={data.classId ?? null}
          pathId={data.pathId ?? null}
          schoolsChosen={data.schoolsChosen ?? []}
          selectedSpells={data.selectedSpells ?? []}
          onChange={patch}
        />
      )}
      {stepId === "equipment" && (
        <StepEquipment
          classId={data.classId ?? null}
          weaponId={data.weaponId ?? null}
          armorId={data.armorId ?? null}
          shieldId={data.shieldId ?? null}
          onChange={patch}
        />
      )}
      {stepId === "desc" && (
        <StepDesc desc={data.desc ?? {}} onChange={patch} />
      )}
      {stepId === "review" && (
        <StepReview data={data} />
      )}
    </WizardShell>
  );
}
