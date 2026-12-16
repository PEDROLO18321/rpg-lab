/**
 * Regras de avanço de personagem da 5ª edição (SRD 5.1, seções "Beyond 1st
 * Level", "Multiclassing" e "Feats", mais as tabelas de cada classe).
 *
 * Pontos de vida ao subir: rolar o Dado de Vida + mod. CON, OU usar o valor
 * fixo médio (dado/2 + 1, arredondado para cima). Mínimo de 1 PV por nível.
 * Quando o mod. de CON aumenta, o PV máximo sobe retroativamente em +1 por nível.
 */

import type { AbilityKey } from "./races";
import { CLASSES, findSubclass } from "./classes";
import type { DndClass, Subclass } from "./classes";

// ── Avanço de Personagem ──────────────────────────────────────────────────────

/** XP mínimo para alcançar cada nível (índice = nível; [0] não usado). */
export const XP_THRESHOLDS = [
  0, 0, 300, 900, 2700, 6500, 14000, 23000, 34000, 48000, 64000,
  85000, 100000, 120000, 140000, 165000, 195000, 225000, 265000, 305000, 355000,
] as const;

export const MAX_LEVEL = 20;

/** Bônus de proficiência pelo nível total (tabela Avanço de Personagem). */
export function proficiencyBonus(level: number): number {
  return Math.ceil(Math.max(1, Math.min(level, 20)) / 4) + 1;
}

/** Valor fixo de PV por nível: média do Dado de Vida arredondada para cima. */
export function averageHpGain(hitDie: number): number {
  return Math.floor(hitDie / 2) + 1;
}

// ── Melhoria de Valor de Atributo (ASI) ───────────────────────────────────────

const ASI_DEFAULT = [4, 8, 12, 16, 19];

/** Níveis em que cada classe recebe Melhoria de Valor de Atributo. */
export const ASI_LEVELS: Record<string, number[]> = {
  barbaro: ASI_DEFAULT,
  bardo: ASI_DEFAULT,
  bruxo: ASI_DEFAULT,
  clerigo: ASI_DEFAULT,
  druida: ASI_DEFAULT,
  feiticeiro: ASI_DEFAULT,
  guerreiro: [4, 6, 8, 12, 14, 16, 19],
  ladino: [4, 8, 10, 12, 16, 19],
  mago: ASI_DEFAULT,
  monge: ASI_DEFAULT,
  paladino: ASI_DEFAULT,
  patrulheiro: ASI_DEFAULT,
};

export function hasAsiAt(classId: string, level: number): boolean {
  return (ASI_LEVELS[classId] ?? ASI_DEFAULT).includes(level);
}

// ── Espaços de Magia ──────────────────────────────────────────────────────────

/** Conjurador completo (bardo, clérigo, druida, feiticeiro, mago): slots 1º–9º. */
const FULL_CASTER_SLOTS: number[][] = [
  /* 1*/ [2],
  /* 2*/ [3],
  /* 3*/ [4, 2],
  /* 4*/ [4, 3],
  /* 5*/ [4, 3, 2],
  /* 6*/ [4, 3, 3],
  /* 7*/ [4, 3, 3, 1],
  /* 8*/ [4, 3, 3, 2],
  /* 9*/ [4, 3, 3, 3, 1],
  /*10*/ [4, 3, 3, 3, 2],
  /*11*/ [4, 3, 3, 3, 2, 1],
  /*12*/ [4, 3, 3, 3, 2, 1],
  /*13*/ [4, 3, 3, 3, 2, 1, 1],
  /*14*/ [4, 3, 3, 3, 2, 1, 1],
  /*15*/ [4, 3, 3, 3, 2, 1, 1, 1],
  /*16*/ [4, 3, 3, 3, 2, 1, 1, 1],
  /*17*/ [4, 3, 3, 3, 2, 1, 1, 1, 1],
  /*18*/ [4, 3, 3, 3, 3, 1, 1, 1, 1],
  /*19*/ [4, 3, 3, 3, 3, 2, 1, 1, 1],
  /*20*/ [4, 3, 3, 3, 3, 2, 2, 1, 1],
];

/** Meio-conjurador (paladino, patrulheiro): conjuração começa no 2° nível. */
const HALF_CASTER_SLOTS: number[][] = [
  /* 1*/ [],
  /* 2*/ [2],
  /* 3*/ [3],
  /* 4*/ [3],
  /* 5*/ [4, 2],
  /* 6*/ [4, 2],
  /* 7*/ [4, 3],
  /* 8*/ [4, 3],
  /* 9*/ [4, 3, 2],
  /*10*/ [4, 3, 2],
  /*11*/ [4, 3, 3],
  /*12*/ [4, 3, 3],
  /*13*/ [4, 3, 3, 1],
  /*14*/ [4, 3, 3, 1],
  /*15*/ [4, 3, 3, 2],
  /*16*/ [4, 3, 3, 2],
  /*17*/ [4, 3, 3, 3, 1],
  /*18*/ [4, 3, 3, 3, 1],
  /*19*/ [4, 3, 3, 3, 2],
  /*20*/ [4, 3, 3, 3, 2],
];

/** Magia de Pacto do bruxo: { quantidade de espaços, nível dos espaços }. */
const WARLOCK_SLOTS: { count: number; slotLevel: number }[] = [
  /* 1*/ { count: 1, slotLevel: 1 },
  /* 2*/ { count: 2, slotLevel: 1 },
  /* 3*/ { count: 2, slotLevel: 2 },
  /* 4*/ { count: 2, slotLevel: 2 },
  /* 5*/ { count: 2, slotLevel: 3 },
  /* 6*/ { count: 2, slotLevel: 3 },
  /* 7*/ { count: 2, slotLevel: 4 },
  /* 8*/ { count: 2, slotLevel: 4 },
  /* 9*/ { count: 2, slotLevel: 5 },
  /*10*/ { count: 2, slotLevel: 5 },
  /*11*/ { count: 3, slotLevel: 5 },
  /*12*/ { count: 3, slotLevel: 5 },
  /*13*/ { count: 3, slotLevel: 5 },
  /*14*/ { count: 3, slotLevel: 5 },
  /*15*/ { count: 3, slotLevel: 5 },
  /*16*/ { count: 3, slotLevel: 5 },
  /*17*/ { count: 4, slotLevel: 5 },
  /*18*/ { count: 4, slotLevel: 5 },
  /*19*/ { count: 4, slotLevel: 5 },
  /*20*/ { count: 4, slotLevel: 5 },
];

/** Conjurador de 1/3 (Cavaleiro Arcano e Trapaceiro Arcano): começa no 3° nível. */
const THIRD_CASTER_SLOTS: number[][] = [
  [], [], [2], [3], [3], [3], [4, 2], [4, 2], [4, 2], [4, 3],
  [4, 3], [4, 3], [4, 3, 2], [4, 3, 2], [4, 3, 2], [4, 3, 3], [4, 3, 3], [4, 3, 3], [4, 3, 3, 1], [4, 3, 3, 1],
];

const THIRD_CASTERS: Record<string, string> = {
  "guerreiro/cavaleiro arcano": "cavaleiro-arcano",
  "ladino/trapaceiro arcano": "trapaceiro-arcano",
};

/**
 * Id que manda na conjuração: quase sempre o da classe; nas duas subclasses que
 * conjuram numa classe marcial, um id próprio, aceito pelas funções de magia.
 */
export function casterId(classId: string, subclass?: string | null): string {
  return THIRD_CASTERS[`${classId}/${(subclass ?? "").trim().toLowerCase()}`] ?? classId;
}

export const isThirdCaster = (id: string) => Object.values(THIRD_CASTERS).includes(id);

const FULL_CASTERS = new Set(["bardo", "clerigo", "druida", "feiticeiro", "mago"]);
const HALF_CASTERS = new Set(["paladino", "patrulheiro"]);

/**
 * Espaços de magia máximos por nível de magia ("1".."9") para a classe no
 * nível dado. Vazio para não-conjuradores ou meio-conjuradores no 1° nível.
 */
export function getMaxSlots(classId: string, level: number): Record<string, number> {
  const lv = Math.max(1, Math.min(level, 20));
  let table: number[] | undefined;
  if (FULL_CASTERS.has(classId)) table = FULL_CASTER_SLOTS[lv - 1];
  else if (HALF_CASTERS.has(classId)) table = HALF_CASTER_SLOTS[lv - 1];
  else if (isThirdCaster(classId)) table = THIRD_CASTER_SLOTS[lv - 1];
  else if (classId === "bruxo") {
    const w = WARLOCK_SLOTS[lv - 1];
    return { [String(w.slotLevel)]: w.count };
  }
  if (!table) return {};
  const out: Record<string, number> = {};
  table.forEach((n, i) => { if (n > 0) out[String(i + 1)] = n; });
  return out;
}

// ── Truques e Magias Conhecidas ───────────────────────────────────────────────

/** Truques conhecidos por nível (classes com progressão de truques). */
const CANTRIPS_KNOWN: Record<string, [number, number, number]> = {
  // [no 1°, a partir do 4°, a partir do 10°]
  bardo:      [2, 3, 4],
  clerigo:    [3, 4, 5],
  druida:     [2, 3, 4],
  feiticeiro: [4, 5, 6],
  mago:       [3, 4, 5],
  bruxo:      [2, 3, 4],
};

export function cantripsKnownAt(classId: string, level: number): number {
  if (isThirdCaster(classId)) {
    if (level < 3) return 0;
    return (classId === "trapaceiro-arcano" ? 3 : 2) + (level >= 10 ? 1 : 0);
  }
  const p = CANTRIPS_KNOWN[classId];
  if (!p) return 0;
  return level >= 10 ? p[2] : level >= 4 ? p[1] : p[0];
}

const THIRD_SPELLS_KNOWN = [0, 0, 3, 4, 4, 4, 5, 6, 6, 7, 8, 8, 9, 10, 10, 11, 11, 11, 12, 13];

/** Magias conhecidas por nível (classes "known"; índice 0 = nível 1). */
const SPELLS_KNOWN: Record<string, number[]> = {
  bardo:        [4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 15, 16, 18, 19, 19, 20, 22, 22, 22],
  feiticeiro:   [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 12, 13, 13, 14, 14, 15, 15, 15, 15],
  bruxo:        [2, 3, 4, 5, 6, 7, 8, 9, 10, 10, 11, 11, 12, 12, 13, 13, 14, 14, 15, 15],
  patrulheiro:  [0, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11],
  "cavaleiro-arcano":  THIRD_SPELLS_KNOWN,
  "trapaceiro-arcano": THIRD_SPELLS_KNOWN,
};

export function spellsKnownAt(classId: string, level: number): number {
  const p = SPELLS_KNOWN[classId];
  if (!p) return 0;
  return p[Math.max(1, Math.min(level, 20)) - 1];
}

/** Maior nível de magia conjurável pela classe no nível dado (0 = nenhum). */
export function maxSpellLevelAt(classId: string, level: number): number {
  const slots = getMaxSlots(classId, level);
  const lvls = Object.keys(slots).map(Number);
  return lvls.length > 0 ? Math.max(...lvls) : 0;
}

/**
 * Quantas magias/truques NOVOS o personagem escolhe ao subir para `newLevel`
 * (SRD 5.1, seção "Spellcasting" de cada classe):
 *  - Truques: quando a tabela de truques conhecidos aumenta (4° e 10°).
 *  - Bardo/Feiticeiro/Bruxo/Patrulheiro: diferença de "magias conhecidas".
 *  - Mago: adiciona 2 magias ao grimório a cada nível.
 *  - Clérigo/Druida/Paladino: preparam da lista inteira — nada a escolher.
 */
export function spellChoicesOnLevelUp(
  classId: string,
  newLevel: number
): { cantrips: number; spells: number } {
  const cantrips = Math.max(0, cantripsKnownAt(classId, newLevel) - cantripsKnownAt(classId, newLevel - 1));
  let spells = 0;
  if (classId === "mago") {
    spells = 2; // Grimório: duas magias novas por nível de mago
  } else if (SPELLS_KNOWN[classId]) {
    spells = Math.max(0, spellsKnownAt(classId, newLevel) - spellsKnownAt(classId, newLevel - 1));
  }
  return { cantrips, spells };
}

// ── Características de Classe por Nível ───────────────────────────────────────

export interface LevelFeature {
  name: string;
  description: string;
}

/**
 * Características ganhas a cada nível (2–20) por classe, tiradas da progressão
 * em classes.ts. O 1° nível fica de fora (é aplicado na criação). Entradas
 * "Característica do <subclasse>" são genéricas: `classFeaturesAt` troca pelas
 * da subclasse quando ela é conhecida.
 */
export const CLASS_FEATURES: Record<string, Record<number, LevelFeature[]>> = Object.fromEntries(
  CLASSES.map((c) => {
    const byLevel: Record<number, LevelFeature[]> = {};
    for (const x of c.progression ?? []) {
      if (x.level < 2) continue;
      (byLevel[x.level] ??= []).push({ name: x.name, description: x.description });
    }
    return [c.id, byLevel];
  }),
);

/**
 * Subclasse efetiva de uma ficha. Sem nada gravado, usa a única subclasse do
 * catálogo; com um nome que saiu do catálogo, devolve `undefined` (e as
 * características ficam no texto genérico, sem trocar a subclasse do jogador).
 */
export function resolveSubclass(cls: DndClass | undefined, stored: string | null | undefined): Subclass | undefined {
  if (!cls) return undefined;
  if (!stored || !stored.trim()) return cls.subclasses[0];
  return findSubclass(cls, stored);
}

/** A ficha ainda não tem subclasse, chegou no nível dela e o livro traz mais de uma. */
export const needsSubclass = (cls: DndClass, level: number, stored: string | null | undefined) =>
  !stored?.trim() && level >= (cls.subclassLevel ?? 99) && cls.subclasses.length > 1;

/** Características de classe (e da subclasse) ganhas ao chegar em `level`. */
export function classFeaturesAt(classId: string, level: number, subclass?: string | null, classes: DndClass[] = CLASSES): LevelFeature[] {
  const cls = classes.find((c) => c.id === classId);
  if (!cls) return [];
  const sc = resolveSubclass(cls, subclass);
  const out: LevelFeature[] = [];
  let subclassDone = false;
  for (const x of cls.progression ?? []) {
    if (x.level !== level) continue;
    if (x.subclass && sc?.levelFeatures) {
      if (x.subclass === "choice") out.push({ name: `${x.name}: ${sc.name}`, description: sc.description });
      if (!subclassDone) {
        for (const y of sc.levelFeatures.filter((y) => y.level === level)) {
          out.push({ name: y.name, description: y.description });
        }
        subclassDone = true;
      }
      continue;
    }
    out.push({ name: x.name, description: x.description });
  }
  // Subclasses que dão algo num nível sem marcação na tabela da classe
  // (ex.: Magias de Círculo no 3° nível do druida).
  if (sc?.levelFeatures && !subclassDone && level > 1) {
    for (const y of sc.levelFeatures.filter((y) => y.level === level)) {
      out.push({ name: y.name, description: y.description });
    }
  }
  return out;
}

// ── Características Raciais por Nível ─────────────────────────────────────────

/**
 * Benefícios raciais que entram (ou escalam) em níveis de PERSONAGEM.
 * Chave: raceId ou "raceId/subraceId".
 */
export const RACE_LEVEL_FEATURES: Record<string, Record<number, LevelFeature[]>> = {
  tiefling: {
    3: [{ name: "Legado Infernal: Repreensão Infernal", description: "Uma vez por descanso longo, conjure repreensão infernal como magia de 2° nível, usando Carisma." }],
    5: [{ name: "Legado Infernal: Escuridão", description: "Uma vez por descanso longo, conjure escuridão, usando Carisma." }],
  },
  draconato: {
    6: [{ name: "Arma de Sopro (3d6)", description: "O dano da Arma de Sopro passa a 3d6." }],
    11: [{ name: "Arma de Sopro (4d6)", description: "O dano da Arma de Sopro passa a 4d6." }],
    16: [{ name: "Arma de Sopro (5d6)", description: "O dano da Arma de Sopro passa a 5d6." }],
  },
};

// ── Plano de Subida de Nível ──────────────────────────────────────────────────

export interface LevelUpPlan {
  fromLevel: number;        // nível da classe antes
  newLevel: number;         // nível da classe depois
  totalLevelBefore: number; // nível total do personagem antes
  totalLevelAfter: number;  // nível total do personagem depois
  hitDie: number;
  /** PV fixo (média do dado arredondada para cima), sem mod. CON. */
  averageRoll: number;
  profBonusBefore: number;
  profBonusAfter: number;
  asi: boolean;
  classFeatures: LevelFeature[];
  raceFeatures: LevelFeature[];
  /** Slots máximos no nível novo (por nível de magia). */
  newMaxSlots: Record<string, number>;
  /** Diferença de slots em relação ao nível anterior. */
  slotsGained: Record<string, number>;
  cantripsBefore: number;
  cantripsAfter: number;
  spellsKnownBefore: number;
  spellsKnownAfter: number;
  /** XP mínimo do novo nível (tabela Avanço de Personagem). */
  xpThreshold: number;
}

/**
 * Calcula o plano de subida de nível para uma classe específica.
 * @param classLevel - nível atual NESSA classe (pode diferir do total em multiclasse)
 * @param totalLevel - nível total do personagem; omita em personagens de classe única
 * @param subclass - subclasse gravada na ficha (nome ou id), para trocar as
 *   características genéricas pelas reais
 * @param book - livro de regras da edição; sem ele, vale o SRD
 */
export function buildLevelUpPlan(
  classId: string,
  raceKey: string,
  classLevel: number,
  hitDie: number,
  totalLevel?: number,
  subclass?: string | null,
  book: { classes: DndClass[]; raceFeatures: Record<string, Record<number, LevelFeature[]>> } = { classes: CLASSES, raceFeatures: RACE_LEVEL_FEATURES },
): LevelUpPlan | null {
  const caster = casterId(classId, subclass);
  const totalLv = totalLevel ?? classLevel;
  if (totalLv >= MAX_LEVEL) return null;
  const newClassLevel = classLevel + 1;
  const newTotalLevel = totalLv + 1;

  const prevSlots = getMaxSlots(caster, classLevel);
  const newSlots  = getMaxSlots(caster, newClassLevel);
  const slotsGained: Record<string, number> = {};
  for (const [lvl, n] of Object.entries(newSlots)) {
    const gain = n - (prevSlots[lvl] ?? 0);
    if (gain > 0) slotsGained[lvl] = gain;
  }
  const raceFeatures: LevelFeature[] = [
    ...(book.raceFeatures[raceKey]?.[newTotalLevel] ?? []),
    ...(raceKey.includes("/") ? book.raceFeatures[raceKey.split("/")[0]]?.[newTotalLevel] ?? [] : []),
  ];

  return {
    fromLevel:        classLevel,
    newLevel:         newClassLevel,
    totalLevelBefore: totalLv,
    totalLevelAfter:  newTotalLevel,
    hitDie,
    averageRoll: averageHpGain(hitDie),
    profBonusBefore:  proficiencyBonus(totalLv),
    profBonusAfter:   proficiencyBonus(newTotalLevel),
    asi:              hasAsiAt(classId, newClassLevel),
    classFeatures:    classFeaturesAt(classId, newClassLevel, subclass, book.classes),
    raceFeatures,
    newMaxSlots:      newSlots,
    slotsGained,
    cantripsBefore:      cantripsKnownAt(caster, classLevel),
    cantripsAfter:       cantripsKnownAt(caster, newClassLevel),
    spellsKnownBefore:   spellsKnownAt(caster, classLevel),
    spellsKnownAfter:    spellsKnownAt(caster, newClassLevel),
    xpThreshold: XP_THRESHOLDS[newTotalLevel],
  };
}

// ── Multiclasse ───────────────────────────────────────────────────────────────

/** Atributo mínimo para entrar (ou sair) de cada classe ao multiclassear. */
export const MULTICLASS_PREREQS: Record<string, Partial<Record<AbilityKey, number>>> = {
  barbaro:     { str: 13 },
  bardo:       { cha: 13 },
  bruxo:       { cha: 13 },
  clerigo:     { wis: 13 },
  druida:      { wis: 13 },
  feiticeiro:  { cha: 13 },
  guerreiro:   { str: 13 }, // OU des 13 — tratado especialmente em checkMulticlassPrereqs
  ladino:      { dex: 13 },
  mago:        { int: 13 },
  monge:       { dex: 13, wis: 13 },
  paladino:    { str: 13, cha: 13 },
  patrulheiro: { dex: 13, wis: 13 },
};

/** Proficiências recebidas ao entrar numa classe por multiclasse. */
export const MULTICLASS_PROFICIENCIES: Record<string, string> = {
  barbaro:     "Escudos, armas simples e marciais",
  bardo:       "Armaduras leves, 1 perícia à sua escolha, 1 instrumento musical",
  bruxo:       "Armaduras leves, armas simples",
  clerigo:     "Armaduras leves e médias, escudos",
  druida:      "Armaduras leves e médias, escudos (nada de metal)",
  feiticeiro:  "Nenhuma proficiência adicional",
  guerreiro:   "Armas simples e marciais, escudos, armaduras leves e médias",
  ladino:      "Armaduras leves, 1 perícia da lista do ladino, ferramentas de ladrão",
  mago:        "Nenhuma proficiência adicional",
  monge:       "Armas simples, espadas curtas",
  paladino:    "Armas simples e marciais, escudos, armaduras leves e médias",
  patrulheiro: "Armas simples e marciais, escudos, armaduras leves e médias, 1 perícia da lista do patrulheiro",
};

/** Classes que ganham uma perícia da própria lista (ou qualquer, no bardo) ao multiclassear. */
export const MULTICLASS_SKILL: Record<string, "class" | "any"> = {
  bardo: "any",
  ladino: "class",
  patrulheiro: "class",
};

// Tipo de conjurador para os espaços combinados.
const MULTICLASS_CASTER: Record<string, "full" | "half" | "third" | "pact" | "none"> = {
  bardo:       "full",
  clerigo:     "full",
  druida:      "full",
  feiticeiro:  "full",
  mago:        "full",
  paladino:    "half",
  patrulheiro: "half",
  bruxo:       "pact",
  barbaro:     "none",
  guerreiro:   "none",
  ladino:      "none",
  monge:       "none",
  "cavaleiro-arcano":  "third",
  "trapaceiro-arcano": "third",
};

/**
 * Espaços de magia de um personagem multiclassado. Soma o nível inteiro dos
 * conjuradores completos, metade (para baixo) do paladino e do patrulheiro e um
 * terço do Cavaleiro Arcano e do Trapaceiro Arcano (ver casterId) e consulta a tabela de conjurador multiclasse (igual à de conjurador completo).
 * Se só uma classe tem Conjuração, vale a tabela dela. A Magia de Pacto do
 * bruxo não entra na soma: seus espaços são somados à parte, no nível do pacto
 * (eles voltam num descanso curto; os outros, no longo).
 * Para personagem de classe única, delega para getMaxSlots.
 */
export function getMulticlassSlots(
  classes: { classId: string; level: number }[]
): Record<string, number> {
  if (classes.length <= 1) {
    const c = classes[0];
    return c ? getMaxSlots(c.classId, c.level) : {};
  }
  const casters = classes.filter((c) => {
    const t = MULTICLASS_CASTER[c.classId];
    return t === "full" || t === "half" || t === "third";
  });
  let out: Record<string, number> = {};
  if (casters.length === 1) {
    out = getMaxSlots(casters[0].classId, casters[0].level);
  } else if (casters.length > 1) {
    let effectiveCasterLevel = 0;
    for (const { classId, level } of casters) {
      const t = MULTICLASS_CASTER[classId];
      effectiveCasterLevel += t === "full" ? level : Math.floor(level / (t === "half" ? 2 : 3));
    }
    const table = effectiveCasterLevel > 0 ? FULL_CASTER_SLOTS[Math.min(effectiveCasterLevel, 20) - 1] : undefined;
    table?.forEach((n, i) => { if (n > 0) out[String(i + 1)] = n; });
  }
  for (const c of classes) {
    if (MULTICLASS_CASTER[c.classId] !== "pact") continue;
    for (const [lvl, n] of Object.entries(getMaxSlots(c.classId, c.level))) {
      out[lvl] = (out[lvl] ?? 0) + n;
    }
  }
  return out;
}

/**
 * Verifica os pré-requisitos de multiclasse: o personagem precisa cumprir os
 * da classe nova E os das classes que já tem. Retorna mensagem de erro ou null.
 */
export function checkMulticlassPrereqs(
  newClassId: string,
  scores: Record<AbilityKey, number>,
  currentClassIds: string[] = []
): string | null {
  const LABELS: Record<AbilityKey, string> = {
    str: "Força", dex: "Destreza", con: "Constituição",
    int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
  };
  const NAMES: Record<string, string> = Object.fromEntries(CLASSES.map((c) => [c.id, c.name]));
  const check = (classId: string): string | null => {
    if (classId === "guerreiro") {
      if ((scores.str ?? 0) < 13 && (scores.dex ?? 0) < 13)
        return "Guerreiro exige Força 13 ou Destreza 13.";
      return null;
    }
    const reqs = MULTICLASS_PREREQS[classId] ?? {};
    const missing = (Object.entries(reqs) as [AbilityKey, number][])
      .filter(([k, min]) => (scores[k] ?? 0) < min)
      .map(([k, min]) => `${LABELS[k]} ${min}`);
    return missing.length > 0 ? `${NAMES[classId] ?? classId} exige ${missing.join(" e ")}.` : null;
  };
  const errNew = check(newClassId);
  if (errNew) return errNew;
  for (const id of currentClassIds) {
    if (id === newClassId) continue;
    const err = check(id);
    if (err) return `Para sair da classe atual: ${err}`;
  }
  return null;
}

// ── Validação de ASI ──────────────────────────────────────────────────────────

export const ABILITY_MAX = 20;

/**
 * Valida uma Melhoria de Valor de Atributo: +2 em um atributo OU +1 em dois,
 * sem ultrapassar 20.
 */
export function validateAsi(
  increases: Partial<Record<AbilityKey, number>>,
  currentScores: Record<AbilityKey, number>,
  max: number = ABILITY_MAX
): string | null {
  const entries = Object.entries(increases).filter(([, v]) => (v ?? 0) > 0) as [AbilityKey, number][];
  const total = entries.reduce((s, [, v]) => s + v, 0);
  if (total !== 2) return "A melhoria deve totalizar +2 (em um atributo) ou +1/+1 (em dois).";
  if (entries.length === 1 && entries[0][1] !== 2) return "Melhoria inválida.";
  if (entries.length === 2 && entries.some(([, v]) => v !== 1)) return "Melhoria inválida.";
  if (entries.length > 2) return "No máximo dois atributos.";
  for (const [k, v] of entries) {
    if (currentScores[k] + v > max) return `${k.toUpperCase()} não pode passar de ${max}.`;
  }
  return null;
}

// ── Talentos (regra opcional) ─────────────────────────────────────────────────

/**
 * Talentos: regra opcional. Quando a classe daria uma Melhoria de Valor de
 * Atributo, o jogador pode trocar por um talento, uma única vez cada, desde
 * que cumpra o pré-requisito. O SRD 5.1 publica só um talento; a lista aceita
 * outros com a mesma estrutura.
 */
export interface Feat {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  /** Atributos mínimos exigidos. */
  prerequisite?: Partial<Record<AbilityKey, number>>;
  /** Exigência que a ficha não confere sozinha (proficiência, saber conjurar…). */
  prereqNote?: string;
  /** Atributos que podem receber +1: com um só é automático; com vários, o jogador escolhe. */
  abilityBonus?: AbilityKey[];
  /** PV máximo a mais por nível de personagem. */
  hpPerLevel?: number;
  description: string;
  /** Benefícios, um por linha, gravados como característica da ficha. */
  benefits: string[];
}

export const FEATS: Feat[] = [
  {
    id: "agarrador",
    name: "Agarrador",
    srdName: "Grappler",
    prerequisite: { str: 13 },
    description: "Treino de luta agarrada: você sabe segurar, imobilizar e dominar um oponente no corpo a corpo.",
    benefits: [
      "Suas jogadas de ataque contra uma criatura que você esteja agarrando têm vantagem.",
      "Com uma ação, tente prender uma criatura que já esteja agarrando: faça outro teste de agarrar. Se vencer, você e ela ficam impedidos até o agarrão terminar.",
    ],
  },
];

export const ABILITY_NAMES: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição",
  int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};

/** Texto do pré-requisito de um talento ("Força 13"), ou "" sem pré-requisito. */
export function featPrereqLabel(feat: Feat): string {
  return [
    ...(Object.entries(feat.prerequisite ?? {}) as [AbilityKey, number][]).map(([k, v]) => `${ABILITY_NAMES[k]} ${v}`),
    ...(feat.prereqNote ? [feat.prereqNote] : []),
  ].join(", ");
}

/**
 * +1 de atributo que vem com o talento. Com uma opção só, ela entra sozinha; com
 * várias, vale a escolhida. Valor já em 20 não sobe.
 */
export function featIncrease(
  feat: Feat,
  scores: Record<AbilityKey, number>,
  chosen?: Partial<Record<AbilityKey, number>>,
): { increase: Partial<Record<AbilityKey, number>>; error: string | null } {
  const options = (feat.abilityBonus ?? []).filter((k) => (scores[k] ?? 0) < ABILITY_MAX);
  if (options.length === 0) return { increase: {}, error: null };
  const key = feat.abilityBonus!.length === 1 ? options[0] : options.find((k) => (chosen?.[k] ?? 0) > 0);
  return key ? { increase: { [key]: 1 }, error: null } : { increase: {}, error: `Escolha o atributo que ${feat.name} aumenta.` };
}

/** PV a mais por nível vindos dos talentos já escolhidos. */
export const featHpPerLevel = (feats: Feat[], names: string[] = []) =>
  feats.reduce((sum, x) => sum + (names.includes(x.name) ? x.hpPerLevel ?? 0 : 0), 0);

/** Erro se o personagem não puder pegar o talento; null se puder. */
export function checkFeatPrereq(
  feat: Feat,
  scores: Record<AbilityKey, number>,
  knownFeatNames: string[] = []
): string | null {
  if (knownFeatNames.some((n) => n.toLowerCase() === feat.name.toLowerCase())) {
    return `${feat.name} já foi escolhido.`;
  }
  for (const [k, min] of Object.entries(feat.prerequisite ?? {}) as [AbilityKey, number][]) {
    if ((scores[k] ?? 0) < min) return `${feat.name} exige ${ABILITY_NAMES[k]} ${min}.`;
  }
  return null;
}

// ── Bruxo: Dádiva do Pacto e Invocações Sobrenaturais ────────────────────────

export type PactBoonId = "corrente" | "lamina" | "tomo";

export interface PactBoon {
  id: PactBoonId;
  name: string;
  srdName: string;
  description: string;
}

export const PACT_BOONS: PactBoon[] = [
  {
    id: "corrente",
    name: "Pacto da Corrente",
    srdName: "Pact of the Chain",
    description: "Você aprende encontrar familiar e o conjura como ritual, fora do total de magias. O familiar pode ter forma de diabrete, pseudodragão, quasit ou sprite. Ao usar a ação de Ataque, você pode abrir mão de um ataque para o familiar atacar com a reação dele.",
  },
  {
    id: "lamina",
    name: "Pacto da Lâmina",
    srdName: "Pact of the Blade",
    description: "Com uma ação, você cria na mão vazia uma arma corpo a corpo da forma que quiser e tem proficiência com ela. Ela conta como mágica e some se ficar a mais de 1,5 m de você por 1 minuto, se você a dispensar ou se morrer. Um ritual de 1 hora liga uma arma mágica a você como arma do pacto.",
  },
  {
    id: "tomo",
    name: "Pacto do Tomo",
    srdName: "Pact of the Tome",
    description: "Você recebe um Livro das Sombras com três truques à escolha, de quaisquer listas. Com o livro em mãos, você os conjura à vontade; eles contam como magias de bruxo e ficam fora do total de truques. Perdido o livro, um ritual de 1 hora num descanso faz outro.",
  },
];

export interface InvocationPrereq {
  /** Nível mínimo de bruxo. */
  level?: number;
  pact?: PactBoonId;
  /** Exige conhecer o truque explosão mágica. */
  eldritchBlast?: boolean;
}

export interface Invocation {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName: string;
  description: string;
  prereq?: InvocationPrereq;
  /** Perícias que a invocação torna proficientes. */
  grantsSkills?: string[];
}

const atWill = (spell: string, opts: { self?: boolean; noMaterial?: boolean; extra?: string } = {}) =>
  `Conjure ${spell}${opts.self ? " em si mesmo" : ""} quantas vezes quiser${opts.extra ?? ""}, sem gastar espaço de magia${opts.noMaterial ? " nem componente material" : ""}.`;
const oncePerRest = (spell: string) =>
  `Conjure ${spell} gastando um espaço de magia de bruxo. Depois disso, só de novo após um descanso longo.`;

export const INVOCATIONS: Invocation[] = [
  { id: "explosao-agonizante", name: "Explosão Agonizante", srdName: "Agonizing Blast", prereq: { eldritchBlast: true },
    description: "Cada raio de explosão mágica que acertar soma seu mod. de Carisma ao dano." },
  { id: "armadura-de-sombras", name: "Armadura de Sombras", srdName: "Armor of Shadows",
    description: atWill("armadura mágica", { self: true, noMaterial: true }) },
  { id: "passo-ascendente", name: "Passo Ascendente", srdName: "Ascendant Step", prereq: { level: 9 },
    description: atWill("levitar", { self: true, noMaterial: true }) },
  { id: "fala-das-feras", name: "Fala das Feras", srdName: "Beast Speech",
    description: atWill("falar com animais") },
  { id: "influencia-sedutora", name: "Influência Sedutora", srdName: "Beguiling Influence", grantsSkills: ["Enganação", "Persuasão"],
    description: "Você passa a ser proficiente em Enganação e em Persuasão." },
  { id: "sussurros-enfeiticantes", name: "Sussurros Enfeitiçantes", srdName: "Bewitching Whispers", prereq: { level: 7 },
    description: oncePerRest("compulsão") },
  { id: "livro-dos-segredos-antigos", name: "Livro dos Segredos Antigos", srdName: "Book of Ancient Secrets", prereq: { pact: "tomo" },
    description: "Seu Livro das Sombras passa a guardar rituais. Escreva nele duas magias de 1° nível com o descritor ritual, de quaisquer listas: fora do total de magias, você as conjura só como ritual, com o livro em mãos. Magias de bruxo conhecidas com esse descritor também viram ritual. Rituais achados na aventura entram no livro se o nível for até metade do seu nível de bruxo (para cima), ao custo de 2 horas e 50 po de tinta por nível da magia." },
  { id: "correntes-do-carcere", name: "Correntes do Cárcere", srdName: "Chains of Carceri", prereq: { level: 15, pact: "corrente" },
    description: "Conjure imobilizar monstro quantas vezes quiser, sem espaço de magia nem componente material, mas só contra celestial, corruptor ou elemental. A mesma criatura só pode ser alvo de novo depois de um descanso longo." },
  { id: "visao-do-diabo", name: "Visão do Diabo", srdName: "Devil's Sight",
    description: "Você enxerga normalmente na escuridão, mágica ou não, até 36 m." },
  { id: "palavra-temivel", name: "Palavra Temível", srdName: "Dreadful Word", prereq: { level: 7 },
    description: oncePerRest("confusão") },
  { id: "visao-mistica", name: "Visão Mística", srdName: "Eldritch Sight",
    description: atWill("detectar magia") },
  { id: "lanca-mistica", name: "Lança Mística", srdName: "Eldritch Spear", prereq: { eldritchBlast: true },
    description: "O alcance da sua explosão mágica passa a 90 m." },
  { id: "olhos-do-guardiao-das-runas", name: "Olhos do Guardião das Runas", srdName: "Eyes of the Rune Keeper",
    description: "Qualquer escrita fica legível para você." },
  { id: "vigor-infernal", name: "Vigor Infernal", srdName: "Fiendish Vigor",
    description: atWill("vida falsa", { self: true, noMaterial: true, extra: ", sempre como magia de 1° nível" }) },
  { id: "olhar-de-duas-mentes", name: "Olhar de Duas Mentes", srdName: "Gaze of Two Minds",
    description: "Com uma ação, toque um humanoide voluntário: até o fim do seu próximo turno você percebe o mundo pelos sentidos dele, inclusive os especiais, mas fica cego e surdo para o que está à sua volta. Enquanto ele estiver no mesmo plano que você, gastar a ação nos turnos seguintes estica a ligação por mais um turno." },
  { id: "bebedor-de-vida", name: "Bebedor de Vida", srdName: "Lifedrinker", prereq: { level: 12, pact: "lamina" },
    description: "Cada acerto com a arma do pacto causa dano necrótico extra igual ao seu mod. de Carisma (mínimo 1)." },
  { id: "mascara-de-muitas-faces", name: "Máscara de Muitas Faces", srdName: "Mask of Many Faces",
    description: atWill("disfarçar-se") },
  { id: "mestre-das-mil-formas", name: "Mestre das Mil Formas", srdName: "Master of Myriad Forms", prereq: { level: 15 },
    description: atWill("alterar-se") },
  { id: "lacaios-do-caos", name: "Lacaios do Caos", srdName: "Minions of Chaos", prereq: { level: 9 },
    description: oncePerRest("conjurar elemental") },
  { id: "atolar-a-mente", name: "Atolar a Mente", srdName: "Mire the Mind", prereq: { level: 5 },
    description: oncePerRest("lentidão") },
  { id: "visoes-nebulosas", name: "Visões Nebulosas", srdName: "Misty Visions",
    description: atWill("imagem silenciosa", { noMaterial: true }) },
  { id: "um-com-as-sombras", name: "Um com as Sombras", srdName: "One with Shadows", prereq: { level: 5 },
    description: "Em penumbra ou escuridão, use uma ação para ficar invisível. A invisibilidade acaba quando você se move ou usa ação ou reação." },
  { id: "salto-sobrenatural", name: "Salto Sobrenatural", srdName: "Otherworldly Leap", prereq: { level: 9 },
    description: atWill("salto", { self: true, noMaterial: true }) },
  { id: "explosao-repulsora", name: "Explosão Repulsora", srdName: "Repelling Blast", prereq: { eldritchBlast: true },
    description: "Cada raio de explosão mágica que acertar pode empurrar a criatura até 3 m para longe de você, em linha reta." },
  { id: "escultor-de-carne", name: "Escultor de Carne", srdName: "Sculptor of Flesh", prereq: { level: 7 },
    description: oncePerRest("polimorfia") },
  { id: "sinal-de-mau-agouro", name: "Sinal de Mau Agouro", srdName: "Sign of Ill Omen", prereq: { level: 5 },
    description: oncePerRest("rogar maldição") },
  { id: "ladrao-dos-cinco-destinos", name: "Ladrão dos Cinco Destinos", srdName: "Thief of Five Fates",
    description: oncePerRest("perdição") },
  { id: "lamina-sedenta", name: "Lâmina Sedenta", srdName: "Thirsting Blade", prereq: { level: 5, pact: "lamina" },
    description: "Ao usar a ação de Ataque, você golpeia duas vezes com a arma do pacto em vez de uma." },
  { id: "visoes-de-reinos-distantes", name: "Visões de Reinos Distantes", srdName: "Visions of Distant Realms", prereq: { level: 15 },
    description: atWill("olho arcano") },
  { id: "voz-do-mestre-da-corrente", name: "Voz do Mestre da Corrente", srdName: "Voice of the Chain Master", prereq: { pact: "corrente" },
    description: "Enquanto estiverem no mesmo plano, você fala por telepatia com o familiar e percebe pelos sentidos dele. Fazendo isso, também pode falar pela boca dele, com a sua voz, mesmo que ele não saiba falar." },
  { id: "sussurros-do-tumulo", name: "Sussurros do Túmulo", srdName: "Whispers of the Grave", prereq: { level: 9 },
    description: atWill("falar com os mortos") },
  { id: "visao-bruxa", name: "Visão Bruxa", srdName: "Witch Sight", prereq: { level: 15 },
    description: "Você vê a forma verdadeira de metamorfos e de criaturas escondidas por magia de ilusão ou de transmutação, se estiverem a até 9 m e na sua linha de visão." },
];

/** Invocações conhecidas por nível de bruxo (0 no 1° nível). */
export function invocationsKnownAt(warlockLevel: number): number {
  const steps: [number, number][] = [[18, 8], [15, 7], [12, 6], [9, 5], [7, 4], [5, 3], [2, 2]];
  for (const [lv, n] of steps) if (warlockLevel >= lv) return n;
  return 0;
}

/** Nível de bruxo em que se escolhe a Dádiva do Pacto. */
export const PACT_BOON_LEVEL = 3;

const ELDRITCH_BLAST_NAMES = ["explosão mágica", "eldritch blast"];

/** Diz se o conjunto de magias conhecidas (em minúsculas) inclui explosão mágica. */
export function knowsEldritchBlast(knownSpellNames: Iterable<string>): boolean {
  for (const n of knownSpellNames) if (ELDRITCH_BLAST_NAMES.includes(n.toLowerCase())) return true;
  return false;
}

/** Texto dos pré-requisitos de uma invocação, ou "" se não houver. */
export function invocationPrereqLabel(inv: Invocation): string {
  const parts: string[] = [];
  if (inv.prereq?.level) parts.push(`${inv.prereq.level}° nível`);
  if (inv.prereq?.pact) parts.push(PACT_BOONS.find((p) => p.id === inv.prereq?.pact)?.name ?? inv.prereq.pact);
  if (inv.prereq?.eldritchBlast) parts.push("truque explosão mágica");
  return parts.join(", ");
}

/** Erro se o bruxo não puder aprender a invocação; null se puder. */
export function checkInvocationPrereq(
  inv: Invocation,
  ctx: { warlockLevel: number; pactBoon?: PactBoonId | null; knowsEldritchBlast: boolean }
): string | null {
  const p = inv.prereq;
  if (!p) return null;
  if (p.level && ctx.warlockLevel < p.level) return `${inv.name} exige bruxo de ${p.level}° nível.`;
  if (p.pact && ctx.pactBoon !== p.pact) {
    return `${inv.name} exige ${PACT_BOONS.find((b) => b.id === p.pact)?.name ?? p.pact}.`;
  }
  if (p.eldritchBlast && !ctx.knowsEldritchBlast) return `${inv.name} exige o truque explosão mágica.`;
  return null;
}
