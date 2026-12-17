// Contas e textos da ficha de Além da Fronteira, usados pelo papel, pelo Jogar e pelo Editar.

import { ATTR_ABBR, SKILL_GRADE_BONUS, SKILL_GRADE_LABEL, type AttrKey, type SkillGrade, type StarWarsAttrs } from "@/lib/starwars/data";
import { SKILL_BY_ID, SKILLS, type Skill } from "@/lib/starwars/skills";
import { attributeDicePool, planetSkillBonus } from "@/lib/starwars/creation";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { getAbilitiesGroupedByLevel, getAvailableAbilities, getAvailableMilestones } from "@/lib/starwars/powers/registry";
import type { ClassAbility, ClassMilestone } from "@/lib/starwars/powers/types";
import { POOL_CLASS_IDS } from "@/lib/starwars/leveling";
import { baseDamageValue, damageLevelMultiplier } from "@/lib/starwars/damage";
import { ITEM_BY_ID, type StarWarsItem } from "@/lib/starwars/items";
import type { BagItem, ClassPower, SheetState } from "./state";

export const signed = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n)}`;
export const num = (n: number) => String(n).replace("-", "−");

/** "3d20" fica com o maior; "2d20↓" fica com o menor. */
export function diceText(attr: number): string {
  const pool = attributeDicePool(attr);
  return `${pool.dice}d20${pool.take === "lowest" ? "↓" : ""}`;
}

/* ── História ──────────────────────────────────────────────────────────── */

export const STORY_FIELDS = [
  ["organization", "Organização"], ["appearance", "Aparência"], ["personality", "Personalidade"],
  ["history", "História"], ["objective", "Objetivo"], ["connections", "Conexões"],
] as const;

export const FRONTIER_QUESTIONS = [
  ["q_motivo", "O que o levou a seguir esse caminho?"],
  ["q_objetivo_vida", "Qual o maior objetivo da sua vida? Pelo que faria de tudo para conseguir ele?"],
  ["q_medo", "O que mais teme? O que faria para proteger quem ama ou para se proteger?"],
  ["q_alguem_importante", "Existe alguém importante em sua vida? Ou só você?"],
  ["q_valor_vida", "Sua vida é mais importante que qualquer outra vida?"],
  ["q_marco", "Qual foi o acontecimento que mais marcou sua história?"],
] as const;

const filled = (fields: readonly (readonly [string, string])[], bg: Record<string, string>) =>
  fields.map(([k, label]): [string, string] => [label, bg[k] ?? ""]).filter(([, t]) => t.trim());
export const storyOf = (s: SheetState) => filled(STORY_FIELDS, s.background);
export const frontierOf = (s: SheetState) => filled(FRONTIER_QUESTIONS, s.background);

/* ── Perícias ──────────────────────────────────────────────────────────── */

export interface SkillTest { skill: Skill; grade: SkillGrade; gradeLabel: string; planet: number; total: number }

export function skillTest(s: Pick<SheetState, "skills" | "planet" | "planetSkillChoice">, id: string): SkillTest {
  const grade = s.skills[id] ?? "inexperiente";
  const planet = planetSkillBonus(s.planet, s.planetSkillChoice, id);
  return { skill: SKILL_BY_ID[id], grade, gradeLabel: SKILL_GRADE_LABEL[grade], planet, total: SKILL_GRADE_BONUS[grade] + planet };
}
export const skillTests = (s: SheetState) => SKILLS.map((k) => skillTest(s, k.id));

export const bestAttr = (attrs: StarWarsAttrs, options: AttrKey[]): AttrKey =>
  options.reduce((best, k) => (attrs[k] > attrs[best] ? k : best), options[0]);

/* ── Habilidades de classe ─────────────────────────────────────────────── */

export type Ability = ClassAbility | ClassMilestone;

/**
 * Habilidades realmente aprendidas: quando um nível de classe oferece mais de uma
 * opção, só a registrada em classPowers (criação ou subida de nível). Fichas
 * antigas sem registro mostram todas, para não esconder informação.
 */
function learnedAbilities(classId: string, lvl: number, classPowers: ClassPower[]): ClassAbility[] {
  // Classes de Pool: `classPowers[].level` é o nível do PERSONAGEM no momento da escolha, não o
  // da habilidade, então casa só por nome, contra tudo que já abriu.
  if (POOL_CLASS_IDS.has(classId)) {
    const picked = new Set(classPowers.filter((p) => p.classId === classId).map((p) => p.name));
    return getAvailableAbilities(classId, lvl).filter((a) => picked.has(a.name));
  }
  return getAbilitiesGroupedByLevel(classId, lvl).flatMap(({ level, abilities }) => {
    if (abilities.length === 1) return abilities;
    const chosen = classPowers.find((p) => p.classId === classId && p.level === level);
    const match = chosen && abilities.find((a) => a.name === chosen.name);
    return match ? [match] : abilities;
  });
}

export interface AbilityGroup { classId: string; label: string; items: Ability[] }

export const abilityGroups = (s: Pick<SheetState, "classes" | "classPowers">): AbilityGroup[] =>
  Object.entries(s.classes).map(([classId, lvl]) => ({
    classId,
    label: `${CLASS_BY_ID[classId]?.name ?? classId} ${lvl}`,
    items: [...learnedAbilities(classId, lvl, s.classPowers), ...getAvailableMilestones(classId, lvl)],
  }));

export const classLine = (s: Pick<SheetState, "classes">) =>
  Object.entries(s.classes).map(([id, lvl]) => `${CLASS_BY_ID[id]?.name ?? id} ${lvl}`).join(" / ");

/** Forma de Sabre: mesma conta do golpe comum, com o resultado dobrado. */
export const isSabreForm = (a: Ability) => a.weaponDamage === "sabre" && !!a.formTag;

/** "×1,4": quanto o nível multiplica o dano base. */
export const damageFactor = (level: number) => `×${damageLevelMultiplier(level).toFixed(1).replace(".", ",")}`;
/** Só quem tem valor numérico escala com o nível. */
export const damageText = (base: string, level: number) => (baseDamageValue(base) === null ? base : `${base} ${damageFactor(level)}`);

/** Custo e efeito numa linha: "2 PE · Dano 2d6 ×1,4". */
export function abilityFacts(a: Ability, level: number): string {
  return [
    `${a.peCost} PE`,
    a.weaponDamage === "sabre" && `6d6 × atributo ${damageFactor(level)} + Sabres de Luz${isSabreForm(a) ? ", em dobro" : ""}`,
    a.damageDice && `${a.heal ? "Cura" : a.healOrDamage ? "Cura ou dano" : "Dano"} ${damageText(a.damageDice, level)}`,
    a.dt !== undefined && `${a.skillId ? `${SKILL_BY_ID[a.skillId]?.name}, ` : ""}DT ${a.dt}`,
  ].filter(Boolean).join(" · ");
}

/* ── Equipamento ───────────────────────────────────────────────────────── */

export interface WeaponLine { entry: BagItem; item: StarWarsItem; attr: AttrKey; attrLabel: string; bonus: number; damage: string }

/** Armas equipadas: o teste de acerto e o dano no nível atual. */
export function weaponLines(s: SheetState): WeaponLine[] {
  return s.equipment.flatMap((entry) => {
    const item = entry.equipped && entry.itemId ? ITEM_BY_ID[entry.itemId] : undefined;
    if (!item?.damage) return [];
    const attr = item.testAttr === "misto" ? bestAttr(s, ["agi", "forca", "sen"]) : item.testAttr ?? "agi";
    return [{ entry, item, attr, attrLabel: ATTR_ABBR[attr], bonus: item.skill ? skillTest(s, item.skill).total : 0, damage: damageText(item.damage, s.level) }];
  });
}

/** O que o item faz, para a linha da mochila. */
export function itemNote(item: StarWarsItem): string {
  return [
    item.damage && `Dano ${item.damage}${item.damageType ? ` (${item.damageType.toLowerCase()})` : ""}`,
    item.range && `alcance ${item.range.toLowerCase()}`,
    item.defenseBonus !== undefined && `Defesa +${item.defenseBonus}${item.agiPenalty ? `, AGI ${num(item.agiPenalty)}` : ""}`,
  ].filter(Boolean).join(" · ");
}
