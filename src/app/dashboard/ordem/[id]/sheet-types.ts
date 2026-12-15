import type { AttrKey, RollResult, TrainDegree } from "@/lib/ordem/data";
import type { ConfiguredItem } from "@/lib/ordem/modifications";
import type { loadStatus } from "@/lib/ordem/items";
import type { sanityStatus, lifeStatus } from "@/lib/ordem/sanity";
import { parseJsonField } from "@/lib/characterTransfer";

/* eslint-disable @typescript-eslint/no-explicit-any */
// O personagem chega do servidor com JSON em colunas de texto; a tipagem forte
// vive nas funções de src/lib, aqui só se lê.
export type AnyChar = any;

export function parse<T>(raw: unknown, fallback: T): T {
  return parseJsonField<T>(raw, fallback);
}

export interface Pool { cur: number; max: number; temp: number }

export interface RollLog extends RollResult { id: number; label: string }

export interface InsanityData { traumas: string[]; notes: string }

/** Tudo que as três visões da ficha leem. Calculado uma vez em SheetClient. */
export interface SheetCtx {
  character: AnyChar;
  sheet: AnyChar;
  cls: AnyChar;
  origin: AnyChar;
  attrs: Record<AttrKey, number>;
  nex: number;
  patente: AnyChar;
  pv: Pool;
  pe: Pool;
  san: Pool;
  skills: Record<string, TrainDegree>;
  weapons: ConfiguredItem[];
  protections: ConfiguredItem[];
  generals: ConfiguredItem[];
  load: ReturnType<typeof loadStatus>;
  armorBonus: number;
  effectiveDefense: number;
  effectiveMove: number;
  background: Record<string, string | undefined>;
  sanStatus: ReturnType<typeof sanityStatus>;
  lifeStat: ReturnType<typeof lifeStatus>;
  conditions: string[];
  insanity: InsanityData;
}
