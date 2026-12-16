"use client";

import { ForjaFrame, type ResumoLinha } from "./ForjaFrame";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { GOD_BY_ID, podeSerDevoto } from "@/lib/tormenta/gods";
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

const STEPS = [
  { id: "race",      label: "Raça e nome"},
  { id: "class",     label: "Classe"     },
  { id: "god",       label: "Divindade"  },
  { id: "origin",    label: "Origem"     },
  { id: "attrs",     label: "Atributos"  },
  { id: "spells",    label: "Magias"     },
  { id: "equipment", label: "Mochila"    },
  { id: "desc",      label: "História"   },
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

/**
 * O que ainda falta no passo (texto do rodapé) ou null quando dá para avançar.
 * É a regra de avanço: o botão Próximo só libera com null.
 */
function missing(stepId: string, data: Partial<WizardData>): string | null {
  const race = data.raceId ? RACE_BY_ID[data.raceId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;

  if (stepId === "race") {
    if (!race) return "escolher a raça";
    if (validateRaceSelection(race, data).length > 0) return "completar as escolhas da raça";
    if (!data.charName?.trim()) return "o nome do personagem";
    return null;
  }
  if (stepId === "class") {
    if (!cls) return "escolher a classe";
    if (cls.paths && !data.pathId) return "escolher o caminho";
    if (cls.spellcasting?.schoolChoiceCount && (data.schoolsChosen?.length ?? 0) !== cls.spellcasting.schoolChoiceCount) return "escolher as escolas de magia";
    return null;
  }
  if (stepId === "god") {
    if (!cls || !race) return "escolher raça e classe";
    if (!data.godId) return !cls.godChoice || cls.godChoice.allowNone ? null : "escolher o deus";
    if (!podeSerDevoto(data.godId, race.id, cls.id)) return "escolher um deus que aceite sua raça e classe";
    if ((data.grantedPowerChoices?.length ?? 0) !== grantedPowerCount(cls.id, data.godId)) return "escolher os poderes concedidos";
    return null;
  }
  if (stepId === "origin") {
    if (race?.noOrigin) return null;
    if (!origin) return "escolher a origem";
    if ((data.originSkillChoices?.length ?? 0) + (data.originPowerChoices?.length ?? 0) !== origin.benefitCount) return "escolher os benefícios da origem";
    return null;
  }
  if (stepId === "attrs") {
    const attrs = data.attrBases ?? DEFAULT_ATTRS;
    if (data.attrMethod === "rolagem") {
      if (Object.keys(data.attrRollAssign ?? {}).length !== 6 || !rolledAttrsValid(attrs)) return "distribuir os valores rolados";
    } else if (!attrsValid(attrs)) return "distribuir os pontos de atributo";
    if (!cls) return "escolher a classe";
    if (cls.skillsFixed.some((f) => f.includes("|") && !data.classFixedChoice?.[f])) return "escolher a perícia fixa da classe";
    if ((data.classSkillChoices?.length ?? 0) !== cls.skillChoiceCount) return "escolher as perícias da classe";
    const intFinal = finalAttrsFor(attrs, data.raceId, data).int;
    if ((data.intBonusSkillChoices?.length ?? 0) !== Math.max(0, intFinal)) return "escolher as perícias extras de Inteligência";
    return null;
  }
  if (stepId === "spells") {
    if (!cls) return "escolher a classe";
    return (data.selectedSpells?.length ?? 0) === startingSpellCount(cls.id, data.pathId) ? null : "escolher as magias";
  }
  if (stepId === "equipment") return data.weaponId ? null : "escolher a arma inicial";
  return null;
}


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

  const finalAttrs = finalAttrsFor(data.attrBases ?? DEFAULT_ATTRS, data.raceId, data);
  const resolvedClassFixed = cls ? resolveClassFixedSkills(cls.id, data.classFixedChoice ?? {}) : [];

  const pending = useMemo(() => missing(STEPS[step].id, data), [step, data]);
  const canAdvance = pending === null;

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
      if (!res.ok) throw new Error(json.error ?? "Não foi possível salvar o herói.");
      router.push(`/dashboard/tormenta/${json.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Não foi possível salvar o herói.");
      setSaving(false);
    }
  }

  const stepId = STEPS[step].id;

  const god = data.godId ? GOD_BY_ID[data.godId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;
  const resumo: ResumoLinha[] = [
    { k: "Nome", v: data.charName?.trim() || null },
    { k: "Raça", v: race?.name ?? null },
    { k: "Classe", v: cls?.name ?? null },
    { k: "Divindade", v: god?.name ?? (step > 2 ? "Nenhuma" : null) },
    { k: "Origem", v: race?.noOrigin ? "Dispensada" : origin?.name ?? null },
    { k: "Magias", v: data.selectedSpells?.length ? String(data.selectedSpells.length) : null },
  ];

  return (
    <ForjaFrame
      steps={STEPS}
      step={step}
      onStep={setStep}
      canAdvance={canAdvance}
      pending={pending}
      onBack={back}
      onNext={next}
      finishLabel="Forjar herói"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
      resumo={resumo}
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
        <StepReview data={data} onEdit={setStep} />
      )}
      {saving && <BattleBalloon system="tormenta" float />}
    </ForjaFrame>
  );
}
