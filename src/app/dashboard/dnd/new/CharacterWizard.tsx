"use client";

import { WizardShell } from "@/components/creation/WizardShell";
import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { CUSTOM_BACKGROUND_ID, resolveBackground, validateCustomBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import { parseEquipmentLine, isCurrencyItem } from "@/lib/dnd/equipmentParser";
import type { AbilityKey } from "@/lib/dnd/races";
import { StepRace } from "./steps/StepRace";
import { StepClass } from "./steps/StepClass";
import { StepBackground } from "./steps/StepBackground";
import { StepAttrs } from "./steps/StepAttrs";
import { StepDesc } from "./steps/StepDesc";
import { StepEquipment } from "./steps/StepEquipment";
import { StepSpells } from "./steps/StepSpells";
import { StepReview } from "./steps/StepReview";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";

const STEPS = [
  { id: "race",       label: "Raça"        },
  { id: "class",      label: "Classe"      },
  { id: "background", label: "Antecedente" },
  { id: "attrs",      label: "Atributos"   },
  { id: "desc",       label: "Descrição"   },
  { id: "equipment",  label: "Equipamento" },
  { id: "spells",     label: "Magias"      },
  { id: "review",     label: "Revisão"     },
];

export interface DescData {
  alignment:        string;
  age:              string;
  height:           string;
  weight:           string;
  eyes:             string;
  skin:             string;
  hair:             string;
  personalityTrait: string;
  ideal:            string;
  bond:             string;
  flaw:             string;
  backstory:        string;
}

export interface WizardData {
  raceId:               string;
  subraceId:            string;
  charName:             string;
  classId:              string;
  subclassId:           string;
  backgroundId:         string;
  abilityBases:         Record<AbilityKey, number>;
  selectedSkills:       string[];
  racialAbilityBonuses: Partial<Record<AbilityKey, number>>;
  selectedRacialSkills: string[];
  desc:                 Partial<DescData>;
  equipmentChoices:     Record<string, string>;
  selectedCantrips:     string[];
  selectedSpells:       string[];
  selectedLanguages:    string[];
  /** Escolhas do antecedente personalizado (backgroundId "personalizado"). */
  customBackground:     CustomBackgroundInput;
}


/**
 * O que ainda falta no passo (texto do rodapé) ou null quando dá para avançar.
 * É a regra de avanço: o botão Próximo só libera com null.
 */
function missing(step: number, data: Partial<WizardData>): string | null {
  if (step === 0) {
    if (!data.raceId) return "escolher a raça";
    const race = RACES.find((r) => r.id === data.raceId);
    if ((race?.subraces.length ?? 0) > 1 && !data.subraceId) return "escolher a sub-raça";
    if (race?.abilityBonusChoices) {
      const chosen = Object.keys(data.racialAbilityBonuses ?? {}).length;
      if (chosen < race.abilityBonusChoices.count) return "escolher os bônus de atributo";
    }
    if (race?.racialSkills) {
      if ((data.selectedRacialSkills?.length ?? 0) < race.racialSkills.count) return "escolher as perícias raciais";
    }
    if (!data.charName?.trim()) return "o nome do personagem";
    return null;
  }
  if (step === 1) {
    if (!data.classId) return "escolher a classe";
    const cls = CLASSES.find((c) => c.id === data.classId);
    if ((cls?.subclasses?.length ?? 0) > 0 && !data.subclassId) return "escolher a subclasse";
    return null;
  }
  if (step === 2) {
    if (!data.backgroundId) return "escolher o antecedente";
    if (data.backgroundId === CUSTOM_BACKGROUND_ID && validateCustomBackground(data.customBackground, ALL_SKILLS)) {
      return "completar o antecedente personalizado";
    }
    return null;
  }
  if (step === 3) {
    const cls = CLASSES.find((c) => c.id === data.classId);
    if (Object.keys(data.abilityBases ?? {}).length !== 6) return "distribuir os atributos";
    if ((data.selectedSkills?.length ?? 0) < (cls?.skillCount ?? 1)) return "escolher as perícias da classe";
    return null;
  }
  if (step === 4) return data.desc?.alignment ? null : "escolher o alinhamento";
  if (step === 5) {
    // Equipamento inicial obrigatório: toda escolha (e sub-escolha) preenchida
    const choices = data.equipmentChoices ?? {};
    const cls = CLASSES.find((c) => c.id === data.classId);
    const bg  = resolveBackground(data.backgroundId, data.customBackground);
    const sources: [string, string[]][] = [
      ["cls", cls?.startingEquipment ?? []],
      ["bg",  bg?.startingEquipment ?? []],
    ];
    for (const [prefix, items] of sources) {
      for (let idx = 0; idx < items.length; idx++) {
        const line = parseEquipmentLine(items[idx]);
        if (line.type !== "choice") continue;
        if (isCurrencyItem(items[idx])) continue;
        const selected = choices[`${prefix}_${idx}`];
        if (!selected) return "escolher o equipamento";
        const opt = line.choices.find((c) => c.letter === selected);
        if (opt?.sub) {
          for (let k = 0; k < opt.sub.count; k++) {
            if (!choices[`${prefix}_${idx}_${selected}_${k}`]) return "escolher o equipamento";
          }
        }
      }
    }
    return null;
  }
  if (step === 6) {
    const config = data.classId ? SPELLCASTING[data.classId] : null;
    if (!config) return null; // non-caster, skip
    if ((data.selectedCantrips?.length ?? 0) < config.cantripsKnown) return "escolher os truques";
    if ((data.selectedSpells?.length ?? 0) < config.spellsKnown) return "escolher as magias";
    return null;
  }
  return null;
}

export function CharacterWizard() {
  const router  = useRouter();
  const [step,  setStep]  = useState(0);
  const [data,  setData]  = useState<Partial<WizardData>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => ({
      ...prev,
      ...partial,
      // deep-merge nested objects so individual fields don't reset
      ...(partial.desc             ? { desc:             { ...prev.desc,             ...partial.desc             } } : {}),
      ...(partial.equipmentChoices ? { equipmentChoices: { ...prev.equipmentChoices, ...partial.equipmentChoices } } : {}),
    }));
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [step]);

  // Pré-carrega o 3D do dado de vida (passo Classe) assim que o assistente
  // monta, para ele aparecer sem atraso ao escolher a classe.
  useEffect(() => {
    import("@/components/three/ClassDieScene");
  }, []);

  function next() { setStep((s) => Math.min(s + 1, STEPS.length - 1)); }
  function back() { setStep((s) => Math.max(s - 1, 0)); }

  const pending = useMemo(() => missing(step, data), [step, data]);
  const canAdvance = pending === null;

  async function finish() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch("/api/dnd/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao salvar");
      router.push(`/dashboard/dnd/${json.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar");
      setSaving(false);
    }
  }


  return (
    <WizardShell
      system="dnd"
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
        <StepRace
          selected={data.raceId ?? null}
          selectedSubrace={data.subraceId ?? null}
          charName={data.charName ?? ""}
          racialAbilityBonuses={data.racialAbilityBonuses ?? {}}
          selectedRacialSkills={data.selectedRacialSkills ?? []}
          onChange={patch}
        />
      )}
      {step === 1 && (
        <StepClass
          selected={data.classId ?? null}
          subclassId={data.subclassId}
          onChange={patch}
        />
      )}
      {step === 2 && (
        <StepBackground
          selected={data.backgroundId ?? null}
          customBackground={data.customBackground}
          onChange={patch}
        />
      )}
      {step === 3 && (
        <StepAttrs
          raceId={data.raceId ?? null}
          subraceId={data.subraceId ?? null}
          classId={data.classId ?? null}
          backgroundId={data.backgroundId ?? null}
          customBackground={data.customBackground}
          bases={data.abilityBases ?? {}}
          racialChoices={data.racialAbilityBonuses ?? {}}
          selectedSkills={data.selectedSkills ?? []}
          onChange={patch}
        />
      )}
      {step === 4 && (
        <StepDesc
          backgroundId={data.backgroundId ?? null}
          customBackground={data.customBackground}
          raceId={data.raceId ?? null}
          subraceId={data.subraceId ?? null}
          desc={data.desc ?? {}}
          selectedLanguages={data.selectedLanguages ?? []}
          onChange={patch}
        />
      )}
      {step === 5 && (
        <StepEquipment
          classId={data.classId ?? null}
          backgroundId={data.backgroundId ?? null}
          customBackground={data.customBackground}
          equipmentChoices={data.equipmentChoices ?? {}}
          onChange={patch}
        />
      )}
      {step === 6 && (
        <StepSpells
          classId={data.classId ?? null}
          selectedCantrips={data.selectedCantrips ?? []}
          selectedSpells={data.selectedSpells ?? []}
          onChange={patch}
        />
      )}
      {step === 7 && (
        <StepReview data={data} onEdit={setStep} />
      )}
      {step > 7 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            padding: "80px 24px",
            gap: 12,
            color: "var(--text-muted)",
            fontSize: "0.9rem",
          }}
        >
          <span style={{ fontSize: "1.4rem", color: "var(--text-subtle)" }}>—</span>
          Em construção — {STEPS[step].label}
        </div>
      )}
    </WizardShell>
  );
}
