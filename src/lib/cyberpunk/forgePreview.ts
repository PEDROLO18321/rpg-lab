import { shortList, type ForgePreview } from "@/lib/forgePreview";
import type { generateEdgerunner } from "./autoGenerate";
import { getRole, getSkillDef, STAT_KEYS } from "./data";

/** O edgerunner sorteado, em nomes. */
export function forgePreview(b: ReturnType<typeof generateEdgerunner>): ForgePreview {
  const role = getRole(b.role);
  const skills = Object.entries(b.skills).sort((x, y) => y[1] - x[1]).map(([key]) => getSkillDef(key)?.name ?? key);
  return {
    name: b.name,
    attrs: STAT_KEYS.map((k) => b[k]),
    rows: {
      role: [role ? `${role.name} · ${role.abilityName}` : b.role],
      skills: [shortList([...new Set(skills)], "Nenhuma")],
      lifepath: [b.lifepath.origin, b.lifepath.goal],
      gear: [shortList(b.cyberware.map((c) => c.name), "Nenhum"), shortList(b.weapons.map((g) => String(g.name)), "Nenhuma")],
      derived: [`PV ${b.hpMax} · Humanidade ${b.humanity}`],
    },
  };
}
