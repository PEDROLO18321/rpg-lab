// Linhas da ficha de papel: o que a ficha salva, a Forja e o modo Jogar mostram.

import { CYBER_CATEGORY_LABEL } from "@/lib/cyberpunk/cyberware";
import { baseDeathSavePenalty } from "@/lib/cyberpunk/criticalInjuries";
import { SKILLS, SKILLS_MAP, SKILL_CATEGORIES, STATS, getSkillDef, type SkillCategory, type StatKey } from "@/lib/cyberpunk/data";
import { describeEnemy, type Lifepath } from "@/lib/cyberpunk/lifepath";
import { skillLabel, type SheetState } from "./state";

export const STAT_SHORT = Object.fromEntries(STATS.map((s) => [s.key, s.short])) as Record<StatKey, string>;

export const signed = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n)}`;
export const money = (n: number) => `${n.toLocaleString("pt-BR")} eb`;

/** Perícias por categoria: todas as comuns e as especialidades que o personagem tem. */
export function skillGroups(skills: Record<string, number>) {
  return (Object.keys(SKILL_CATEGORIES) as SkillCategory[]).map((cat) => ({
    title: SKILL_CATEGORIES[cat],
    rows: [
      ...SKILLS.filter((s) => s.category === cat && !s.specialised).map((s) => s.key),
      ...Object.keys(skills).filter((k) => k.includes(":") && getSkillDef(k)?.category === cat),
    ].map((key) => ({ key, name: skillLabel(key), def: getSkillDef(key)!, level: skills[key] ?? 0 })),
  }));
}

/** Perícia que a arma usa e a base do ataque (atributo + nível). */
export function weaponSkill(sh: SheetState, skill: string) {
  const def = SKILLS_MAP[skill];
  const stat: StatKey = def?.stat ?? "ref";
  return { name: def ? skillLabel(skill) : skill, stat, level: sh.skills[skill] ?? 0, base: sh[stat] + (sh.skills[skill] ?? 0) };
}

/** Penalidade do teste de morte: a acumulada mais a dos ferimentos críticos. */
export function deathPenalty(sh: SheetState) {
  return sh.deathSavePenalty + baseDeathSavePenalty(sh.criticalInjuries.map((c) => c.key));
}

export const cyberPlace = (category: string) => CYBER_CATEGORY_LABEL[category as keyof typeof CYBER_CATEGORY_LABEL] ?? category;

export type LifeText = Exclude<keyof Lifepath, "friends" | "enemies" | "loves">;

export const LIFE_FIELDS: [key: LifeText, label: string][] = [
  ["origin", "Origem cultural"],
  ["language", "Idioma de origem"],
  ["personality", "Personalidade"],
  ["clothing", "Estilo de roupa"],
  ["hairstyle", "Cabelo"],
  ["affectation", "Marca pessoal"],
  ["value", "O que mais valoriza"],
  ["feelings", "Sentimento sobre as pessoas"],
  ["person", "Pessoa mais valorizada"],
  ["possession", "Posse mais valorizada"],
  ["family", "Origem familiar"],
  ["childhood", "Infância"],
  ["crisis", "Crise na família"],
  ["goal", "Objetivo de vida"],
];

export function relationsOf(lp: Partial<Lifepath>): [label: string, items: string[]][] {
  const all: [string, string[]][] = [["Amigos", lp.friends ?? []], ["Inimigos", (lp.enemies ?? []).map(describeEnemy)], ["Amores trágicos", lp.loves ?? []]];
  return all.filter(([, items]) => items.length > 0);
}
