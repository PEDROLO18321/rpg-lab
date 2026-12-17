// Estado da ficha de Cyberpunk e as contas que dependem dele.

import { parseJsonField } from "@/lib/characterTransfer";
import { worstPenalty } from "@/lib/cyberpunk/armor";
import { getSkillDef, STAT_KEYS, type StatKey, type Stats } from "@/lib/cyberpunk/data";
import type { Lifepath } from "@/lib/cyberpunk/lifepath";
import { effectiveMove, woundState } from "@/lib/cyberpunk/rules";

export interface ArmorSlot { name: string; sp: number; spMax: number; penalty: number }
export interface SheetWeapon {
  id: string; name: string; skill: string; damage: string; rof: number; mag: number | null;
  ammo: number | null; hands: number; concealable: boolean; quality: string; notes: string;
}
export interface SheetCyber { id: string; key: string; name: string; category: string; humanityLoss: number; cost: number; notes: string }
export interface SheetGear { id: string; name: string; qty: number; cost: number; notes: string }
export interface SheetInjury { id: string; key: string; name: string; location: "body" | "head"; effect: string }
export interface SheetBackground { appearance?: string; history?: string; notes?: string; deck?: string[] }

export interface SheetState extends Stats {
  name: string;
  portraitUrl: string | null;
  role: string;
  roleRank: number;
  creationMethod: string;
  luckCurrent: number;
  hpMax: number;
  hpCurrent: number;
  humanityMax: number;
  humanity: number;
  deathSavePenalty: number;
  improvementPoints: number;
  eurobucks: number;
  reputation: number;
  skills: Record<string, number>;
  armor: { head?: ArmorSlot; body?: ArmorSlot; shield?: ArmorSlot };
  weapons: SheetWeapon[];
  cyberware: SheetCyber[];
  gear: SheetGear[];
  criticalInjuries: SheetInjury[];
  lifepath: Partial<Lifepath>;
  background: SheetBackground;
  notes: string;
}

/** Grava na tela e no servidor. */
export type Save = (patch: Partial<SheetState>) => Promise<void>;

/** Personagem do banco → estado da ficha; campo ausente cai num valor que não quebra a conta. */
export function openSheet(c: { name: string; portraitUrl: string | null; cyberpunkSheet: Record<string, unknown> }): SheetState {
  const r = c.cyberpunkSheet;
  const num = (k: string, d: number): number => (typeof r[k] === "number" ? r[k] : d);
  const text = (k: string, d: string): string => (typeof r[k] === "string" ? r[k] : d);
  return {
    name: c.name, portraitUrl: c.portraitUrl,
    role: text("role", "solo"), roleRank: num("roleRank", 4), creationMethod: text("creationMethod", "streetrat"),
    ...(Object.fromEntries(STAT_KEYS.map((k) => [k, num(k, 5)])) as Stats),
    luckCurrent: num("luckCurrent", 5), hpMax: num("hpMax", 35), hpCurrent: num("hpCurrent", 35),
    humanityMax: num("humanityMax", 50), humanity: num("humanity", 50),
    deathSavePenalty: num("deathSavePenalty", 0), improvementPoints: num("improvementPoints", 0),
    eurobucks: num("eurobucks", 0), reputation: num("reputation", 0),
    skills: parseJsonField(r.skills, {}),
    armor: parseJsonField(r.armor, {}),
    weapons: parseJsonField(r.weapons, []),
    cyberware: parseJsonField(r.cyberware, []),
    gear: parseJsonField(r.gear, []),
    criticalInjuries: parseJsonField(r.criticalInjuries, []),
    lifepath: parseJsonField(r.lifepath, {}),
    background: parseJsonField(r.background, {}),
    notes: text("notes", ""),
  };
}

// Especialidades que nascem prontas, com a chave do livro em inglês.
const SPECIALTY: Record<string, string> = { streetslang: "gíria das ruas", yourHome: "seu bairro" };

/** "language:streetslang" → "Idioma: gíria das ruas". */
export function skillLabel(key: string): string {
  const def = getSkillDef(key);
  const base = def ? def.name.replace(/ \(especificar\)/, "") : key;
  const i = key.indexOf(":");
  return i < 0 ? base : `${base}: ${SPECIALTY[key.slice(i + 1)] ?? key.slice(i + 1)}`;
}

export function statOfSkill(key: string): StatKey {
  return getSkillDef(key)?.stat ?? "int";
}

/** Penalidade de armadura (REF/DES/MOV): só a pior peça vestida, uma vez. */
export function armorPenaltyOf(sh: SheetState): number {
  return worstPenalty([sh.armor.head, sh.armor.body].filter((a): a is ArmorSlot => !!a));
}

export function woundOf(sh: SheetState) {
  return woundState(sh.hpCurrent, sh.hpMax);
}

/** MOVIMENTO final: armadura e ferimento mortal; Gravemente Ferido já aparece como -2 de Ações. */
export function moveOf(sh: SheetState): number {
  const w = woundOf(sh);
  return effectiveMove(sh.move, armorPenaltyOf(sh) + w.movePenalty, w.state !== "ok");
}

/** Modificador automático de um teste: ferimento em todas as Ações; armadura em REF e DES. */
export function autoModifier(sh: SheetState, stat: StatKey): number {
  const armor = stat === "ref" || stat === "dex" ? armorPenaltyOf(sh) : 0;
  return woundOf(sh).actionPenalty + armor;
}

export function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}
