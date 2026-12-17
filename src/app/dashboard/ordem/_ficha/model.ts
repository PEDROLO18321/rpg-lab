// O que a ficha do agente mostra, pronto para o papel. Vem do personagem salvo
// (SheetClient) ou das escolhas da Forja (draftSheet); as contas são as mesmas.

import type { Trait } from "@/components/ficha/paper";
import {
  BASE_MOVEMENT, CLASS_BY_ID, SKILL_BY_ID, TRAIN_BONUS, computeDefense, computeVitals, peLimit, patenteForPP,
  type AttrKey, type ClassId, type OrdemAttrs, type Patente, type Skill, type TrainDegree,
} from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { CLASS_POWERS, getUnlockedAbilities, PARANORMAL_POWER_BY_ID, TRAIL_BY_ID } from "@/lib/ordem/abilities";
import type { OrdemProgression } from "@/lib/ordem/leveling";
import {
  GENERAL_BY_ID, loadStatus, OVERLOAD_DEFENSE_PENALTY, OVERLOAD_MOVE_PENALTY, PROTECTION_BY_ID, WEAPON_BY_ID,
  type LoadStatus, type Weapon,
} from "@/lib/ordem/items";
import {
  ACCESSORY_CURSE_BY_ID, ACCESSORY_MOD_BY_ID, accessorySpaceDelta, configuredCategory, effectiveCrit, isAccessory,
  PROTECTION_CURSE_BY_ID, PROTECTION_MOD_BY_ID, protectionSpaceDelta, WEAPON_CURSE_BY_ID, WEAPON_MOD_BY_ID,
  weaponDamage, weaponEffectSummary, weaponSpaceDelta, type ConfiguredItem, type WeaponDamage,
} from "@/lib/ordem/modifications";
import { buildTrainedSkills, type OrdemWizardData } from "@/lib/ordem/creation";
import type { StoryKey } from "./state";

export const STORY_FIELDS: [StoryKey, string][] = [
  ["appearance", "Aparência"], ["personality", "Personalidade"], ["history", "História"], ["objective", "Objetivo"],
];
export const roman = (n: number) => ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"][n] ?? String(n);

/** Equipamento do agente, separado como as regras o tratam. */
export interface Kit { weapons: ConfiguredItem[]; protections: ConfiguredItem[]; generals: ConfiguredItem[] }

export interface OrdemModel {
  name: string; portraitUrl?: string | null;
  origin: string; className: string; trail: string;
  nex: number; peTurn: number; affinity: string;
  attrs: OrdemAttrs;
  pv: string; pe: string; san: string;
  defense: number; armor: number; move: number;
  proficiencies: string[];
  skills: Record<string, TrainDegree>;
  skillAttr: Record<string, AttrKey>;
  kit: Kit; load: LoadStatus;
  traits: { label: string; items: Trait[] }[];
  rituals: string[];
  prestige: number; patente: Patente;
  state: [string, string[]][];
  story: [string, string][];
}

/* ── Itens ─────────────────────────────────────────────────────────────── */

export interface GearLine { id: string; kind: keyof Kit; name: string; category: number; spaces: number; extras: string[]; text: string }

/** Uma linha por item do inventário, com categoria e espaços já ajustados. */
export function gearLines(kit: Kit): GearLine[] {
  const names = (c: ConfiguredItem, mods: Record<string, { name: string }>, curses: Record<string, { name: string }>) =>
    [...c.mods.map((id) => mods[id]?.name), ...c.curses.map((id) => curses[id]?.name)].filter((n): n is string => !!n);
  return [
    ...kit.weapons.flatMap((c) => {
      const w = WEAPON_BY_ID[c.id];
      return w ? [{ id: c.id, kind: "weapons" as const, name: w.name, category: configuredCategory(w.category, c), spaces: Math.max(0, w.spaces + weaponSpaceDelta(c.mods)), extras: names(c, WEAPON_MOD_BY_ID, WEAPON_CURSE_BY_ID), text: "" }] : [];
    }),
    ...kit.protections.flatMap((c) => {
      const p = PROTECTION_BY_ID[c.id];
      return p ? [{ id: c.id, kind: "protections" as const, name: p.name, category: configuredCategory(p.category, c), spaces: Math.max(0, p.spaces + protectionSpaceDelta(c.mods)), extras: names(c, PROTECTION_MOD_BY_ID, PROTECTION_CURSE_BY_ID), text: [`Defesa +${defenseOf(c)}`, p.note].filter(Boolean).join(". ") }] : [];
    }),
    ...kit.generals.flatMap((c) => {
      const g = GENERAL_BY_ID[c.id];
      return g ? [{ id: c.id, kind: "generals" as const, name: g.name, category: configuredCategory(g.category, c), spaces: Math.max(0, g.spaces + (isAccessory(g) ? accessorySpaceDelta(c.mods) : 0)), extras: names(c, ACCESSORY_MOD_BY_ID, ACCESSORY_CURSE_BY_ID), text: g.desc }] : [];
    }),
  ];
}

/** Defesa de uma proteção; a modificação Reforçada soma 2. */
function defenseOf(c: ConfiguredItem): number {
  return (PROTECTION_BY_ID[c.id]?.defense ?? 0) + (c.mods.includes("reforcada") ? 2 : 0);
}

/** Vale a melhor proteção de corpo, e o escudo soma por cima. */
export function armorOf(protections: ConfiguredItem[]): number {
  const body = protections.filter((c) => c.id !== "escudo").map(defenseOf);
  const shield = protections.filter((c) => c.id === "escudo").map(defenseOf);
  return Math.max(0, ...body) + shield.reduce((a, b) => a + b, 0);
}

export function loadOf(kit: Kit, forca: number): LoadStatus {
  const bonus = kit.generals.reduce((a, c) => a + (GENERAL_BY_ID[c.id]?.capacityBonus ?? 0), 0);
  return loadStatus(gearLines(kit).reduce((a, g) => a + g.spaces, 0), forca, bonus);
}

/** Defesa e deslocamento com proteção e sobrecarga na conta. */
export function fieldStats(base: { defense: number; movement: number }, kit: Kit, load: LoadStatus) {
  const armor = armorOf(kit.protections);
  return {
    armor,
    defense: base.defense + armor - (load.overloaded ? OVERLOAD_DEFENSE_PENALTY : 0),
    move: Math.max(0, base.movement - (load.overloaded ? OVERLOAD_MOVE_PENALTY : 0)),
  };
}

/* ── Testes ────────────────────────────────────────────────────────────── */

export interface SkillTest { attr: AttrKey; dice: number; degree: TrainDegree; train: number; other: number; bonus: number; blocked: boolean }

type TestSource = Pick<OrdemModel, "attrs" | "skills" | "skillAttr" | "kit" | "load">;

/** Dados, treino e penalidade de carga de uma perícia. */
export function skillTest(m: TestSource, s: Skill): SkillTest {
  const attr = m.skillAttr[s.id] ?? s.attr;
  const degree = m.skills[s.id] ?? "destreinado";
  const train = TRAIN_BONUS[degree];
  const heavy = m.kit.protections.some((c) => c.id === "pesada");
  const other = s.carga ? -((m.load.overloaded ? 5 : 0) + (heavy ? 5 : 0)) : 0;
  return { attr, dice: m.attrs[attr], degree, train, other, bonus: train + other, blocked: s.trainedOnly && degree === "destreinado" };
}

/** Atributo 0 rola dois dados e fica com o pior (↓). */
export const diceText = (attr: number) => (attr > 0 ? `${attr}d20` : "2d20↓");
export const signed = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n)}`;
export const testText = (dice: number, bonus: number) => `${diceText(dice)}${bonus ? signed(bonus) : ""}`;

export interface AttackLine { key: string; item: ConfiguredItem; w: Weapon; skill: Skill; test: SkillTest; bonus: number; damage: WeaponDamage; crit: string; notes: string[] }

/** Luta no corpo a corpo, Pontaria no resto, já com as modificações da arma. */
export function attackLines(m: TestSource): AttackLine[] {
  return m.kit.weapons.flatMap((item, i) => {
    const w = WEAPON_BY_ID[item.id];
    if (!w) return [];
    const skill = SKILL_BY_ID[w.kind === "corpo" ? "luta" : "pontaria"];
    const test = skillTest(m, skill);
    const eff = weaponEffectSummary(w, item.mods, item.curses);
    return [{
      key: `${item.id}-${i}`, item, w, skill, test, bonus: test.bonus + eff.attackBonus,
      damage: weaponDamage(w, item.mods, item.curses), crit: effectiveCrit(w.crit, eff.threatBonus, eff.critMultBonus), notes: eff.notes,
    }];
  });
}

/* ── Habilidades ───────────────────────────────────────────────────────── */

export function traitGroups(originId: string | null, classId: ClassId | null, nex: number, prog: Pick<OrdemProgression, "trailId" | "classPowers" | "paranormalPowers">) {
  const origin = originId ? ORIGIN_BY_ID[originId] : undefined;
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const trail = prog.trailId ? TRAIL_BY_ID[prog.trailId] : undefined;
  const groups: OrdemModel["traits"] = [
    { label: `Origem: ${origin?.name ?? ""}`, items: origin ? [{ name: origin.powerName, text: origin.powerDesc }] : [] },
    { label: `Classe: ${cls?.name ?? ""}`, items: classId ? getUnlockedAbilities(classId, nex).map((a) => ({ name: `NEX ${a.nex}%`, text: a.description })) : [] },
    { label: `Trilha: ${trail?.name ?? ""}`, items: (trail?.powers ?? []).filter((p) => p.nex <= nex).map((p) => ({ name: `${p.name} (NEX ${p.nex}%)`, text: p.description })) },
    { label: "Poderes de classe", items: prog.classPowers.flatMap((id) => CLASS_POWERS.filter((p) => p.id === id).map((p) => ({ name: p.name, text: p.description }))) },
    { label: "Poderes paranormais", items: prog.paranormalPowers.flatMap((id) => { const p = PARANORMAL_POWER_BY_ID[id]; return p ? [{ name: p.name, text: p.description }] : []; }) },
  ];
  return groups.filter((g) => g.items.length > 0);
}

export const storyOf = (bg: Partial<Record<StoryKey, string>>): [string, string][] =>
  STORY_FIELDS.flatMap(([k, label]): [string, string][] => (bg[k]?.trim() ? [[label, bg[k]!.trim()]] : []));

/* ── Forja ─────────────────────────────────────────────────────────────── */

export function draftSheet(data: OrdemWizardData): OrdemModel {
  const nex = 5;
  const classId = data.classId || null;
  const kit: Kit = { weapons: data.weapons, protections: data.protections, generals: data.generalItems };
  const load = loadOf(kit, data.attrs.for);
  const v = classId ? computeVitals(classId, nex, data.attrs.vig, data.attrs.pre, data.originId) : null;
  return {
    name: data.name.trim(),
    origin: ORIGIN_BY_ID[data.originId]?.name ?? "",
    className: classId ? CLASS_BY_ID[classId].name : "",
    trail: "", affinity: "",
    nex, peTurn: peLimit(nex),
    attrs: data.attrs,
    pv: v ? String(v.pvMax) : "", pe: v ? String(v.peMax) : "", san: v ? String(v.sanMax) : "",
    ...fieldStats({ defense: computeDefense(data.attrs.agi), movement: BASE_MOVEMENT }, kit, load),
    proficiencies: classId ? CLASS_BY_ID[classId].proficiencies : [],
    skills: buildTrainedSkills(data),
    skillAttr: {},
    kit, load,
    traits: traitGroups(data.originId || null, classId, nex, { trailId: null, classPowers: [], paranormalPowers: data.paranormalPowerId ? [data.paranormalPowerId] : [] }),
    rituals: classId === "ocultista" ? data.startingRituals : [],
    prestige: 0, patente: patenteForPP(0),
    state: [],
    story: storyOf(data.background),
  };
}
