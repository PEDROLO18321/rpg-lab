// O que a ficha do investigador mostra, sem saber de onde veio: a Forja monta o
// modelo a cada escolha (draftSheet) e a ficha salva usa a mesma conta.

import {
  ATTR_LABELS, OCCUPATIONS, SKILLS, WEAPONS,
  calcCorpo, calcDamageBonus, calcMOV, calcPM, calcPV, fifth, getSkillBase, half,
  type AttrKey, type CthulhuAttrs, type Skill, type Weapon,
} from "@/lib/cthulhu/data";
import { CTHULHU_STATE_BY_ID } from "@/lib/cthulhu/states";
import type { WizardData } from "../new/CthulhuWizard";
import type { CthulhuSpell, InsanityData } from "../[id]/grimorio";

/** Ordem da ficha de papel: as oito características em duas fileiras de quatro. */
export const ATTR_KEYS: AttrKey[] = ["for", "des", "pod", "con", "apa", "edu", "tam", "int"];

export const STORY_FIELDS = [
  ["personalDescription", "Aparência e jeito"],
  ["traits", "Mania ou marca registrada"],
  ["ideology", "No que acredita"],
  ["injuries", "Cicatrizes e traumas"],
  ["significantPeople", "Quem importa"],
  ["meaningfulLocations", "Lugares que marcaram"],
  ["treasuredPossessions", "Objeto de estimação"],
  ["backstory", "Como chegou até aqui"],
] as const;

export const MIND_LABEL: Record<InsanityData["status"], string> = {
  normal: "Lúcido", temp_insane: "Insano (temporário)", indef_insane: "Insano (indefinido)",
};

export interface CthulhuModel {
  name: string;
  portraitUrl?: string | null;
  occupation: string;
  age: string;
  era: string;
  /** Vai enchendo enquanto os dados são rolados. */
  attrs: Partial<Record<AttrKey, number>>;
  pv: string;
  san: string;
  luck: string;
  pm: string;
  move: string;
  damageBonus: string;
  build: string;
  /** Pontos gastos por perícia, sem a base. */
  points: Record<string, number>;
  /** Usadas com sucesso nesta sessão. */
  marked: string[];
  weaponIds: string[];
  equipment: string[];
  spells: Pick<CthulhuSpell, "name" | "mpCost" | "sanCost" | "castingTime">[];
  mind: { label: string; items: string[] }[];
  story: [string, string][];
}

export const occupationName = (id: string) => OCCUPATIONS.find((o) => o.id === id)?.name ?? id;
export const eraName = (era: string) => (era === "modern" ? "Moderno" : "Anos 1920");
export const weaponDamage = (w: Weapon) => `${w.damage}${w.addDB ? "+DX" : ""}${w.halfDB ? "+½DX" : ""}`;

/** Total de uma perícia: base (que pode depender de EDU ou DES) mais os pontos. */
export function skillTotal(s: Skill, attrs: Partial<Record<AttrKey, number>>, points: Record<string, number>) {
  return getSkillBase(s, attrs.edu ?? 0, attrs.des ?? 0) + (points[s.id] ?? 0);
}
export const totalById = (id: string, attrs: Partial<Record<AttrKey, number>>, points: Record<string, number>) => {
  const s = SKILLS.find((x) => x.id === id);
  return s ? skillTotal(s, attrs, points) : 0;
};

/** Padrão de vida pelo Nível de Crédito. */
export function creditTier(cr: number): string {
  if (cr <= 0) return "Pobretão";
  if (cr < 10) return "Pobre";
  if (cr < 50) return "Médio";
  if (cr < 90) return "Abastado";
  return cr < 100 ? "Rico" : "Ricaço";
}
/** Dinheiro à mão e patrimônio (Nível de Crédito × 2 e × 50). */
export const moneyOf = (cr: number) => ({ cash: cr * 2, assets: cr * 50 });

export function skillLines(m: CthulhuModel) {
  const known = m.attrs.edu !== undefined && m.attrs.des !== undefined;
  return SKILLS
    .filter((s) => s.era !== "modern" || m.era !== eraName("1920s") || (m.points[s.id] ?? 0) > 0)
    .map((s) => {
      const total = !known && s.dynamic ? null : skillTotal(s, m.attrs, m.points);
      return {
        id: s.id, name: s.name, on: (m.points[s.id] ?? 0) > 0, mark: m.marked.includes(s.id),
        cells: total === null ? ["", "", ""] : [String(total), String(half(total)), String(fifth(total))],
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "pt"));
}

export function weaponLines(m: CthulhuModel) {
  return WEAPONS.filter((w) => m.weaponIds.includes(w.id)).map((w) => ({ w, total: totalById(w.skillId, m.attrs, m.points) }));
}

export const attrItems = (m: CthulhuModel) => ATTR_KEYS.map((k) => {
  const v = m.attrs[k];
  return { label: ATTR_LABELS[k], value: v === undefined ? "" : String(v), sub: v === undefined ? "Sem valor" : `½ ${half(v)} · ⅕ ${fifth(v)}` };
});

export const linesOf = (text: string) => text.split("\n").map((l) => l.trim()).filter(Boolean);
export const storyOf = (bg: Record<string, string | undefined>): [string, string][] =>
  STORY_FIELDS.flatMap(([k, l]): [string, string][] => (bg[k]?.trim() ? [[l, bg[k]!.trim()]] : []));

export function mindOf(i: InsanityData): CthulhuModel["mind"] {
  return [
    { label: "Fobias", items: i.phobias },
    { label: "Manias", items: i.manias },
    { label: "Estado", items: [...(i.status !== "normal" ? [MIND_LABEL[i.status]] : []), ...(i.states ?? []).flatMap((id) => CTHULHU_STATE_BY_ID[id]?.name ?? [])] },
  ].filter((g) => g.items.length > 0);
}

/** Pontos de ofício e de interesse somados, como a ficha guarda. */
export function mergedPoints(data: Partial<WizardData>): Record<string, number> {
  const out: Record<string, number> = {};
  for (const part of [data.occupationSkills, data.interestSkills])
    for (const [k, v] of Object.entries(part ?? {})) out[k] = (out[k] ?? 0) + v;
  return out;
}

export const buildOf = (a: CthulhuAttrs) => String(calcCorpo(a)).replace("-", "−");
export const damageBonusOf = (a: CthulhuAttrs) => calcDamageBonus(a).replace("-", "−");

export function draftSheet(data: Partial<WizardData>): CthulhuModel {
  const a = data.attrs;
  const age = data.age ?? 25;
  return {
    name: data.name?.trim() ?? "",
    occupation: data.occupationId ? occupationName(data.occupationId) : "",
    age: data.name || data.age ? String(age) : "",
    era: eraName(data.era ?? "1920s"),
    attrs: a ?? data.rawRolls ?? {},
    pv: a ? String(calcPV(a)) : "",
    san: a ? String(a.pod) : "",
    luck: String(a?.sorte ?? data.rawRolls?.sorte ?? ""),
    pm: a ? String(calcPM(a)) : "",
    move: a ? String(calcMOV(a, age)) : "",
    damageBonus: a ? damageBonusOf(a) : "",
    build: a ? buildOf(a) : "",
    points: mergedPoints(data),
    marked: [],
    weaponIds: data.weapons ?? [],
    equipment: linesOf(data.equipment ?? ""),
    spells: [],
    mind: [],
    story: storyOf(data.background ?? {}),
  };
}
