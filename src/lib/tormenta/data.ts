// ─── TORMENTA 20 — núcleo de regras (Livro Básico "Jogo do Ano", JdA) ────────
// Atributos For/Des/Con/Int/Sab/Car em valor DIRETO (0 = média humana; sem
// modificador derivado). PV/PM por classe, Defesa = 10 + Des + armadura/escudo.
// Fonte: JdA, cap. 1 (Atributos, Perícias, Defesa, Tamanho), cap. 4 (Magia).

// ─── ATRIBUTOS ───────────────────────────────────────────────────────────────

export type AttrKey = "for" | "des" | "con" | "int" | "sab" | "car";

export const ATTR_KEYS: AttrKey[] = ["for", "des", "con", "int", "sab", "car"];

export const ATTR_LABEL: Record<AttrKey, string> = {
  for: "Força",
  des: "Destreza",
  con: "Constituição",
  int: "Inteligência",
  sab: "Sabedoria",
  car: "Carisma",
};

export const ATTR_ABBR: Record<AttrKey, string> = {
  for: "For",
  des: "Des",
  con: "Con",
  int: "Int",
  sab: "Sab",
  car: "Car",
};

export type TormentaAttrs = Record<AttrKey, number>;

/**
 * No JdA o valor do atributo já é o número somado nos testes. Mantida como
 * identidade só para as telas antigas não quebrarem: não há mais tabela de
 * modificador (a antiga "Tabela 1-1" do D&D-like foi removida).
 */
export function attrMod(value: number): number {
  return value;
}

// Tabela 1-1 (JdA): custo em pontos de cada valor. Todos começam em 0 e o
// jogador recebe 10 pontos; reduzir um atributo a –1 devolve 1 ponto.
export const POINT_BUY_COST: Record<number, number> = {
  [-1]: -1, 0: 0, 1: 1, 2: 2, 3: 4, 4: 7,
};
export const POINT_BUY_TOTAL = 10;
export const POINT_BUY_MIN = -1;
export const POINT_BUY_MAX = 4;

/** Soma dos custos. Valor fora da tabela (5+, –2…) não é comprável: devolve NaN. */
export function pointBuyCost(attrs: TormentaAttrs): number {
  return ATTR_KEYS.reduce((sum, k) => sum + (POINT_BUY_COST[attrs[k]] ?? NaN), 0);
}

/** Compra válida: todos na faixa e custo total <= 10. */
export function isPointBuyValid(attrs: TormentaAttrs): boolean {
  const cost = pointBuyCost(attrs);
  return Number.isFinite(cost) && cost <= POINT_BUY_TOTAL;
}

// Rolagem alternativa (Tabela 1-1): 4d6 descartando o menor, seis vezes.
// Total do 4d6 -> valor do atributo.
export const ROLL_TO_ATTR: { min: number; max: number; attr: number }[] = [
  { min: 0, max: 7, attr: -2 },
  { min: 8, max: 9, attr: -1 },
  { min: 10, max: 11, attr: 0 },
  { min: 12, max: 13, attr: 1 },
  { min: 14, max: 15, attr: 2 },
  { min: 16, max: 17, attr: 3 },
  { min: 18, max: 99, attr: 4 },
];

export function rollToAttr(total: number): number {
  return ROLL_TO_ATTR.find((r) => total >= r.min && total <= r.max)!.attr;
}

/** 4d6 descartando o menor dado. */
export function roll4d6DropLowest(dice: [number, number, number, number]): number {
  return dice.reduce((a, b) => a + b, 0) - Math.min(...dice);
}

/** Regra do livro: os seis valores precisam somar pelo menos 6, senão rerrola o menor. */
export const ROLL_MIN_SUM = 6;
export function rollSetValid(values: number[]): boolean {
  return values.reduce((a, b) => a + b, 0) >= ROLL_MIN_SUM;
}

/** Abaixo de –5 em um atributo há efeito fatal/incapacitante (JdA, "Atributos Mínimos"). */
export const ATTR_FLOOR = -5;

// ─── PERÍCIAS (Tabela 2-1, 29 perícias) ──────────────────────────────────────

export interface Skill {
  id: string;
  name: string;
  attr: AttrKey;
  trainedOnly: boolean;  // "Somente Treinada?"
  armorPenalty: boolean; // "Penalidade de Armadura?"
}

export const SKILLS: Skill[] = [
  { id: "acrobacia",     name: "Acrobacia",     attr: "des", trainedOnly: false, armorPenalty: true  },
  { id: "adestramento",  name: "Adestramento",  attr: "car", trainedOnly: true,  armorPenalty: false },
  { id: "atletismo",     name: "Atletismo",     attr: "for", trainedOnly: false, armorPenalty: false },
  { id: "atuacao",       name: "Atuação",       attr: "car", trainedOnly: true , armorPenalty: false },
  { id: "cavalgar",      name: "Cavalgar",      attr: "des", trainedOnly: false, armorPenalty: false },
  { id: "conhecimento",  name: "Conhecimento",  attr: "int", trainedOnly: true,  armorPenalty: false },
  { id: "cura",          name: "Cura",          attr: "sab", trainedOnly: false, armorPenalty: false },
  { id: "diplomacia",    name: "Diplomacia",    attr: "car", trainedOnly: false, armorPenalty: false },
  { id: "enganacao",     name: "Enganação",     attr: "car", trainedOnly: false, armorPenalty: false },
  { id: "fortitude",     name: "Fortitude",     attr: "con", trainedOnly: false, armorPenalty: false },
  { id: "furtividade",   name: "Furtividade",   attr: "des", trainedOnly: false, armorPenalty: true  },
  { id: "guerra",        name: "Guerra",        attr: "int", trainedOnly: true,  armorPenalty: false },
  { id: "iniciativa",    name: "Iniciativa",    attr: "des", trainedOnly: false, armorPenalty: false },
  { id: "intimidacao",   name: "Intimidação",   attr: "car", trainedOnly: false, armorPenalty: false },
  { id: "intuicao",      name: "Intuição",      attr: "sab", trainedOnly: false, armorPenalty: false },
  { id: "investigacao",  name: "Investigação",  attr: "int", trainedOnly: false, armorPenalty: false },
  { id: "jogatina",      name: "Jogatina",      attr: "car", trainedOnly: true,  armorPenalty: false },
  { id: "ladinagem",     name: "Ladinagem",     attr: "des", trainedOnly: true,  armorPenalty: true  },
  { id: "luta",          name: "Luta",          attr: "for", trainedOnly: false, armorPenalty: false },
  { id: "misticismo",    name: "Misticismo",    attr: "int", trainedOnly: true,  armorPenalty: false },
  { id: "nobreza",       name: "Nobreza",       attr: "int", trainedOnly: true,  armorPenalty: false },
  { id: "oficio",        name: "Ofício",        attr: "int", trainedOnly: true,  armorPenalty: false },
  { id: "percepcao",     name: "Percepção",     attr: "sab", trainedOnly: false, armorPenalty: false },
  { id: "pilotagem",     name: "Pilotagem",     attr: "des", trainedOnly: true,  armorPenalty: false },
  { id: "pontaria",      name: "Pontaria",      attr: "des", trainedOnly: false, armorPenalty: false },
  { id: "reflexos",      name: "Reflexos",      attr: "des", trainedOnly: false, armorPenalty: false },
  { id: "religiao",      name: "Religião",      attr: "sab", trainedOnly: true,  armorPenalty: false },
  { id: "sobrevivencia", name: "Sobrevivência", attr: "sab", trainedOnly: false, armorPenalty: false },
  { id: "vontade",       name: "Vontade",       attr: "sab", trainedOnly: false, armorPenalty: false },
];

export const SKILL_BY_ID: Record<string, Skill> = Object.fromEntries(
  SKILLS.map((s) => [s.id, s]),
);

// Bônus de treinamento (JdA, cap. 2): +2 do 1º ao 6º nível, +4 do 7º ao 14º,
// +6 do 15º em diante.
export function trainingBonus(level: number): number {
  if (level >= 15) return 6;
  if (level >= 7) return 4;
  return 2;
}

/**
 * Valor de perícia = metade do nível (arred. p/ baixo) + atributo-chave +
 * bônus de treinamento (se treinado) + extras (itens, poderes...).
 * `attrValue` é o valor direto do atributo, não um modificador.
 */
export function skillBonus(level: number, attrValue: number, trained: boolean, extra = 0): number {
  return Math.floor(level / 2) + attrValue + (trained ? trainingBonus(level) : 0) + extra;
}

/** Nome antigo, mantido p/ compatibilidade. Agora o treino varia com o nível. */
export function skillModifier(level: number, attributeMod: number, trained: boolean): number {
  return skillBonus(level, attributeMod, trained);
}

// ─── MAGIA ───────────────────────────────────────────────────────────────────

// Tabela 4-1: Custo de Magias, por círculo.
export const SPELL_PM_COST: Record<1 | 2 | 3 | 4 | 5, number> = { 1: 1, 2: 3, 3: 6, 4: 10, 5: 15 };

export type MagicSchool = "Abjuração" | "Adivinhação" | "Convocação" | "Encantamento" | "Evocação" | "Ilusão" | "Necromancia" | "Transmutação";
export const MAGIC_SCHOOLS: MagicSchool[] = [
  "Abjuração", "Adivinhação", "Convocação", "Encantamento", "Evocação", "Ilusão", "Necromancia", "Transmutação",
];
export type MagicTradition = "arcana" | "divina";
export const MAGIC_TRADITIONS: MagicTradition[] = ["arcana", "divina"];

// ─── DEFESA & DESLOCAMENTO ───────────────────────────────────────────────────

export const BASE_DEFENSE = 10;
export const BASE_MOVEMENT = 9; // metros (6 quadrados)

/** Defesa = 10 + Destreza (valor direto) + bônus de armadura + bônus de escudo (+ outros). */
export function defense(des: number, armorBonus: number, shieldBonus: number, otherBonus = 0): number {
  return BASE_DEFENSE + des + armorBonus + shieldBonus + otherBonus;
}

/** Nome antigo, mantido p/ compatibilidade. */
export const computeDefense = defense;

// ─── TAMANHOS ────────────────────────────────────────────────────────────────

export type CreatureSize = "Minúsculo" | "Pequeno" | "Médio" | "Grande" | "Enorme" | "Colossal";

// Tabela 1-21. Espaço em metros (lado do quadrado); modificadores de
// Furtividade e de manobras de combate (o de manobras é o inverso).
export const SIZE_TABLE: Record<CreatureSize, { space: number; stealth: number; maneuvers: number }> = {
  "Minúsculo": { space: 1.5, stealth: 5, maneuvers: -5 },
  "Pequeno": { space: 1.5, stealth: 2, maneuvers: -2 },
  "Médio": { space: 1.5, stealth: 0, maneuvers: 0 },
  "Grande": { space: 3, stealth: -2, maneuvers: 2 },
  "Enorme": { space: 4.5, stealth: -5, maneuvers: 5 },
  "Colossal": { space: 9, stealth: -10, maneuvers: 10 },
};
