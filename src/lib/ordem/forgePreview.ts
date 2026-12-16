import { shortList, type ForgePreview } from "@/lib/forgePreview";
import type { generateLevel1Build } from "./autoGenerate";
import { ATTR_KEYS, CLASS_BY_ID, computeVitals, SKILL_BY_ID, type OrdemAttrs } from "./data";
import { PROTECTION_BY_ID, WEAPON_BY_ID } from "./items";
import { ORIGIN_BY_ID } from "./origins";
import { RITUALS } from "./rituals";

/** O agente sorteado, em nomes; `attrs` troca os atributos depois de avançar o NEX. */
export function forgePreview(build: ReturnType<typeof generateLevel1Build>, nex: number, attrs: OrdemAttrs = build.attrs): ForgePreview {
  const vitals = computeVitals(build.className, 5, build.attrs.vig, build.attrs.pre, build.origin ?? undefined);
  const gear = [...build.weapons.map((w) => WEAPON_BY_ID[w.id]?.name), ...build.inventory.map((i) => PROTECTION_BY_ID[i.id]?.name)].filter((n): n is string => !!n);
  return {
    name: build.name,
    attrs: ATTR_KEYS.map((k) => attrs[k]),
    rows: {
      origin: [build.origin ? ORIGIN_BY_ID[build.origin].name : "Sem origem"],
      class: [CLASS_BY_ID[build.className].name, `PV ${vitals.pvMax} · PE ${vitals.peMax} · SAN ${vitals.sanMax}`],
      skills: [shortList(Object.keys(build.skills).map((id) => SKILL_BY_ID[id]?.name ?? id), "Nenhuma")],
      gear: [shortList(gear, "Nenhum"), shortList((build.rituals ?? []).map((id) => RITUALS.find((r) => r.id === id)?.name ?? id), "Nenhum")],
      level: [`${nex}%`],
    },
  };
}
