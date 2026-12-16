import { shortList, type ForgePreview } from "@/lib/forgePreview";
import type { generateLevel1Build } from "./autoGenerate";
import { CLASS_BY_ID } from "./classes";
import { finalAttrsFor, resolveClassFixedSkills } from "./creation";
import { ATTR_KEYS, SKILL_BY_ID, type TormentaAttrs } from "./data";
import { GOD_BY_ID } from "./gods";
import { ARMOR_BY_ID, WEAPON_BY_ID } from "./items";
import { ORIGIN_BY_ID } from "./origins";
import { RACES } from "./races";
import { SPELL_BY_ID } from "./spells";

/** O herói sorteado, em nomes; `attrs` troca os atributos depois de subir de nível. */
export function forgePreview(build: ReturnType<typeof generateLevel1Build>, level: number, attrs?: TormentaAttrs): ForgePreview {
  const race = RACES.find((r) => r.id === build.raceId), variant = race?.variants?.find((v) => v.id === build.raceVariantId);
  const cls = CLASS_BY_ID[build.classId], path = cls.paths?.find((p) => p.id === build.pathId);
  const final = attrs ?? finalAttrsFor(build.attrBases, build.raceId, build);
  const skills = [...new Set([...resolveClassFixedSkills(build.classId, build.classFixedChoice), ...build.originSkillChoices, ...build.classSkillChoices, ...build.intBonusSkillChoices])];
  const gear = [WEAPON_BY_ID[build.weaponId]?.name, build.armorId && ARMOR_BY_ID[build.armorId]?.name, build.shieldId && ARMOR_BY_ID[build.shieldId]?.name];
  return {
    name: build.charName,
    attrs: ATTR_KEYS.map((k) => final[k]),
    rows: {
      race: [[race?.name, variant?.name].filter(Boolean).join(" · ")],
      class: [[cls.name, path?.name].filter(Boolean).join(" · "), build.godId ? GOD_BY_ID[build.godId].name : "Sem devoção"],
      origin: [build.originId ? ORIGIN_BY_ID[build.originId].name : "Sem origem", shortList(skills.map((id) => SKILL_BY_ID[id]?.name ?? id), "Nenhuma")],
      gear: [gear.filter(Boolean).join(", "), shortList(build.selectedSpells.map((id) => SPELL_BY_ID[id]?.name ?? id), "Não conjura")],
      level: [String(level)],
    },
  };
}
