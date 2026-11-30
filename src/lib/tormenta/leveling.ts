// ─── TORMENTA 20 (JdA) — Progressão de Nível (cap. 1: "Subindo de Nível") ─────
// Do 1º ao 20º nível. Funções puras, sem I/O: a rota monta o plano com
// buildLevelUpPlan e só aplica numa transação.
//
// Regras gerais (JdA, pág. 34-35):
//  - PV/PM: valor por nível da classe + atributo (VALOR direto, sem modificador);
//    a cada nível o personagem ganha no mínimo 1 PV.
//  - Bônus em perícias: metade do nível (arred. baixo) + treino (+2 do 1º ao 6º,
//    +4 do 7º ao 14º, +6 do 15º em diante) — implementado em data.ts.
//  - Atributos NÃO sobem sozinhos: só pelo poder "Aumento de Atributo" (+1 num
//    atributo; várias vezes, mas só UMA vez por patamar de jogo para o mesmo
//    atributo). Patamares: iniciante 1-4, veterano 5-10, campeão 11-16, lenda 17-20.
//  - Do 2º nível em diante escolhe UM poder por nível: da lista da classe OU
//    qualquer poder geral cujo pré-requisito cumpra.
//  - Conjuradores completos (Arcanista, Clérigo): 2º círculo no 5º nível, 3º no
//    9º, 4º no 13º, 5º no 17º; aprendem 1 magia nova por nível.
//  - Conjuradores por escola (Bardo, Druida): 2º círculo no 6º nível, 3º no 10º,
//    4º no 14º (nunca o 5º); 1 magia nova a cada nível PAR.
//  - Arcanista/Feiticeiro: 1 magia só em níveis ÍMPARES (3º, 5º…). Arcanista/Mago:
//    +1 magia ao alcançar cada novo círculo.

import { CLASS_BY_ID, pmMax, pvMax, type TormentaClass } from "./classes";
import type { AttrKey } from "./data";
import type { PowerCategory } from "./powers/types";

export const MAX_LEVEL = 20;

// Tabela 1-3: Níveis de Personagem — XP mínimo para alcançar cada nível.
export const XP_THRESHOLDS: number[] = [
  0, // índice 0 não usado
  0, 1000, 3000, 6000, 10000, 15000, 21000, 28000, 36000, 45000,
  55000, 66000, 78000, 91000, 105000, 120000, 136000, 153000, 171000, 190000,
];

export function nextLevel(level: number): number | null {
  return level < MAX_LEVEL ? level + 1 : null;
}

// ── Pontos de Vida / Pontos de Mana ───────────────────────────────────────────

// Compatibilidade com os nomes antigos: agora recebem o VALOR do atributo.
export function computePvMax(classId: string, level: number, con: number): number {
  return pvMax(classId, level, con);
}

export function computePmMax(classId: string, level: number, keyAttr: number): number {
  return pmMax(classId, level, keyAttr);
}

// ── Progressão de Magia ───────────────────────────────────────────────────────

export interface CasterProgression {
  maxCircle: 1 | 2 | 3 | 4 | 5;
  circleAtLevel: Partial<Record<2 | 3 | 4 | 5, number>>;
  spellLevelRule: "all" | "even"; // em quais níveis (a partir do 2º) ganha 1 magia nova
}

export function casterProgressionFor(cls: TormentaClass): CasterProgression | null {
  const sc = cls.spellcasting;
  if (!sc) return null;
  const circleAtLevel: CasterProgression["circleAtLevel"] = {};
  for (const [circle, atLevel] of Object.entries(sc.circleLevel)) {
    if (Number(circle) >= 2) circleAtLevel[Number(circle) as 2 | 3 | 4 | 5] = atLevel;
  }
  return { maxCircle: sc.maxCircle, circleAtLevel, spellLevelRule: sc.learnsEvenLevelsOnly ? "even" : "all" };
}

export function maxCircleAtLevel(prog: CasterProgression, level: number): number {
  let circle = 1;
  for (const [c, atLevel] of Object.entries(prog.circleAtLevel)) {
    if (level >= (atLevel as number)) circle = Math.max(circle, Number(c));
  }
  return circle;
}

// Círculo desbloqueado exatamente NESTE nível (null se nenhum círculo novo).
export function circleUnlockedAt(prog: CasterProgression, level: number): number | null {
  for (const [c, atLevel] of Object.entries(prog.circleAtLevel)) {
    if (atLevel === level) return Number(c);
  }
  return null;
}

// Quantas magias novas são aprendidas ao alcançar `level` (a partir do 2º).
// Feiticeiro é a única exceção de cadência (ímpar em vez de todo nível).
export function spellGainAtLevel(classId: string, pathId: string | null, level: number, prog: CasterProgression): number {
  if (level < 2) return 0;
  if (classId === "arcanista" && pathId === "feiticeiro") {
    return level % 2 === 1 ? 1 : 0; // 3º, 5º, 7º...
  }
  if (prog.spellLevelRule === "even") return level % 2 === 0 ? 1 : 0;
  return 1;
}

// Mago: 1 magia extra do círculo recém-alcançado, além do ganho normal do nível.
export function bonusMageSpellAt(classId: string, pathId: string | null, level: number, prog: CasterProgression): number {
  if (classId !== "arcanista" || pathId !== "mago") return 0;
  return circleUnlockedAt(prog, level) !== null ? 1 : 0;
}

// ── Aumento de Atributo ───────────────────────────────────────────────────────

export interface ChosenPower {
  level: number;
  id: string;
  name: string;
  category: PowerCategory;
  description: string; // copiado do catálogo no momento da escolha (a ficha não depende de lookups posteriores)
  prerequisite?: string;
  classId?: string;
  attrKey?: AttrKey;   // preenchido só para "aumento-de-atributo"
  attrAmount?: number; // sempre +1 no JdA
  fixed?: boolean;     // true = característica automática da classe (não é escolha)
}

export function countAttributeIncreases(powers: ChosenPower[], attr: AttrKey): number {
  return powers.filter((p) => p.id === "aumento-de-atributo" && p.attrKey === attr).length;
}

// Patamar de jogo do nível: 1 iniciante (1-4), 2 veterano (5-10), 3 campeão (11-16), 4 lenda (17-20).
export function patamarDoNivel(level: number): 1 | 2 | 3 | 4 {
  if (level <= 4) return 1;
  if (level <= 10) return 2;
  if (level <= 16) return 3;
  return 4;
}

// No JdA o aumento é sempre +1.
export function nextAttributeIncreaseAmount(_powers: ChosenPower[], _attr: AttrKey): 1 {
  return 1;
}

// Só pode aumentar o mesmo atributo uma vez por patamar. `level` = nível em que
// o novo poder seria escolhido.
export function canIncreaseAttribute(powers: ChosenPower[], attr: AttrKey, level: number): boolean {
  const patamar = patamarDoNivel(level);
  return !powers.some((p) => p.id === "aumento-de-atributo" && p.attrKey === attr && patamarDoNivel(p.level) === patamar);
}

// ── Plano de subida de nível ──────────────────────────────────────────────────

export interface LevelUpPlan {
  fromLevel: number;
  toLevel: number;
  requiresPowerPick: boolean; // sempre true do 2º nível em diante
  spellsGained: number;       // inclui bônus de Mago, se aplicável
  circleUnlocked: number | null;
}

export function buildLevelUpPlan(classId: string, pathId: string | null, fromLevel: number): LevelUpPlan | null {
  const toLevel = nextLevel(fromLevel);
  if (toLevel === null) return null;
  const cls = CLASS_BY_ID[classId];
  const prog = cls ? casterProgressionFor(cls) : null;
  const spellsGained = prog ? spellGainAtLevel(classId, pathId, toLevel, prog) + bonusMageSpellAt(classId, pathId, toLevel, prog) : 0;
  return {
    fromLevel,
    toLevel,
    requiresPowerPick: toLevel >= 2,
    spellsGained,
    circleUnlocked: prog ? circleUnlockedAt(prog, toLevel) : null,
  };
}
