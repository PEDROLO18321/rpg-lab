// ─── TORMENTA 20 — geração automática de personagem ("Crie Para Mim") ───────
// Módulo puro (Math.random, sem I/O) usado pelo formulário de geração
// automática. A criação (nível 1) monta o mesmo payload que o wizard manual
// envia para POST /api/tormenta/characters. A progressão de nível reaproveita
// as regras existentes (leveling.ts + powers/registry.ts) e só decide QUAL
// poder/atributo/magia escolher a cada nível — a aplicação em si continua
// sendo feita pelo endpoint HTTP já existente (POST .../levelup), chamado em
// sequência pelo formulário (nenhuma rota nova no servidor é necessária).

import { RACES, activeAttrChoice, type Race } from "./races";
import { CLASSES, CLASS_BY_ID, type TormentaClass } from "./classes";
import { ORIGINS } from "./origins";
import { GODS, GOD_BY_ID, podeSerDevoto } from "./gods";
import {
  ATTR_KEYS, POINT_BUY_COST, POINT_BUY_TOTAL, POINT_BUY_MAX,
  SKILL_BY_ID, type AttrKey, type TormentaAttrs, type MagicSchool,
} from "./data";
import {
  ZERO_ATTRS, resolveClassFixedSkills, resolveKeyAttribute, finalAttrsFor, raceTraitChoices,
  originPowerOptions, grantedPowerCount, availableStartingSpells, startingSpellCount,
} from "./creation";
import { WEAPONS, ARMORS } from "./items";
import { MAGIC_SCHOOLS, spellsBy, CLASS_SPELL_ACCESS } from "./spells";
import { randomTormentaName } from "./names";
import { casterProgressionFor, maxCircleAtLevel, canIncreaseAttribute, type ChosenPower, type LevelUpPlan } from "./leveling";
import { getClassPowers, GENERAL_POWERS, type Power } from "./powers/registry";
import { ATTRIBUTE_INCREASE_POWER } from "./powers/types";
import { unmetRequirements } from "./sheetRules";

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleDistinct<T>(arr: T[], n: number): T[] {
  const pool = [...arr];
  const count = Math.min(Math.max(0, n), pool.length);
  const out: T[] = [];
  for (let i = 0; i < count; i++) {
    const idx = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(idx, 1)[0]);
  }
  return out;
}

// Classes sem conjuração não têm um atributo-chave explícito no modelo de
// dados (só `resolveKeyAttribute`, que cobre conjuradores + Paladino) — o
// resto é atribuído aqui por tema, na mesma linha do restante do sistema.
const NON_CASTER_PRIMARY: Record<string, AttrKey> = {
  barbaro: "for", bucaneiro: "car", cacador: "des", cavaleiro: "for",
  guerreiro: "for", inventor: "int", ladino: "des", lutador: "for", nobre: "car",
};

function primaryAttrFor(classId: string, pathId: string | null): AttrKey {
  return resolveKeyAttribute(classId, pathId) ?? NON_CASTER_PRIMARY[classId] ?? "for";
}

function buildPriorityOrder(primary: AttrKey): AttrKey[] {
  const order: AttrKey[] = [primary];
  if (!order.includes("con")) order.push("con");
  for (const k of ["des", "int", "sab", "car", "for"] as AttrKey[]) {
    if (!order.includes(k)) order.push(k);
  }
  return order;
}

// Distribui os 10 pontos (Tabela 1-1 do JdA, valores 0..4) priorizando o
// atributo-chave, depois Constituição, depois o resto.
function distributeAttrs(priority: AttrKey[]): TormentaAttrs {
  const attrs: TormentaAttrs = { ...ZERO_ATTRS };
  let budget = POINT_BUY_TOTAL;
  const RANK_TARGET = [3, 2, 1, 1, 0, 0];
  const step = (key: AttrKey) => POINT_BUY_COST[attrs[key] + 1] - POINT_BUY_COST[attrs[key]];

  priority.forEach((key, i) => {
    while (attrs[key] < Math.min(RANK_TARGET[i] ?? 0, POINT_BUY_MAX) && step(key) <= budget) {
      budget -= step(key);
      attrs[key]++;
    }
  });

  let progress = true;
  while (budget > 0 && progress) {
    progress = false;
    for (const key of priority) {
      if (attrs[key] >= POINT_BUY_MAX || step(key) > budget) continue;
      budget -= step(key);
      attrs[key]++;
      progress = true;
      if (budget === 0) break;
    }
  }
  return attrs;
}

function pickRaceSetup() {
  const race: Race = pick(RACES);
  const raceVariantId = race.variants && race.variants.length > 0 && !race.variantOptional ? pick(race.variants).id : undefined;
  const raceOption = race.attrChoiceAlternatives ? Math.floor(Math.random() * race.attrChoiceAlternatives.length) : undefined;
  const raceSize = race.sizeOptions ? pick(race.sizeOptions).size : undefined;
  const choice = activeAttrChoice(race, { variantId: raceVariantId, option: raceOption });
  const racialAttrChoices = choice
    ? sampleDistinct(ATTR_KEYS.filter((k) => !(choice.exclude ?? []).includes(k)), choice.count)
    : [];
  const raceTraitPicks: Record<string, string[]> = {};
  for (const t of raceTraitChoices(race, raceVariantId)) {
    raceTraitPicks[t.name] = sampleDistinct(t.options!.map((o) => o.name), t.pick ?? 1);
  }
  return { race, raceVariantId, raceOption, raceSize, racialAttrChoices, raceTraitPicks };
}

function pickClassSetup(cls: TormentaClass, raceId: string) {
  const pathId = cls.paths && cls.paths.length > 0 ? pick(cls.paths).id : undefined;
  const schoolsChosen = cls.spellcasting?.schoolChoiceCount
    ? sampleDistinct(MAGIC_SCHOOLS, cls.spellcasting.schoolChoiceCount)
    : [];

  // Classes divinas sempre têm deus; as demais viram devotas metade das vezes.
  const eligible = GODS.filter((g) => podeSerDevoto(g.id, raceId, cls.id));
  const wantsGod = !!cls.godChoice || Math.random() < 0.5;
  const godId: string | null = wantsGod && eligible.length > 0 ? pick(eligible).id : null;
  const grantedPowerChoices = godId ? sampleDistinct(GOD_BY_ID[godId].grantedPowers, grantedPowerCount(cls.id, godId)) : [];
  return { pathId, schoolsChosen, godId, grantedPowerChoices };
}

function pickClassFixedChoice(cls: TormentaClass): Record<string, string> {
  const choice: Record<string, string> = {};
  for (const f of cls.skillsFixed) {
    if (f.includes("|")) choice[f] = pick(f.split("|"));
  }
  return choice;
}

function pickEquipment(cls: TormentaClass): { weaponId: string; armorId?: string; shieldId?: string } {
  const hasMarcial = cls.proficiencies.includes("Armas marciais");
  const hasPesada = cls.proficiencies.includes("Armaduras pesadas");
  const hasEscudo = cls.proficiencies.includes("Escudos");
  const weaponOptions = WEAPONS.filter((w) => w.category === "simples" || (hasMarcial && w.category === "marcial"));
  const armorOptions = ARMORS.filter((a) => a.category === "leve" || (hasPesada && a.category === "pesada"));
  const shieldOptions = hasEscudo ? ARMORS.filter((a) => a.category === "escudo") : [];

  const weaponId = pick(weaponOptions).id;
  const armorPick = pick<{ id: string } | null>([null, ...armorOptions]);
  const shieldPick = hasEscudo ? pick<{ id: string } | null>([null, ...shieldOptions]) : null;
  return { weaponId, armorId: armorPick?.id, shieldId: shieldPick?.id };
}

export interface AutoGenerateOptions { charName?: string; classId?: string }

/** Monta o payload de criação (nível 1) com todas as escolhas sorteadas. */
export function generateLevel1Build(opts: AutoGenerateOptions = {}) {
  const cls = (opts.classId && CLASS_BY_ID[opts.classId]) || pick(CLASSES);
  const raceSetup = pickRaceSetup();
  const { race } = raceSetup;
  const { pathId, schoolsChosen, godId, grantedPowerChoices } = pickClassSetup(cls, race.id);

  const primary = primaryAttrFor(cls.id, pathId ?? null);
  const attrBases = distributeAttrs(buildPriorityOrder(primary));
  const finalAttrs = finalAttrsFor(attrBases, race.id, raceSetup);

  const classFixedChoice = pickClassFixedChoice(cls);
  const resolvedClassFixed = resolveClassFixedSkills(cls.id, classFixedChoice);

  // Origem: 2 benefícios entre perícias (sem repetir as da classe) e poderes da lista.
  const origin = race.noOrigin ? null : pick(ORIGINS);
  let originSkillChoices: string[] = [];
  let originPowerChoices: string[] = [];
  if (origin && origin.benefitCount > 0) {
    const skillPool = origin.skillPool.filter((id) => !resolvedClassFixed.includes(id));
    const powerPool = originPowerOptions(origin).map((o) => o.id);
    const nPowers = Math.min(powerPool.length, Math.floor(Math.random() * (origin.benefitCount + 1)));
    originPowerChoices = sampleDistinct(powerPool, nPowers);
    originSkillChoices = sampleDistinct(skillPool, origin.benefitCount - originPowerChoices.length);
    if (originSkillChoices.length + originPowerChoices.length < origin.benefitCount) {
      originPowerChoices = sampleDistinct(powerPool, origin.benefitCount - originSkillChoices.length);
    }
  }

  const classPool = cls.skillChoices.filter((id) => !resolvedClassFixed.includes(id) && !originSkillChoices.includes(id));
  const classSkillChoices = sampleDistinct(classPool, cls.skillChoiceCount);

  const usedSoFar = new Set([...resolvedClassFixed, ...originSkillChoices, ...classSkillChoices]);
  const intPool = Object.keys(SKILL_BY_ID).filter((id) => !usedSoFar.has(id));
  const intBonusSkillChoices = sampleDistinct(intPool, Math.max(0, finalAttrs.int));

  const selectedSpells = sampleDistinct(
    availableStartingSpells(cls.id, schoolsChosen).map((s) => s.id),
    startingSpellCount(cls.id, pathId),
  );

  const { weaponId, armorId, shieldId } = pickEquipment(cls);

  return {
    charName: opts.charName?.trim() || randomTormentaName(),
    raceId: race.id,
    raceVariantId: raceSetup.raceVariantId,
    racialAttrChoices: raceSetup.racialAttrChoices,
    raceOption: raceSetup.raceOption,
    raceSize: raceSetup.raceSize,
    raceTraitPicks: raceSetup.raceTraitPicks,
    classId: cls.id,
    pathId,
    schoolsChosen,
    godId,
    grantedPowerChoices,
    originId: origin?.id ?? null,
    originSkillChoices,
    originPowerChoices,
    classSkillChoices,
    classFixedChoice,
    intBonusSkillChoices,
    attrMethod: "pontos" as const,
    attrBases,
    selectedSpells,
    weaponId,
    armorId,
    shieldId,
    desc: {},
  };
}

// ── Progressão automática (nível > 1) ─────────────────────────────────────────
// Cada chamada decide a escolha de UM nível; quem aplica é o endpoint HTTP já
// existente (POST /api/tormenta/characters/{id}/levelup), chamado em sequência
// pelo formulário — sem duplicar a lógica de regra do servidor.

export interface AutoLevelChoice { power: Power; attrKey?: AttrKey; newSpells: string[] }

/** O que o sorteio precisa saber da ficha para só escolher poderes liberados. */
export interface AutoLevelContext {
  /** Perícias treinadas conhecidas (na dúvida, fica de fora — nunca sobra). */
  trained: Record<string, boolean>;
  godId: string | null;
}

/** Perícias treinadas que a criação automática garante, para checar pré-requisitos. */
export function trainedFromBuild(build: ReturnType<typeof generateLevel1Build>): Record<string, boolean> {
  const ids = [
    ...resolveClassFixedSkills(build.classId, build.classFixedChoice),
    ...build.originSkillChoices, ...build.classSkillChoices, ...build.intBonusSkillChoices,
  ];
  return Object.fromEntries(ids.map((id) => [id, true]));
}

export function pickLevelUpChoice(
  classId: string,
  pathId: string | null,
  plan: LevelUpPlan,
  currentAttrs: TormentaAttrs,
  existingPowers: ChosenPower[],
  spellsKnown: string[],
  schoolsChosen: string[],
  ctx: AutoLevelContext = { trained: {}, godId: null },
): AutoLevelChoice {
  const cls = CLASS_BY_ID[classId];
  const primary = primaryAttrFor(classId, pathId);
  const priority = buildPriorityOrder(primary);

  // Só entra no sorteio o que a regra libera neste nível: atributo, perícia,
  // nível mínimo, poder anterior e devoção — a mesma checagem do servidor.
  const ownedIds = new Set(existingPowers.map((p) => p.id));
  const allowed = (p: Power) =>
    !ownedIds.has(p.id) &&
    unmetRequirements(p, { attrs: currentAttrs, trained: ctx.trained, level: plan.toLevel, owned: existingPowers, godId: ctx.godId }).length === 0;
  const classPowers = getClassPowers(classId).filter(allowed);
  const generalPowers = GENERAL_POWERS.filter(allowed);

  const wantsAttrIncrease = plan.toLevel % 3 === 0;
  const attrTarget = priority.find((k) => canIncreaseAttribute(existingPowers, k, plan.toLevel));

  let power: Power;
  let attrKey: AttrKey | undefined;
  if (wantsAttrIncrease && attrTarget) {
    power = ATTRIBUTE_INCREASE_POWER;
    attrKey = attrTarget;
  } else if (classPowers.length > 0) {
    power = pick(classPowers);
  } else if (generalPowers.length > 0) {
    power = pick(generalPowers);
  } else {
    power = ATTRIBUTE_INCREASE_POWER;
    attrKey = attrTarget ?? "con";
  }

  let newSpells: string[] = [];
  if (plan.spellsGained > 0 && cls?.spellcasting) {
    const prog = casterProgressionFor(cls);
    const maxCircle = prog ? maxCircleAtLevel(prog, plan.toLevel) : 1;
    const known = new Set(spellsKnown);
    const acc = CLASS_SPELL_ACCESS[classId];
    const pool = acc
      ? spellsBy({ tradicao: acc.tradicao, circuloMax: maxCircle, escolas: acc.escolasEscolhidas > 0 ? (schoolsChosen as MagicSchool[]) : undefined })
          .filter((s) => !known.has(s.id))
      : [];
    newSpells = sampleDistinct(pool.map((s) => s.id), plan.spellsGained);
  }

  return { power, attrKey, newSpells };
}
