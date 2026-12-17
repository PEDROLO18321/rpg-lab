// Ficha aberta na tela: os nomes são os da API, então um pedaço do estado já é o
// corpo do PATCH. Ficha, Jogar e Editar leem e gravam este mesmo objeto.

import { parseJsonField } from "@/lib/characterTransfer";
import type { AttrKey, CthulhuAttrs } from "@/lib/cthulhu/data";
import type { CthulhuSpell, InsanityData } from "../[id]/grimorio";

type AttrColumn = "atribFor" | "atribCon" | "atribTam" | "atribDes" | "atribApa" | "atribInt" | "atribPod" | "atribEdu";
export const ATTR_COLUMN: Record<AttrKey, AttrColumn> = {
  for: "atribFor", con: "atribCon", tam: "atribTam", des: "atribDes", apa: "atribApa", int: "atribInt", pod: "atribPod", edu: "atribEdu",
};

export interface SheetState extends Record<AttrColumn, number> {
  name: string; portraitUrl: string | null;
  occupation: string; age: number; era: string;
  pvCurrent: number; pvMax: number; pvTemp: number;
  sanCurrent: number; sanMax: number; sanTemp: number;
  pmCurrent: number; pmTemp: number;
  luck: number; mov: number;
  /** Pontos por perícia, acima da base. */
  skills: Record<string, number>;
  /** Perícias usadas com sucesso na sessão. */
  skillChecks: string[];
  weapons: string[];
  equipment: string;
  background: Record<string, string>;
  insanityData: InsanityData;
  spellsData: CthulhuSpell[];
  notes: string;
}
export type Save = (patch: Partial<SheetState>) => Promise<void>;

export const attrsOf = (s: SheetState): CthulhuAttrs => ({
  for: s.atribFor, con: s.atribCon, tam: s.atribTam, des: s.atribDes, apa: s.atribApa, int: s.atribInt, pod: s.atribPod, edu: s.atribEdu, sorte: s.luck,
});

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function openSheet(character: any): SheetState {
  const s = character.cthulhuSheet;
  return {
    ...s,
    name: character.name,
    portraitUrl: character.portraitUrl ?? null,
    occupation: s.occupation ?? "",
    age: s.age ?? 25,
    era: s.era === "modern" ? "modern" : "1920s",
    equipment: s.equipment ?? "",
    notes: s.notes ?? "",
    skills: parseJsonField<Record<string, number>>(s.skills, {}),
    skillChecks: parseJsonField<string[]>(s.skillChecks, []),
    weapons: parseJsonField<string[]>(s.weapons, []),
    background: parseJsonField<Record<string, string>>(s.background, {}),
    insanityData: { sessionLoss: 0, status: "normal", phobias: [], manias: [], notes: "", states: [], ...parseJsonField<Partial<InsanityData>>(s.insanityData, {}) },
    spellsData: parseJsonField<CthulhuSpell[]>(s.spellsData, []),
  };
}
