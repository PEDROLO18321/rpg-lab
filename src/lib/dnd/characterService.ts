import { prisma } from "@/lib/prisma";
import { SRD_BOOK, type DndBook } from "./book";
import {
  CUSTOM_BACKGROUND_ID,
  buildCustomBackground,
  validateCustomBackground,
  type CustomBackgroundInput,
} from "./backgrounds";
import { ALL_SKILLS } from "./skillsData";
import { resolveEquipment, extractStartingCurrency } from "./equipmentParser";
import { computeArmorAC } from "./items";
import { SPELLS, spellClassKey } from "./spells";
import type { Spell } from "./spells";
import type { AbilityKey } from "./races";
import {
  MAX_LEVEL,
  XP_THRESHOLDS,
  buildLevelUpPlan,
  averageHpGain,
  casterId,
  isThirdCaster,
  validateAsi,
  spellChoicesOnLevelUp,
  maxSpellLevelAt,
  resolveSubclass,
  checkFeatPrereq,
  featHpPerLevel,
  featIncrease,
  PACT_BOONS,
  PACT_BOON_LEVEL,
  INVOCATIONS,
  invocationsKnownAt,
  checkInvocationPrereq,
  knowsEldritchBlast,
  type PactBoonId,
} from "./leveling";

/** Origem gravada nas características (DndFeature.source) de escolhas do personagem. */
export const FEATURE_SOURCE = {
  feat: "Talento",
  pact: "Dádiva do Pacto",
  invocation: "Invocação Sobrenatural",
  background: "Antecedente",
} as const;

/** Subclasse que dá +1 PV por nível de feiticeiro e CA 13 + DES sem armadura. */
const DRACONIC_ID = "linhagem-draconica";
const HILL_DWARF_ID = "anao-colina";
const PRIMAL_CHAMPION_MAX = 24;

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

function mod(score: number) {
  return Math.floor((score - 10) / 2);
}

// ── Types ────────────────────────────────────────────────────────────────────

export interface DescData {
  alignment?: string;
  age?: string; height?: string; weight?: string;
  eyes?: string; skin?: string; hair?: string;
  personalityTrait?: string; ideal?: string; bond?: string; flaw?: string;
  backstory?: string;
}

export interface CreateCharacterInput {
  userId: string;
  systemId: string;
  charName: string;
  raceId: string;
  subraceId?: string;
  classId: string;
  subclassId?: string;
  backgroundId: string;
  abilityBases: Record<AbilityKey, number>;
  selectedSkills: string[];
  desc?: DescData;
  equipmentChoices?: Record<string, string>;
  selectedCantrips?: string[];
  selectedSpells?: string[];
  selectedLanguages?: string[];
  racialAbilityBonuses?: Partial<Record<AbilityKey, number>>;
  selectedRacialSkills?: string[];
  /** Escolhas do antecedente quando `backgroundId` é "personalizado". */
  customBackground?: CustomBackgroundInput;
}

/** Estado mínimo de uma ficha necessário para calcular subidas de nível em memória. */
export interface SheetSnapshot {
  level: number;
  xp: number;
  hpMax: number;
  hpCurrent: number;
  str: number; dex: number; con: number; int: number; wis: number; cha: number;
  race: string;
  classId: string;
  classLevel: number;
  hitDie: number;
  knownSpellNames: Set<string>;
  /** Subclasse gravada (nome ou id) da classe que sobe. */
  subclass?: string | null;
  /** Dádiva do Pacto do bruxo, se já escolhida. */
  pactBoon?: PactBoonId | null;
  /** Ids das invocações sobrenaturais conhecidas. */
  invocations?: string[];
  /** Nomes dos talentos já escolhidos. */
  feats?: string[];
}

export type CreateCharacterResult =
  | { ok: true; id: string; snapshot: SheetSnapshot }
  | { ok: false; error: string; status: number };

// ── Criação ──────────────────────────────────────────────────────────────────

export async function createCharacter(input: CreateCharacterInput, book: DndBook = SRD_BOOK): Promise<CreateCharacterResult> {
  const {
    userId, systemId, charName, raceId, subraceId, classId, subclassId, backgroundId,
    abilityBases, selectedSkills, desc, equipmentChoices, selectedCantrips, selectedSpells,
    selectedLanguages, racialAbilityBonuses, selectedRacialSkills, customBackground,
  } = input;

  if (!userId || !systemId || !charName?.trim() || !raceId || !classId || !backgroundId) {
    return { ok: false, error: "Dados incompletos.", status: 400 };
  }
  if (!abilityBases || Object.keys(abilityBases).length !== 6) {
    return { ok: false, error: "Atributos incompletos.", status: 400 };
  }

  const race = book.races.find((r) => r.id === raceId);
  const subrace = race?.subraces.find((s) => s.id === subraceId);
  const cls = book.classes.find((c) => c.id === classId);
  if (!race || !cls) {
    return { ok: false, error: "Raça ou classe inválida.", status: 400 };
  }

  const racialBonus: Partial<Record<AbilityKey, number>> = {};
  for (const [k, v] of Object.entries(race.baseBonus) as [AbilityKey, number][]) {
    racialBonus[k] = (racialBonus[k] ?? 0) + v;
  }
  if (subrace) {
    for (const [k, v] of Object.entries(subrace.bonus) as [AbilityKey, number][]) {
      racialBonus[k] = (racialBonus[k] ?? 0) + v;
    }
  }
  if (racialAbilityBonuses) {
    for (const [k, v] of Object.entries(racialAbilityBonuses) as [AbilityKey, number][]) {
      racialBonus[k] = (racialBonus[k] ?? 0) + v;
    }
  }

  const finalScores = ABILITIES.reduce((acc, k) => ({
    ...acc,
    [k]: (abilityBases[k] ?? 8) + (racialBonus[k] ?? 0),
  }), {} as Record<AbilityKey, number>);

  const conMod = mod(finalScores.con);
  const dexMod = mod(finalScores.dex);
  const wisMod = mod(finalScores.wis);

  const subclassObj = subclassId ? cls.subclasses?.find((s) => s.id === subclassId) : null;
  const isDraconic = subclassObj?.id === DRACONIC_ID;

  const isAnaoDaColina = subraceId === HILL_DWARF_ID;
  const hpMax = cls.hitDie + conMod + (isAnaoDaColina ? 1 : 0) + (isDraconic ? 1 : 0);

  const baseAC = 10 + dexMod;
  const unarmoredDefense = classId === "barbaro" ? 10 + dexMod + conMod
                          : classId === "monge"   ? 10 + dexMod + wisMod
                          : isDraconic            ? 13 + dexMod
                          : 10 + dexMod;
  const unarmoredBase = Math.max(baseAC, unarmoredDefense);

  const isCustomBg = backgroundId === CUSTOM_BACKGROUND_ID;
  if (isCustomBg) {
    const err = validateCustomBackground(customBackground, ALL_SKILLS);
    if (err) return { ok: false, error: err, status: 400 };
  }
  const bg = isCustomBg && customBackground
    ? buildCustomBackground(customBackground)
    : book.backgrounds.find((b) => b.id === backgroundId);
  if (!bg) return { ok: false, error: "Antecedente inválido.", status: 400 };

  const notesData = {
    ...(desc ?? {}),
    languages: selectedLanguages ?? [],
    ...(isCustomBg ? { customBackground: { ...customBackground, name: bg.name } } : {}),
  };
  const notes = JSON.stringify(notesData);

  const allSelectedSpellIds = [...(selectedCantrips ?? []), ...(selectedSpells ?? [])];
  const spellList = [...SPELLS, ...book.extraSpells];
  const resolvedSpells = allSelectedSpellIds
    .map((id) => spellList.find((s) => s.id === id))
    .filter((s): s is Spell => !!s);

  const ec: Record<string, string> = equipmentChoices ?? {};
  const resolvedItems = resolveEquipment(cls.startingEquipment, bg.startingEquipment, ec);
  const startingCurrency = extractStartingCurrency(cls.startingEquipment, bg.startingEquipment);

  // Itens compostos ("Couro, arco longo e 20 flechas") contam peça por peça na CA.
  const acNames = resolvedItems.flatMap((i) => i.split(/,\s*|\s+e\s+/));
  const ac = computeArmorAC(acNames, dexMod, unarmoredBase);

  // Características do 1° nível que não estão no resumo da classe: as da
  // subclasse (bruxo, clérigo, feiticeiro) e a do antecedente personalizado.
  const level1Features = [
    ...(subclassObj?.levelFeatures ?? [])
      .filter((f) => f.level === 1)
      .map((f) => ({ name: f.name, description: f.description, source: subclassObj!.name })),
    ...(isCustomBg ? [{ name: bg.feature, description: bg.featureDesc, source: FEATURE_SOURCE.background }] : []),
  ];

  const raceField = subraceId ? `${raceId}/${subraceId}` : raceId;

  const character = await prisma.character.create({
    data: {
      userId,
      systemId,
      name: charName.trim(),
      notes,
      dndSheet: {
        create: {
          race:       raceField,
          background: isCustomBg ? bg.name : backgroundId,
          alignment:  desc?.alignment ?? null,
          level:      1,
          str: finalScores.str,
          dex: finalScores.dex,
          con: finalScores.con,
          int: finalScores.int,
          wis: finalScores.wis,
          cha: finalScores.cha,
          hpMax,
          hpCurrent: hpMax,
          hitDice:   `D${cls.hitDie}`,
          speed:     subrace?.speed ?? race.speed,
          armorClass:   ac,
          initiative:   dexMod,
          spellAbility: cls.spellcastingAbility ?? (isThirdCaster(casterId(classId, subclassObj?.name)) ? "Inteligência" : null),
          gp: startingCurrency.gp ?? 0,
          sp: startingCurrency.sp ?? 0,
          cp: startingCurrency.cp ?? 0,
          ep: startingCurrency.ep ?? 0,
          pp: startingCurrency.pp ?? 0,
          classes: {
            create: {
              className: classId,
              subclass:  subclassObj?.name ?? null,
              level:     1,
            },
          },
          skills: {
            create: Array.from(new Set([
              ...(selectedSkills ?? []),
              ...bg.skills,
              ...(selectedRacialSkills ?? []),
              ...(race.fixedSkills ?? []),
            ])).map((skillName: string) => ({
              skillName,
              proficient: true,
            })),
          },
          features: level1Features.length > 0 ? {
            create: level1Features.map((f) => ({ name: f.name, source: f.source, description: f.description })),
          } : undefined,
          equipment: resolvedItems.length > 0 ? {
            create: resolvedItems.map((itemName: string) => ({
              itemName,
              quantity: 1,
            })),
          } : undefined,
          spells: resolvedSpells.length > 0 ? {
            create: resolvedSpells.map((spell) => ({
              spellName:   spell.name,
              level:       spell.level,
              school:      spell.school,
              prepared:    spell.level === 0,
              castingTime: spell.castingTime,
              range:       spell.range,
              duration:    spell.duration,
              components:  "",
            })),
          } : undefined,
        },
      },
    },
    select: { id: true },
  });

  return {
    ok: true,
    id: character.id,
    snapshot: {
      level: 1,
      xp: 0,
      hpMax,
      hpCurrent: hpMax,
      str: finalScores.str, dex: finalScores.dex, con: finalScores.con,
      int: finalScores.int, wis: finalScores.wis, cha: finalScores.cha,
      race: raceField,
      classId,
      classLevel: 1,
      hitDie: cls.hitDie,
      knownSpellNames: new Set(resolvedSpells.map((s) => s.name.toLowerCase())),
      subclass: subclassObj?.name ?? null,
      pactBoon: null,
      invocations: [],
      feats: [],
    },
  };
}

// ── Subir 1 nível (classe existente, sem multiclasse) ─────────────────────────

export interface LevelUpOnceOptions {
  hpMode: "average" | "roll";
  hpRoll?: number;
  asi?: Partial<Record<AbilityKey, number>>;
  newSpells?: string[];
  /** Talento no lugar da Melhoria de Valor de Atributo (id em `feats` do livro). */
  feat?: string;
  /** Dádiva do Pacto, obrigatória ao chegar no 3° nível de bruxo. */
  pactBoon?: PactBoonId;
  /** Ids das invocações novas (exatamente as que o nível libera). */
  invocations?: string[];
}

export interface LevelUpOnceSuccess {
  ok: true;
  newSheet: SheetSnapshot;
  sheetUpdate: {
    level: number; xp: number; hpMax: number; hpCurrent: number;
    str: number; dex: number; con: number; int: number; wis: number; cha: number;
    initiative: number;
  };
  classLevel: number;
  newFeatures: { name: string; source: string; description: string }[];
  newSpellRows: Spell[];
  /** Perícias que passam a ser proficientes (ex.: Influência Sedutora). */
  newSkills: string[];
  summary: {
    newLevel: number;
    hpGain: number;
    hpDie: number;
    hpMode: "average" | "roll";
    conRetroactive: number;
    newHpMax: number;
    profBonusBefore: number;
    profBonusAfter: number;
    asiApplied: Partial<Record<AbilityKey, number>>;
    features: { name: string; source: string; description: string }[];
    slotsGained: Record<string, number>;
    newMaxSlots: Record<string, number>;
    cantripsBefore: number;
    cantripsAfter: number;
    spellsKnownBefore: number;
    spellsKnownAfter: number;
    spellsLearned: string[];
    featTaken?: string;
    pactBoonTaken?: string;
    invocationsLearned: string[];
  };
}

export type LevelUpOnceResult =
  | LevelUpOnceSuccess
  | { ok: false; error: string; status: number };

export function levelUpCharacterOnce(sheet: SheetSnapshot, opts: LevelUpOnceOptions, book: DndBook = SRD_BOOK): LevelUpOnceResult {
  const cls = book.classes.find((c) => c.id === sheet.classId);
  if (!cls) return { ok: false, error: "Classe do personagem não reconhecida.", status: 400 };
  if (sheet.level >= MAX_LEVEL) return { ok: false, error: "Nível máximo (20) já alcançado.", status: 400 };

  const plan = buildLevelUpPlan(cls.id, sheet.race ?? "", sheet.classLevel, cls.hitDie, sheet.level, sheet.subclass, book);
  if (!plan) return { ok: false, error: "Nível máximo já alcançado.", status: 400 };

  const currentScores: Record<AbilityKey, number> = {
    str: sheet.str, dex: sheet.dex, con: sheet.con, int: sheet.int, wis: sheet.wis, cha: sheet.cha,
  };

  let hpDie: number;
  if (opts.hpMode === "roll") {
    const r = opts.hpRoll;
    if (!r || !Number.isInteger(r) || r < 1 || r > cls.hitDie) {
      return { ok: false, error: `Rolagem de PV inválida (1–${cls.hitDie}).`, status: 400 };
    }
    hpDie = r;
  } else {
    hpDie = averageHpGain(cls.hitDie);
  }

  let asiIncreases: Partial<Record<AbilityKey, number>> = {};
  const feat = plan.asi && opts.feat ? book.feats.find((x) => x.id === opts.feat) : undefined;
  if (opts.feat && !plan.asi) return { ok: false, error: "Este nível não dá Melhoria de Valor de Atributo nem talento.", status: 400 };
  if (opts.feat && !feat) return { ok: false, error: "Talento desconhecido.", status: 400 };
  if (feat) {
    const err = checkFeatPrereq(feat, currentScores, sheet.feats ?? []);
    if (err) return { ok: false, error: err, status: 400 };
    const bonus = featIncrease(feat, currentScores, opts.asi);
    if (bonus.error) return { ok: false, error: bonus.error, status: 400 };
    asiIncreases = bonus.increase;
  } else if (plan.asi) {
    const raw = opts.asi ?? {};
    for (const k of ABILITIES) {
      const v = Number(raw[k] ?? 0);
      if (v > 0) asiIncreases[k] = v;
    }
    const err = validateAsi(asiIncreases, currentScores);
    if (err) return { ok: false, error: err, status: 400 };
  }

  const newScores = { ...currentScores };
  for (const [k, v] of Object.entries(asiIncreases) as [AbilityKey, number][]) {
    newScores[k] += v;
  }
  // Campeão Primitivo (bárbaro 20): +4 em Força e Constituição, máximo 24.
  if (cls.id === "barbaro" && plan.newLevel === 20) {
    newScores.str = Math.min(PRIMAL_CHAMPION_MAX, newScores.str + 4);
    newScores.con = Math.min(PRIMAL_CHAMPION_MAX, newScores.con + 4);
  }

  const conModBefore = mod(currentScores.con);
  const conModAfter  = mod(newScores.con);
  const subclass      = resolveSubclass(cls, sheet.subclass);
  const extraHp       = (sheet.race === `anao/${HILL_DWARF_ID}` ? 1 : 0)
                      + (cls.id === "feiticeiro" && subclass?.id === DRACONIC_ID ? 1 : 0)
                      + featHpPerLevel(book.feats, sheet.feats)
                      // Talento novo vale também para os níveis que o personagem já tem.
                      + (feat?.hpPerLevel ?? 0) * plan.totalLevelAfter;
  const hpGain        = Math.max(1, hpDie + conModAfter) + extraHp;
  const retroactiveHp = (conModAfter - conModBefore) * plan.fromLevel;
  const newHpMax = sheet.hpMax + hpGain + retroactiveHp;

  const caster     = casterId(cls.id, sheet.subclass);
  const choices    = spellChoicesOnLevelUp(caster, plan.newLevel);
  const classKey   = spellClassKey(caster);
  const maxSpellLv = maxSpellLevelAt(caster, plan.newLevel);

  const spellList = [...SPELLS, ...book.extraSpells];
  const requestedIds = opts.newSpells ?? [];
  const newSpellRows: Spell[] = [];
  const known = new Set(sheet.knownSpellNames);
  let cantripCount = 0;
  let spellCount   = 0;
  for (const sid of requestedIds) {
    const sp = spellList.find((s) => s.id === sid);
    if (!sp) return { ok: false, error: `Magia desconhecida: ${sid}`, status: 400 };
    if (!sp.classes.includes(classKey)) {
      return { ok: false, error: `${sp.name} não pertence à lista da sua classe.`, status: 400 };
    }
    if (known.has(sp.name.toLowerCase())) {
      return { ok: false, error: `${sp.name} já é conhecida.`, status: 400 };
    }
    if (sp.level === 0) {
      cantripCount++;
      if (cantripCount > choices.cantrips) {
        return { ok: false, error: "Truques escolhidos além do permitido.", status: 400 };
      }
    } else {
      if (sp.level > maxSpellLv) {
        return { ok: false, error: `${sp.name} é de nível maior que seus espaços (${maxSpellLv}°).`, status: 400 };
      }
      spellCount++;
      if (spellCount > choices.spells) {
        return { ok: false, error: "Magias escolhidas além do permitido.", status: 400 };
      }
    }
    known.add(sp.name.toLowerCase());
    newSpellRows.push(sp);
  }

  // ── Bruxo: Dádiva do Pacto e invocações ──
  let pactBoon: PactBoonId | null = sheet.pactBoon ?? null;
  const pactFeatures: { name: string; source: string; description: string }[] = [];
  const newInvocationIds: string[] = [];
  const newSkills: string[] = [];
  if (cls.id === "bruxo") {
    if (plan.newLevel === PACT_BOON_LEVEL && !pactBoon) {
      const boon = PACT_BOONS.find((b) => b.id === opts.pactBoon);
      if (!boon) return { ok: false, error: "Escolha a Dádiva do Pacto.", status: 400 };
      pactBoon = boon.id;
      pactFeatures.push({ name: boon.name, source: FEATURE_SOURCE.pact, description: boon.description });
    }
    const knownInv = new Set(sheet.invocations ?? []);
    const toLearn = Math.max(0, invocationsKnownAt(plan.newLevel) - invocationsKnownAt(plan.fromLevel));
    const requested = Array.from(new Set(opts.invocations ?? []));
    if (requested.length !== toLearn) {
      return { ok: false, error: toLearn > 0 ? `Escolha ${toLearn} invocação(ões) sobrenatural(is).` : "Este nível não dá invocações novas.", status: 400 };
    }
    const ctx = { warlockLevel: plan.newLevel, pactBoon, knowsEldritchBlast: knowsEldritchBlast(known) };
    for (const invId of requested) {
      const inv = INVOCATIONS.find((x) => x.id === invId);
      if (!inv) return { ok: false, error: `Invocação desconhecida: ${invId}`, status: 400 };
      if (knownInv.has(inv.id)) return { ok: false, error: `${inv.name} já é conhecida.`, status: 400 };
      const err = checkInvocationPrereq(inv, ctx);
      if (err) return { ok: false, error: err, status: 400 };
      newInvocationIds.push(inv.id);
      pactFeatures.push({ name: inv.name, source: FEATURE_SOURCE.invocation, description: inv.description });
      newSkills.push(...(inv.grantsSkills ?? []));
    }
  } else if ((opts.invocations?.length ?? 0) > 0 || opts.pactBoon) {
    return { ok: false, error: "Só o bruxo escolhe pacto e invocações.", status: 400 };
  }

  const newFeatures = [
    ...plan.classFeatures.map((f) => ({ ...f, source: `${cls.name} ${plan.newLevel}°` })),
    ...plan.raceFeatures.map((f)  => ({ ...f, source: `Raça · ${plan.totalLevelAfter}° nível` })),
    ...(feat ? [{ name: feat.name, source: FEATURE_SOURCE.feat, description: feat.benefits.join(" ") }] : []),
    ...pactFeatures,
  ];

  const sheetUpdate = {
    level:      plan.totalLevelAfter,
    xp:         Math.max(sheet.xp, XP_THRESHOLDS[plan.totalLevelAfter]),
    hpMax:      newHpMax,
    hpCurrent:  sheet.hpCurrent + hpGain + retroactiveHp,
    str: newScores.str, dex: newScores.dex, con: newScores.con,
    int: newScores.int, wis: newScores.wis, cha: newScores.cha,
    initiative: mod(newScores.dex),
  };

  const newSheet: SheetSnapshot = {
    level: plan.totalLevelAfter,
    xp: sheetUpdate.xp,
    hpMax: newHpMax,
    hpCurrent: sheetUpdate.hpCurrent,
    str: newScores.str, dex: newScores.dex, con: newScores.con,
    int: newScores.int, wis: newScores.wis, cha: newScores.cha,
    race: sheet.race,
    classId: sheet.classId,
    classLevel: plan.newLevel,
    hitDie: sheet.hitDie,
    knownSpellNames: known,
    subclass: sheet.subclass ?? null,
    pactBoon,
    invocations: [...(sheet.invocations ?? []), ...newInvocationIds],
    feats: [...(sheet.feats ?? []), ...(feat ? [feat.name] : [])],
  };

  return {
    ok: true,
    newSheet,
    sheetUpdate,
    classLevel: plan.newLevel,
    newFeatures,
    newSpellRows,
    newSkills,
    summary: {
      newLevel:          plan.totalLevelAfter,
      hpGain:            hpGain + retroactiveHp,
      hpDie,
      hpMode:            opts.hpMode,
      conRetroactive:    retroactiveHp,
      newHpMax,
      profBonusBefore:   plan.profBonusBefore,
      profBonusAfter:    plan.profBonusAfter,
      asiApplied:        asiIncreases,
      features:          newFeatures,
      slotsGained:       plan.slotsGained,
      newMaxSlots:       plan.newMaxSlots,
      cantripsBefore:    plan.cantripsBefore,
      cantripsAfter:     plan.cantripsAfter,
      spellsKnownBefore: plan.spellsKnownBefore,
      spellsKnownAfter:  plan.spellsKnownAfter,
      spellsLearned:     newSpellRows.map((sp) => sp.name),
      featTaken:         feat?.name,
      pactBoonTaken:     pactFeatures.find((f) => f.source === FEATURE_SOURCE.pact)?.name,
      invocationsLearned: newInvocationIds.map((id) => INVOCATIONS.find((x) => x.id === id)?.name ?? id),
    },
  };
}
