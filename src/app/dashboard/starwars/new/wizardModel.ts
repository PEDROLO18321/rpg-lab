// Escolhas da Forja de Além da Fronteira: o que falta em cada etapa e a ficha que elas formam.

import { attrPointsRemaining, type AttrKey, type Path, type SkillGrade, type StarWarsAttrs } from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { computeVitals, effectivePlanetSkill, finalAttrs, planetSkillNeedsChoice, trainedSkillCount } from "@/lib/starwars/creation";
import { getClassAbilities } from "@/lib/starwars/powers/registry";
import type { SheetPart } from "../_ficha/StarWarsSheet";
import type { SheetState } from "../_ficha/state";

export type HumanChoice = { plus2: AttrKey[]; plus1: AttrKey[]; minus1: AttrKey[] };

/** Nomes iguais aos da API de criação. */
export interface WizardData {
  charName: string;
  speciesId: string;
  humanChoice: HumanChoice;
  planetId: string;
  planetSkillChoice: string;
  pathId: Path | "";
  classId: string;
  /** Habilidade de nível 1, quando a classe oferece mais de uma. */
  classAbilityChoice: string;
  attrBases: StarWarsAttrs;
  /** Perícias que viram Iniciante. */
  skillChoices: string[];
  desc: Record<string, string>;
}

export interface StepProps { data: WizardData; onChange: (p: Partial<WizardData>) => void }

export const NO_HUMAN_CHOICE: HumanChoice = { plus2: [], plus1: [], minus1: [] };

export const INITIAL: WizardData = {
  charName: "", speciesId: "", humanChoice: NO_HUMAN_CHOICE, planetId: "", planetSkillChoice: "", pathId: "", classId: "", classAbilityChoice: "",
  attrBases: { agi: 0, int: 0, forca: 0, vig: 0, pre: 0, sen: 0 }, skillChoices: [], desc: {},
};

export const attrsOf = (d: WizardData) => finalAttrs(d.attrBases, d.speciesId, d.humanChoice);
export const skillQuota = (d: WizardData) => trainedSkillCount(d.classId, attrsOf(d).int);

/** Perícias que já vêm no grau Iniciante, sem gastar a cota. */
export function freeSkills(d: WizardData): { species: string[]; planet: string | null } {
  return { species: SPECIES_BY_ID[d.speciesId]?.initialSkills ?? [], planet: effectivePlanetSkill(d.planetId, d.planetSkillChoice) };
}

/** Trocar espécie, planeta, classe ou Inteligência pode deixar marcada uma perícia que virou grátis ou passou da cota. */
export function tidySkills(d: WizardData): WizardData {
  const free = freeSkills(d);
  const kept = d.skillChoices.filter((id) => id !== free.planet && !free.species.includes(id)).slice(0, skillQuota(d));
  return kept.length === d.skillChoices.length ? d : { ...d, skillChoices: kept };
}

/**
 * O que ainda falta na etapa (vai na barra de baixo) ou null quando dá para seguir.
 * É a regra de avanço: o botão só libera com null.
 */
export function missing(id: SheetPart | "review", d: WizardData): string | null {
  switch (id) {
    case "species": {
      const species = SPECIES_BY_ID[d.speciesId];
      if (!species) return "escolher uma espécie";
      const free = species.attrFreeChoice;
      if (free && (["plus2", "plus1", "minus1"] as const).some((k) => d.humanChoice[k].length !== free[k])) return "repartir os atributos livres";
      return d.charName.trim() ? null : "batizar o personagem";
    }
    case "planet":
      if (!d.planetId) return "escolher um planeta";
      return planetSkillNeedsChoice(d.planetId) && !d.planetSkillChoice ? "decidir onde cai o +5" : null;
    case "class":
      if (!CLASS_BY_ID[d.classId]) return "escolher uma classe";
      return getClassAbilities(d.classId).filter((a) => a.level === 1).length > 1 && !d.classAbilityChoice ? "escolher a habilidade inicial" : null;
    case "attrs": return attrPointsRemaining(d.attrBases) === 0 ? null : "gastar todos os pontos de atributo";
    case "skills": return d.skillChoices.length === skillQuota(d) ? null : "completar a cota de perícias";
    case "path": return d.pathId ? null : "escolher um Caminho";
    default: return null;
  }
}

/** A ficha que as escolhas formam até aqui, igual à que o servidor vai gravar. */
export function draftSheet(d: WizardData): SheetState {
  const attrs = attrsOf(d);
  const v = computeVitals(d.classId, d.speciesId, attrs.vig, attrs.sen, attrs.pre);
  const free = freeSkills(d);
  const trained = [...free.species, ...(free.planet ? [free.planet] : []), ...d.skillChoices];
  const firsts = getClassAbilities(d.classId).filter((a) => a.level === 1);
  const first = firsts.length === 1 ? firsts[0] : firsts.find((a) => a.name === d.classAbilityChoice);
  return {
    ...attrs,
    name: d.charName.trim(), portraitUrl: null,
    species: d.speciesId || null, planet: d.planetId || null, planetSkillChoice: d.planetSkillChoice || null, path: d.pathId || null,
    classes: d.classId ? { [d.classId]: 1 } : {}, level: 1, xp: 0,
    pvClassSum: v.pvMax, pvLevelGain: 0, pvMax: v.pvMax, pvCurrent: v.pvMax, pvTemp: 0,
    peMax: v.peMax, peCurrent: v.peMax, peTemp: 0, ppMax: v.ppMax, ppCurrent: v.ppMax, ppTemp: 0,
    sabreForm: null,
    skills: Object.fromEntries(trained.map((id): [string, SkillGrade] => [id, "iniciante"])),
    classPowers: d.classId ? [{ level: 1, name: first?.name ?? "", classId: d.classId }] : [],
    generalPowers: [], unlockedProphecies: [], equipment: [], conditions: [],
    background: d.desc, notes: "",
  };
}
