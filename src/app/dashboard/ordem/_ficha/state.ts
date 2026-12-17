// Ficha aberta na tela: os nomes são os da API, então um pedaço do estado já é o
// corpo do PATCH. Ficha, Jogar e Editar leem e gravam este mesmo objeto.

import { parseJsonField } from "@/lib/characterTransfer";
import type { AttrKey, ClassId, OrdemAttrs, TrainDegree } from "@/lib/ordem/data";
import { normalizeProgression, type OrdemProgression } from "@/lib/ordem/leveling";
import { normalizeItem, normalizeItems, type ConfiguredItem } from "@/lib/ordem/modifications";

export interface InsanityData { traumas: string[]; notes: string }
export type PackItem = ConfiguredItem & { kind: "protection" | "general" };
export type StoryKey = "appearance" | "personality" | "history" | "objective";

type AttrColumn = "agi" | "forca" | "int" | "pre" | "vig";
export const ATTR_COLUMN: Record<AttrKey, AttrColumn> = { agi: "agi", for: "forca", int: "int", pre: "pre", vig: "vig" };

export interface SheetState extends Record<AttrColumn, number> {
  name: string; portraitUrl: string | null;
  origin: string | null; className: ClassId | null; trail: string | null;
  nex: number; prestige: number; patente: string; affinity: string | null;
  pvCurrent: number; pvMax: number; pvTemp: number;
  peCurrent: number; peMax: number; peTemp: number;
  sanCurrent: number; sanMax: number; sanTemp: number;
  /** Sem proteção nem sobrecarga: isso entra na conta da ficha. */
  defense: number; movement: number;
  skills: Record<string, TrainDegree>;
  abilities: OrdemProgression;
  rituals: string[];
  weapons: ConfiguredItem[];
  inventory: PackItem[];
  background: Partial<Record<StoryKey, string>>;
  conditions: string[];
  insanity: InsanityData;
  notes: string;
}
export type Save = (patch: Partial<SheetState>) => Promise<void>;

export const attrsOf = (s: SheetState): OrdemAttrs => ({ agi: s.agi, for: s.forca, int: s.int, pre: s.pre, vig: s.vig });

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function openSheet(character: any): SheetState {
  const s = character.ordemSheet;
  const insanity = parseJsonField<Partial<InsanityData>>(s.insanity, {});
  return {
    ...s,
    name: character.name,
    portraitUrl: character.portraitUrl ?? null,
    prestige: s.prestige ?? 0,
    notes: s.notes ?? "",
    skills: parseJsonField<SheetState["skills"]>(s.skills, {}),
    abilities: normalizeProgression(parseJsonField<unknown>(s.abilities, null), s.trail),
    rituals: parseJsonField<string[]>(s.rituals, []),
    weapons: normalizeItems(parseJsonField<unknown[]>(s.weapons, [])),
    inventory: parseJsonField<{ kind: PackItem["kind"] }[]>(s.inventory, []).map((i) => ({ ...normalizeItem(i), kind: i.kind })),
    background: parseJsonField<SheetState["background"]>(s.background, {}),
    conditions: parseJsonField<string[]>(s.conditions, []),
    insanity: { traumas: Array.isArray(insanity.traumas) ? insanity.traumas : [], notes: insanity.notes ?? "" },
  };
}
