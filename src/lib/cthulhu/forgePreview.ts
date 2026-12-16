import { shortList, type ForgePreview } from "@/lib/forgePreview";
import type { generateInvestigator } from "./autoGenerate";
import { OCCUPATIONS, SKILLS, WEAPONS } from "./data";

/** O investigador sorteado, em nomes. */
export function forgePreview(b: ReturnType<typeof generateInvestigator>): ForgePreview {
  const skills = Object.entries(b.skills).sort((x, y) => y[1] - x[1]).map(([id]) => (id === "nivel_credito" ? "Nível de Crédito" : SKILLS.find((s) => s.id === id)?.name ?? id));
  const weapons = b.weapons.map((id) => WEAPONS.find((w) => w.id === id)?.name ?? id);
  return {
    name: b.name,
    attrs: [b.atribFor, b.atribCon, b.atribTam, b.atribDes, b.atribApa, b.atribInt, b.atribPod, b.atribEdu],
    rows: {
      derived: [`PV ${b.pvMax} · PM ${b.pmCurrent} · SAN ${b.sanCurrent}`, String(b.luck)],
      occupation: [OCCUPATIONS.find((o) => o.id === b.occupation)?.name ?? b.occupation],
      skills: [shortList(skills, "Nenhuma")],
      age: [`${b.age} anos · ${b.era === "modern" ? "era moderna" : "anos 1920"}`],
      gear: [shortList(weapons, "Nenhuma", 4)],
    },
  };
}
