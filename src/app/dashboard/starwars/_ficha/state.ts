// Ficha aberta na tela: os nomes são os da API, então um pedaço do estado já é o
// corpo do PATCH. Ficha, Jogar e Editar leem e gravam este mesmo objeto.

import { parseJsonField } from "@/lib/characterTransfer";
import type { SkillGrade, StarWarsAttrs } from "@/lib/starwars/data";

export interface BagItem { id: string; name: string; qty: number; itemId?: string; equipped?: boolean }
export interface ClassPower { level: number; name: string; classId?: string }

export interface SheetState extends StarWarsAttrs {
  name: string; portraitUrl: string | null;
  species: string | null; planet: string | null; planetSkillChoice: string | null; path: string | null;
  /** Nível em cada classe. */
  classes: Record<string, number>;
  level: number; xp: number;
  /** A Vida máxima é sempre a soma das classes mais o ganho por nível. */
  pvClassSum: number; pvLevelGain: number; pvMax: number; pvCurrent: number; pvTemp: number;
  peMax: number; peCurrent: number; peTemp: number;
  ppMax: number; ppCurrent: number; ppTemp: number;
  sabreForm: string | null;
  skills: Record<string, SkillGrade>;
  classPowers: ClassPower[];
  generalPowers: string[];
  unlockedProphecies: string[];
  equipment: BagItem[];
  conditions: string[];
  background: Record<string, string>;
  notes: string;
}
export type Save = (patch: Partial<SheetState>) => Promise<void>;

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function openSheet(character: any): SheetState {
  const s = character.starWarsSheet;
  return {
    ...s,
    name: character.name,
    portraitUrl: character.portraitUrl ?? null,
    classes: parseJsonField<SheetState["classes"]>(s.classes, {}),
    skills: parseJsonField<SheetState["skills"]>(s.skills, {}),
    classPowers: parseJsonField<ClassPower[]>(s.classPowers, []),
    generalPowers: parseJsonField<string[]>(s.generalPowers, []),
    unlockedProphecies: parseJsonField<string[]>(s.unlockedProphecies, []),
    equipment: parseJsonField<BagItem[]>(s.equipment, []),
    conditions: parseJsonField<string[]>(s.conditions, []),
    background: parseJsonField<Record<string, string>>(s.background, {}),
    notes: s.notes ?? "",
  };
}
