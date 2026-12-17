// O cenário e a marca são Identidade do Produto (OGL, seção 7): não podem aparecer
// em nada que o usuário lê. Os ids antigos ficam, porque as fichas salvas usam.
import { describe, expect, it } from "vitest";
import { BESTIARY } from "@/lib/tormenta/bestiary";
import { CLASSES } from "@/lib/tormenta/classes";
import { GODS } from "@/lib/tormenta/gods";
import { ARMORS, GEAR, WEAPONS } from "@/lib/tormenta/items";
import { ORIGINS } from "@/lib/tormenta/origins";
import { RACES } from "@/lib/tormenta/races";
import { SPELLS } from "@/lib/tormenta/spells";
import { POWER_BY_ID } from "@/lib/tormenta/powers/registry";

const CENARIO = new RegExp("\\b(" + [
  "Arton\\w*", "Tormenta", "Tamu-?ra\\w*", "Reinado", "Lamnor", "Valkaria", "Khalmyr", "Nimb", "Azgher", "Allihanna",
  "Megalokk", "Sszzaas", "Thyatis", "Wynna", "Tenebra", "Tanna-?Toh", "Lin-?Wu", "Kallyadranoch", "Aharadak", "Hyninn",
  "Marah", "Thwor", "Lefeu", "Lefou", "Dahllan", "Qareen", "Hynne", "Kliren", "Osteon", "Suraggel", "Duyshidakk",
].join("|") + ")\\b", "i");

/** Todo texto do objeto, menos as chaves que guardam id ou fonte. */
function textos(v: unknown, chave = ""): string[] {
  if (typeof v === "string") return /^(id|source|category)$|Ids?$/.test(chave) || /^[a-z0-9-]+$/.test(v) ? [] : [v];
  if (Array.isArray(v)) return v.flatMap((x) => textos(x, chave));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => textos(x, k));
  return [];
}

describe("Fantasia Épica sem marca nem cenário de terceiros", () => {
  it.each(Object.entries({ RACES, CLASSES, GODS, ORIGINS, SPELLS, WEAPONS, ARMORS, GEAR, PODERES: Object.values(POWER_BY_ID), BESTIARY }))("%s", (_nome, lista) => {
    const todos = textos(lista);
    expect(todos.length).toBeGreaterThan(5);
    expect(todos.filter((t) => CENARIO.test(t)).map((t) => t.slice(0, 120))).toEqual([]);
  });
});
