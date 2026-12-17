// Habilidades, proficiências e tamanho lidos dos catálogos grandes. Usado pela
// Forja e pela página no servidor, nunca pelo pacote da ficha salva.

import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID, getRaceTraits } from "@/lib/tormenta/races";
import type { Trait } from "@/components/ficha/paper";

/** Habilidades de raça; as que têm escolha interna mostram só o que foi escolhido. */
export function raceTraitsOf(raceId?: string | null, variantId?: string | null, picks: Record<string, string[]> = {}): Trait[] {
  const race = raceId ? RACE_BY_ID[raceId] : undefined;
  if (!race) return [];
  return getRaceTraits(race, variantId).flatMap((t): Trait[] => {
    const chosen = (t.options ?? []).filter((o) => picks[t.name]?.includes(o.name));
    return [{ name: t.name, text: t.description }, ...chosen.map((o) => ({ name: o.name, text: o.description }))];
  });
}

/** Habilidades de classe até o nível e o caminho escolhido. */
export function classTraitsOf(classId: string | null | undefined, pathId: string | null | undefined, level: number): Trait[] {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  if (!cls) return [];
  const path = cls.paths?.find((p) => p.id === pathId);
  return [
    ...(path ? [{ name: path.name, text: path.description }] : []),
    ...cls.features.filter((f) => f.level <= level).map((f) => ({ name: f.name, text: f.description })),
  ];
}
