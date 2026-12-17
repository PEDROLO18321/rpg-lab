// ─── lógica de criação de personagem (nível 1) ───────────
// Funções puras usadas pelo assistente, pelo "Crie Para Mim" e pelo POST do
// servidor. Atributos são VALOR DIRETO (sem modificador): o número é o bônus.

import {
  ATTR_KEYS, POINT_BUY_TOTAL, POINT_BUY_MIN, POINT_BUY_MAX, ROLL_TO_ATTR,
  SKILL_BY_ID, pointBuyCost, isPointBuyValid, rollSetValid,
  type AttrKey, type TormentaAttrs, type MagicSchool,
} from "./data";
import { CLASS_BY_ID, pvMax, pmMax } from "./classes";
import { ORIGIN_BY_ID, type Origin } from "./origins";
import { RACE_BY_ID, applyRaceAttrs, validateRaceChoices, getRaceTraits, type Race, type RaceChoices } from "./races";
import { GOD_BY_ID, GRANTED_POWERS, podeSerDevoto, poderesConcedidosIniciais } from "./gods";
import { MAGIC_SCHOOLS, SPELL_BY_ID, CLASS_SPELL_ACCESS, maxSpellCircle, spellsBy, type Spell } from "./spells";
import { GENERAL_POWERS, POWER_BY_ID, type Power } from "./powers/registry";
import { slug } from "./powers/types";
import type { ChosenPower } from "./leveling";

export const ZERO_ATTRS: TormentaAttrs = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };

// ── Atributos ─────────────────────────────────────────────────────────────────

export type AttrMethod = "pontos" | "rolagem";

export function attrPointsRemaining(attrs: TormentaAttrs): number {
  return POINT_BUY_TOTAL - pointBuyCost(attrs);
}

/** Compra por pontos válida: cada valor entre −1 e 4 e custo total ≤ 10. */
export function attrsValid(attrs: TormentaAttrs): boolean {
  return ATTR_KEYS.every((k) => Number.isInteger(attrs[k]) && attrs[k] >= POINT_BUY_MIN && attrs[k] <= POINT_BUY_MAX)
    && isPointBuyValid(attrs);
}

const ROLL_MIN = Math.min(...ROLL_TO_ATTR.map((r) => r.attr));
const ROLL_MAX = Math.max(...ROLL_TO_ATTR.map((r) => r.attr));

/**
 * Rolagem: cada valor na faixa da tabela e soma ≥ 6. O servidor não tem como
 * provar que os dados foram rolados de verdade — só confere se o resultado é
 * possível.
 */
export function rolledAttrsValid(attrs: TormentaAttrs): boolean {
  const vals = ATTR_KEYS.map((k) => attrs[k]);
  return vals.every((v) => Number.isInteger(v) && v >= ROLL_MIN && v <= ROLL_MAX) && rollSetValid(vals);
}

// ── Raça ──────────────────────────────────────────────────────────────────────

export interface RaceSelection {
  raceVariantId?: string | null;
  racialAttrChoices?: AttrKey[];
  raceOption?: number | null;
  raceSize?: string | null;
  /** Escolhas dentro de habilidades com opções (ex.: Fonte de Energia do Golem): nome da habilidade → nomes escolhidos. */
  raceTraitPicks?: Record<string, string[]>;
}

export function toRaceChoices(sel: RaceSelection): RaceChoices {
  return {
    variantId: sel.raceVariantId || undefined,
    picks: sel.racialAttrChoices ?? [],
    option: sel.raceOption ?? undefined,
    size: (sel.raceSize || undefined) as RaceChoices["size"],
  };
}

/** Habilidades raciais com escolha interna (pick N entre options). */
export function raceTraitChoices(race: Race, variantId?: string | null) {
  return getRaceTraits(race, variantId).filter((t) => t.options && t.options.length > 0 && (t.pick ?? 0) > 0);
}

export function validateRaceSelection(race: Race, sel: RaceSelection): string[] {
  const errs = validateRaceChoices(race, toRaceChoices(sel));
  if (race.sizeOptions && !sel.raceSize) errs.push("Escolha o tamanho.");
  if (race.attrChoiceAlternatives && sel.raceOption != null && !race.attrChoiceAlternatives[sel.raceOption]) errs.push("Opção de atributos inválida.");
  for (const t of raceTraitChoices(race, sel.raceVariantId)) {
    const picks = sel.raceTraitPicks?.[t.name] ?? [];
    const valid = new Set(t.options!.map((o) => o.name));
    if (picks.length !== t.pick || new Set(picks).size !== picks.length || picks.some((p) => !valid.has(p))) {
      errs.push(`${t.name}: escolha ${t.pick}.`);
    }
  }
  return errs;
}

/** Atributos finais = base (compra/rolagem) + raça (fixo, variante, tamanho, escolhas). */
export function finalAttrsFor(base: TormentaAttrs, raceId: string | undefined, sel: RaceSelection): TormentaAttrs {
  const race = raceId ? RACE_BY_ID[raceId] : undefined;
  return race ? applyRaceAttrs(base, race, toRaceChoices(sel)) : { ...base };
}

// ── Origem: 2 benefícios entre perícias e poderes ────────────────────────────

export const ORIGIN_UNIQUE_PREFIX = "origem-";

export interface OriginPowerOption { id: string; name: string; description: string; unique?: boolean }

/** Poderes da lista de benefícios da origem (gerais pelo nome + o poder único). */
export function originPowerOptions(origin: Origin): OriginPowerOption[] {
  const out: OriginPowerOption[] = [];
  for (const name of origin.powers) {
    const p = POWER_BY_ID[slug(name)] ?? GENERAL_POWERS.find((g) => g.name === name);
    out.push({ id: p?.id ?? slug(name), name, description: p?.description ?? "" });
  }
  out.push({ id: ORIGIN_UNIQUE_PREFIX + origin.id, name: origin.uniquePower.name, description: origin.uniquePower.description, unique: true });
  return out;
}

/** Poderes "à escolha" que algumas origens oferecem (qualquer poder de combate / da Tormenta). */
export function originOpenPowers(origin: Origin): Power[] {
  return GENERAL_POWERS.filter((p) =>
    (origin.anyCombatPower && p.category === "combate") || (origin.anyTormentaPower && p.category === "tormenta"));
}

export function isOriginPowerAllowed(origin: Origin, id: string): boolean {
  return originPowerOptions(origin).some((o) => o.id === id) || originOpenPowers(origin).some((p) => p.id === id);
}

// ── Perícias ──────────────────────────────────────────────────────────────────

export interface SkillPlan {
  classFixed: string[];
  classChoiceCount: number;
  originFixed: string[];
  originChoiceCount: number;
  originPool: string[];
  intBonusPicks: number;  // perícias extras livres = Inteligência (valor, mín. 0)
}

export function resolveClassFixedSkills(classId: string, fixedChoices: Record<string, string>): string[] {
  const cls = CLASS_BY_ID[classId];
  if (!cls) return [];
  return cls.skillsFixed
    .map((f) => (f.includes("|") ? fixedChoices[f] : f))
    .filter((id): id is string => !!id);
}

export function buildSkillPlan(classId: string, originId: string, intValue: number): SkillPlan {
  const cls = CLASS_BY_ID[classId];
  const origin = ORIGIN_BY_ID[originId];
  return {
    classFixed: cls ? cls.skillsFixed.filter((f) => !f.includes("|")) : [],
    classChoiceCount: cls?.skillChoiceCount ?? 0,
    originFixed: [],
    originChoiceCount: origin?.chooseCount ?? 0,
    originPool: origin?.skillPool ?? [],
    intBonusPicks: Math.max(0, intValue),
  };
}

// ── Vitais ────────────────────────────────────────────────────────────────────

export interface TormentaVitals { pvMax: number; pmMax: number }

/** PV/PM de 1º nível. `con` e `keyAttr` são VALORES de atributo. */
export function computeVitals(classId: string, con: number, keyAttr: number): TormentaVitals {
  if (!CLASS_BY_ID[classId]) return { pvMax: 1, pmMax: 0 };
  return { pvMax: pvMax(classId, 1, con), pmMax: pmMax(classId, 1, keyAttr) };
}

// Atributo somado aos PM: atributo-chave de conjuração, ou Carisma para o
// Paladino ("Abençoado": + Carisma no 1º nível).
export function resolveKeyAttribute(classId: string, pathId?: string | null): AttrKey | null {
  const cls = CLASS_BY_ID[classId];
  if (cls?.spellcasting?.keyAttribute) return cls.spellcasting.keyAttribute;
  if (classId === "arcanista") {
    const path = cls?.paths?.find((p) => p.id === pathId);
    return path?.keyAttribute ?? null;
  }
  if (classId === "paladino") return "car";
  return null;
}

// ── Magias ────────────────────────────────────────────────────────────────────

/** Quantas magias o personagem conhece no 1º nível (Mago: +1). */
export function startingSpellCount(classId: string, pathId?: string | null): number {
  const cls = CLASS_BY_ID[classId];
  if (!cls?.spellcasting) return 0;
  const extra = cls.paths?.find((p) => p.id === pathId)?.extraStartingSpells ?? 0;
  return cls.spellcasting.startingSpells + extra;
}

/** Magias que podem ser escolhidas no 1º nível (tradição ∩ escolas ∩ círculo permitido). */
export function availableStartingSpells(classId: string, schools: string[]): Spell[] {
  const acc = CLASS_SPELL_ACCESS[classId];
  if (!acc) return [];
  if (acc.escolasEscolhidas > 0 && schools.length < acc.escolasEscolhidas) return [];
  return spellsBy({
    tradicao: acc.tradicao,
    escolas: acc.escolasEscolhidas > 0 ? (schools as MagicSchool[]) : undefined,
    circuloMax: maxSpellCircle(classId, 1),
  });
}

// ── Deus ──────────────────────────────────────────────────────────────────────

/** Nº de poderes concedidos a escolher no 1º nível (0 sem deus). */
export function grantedPowerCount(classId: string, godId: string | null | undefined): number {
  return poderesConcedidosIniciais(classId, !!godId);
}

// ── Validação completa (servidor) ─────────────────────────────────────────────

export interface TormentaCreationInput extends RaceSelection {
  charName?: string;
  raceId?: string;
  classId?: string;
  pathId?: string | null;
  schoolsChosen?: string[];
  godId?: string | null;
  grantedPowerChoices?: string[];
  originId?: string | null;
  originSkillChoices?: string[];
  originPowerChoices?: string[];
  classSkillChoices?: string[];
  classFixedChoice?: Record<string, string>;
  intBonusSkillChoices?: string[];
  attrMethod?: AttrMethod;
  attrBases?: Partial<TormentaAttrs>;
  selectedSpells?: string[];
  weaponId?: string | null;
  armorId?: string | null;
  shieldId?: string | null;
}

export interface ResolvedCreation {
  race: Race;
  finalAttrs: TormentaAttrs;
  trainedSkills: string[];
  powers: ChosenPower[];
  spells: string[];
  vitals: TormentaVitals;
}

const asArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

function toChosen(p: { id: string; name: string; description: string; prerequisite?: string }, category: ChosenPower["category"], fixed?: boolean): ChosenPower {
  return { level: 1, id: p.id, name: p.name, category, description: p.description, prerequisite: p.prerequisite, ...(fixed ? { fixed } : {}) };
}

/** Valida tudo o que o cliente mandou. Devolve erros (vazio = ok) e, se ok, os dados resolvidos. */
export function validateCreation(input: TormentaCreationInput): { errors: string[]; resolved?: ResolvedCreation } {
  const errors: string[] = [];
  const race = input.raceId ? RACE_BY_ID[input.raceId] : undefined;
  const cls = input.classId ? CLASS_BY_ID[input.classId] : undefined;
  if (!input.charName?.trim()) errors.push("Nome obrigatório.");
  if (!race || race.retired) errors.push("Raça inválida.");
  if (!cls || cls.retired) errors.push("Classe inválida.");
  if (!race || !cls || race.retired || cls.retired) return { errors };

  // Atributos
  const base = { ...ZERO_ATTRS };
  for (const k of ATTR_KEYS) {
    const v = input.attrBases?.[k];
    base[k] = typeof v === "number" ? v : NaN;
  }
  const method: AttrMethod = input.attrMethod === "rolagem" ? "rolagem" : "pontos";
  if (method === "pontos" && !attrsValid(base)) errors.push(`Atributos: cada valor de ${POINT_BUY_MIN} a ${POINT_BUY_MAX}, custo total até ${POINT_BUY_TOTAL} pontos.`);
  if (method === "rolagem" && !rolledAttrsValid(base)) errors.push("Atributos rolados fora da tabela.");

  // Raça
  errors.push(...validateRaceSelection(race, input));
  const finalAttrs = applyRaceAttrs(base, race, toRaceChoices(input));

  // Classe / caminho / escolas
  if (cls.paths && !cls.paths.some((p) => p.id === input.pathId)) errors.push("Escolha o caminho.");
  const schools = asArr(input.schoolsChosen);
  const nSchools = cls.spellcasting?.schoolChoiceCount ?? 0;
  if (nSchools > 0) {
    if (schools.length !== nSchools || new Set(schools).size !== nSchools || schools.some((s) => !MAGIC_SCHOOLS.includes(s as MagicSchool))) {
      errors.push(`Escolha ${nSchools} escolas de magia.`);
    }
  } else if (schools.length > 0) errors.push("Esta classe não escolhe escolas.");

  // Deus e poderes concedidos
  const powers: ChosenPower[] = [];
  const godId = input.godId || null;
  if (cls.godChoice && !cls.godChoice.allowNone && !godId) errors.push("Esta classe exige uma divindade.");
  const granted = asArr(input.grantedPowerChoices);
  if (godId) {
    const god = GOD_BY_ID[godId];
    if (!god) errors.push("Divindade inválida.");
    else {
      if (!podeSerDevoto(godId, race.id, cls.id)) errors.push(`${race.name} ${cls.name} não pode ser devoto de ${god.name}.`);
      const need = grantedPowerCount(cls.id, godId);
      if (granted.length !== need || new Set(granted).size !== need || granted.some((id) => !god.grantedPowers.includes(id))) {
        errors.push(`Escolha ${need} poder(es) concedido(s) de ${god.name}.`);
      } else {
        for (const id of granted) {
          const p = GRANTED_POWERS[id];
          if (p) powers.push(toChosen(p, "concedido"));
        }
      }
    }
  } else if (granted.length > 0) errors.push("Poderes concedidos exigem uma divindade.");

  // Origem
  const originSkills = asArr(input.originSkillChoices);
  const originPowers = asArr(input.originPowerChoices);
  if (race.noOrigin) {
    if (input.originId || originSkills.length || originPowers.length) errors.push(`${race.name} não tem origem.`);
  } else {
    const origin = input.originId ? ORIGIN_BY_ID[input.originId] : undefined;
    if (!origin) errors.push("Origem inválida.");
    else {
      if (originSkills.length + originPowers.length !== origin.benefitCount) errors.push(`Escolha ${origin.benefitCount} benefícios da origem.`);
      if (originSkills.some((s) => !origin.skillPool.includes(s))) errors.push("Perícia fora da lista da origem.");
      if (new Set(originPowers).size !== originPowers.length || originPowers.some((id) => !isOriginPowerAllowed(origin, id))) errors.push("Poder fora da lista da origem.");
      const opts = originPowerOptions(origin);
      const chosenIds = origin.mestreEscolhe ? [ORIGIN_UNIQUE_PREFIX + origin.id] : originPowers;
      for (const id of chosenIds) {
        const opt = opts.find((o) => o.id === id);
        const p = POWER_BY_ID[id];
        if (opt?.unique) powers.push(toChosen({ id, name: opt.name, description: opt.description }, "destino", origin.mestreEscolhe));
        else if (p) powers.push(toChosen(p, p.category));
        else if (opt) powers.push(toChosen({ id, name: opt.name, description: opt.description }, "destino"));
      }
    }
  }

  // Perícias
  const fixedChoice = input.classFixedChoice ?? {};
  for (const f of cls.skillsFixed.filter((x) => x.includes("|"))) {
    if (!f.split("|").includes(fixedChoice[f])) errors.push("Escolha a perícia fixa da classe.");
  }
  const classFixed = resolveClassFixedSkills(cls.id, fixedChoice);
  const classSkills = asArr(input.classSkillChoices);
  const intSkills = asArr(input.intBonusSkillChoices);
  if (classSkills.length !== cls.skillChoiceCount || classSkills.some((s) => !cls.skillChoices.includes(s))) errors.push(`Escolha ${cls.skillChoiceCount} perícias da classe.`);
  const intPicks = Math.max(0, finalAttrs.int);
  if (intSkills.length !== intPicks || intSkills.some((s) => !SKILL_BY_ID[s])) errors.push(`Escolha ${intPicks} perícia(s) por Inteligência.`);
  const allSkills = [...classFixed, ...classSkills, ...originSkills, ...intSkills];
  if (new Set(allSkills).size !== allSkills.length) errors.push("Perícia repetida.");

  // Magias
  const spells = asArr(input.selectedSpells);
  const needSpells = startingSpellCount(cls.id, input.pathId);
  if (needSpells > 0) {
    const allowed = new Set(availableStartingSpells(cls.id, schools).map((s) => s.id));
    if (spells.length !== needSpells || new Set(spells).size !== needSpells || spells.some((id) => !allowed.has(id) || !SPELL_BY_ID[id])) {
      errors.push(`Escolha ${needSpells} magias permitidas.`);
    }
  } else if (spells.length > 0) errors.push("Esta classe não conhece magias.");

  if (errors.length) return { errors };

  const keyAttr = resolveKeyAttribute(cls.id, input.pathId);
  const vitals = computeVitals(cls.id, finalAttrs.con, keyAttr ? finalAttrs[keyAttr] : 0);
  return { errors, resolved: { race, finalAttrs, trainedSkills: allSkills, powers, spells, vitals } };
}
