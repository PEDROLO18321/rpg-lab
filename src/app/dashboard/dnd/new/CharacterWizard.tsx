"use client";

import { ForgeFrame, type ForgeView } from "./forge-ui";
import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { useDndEdition } from "@/lib/dnd/edition";
import type { DndBook } from "@/lib/dnd/book";
import { useBook } from "@/lib/dnd/bookContext";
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
import { CharacterSheet, type SheetPart } from "../_ficha/CharacterSheet";
import { draftSheet } from "../_ficha/model";

const STEPS: { id: SheetPart | "review"; label: string }[] = [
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
 * O que ainda falta na etapa (texto da barra de ações) ou null quando dá para avançar.
 * É a regra de avanço: "Próxima etapa" só libera com null.
 */
function missing(step: number, data: Partial<WizardData>, book: DndBook): string | null {
  if (step === 0) {
    if (!data.raceId) return "escolher a raça";
    const race = book.races.find((r) => r.id === data.raceId);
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
    const cls = book.classes.find((c) => c.id === data.classId);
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
    const cls = book.classes.find((c) => c.id === data.classId);
    if (Object.keys(data.abilityBases ?? {}).length !== 6) return "distribuir os atributos";
    if ((data.selectedSkills?.length ?? 0) < (cls?.skillCount ?? 1)) return "escolher as perícias da classe";
    return null;
  }
  if (step === 4) return data.desc?.alignment ? null : "escolher o alinhamento";
  if (step === 5) {
    // Equipamento inicial obrigatório: toda escolha (e sub-escolha) preenchida
    const choices = data.equipmentChoices ?? {};
    const cls = book.classes.find((c) => c.id === data.classId);
    const bg  = resolveBackground(data.backgroundId, data.customBackground, book.backgrounds);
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

/** Trocar classe, antecedente ou raça derruba as escolhas que dependiam deles. */
function dropStale(prev: Partial<WizardData>, next: Partial<WizardData>): Partial<WizardData> {
  const out = { ...next };
  const changed = (k: keyof WizardData) => prev[k] !== undefined && prev[k] !== next[k];
  const dropGear = (prefix: string) => {
    out.equipmentChoices = Object.fromEntries(Object.entries(out.equipmentChoices ?? {}).filter(([k]) => !k.startsWith(prefix)));
  };
  if (changed("classId")) {
    out.selectedCantrips = [];
    out.selectedSpells = [];
    dropGear("cls_");
  }
  if (changed("backgroundId")) dropGear("bg_");
  if (changed("raceId") || changed("backgroundId")) out.selectedLanguages = [];
  return out;
}

export function CharacterWizard() {
  const router = useRouter();
  const edition = useDndEdition();
  const [step,  setStep]  = useState(0);
  const [visited, setVisited] = useState(0);
  const [view, setView] = useState<ForgeView>("escolhas");
  const sheetRef = useRef<HTMLDivElement>(null);
  const [data,  setData]  = useState<Partial<WizardData>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<WizardData>) {
    setData((prev) => dropStale(prev, {
      ...prev,
      ...partial,
      // deep-merge nested objects so individual fields don't reset
      ...(partial.desc             ? { desc:             { ...prev.desc,             ...partial.desc             } } : {}),
      ...(partial.equipmentChoices ? { equipmentChoices: { ...prev.equipmentChoices, ...partial.equipmentChoices } } : {}),
    }));
  }

  // Ao trocar de etapa, as escolhas voltam ao topo e a ficha rola até a parte
  // que aquela etapa preenche (raça, classe e antecedente ficam no cabeçalho).
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    const box = sheetRef.current?.parentElement;
    if (!box) return;
    const part = step >= 3 ? box.querySelector<HTMLElement>(".fx-sec[data-now]") : null;
    const top = part ? part.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 12 : 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  }, [step]);

  // Pré-carrega o 3D do dado de vida (passo Classe) assim que o assistente
  // monta, para ele aparecer sem atraso ao escolher a classe.
  useEffect(() => {
    import("@/components/three/ClassDieScene");
  }, []);

  function go(i: number) {
    setStep(i);
    setVisited((v) => Math.max(v, i));
    setView("escolhas");
  }
  const next = () => go(Math.min(step + 1, STEPS.length - 1));
  const back = () => go(Math.max(step - 1, 0));

  const book = useBook();
  const pending = useMemo(() => missing(step, data, book), [step, data, book]);
  const canAdvance = pending === null;
  // Dá para pular para qualquer etapa já vista, desde que nada antes dela falte.
  const firstGap = STEPS.findIndex((_, i) => missing(i, data, book) !== null);
  const reach = Math.max(step, firstGap === -1 ? visited : Math.min(visited, firstGap));
  const attrsSeen = visited >= 3;
  const sheet = useMemo(() => draftSheet(data, attrsSeen, book), [data, attrsSeen, book]);
  const part = STEPS[step].id;
  const indexOf = (p: SheetPart) => STEPS.findIndex((s) => s.id === p);

  async function finish() {
    setSaving(true);
    setSaveError(null);
    try {
      const res = await fetch(`/api/dnd/characters?system=${edition.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Não deu para criar o personagem agora. Tente de novo em instantes.");
      router.push(`${edition.base}/${json.id}`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Não deu para criar o personagem agora. Tente de novo em instantes.");
      setSaving(false);
    }
  }


  return (
    <ForgeFrame
      steps={STEPS}
      step={step}
      reach={reach}
      onStep={go}
      canAdvance={canAdvance}
      pending={pending}
      onBack={back}
      onNext={next}
      finishLabel="Criar personagem"
      saving={saving}
      saveError={saveError}
      onFinish={finish}
      view={view}
      onView={(v) => { setView(v); window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }}
      sheet={
        <div ref={sheetRef}>
          <CharacterSheet
            model={sheet}
            live={{ part: part === "review" ? null : part, canEdit: (p) => indexOf(p) <= reach, onEdit: (p) => go(indexOf(p)) }}
          />
        </div>
      }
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
        <StepReview data={data} sheet={sheet} onEdit={go} />
      )}
      {saving && <BattleBalloon system={edition.id} float />}
    </ForgeFrame>
  );
}
