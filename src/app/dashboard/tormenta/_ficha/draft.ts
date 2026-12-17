// Ficha de nível 1 com o que já foi escolhido na Forja; as contas são as do servidor.

import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID, raceSize, raceSpeed } from "@/lib/tormenta/races";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { GOD_BY_ID, GRANTED_POWERS } from "@/lib/tormenta/gods";
import { SPELL_BY_ID } from "@/lib/tormenta/spells";
import { POWER_BY_ID } from "@/lib/tormenta/powers/registry";
import { DEFAULT_STARTING_KIT, computeTormentaDefense } from "@/lib/tormenta/items";
import { ATTR_KEYS } from "@/lib/tormenta/data";
import {
  ZERO_ATTRS, computeVitals, finalAttrsFor, originPowerOptions, resolveClassFixedSkills, resolveKeyAttribute, toRaceChoices,
} from "@/lib/tormenta/creation";
import type { WizardData } from "../new/CharacterWizard";
import { classTraitsOf, raceTraitsOf } from "./traits";
import { storyOf, type TormentaModel } from "./model";

export function draftSheet(data: Partial<WizardData>, attrsSeen: boolean): TormentaModel {
  const race = data.raceId ? RACE_BY_ID[data.raceId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;
  const god = data.godId ? GOD_BY_ID[data.godId] : undefined;
  const variant = race?.variants?.find((v) => v.id === data.raceVariantId);

  const attrs = attrsSeen ? finalAttrsFor(data.attrBases ?? ZERO_ATTRS, data.raceId, data) : null;
  const bonus = finalAttrsFor(ZERO_ATTRS, data.raceId, data);
  const key = cls ? resolveKeyAttribute(cls.id, data.pathId) : null;
  const vitals = cls && attrs ? computeVitals(cls.id, attrs.con, key ? attrs[key] : 0) : null;

  const originPowers = origin ? originPowerOptions(origin) : [];
  const ids = [...(data.originPowerChoices ?? []), ...(origin?.mestreEscolhe ? [`origem-${origin.id}`] : [])];
  const originTraits = ids.map((id) => originPowers.find((o) => o.id === id) ?? POWER_BY_ID[id]).filter((p) => p !== undefined);

  return {
    name: data.charName?.trim() ?? "",
    race: race ? (variant ? `${race.name} (${variant.name})` : race.name) : "",
    origin: race?.noOrigin ? "Sem origem" : origin?.name ?? "",
    className: cls?.name ?? "",
    god: god?.name ?? "",
    level: 1,
    attrs,
    racial: Object.fromEntries(ATTR_KEYS.filter((k) => bonus[k]).map((k) => [k, bonus[k]])),
    pv: vitals ? String(vitals.pvMax) : "",
    pm: vitals ? String(vitals.pmMax) : "",
    defense: attrs ? String(computeTormentaDefense(attrs.des, data.armorId || null, data.shieldId || null)) : "",
    size: race ? raceSize(race, toRaceChoices(data)) : "",
    movement: race ? `${raceSpeed(race, toRaceChoices(data))} m` : "",
    trained: new Set([
      ...(cls ? resolveClassFixedSkills(cls.id, data.classFixedChoice ?? {}) : []),
      ...(data.classSkillChoices ?? []), ...(data.originSkillChoices ?? []), ...(data.intBonusSkillChoices ?? []),
    ]),
    weaponIds: data.weaponId ? [data.weaponId] : [],
    equipment: cls ? [...(origin ? [origin.items] : []), ...DEFAULT_STARTING_KIT, ...[data.armorId, data.shieldId].filter((x): x is string => !!x)] : [],
    money: cls ? "4d6" : "",
    proficiencies: cls?.proficiencies ?? [],
    raceTraits: [...raceTraitsOf(data.raceId, data.raceVariantId, data.raceTraitPicks), ...originTraits.map((p) => ({ name: p.name, text: p.description }))],
    classTraits: [
      ...classTraitsOf(data.classId, data.pathId, 1),
      ...(data.grantedPowerChoices ?? []).flatMap((id) => GRANTED_POWERS[id] ? [{ name: GRANTED_POWERS[id].name, text: GRANTED_POWERS[id].description }] : []),
    ],
    spells: (data.selectedSpells ?? []).flatMap((id) => SPELL_BY_ID[id] ?? []),
    spellDc: cls?.spellcasting && key && attrs ? String(10 + attrs[key]) : "",
    story: storyOf(data.desc ?? {}),
  };
}
