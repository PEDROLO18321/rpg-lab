"use client";

import { findSubclass, type DndClass } from "@/lib/dnd/classes";
import type { Race } from "@/lib/dnd/races";
import type { Background } from "@/lib/dnd/backgrounds";
import { useBook } from "@/lib/dnd/bookContext";
import type { AbilityKey } from "@/lib/dnd/races";
import { proficiencyBonus } from "@/lib/dnd/leveling";
import { CharacterSheet } from "../_ficha/CharacterSheet";
import { attacksOf, featuresUpTo, looksOf, metersLabel, personaOf, splitTrait, type SheetModel } from "../_ficha/model";
import { ALIGNMENT_LABELS, signed, type DescData, type SheetRow } from "./sheetShared";

interface Props {
  characterName: string;
  sheet: SheetRow;
  scores: Record<AbilityKey, number>;
  raceName: string;
  race: Race | undefined;
  subrace: { traits: string[] } | undefined;
  cls: DndClass | undefined;
  classDisplay: string;
  bg: Background | undefined;
  bgName: string;
  desc: DescData;
  portraitUrl: string | null;
  proficientSaves: string[];
  proficientSkills: Set<string>;
  expertiseSkills: Set<string>;
  hpCurrent: number;
  hpTemp: number;
  coins: SheetModel["coins"];
  equipment: SheetRow["equipment"];
  spells: SheetRow["spells"];
  casting: { ability: string; dc: number; hit: number; maxSlots: Record<string, number> } | null;
}

// Aba "Ficha": leitura limpa do personagem, sem botões de jogo.
export function SheetView({ characterName, sheet, scores, raceName, race, subrace, cls, classDisplay, bg, bgName, desc, portraitUrl, proficientSaves, proficientSkills, expertiseSkills, hpCurrent, hpTemp, coins, equipment, spells, casting }: Props) {
  const { classes } = useBook();
  const prof = proficiencyBonus(sheet.level);

  const traits: SheetModel["traits"] = [];
  if (race) traits.push({ label: raceName, items: [...race.traits, ...(subrace?.traits ?? [])].map(splitTrait) });
  for (const entry of sheet.classes) {
    const c = classes.find((x) => x.id === entry.className);
    if (c) traits.push({ label: sheet.classes.length > 1 ? `${c.name} · nível ${entry.level}` : c.name, items: featuresUpTo(c.keyFeatures, entry.level) });
  }
  if (sheet.features.length > 0) {
    traits.push({ label: "Ganhas ao evoluir", items: sheet.features.map((f) => ({ name: f.source ? `${f.name} (${f.source})` : f.name, text: f.description ?? undefined })) });
  }
  if (bg) traits.push({ label: bg.name, items: [{ name: bg.feature, text: bg.featureDesc }] });

  const model: SheetModel = {
    name: characterName,
    portraitUrl,
    race: raceName,
    className: classDisplay,
    subclass: sheet.classes.map((e) => findSubclass(classes.find((c) => c.id === e.className), e.subclass)?.name ?? e.subclass).filter(Boolean).join(" / "),
    background: bgName,
    alignment: ALIGNMENT_LABELS[sheet.alignment ?? ""] ?? "",
    level: `${sheet.level} (${sheet.xp} XP)`,
    scores, racial: {}, prof,
    saves: proficientSaves,
    skills: proficientSkills,
    expertise: expertiseSkills,
    hp: `${hpCurrent}${hpTemp > 0 ? `+${hpTemp}` : ""}/${sheet.hpMax}`,
    ac: String(sheet.armorClass),
    speed: metersLabel(sheet.speed),
    hitDie: `${sheet.level}${(sheet.hitDice ?? "d8").toLowerCase().replace(/^\d+/, "")}`,
    attacks: attacksOf(equipment.map((e) => e.itemName), scores, prof),
    spells: casting && {
      ability: casting.ability,
      dc: String(casting.dc),
      hit: signed(casting.hit),
      slots: Object.entries(casting.maxSlots).map(([lvl, n]) => `${lvl}º nível: ${n}`).join(", "),
      cantrips: spells.filter((s) => s.level === 0).map((s) => s.spellName),
      known: spells.filter((s) => s.level > 0).map((s) => s.spellName),
    },
    traits,
    gear: equipment.map((e) => ({ id: e.id, name: e.itemName, qty: e.quantity, on: e.equipped })),
    coins,
    proficiencies: [
      { label: "Armaduras", items: cls?.armorProficiencies ?? [] },
      { label: "Armas", items: cls?.weaponProficiencies ?? [] },
      { label: "Ferramentas", items: [...(cls?.toolProficiencies ?? []), ...(bg?.toolProficiencies ?? [])] },
      { label: "Idiomas", items: [...(race?.languages ?? []).filter((l) => !l.startsWith("+")), ...(desc.languages ?? [])] },
    ],
    looks: looksOf(desc),
    persona: personaOf(desc),
    backstory: desc.backstory?.trim() ?? "",
  };

  return <CharacterSheet model={model} />;
}
