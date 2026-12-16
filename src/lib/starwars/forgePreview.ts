import { shortList, type ForgePreview } from "@/lib/forgePreview";
import type { GeneratedBuild } from "./autoGenerate";
import { CLASS_BY_ID } from "./classes";
import { computeVitals, finalAttrs } from "./creation";
import { ATTR_KEYS, PATH_LABEL, type AttrKey, type Path, type StarWarsAttrs } from "./data";
import { PLANET_BY_ID } from "./planets";
import { SKILL_BY_ID } from "./skills";
import { SPECIES } from "./species";

/** O personagem sorteado, em nomes; `raised` são os atributos que subiram com os níveis. */
export function forgePreview(build: GeneratedBuild, level: number, raised: string[] = []): ForgePreview {
  const p = build.payload as { charName: string; speciesId: string; planetId: string; pathId: Path; attrBases: StarWarsAttrs; humanChoice?: Parameters<typeof finalAttrs>[2] };
  const base = finalAttrs(p.attrBases, p.speciesId, p.humanChoice);
  const vitals = computeVitals(build.classId, p.speciesId, base.vig, base.sen, base.pre);
  const attrs = { ...base };
  for (const k of raised as AttrKey[]) attrs[k]++;
  return {
    name: p.charName,
    attrs: ATTR_KEYS.map((k) => attrs[k]),
    rows: {
      species: [SPECIES.find((s) => s.id === p.speciesId)?.name ?? p.speciesId],
      planet: [PLANET_BY_ID[p.planetId].name],
      class: [CLASS_BY_ID[build.classId].name, PATH_LABEL[p.pathId]],
      skills: [shortList(Object.keys(build.initialLevelState.skills).map((id) => SKILL_BY_ID[id]?.name ?? id), "Nenhuma"), `PV ${vitals.pvMax} · PE ${vitals.peMax} · PP ${vitals.ppMax}`],
      level: [String(level)],
    },
  };
}
