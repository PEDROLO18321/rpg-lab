// ─── TORMENTA 20 — Regras de mesa (modo Jogar) ───────────────────────────────
// Funções puras sobre os dados de regra: ataque, dano, crítico, descanso,
// sangramento e custo de magia. Sem I/O — a UI decide o que fazer com elas.
// Fonte: Livro Básico, Capítulo 5 (Combate) e Apêndice.

import { SPELL_PM_COST, type AttrKey, type Skill } from "./data";
import type { Weapon } from "./items";
import { CONDITION_BY_ID, type Alvo, type Restricao } from "./conditions";
import {
  resolveCondicoes, deslocamentoFinal, modificadorDePericia, type CondicoesResolvidas,
} from "./effects";

// ─── CRÍTICO ─────────────────────────────────────────────────────────────────
// "Cada arma tem uma margem de ameaça (18, 19 ou 20) e um multiplicador (x2, x3
// ou x4). Quando nenhuma margem aparece, será 20. Quando nenhum multiplicador
// aparece, será x2." A coluna da tabela de armas vem como "19", "x3", "19/x3"
// ou "—" (arma que não causa dano, como a rede).

export interface CriticalSpec { threat: number; multiplier: number }

export function parseCritical(critical: string): CriticalSpec | null {
  if (!critical || critical === "—") return null;
  let threat = 20;
  let multiplier = 2;
  for (const part of critical.split("/")) {
    const p = part.trim();
    if (p.startsWith("x")) multiplier = parseInt(p.slice(1)) || 2;
    else if (/^\d+$/.test(p)) threat = parseInt(p);
  }
  return { threat, multiplier };
}

// ─── DANO ────────────────────────────────────────────────────────────────────
// "1d8"; armas duplas e adaptáveis trazem duas faces ("1d6/1d6", "1d10/1d12") —
// a ficha usa a primeira, que é o uso padrão da arma.

export interface DamageDice { count: number; sides: number }

export function parseDamageDice(damage: string): DamageDice | null {
  const first = damage.split("/")[0]?.trim() ?? "";
  const m = first.match(/^(\d*)d(\d+)$/);
  if (!m) return null;
  return { count: parseInt(m[1] || "1"), sides: parseInt(m[2]) };
}

/**
 * Multiplica os dados de dano no acerto crítico. "Bônus numéricos de dano,
 * assim como dados extras, não são multiplicados" — por isso só `count` cresce.
 */
export function criticalDamageDice(dice: DamageDice, multiplier: number): DamageDice {
  return { count: dice.count * multiplier, sides: dice.sides };
}

// ─── ATAQUE ──────────────────────────────────────────────────────────────────
// "Teste de ataque é um tipo específico de teste de perícia: Luta para um
// ataque corpo a corpo, Pontaria para um ataque à distância."

const RANGED_GROUP = "Ataque à Distância";

export function isRanged(weapon: Weapon): boolean {
  return weapon.group === RANGED_GROUP;
}

export function attackSkillId(weapon: Weapon): "luta" | "pontaria" {
  return isRanged(weapon) ? "pontaria" : "luta";
}

/**
 * "Dano com arma corpo a corpo ou de arremesso = dano da arma + modificador de
 * Força. Dano com arma de disparo = dano da arma." Arcos, bestas e armas de
 * fogo são de disparo; as arremessáveis (azagaia, machadinha…) continuam
 * somando Força, e a funda diz isso explicitamente na coluna Especial.
 */
export function damageUsesStrength(weapon: Weapon): boolean {
  if (!isRanged(weapon)) return true;
  const special = weapon.special ?? "";
  return special.includes("Arremessável") || special.includes("mod. de Força ao dano");
}

// ─── DESCANSO (pág. 108) ─────────────────────────────────────────────────────
// "Com uma noite de descanso (oito horas de sono), você recupera PV e PM de
// acordo com seu nível e condições de descanso."

export type RestQuality = "ruim" | "normal" | "confortavel" | "luxuosa";

export const REST_LABEL: Record<RestQuality, string> = {
  ruim: "Ruim — ao relento",
  normal: "Normal — estalagem comum",
  confortavel: "Confortável",
  luxuosa: "Luxuosa",
};

export function restRecovery(level: number, quality: RestQuality): number {
  switch (quality) {
    case "ruim": return Math.floor(level / 2);
    case "confortavel": return level * 2;
    case "luxuosa": return level * 3;
    default: return level;
  }
}

// ─── FERIMENTOS & MORTE (pág. 217) ───────────────────────────────────────────
// "Quando seus pontos de vida chegam a –10 ou a um número negativo igual à
// metade de seus PV totais (o que for menor), você morre."

export function deathThreshold(pvMax: number): number {
  return -Math.max(10, Math.floor(pvMax / 2));
}

/** 0 PV ou menos: cai inconsciente e começa a sangrar. */
export function isDying(pvCurrent: number): boolean {
  return pvCurrent <= 0;
}

export function isDead(pvCurrent: number, pvMax: number): boolean {
  return pvCurrent <= deathThreshold(pvMax);
}

/** Teste de Constituição (CD 15) no início do turno para estabilizar. */
export const STABILIZE_DC = 15;

// ─── PONTOS TEMPORÁRIOS (pág. 108) ───────────────────────────────────────────
// "Pontos temporários são sempre os primeiros a serem gastos."

export interface Pool { current: number; temp: number }

/** Gasta `amount` do par (temporários primeiro). `floor` limita o valor final. */
export function spendFromPool(pool: Pool, amount: number, floor: number): Pool {
  const fromTemp = Math.min(pool.temp, amount);
  const rest = amount - fromTemp;
  return { current: Math.max(floor, pool.current - rest), temp: pool.temp - fromTemp };
}

/** Recupera até o máximo — "você nunca pode recuperar mais do que perdeu". */
export function recoverToMax(current: number, amount: number, max: number): number {
  return Math.min(max, current + amount);
}

// ─── MAGIA ───────────────────────────────────────────────────────────────────

/**
 * Custo em PM do círculo. `extra`: `true` = alquebrado (+1) ou o aumento de
 * custo já resolvido pelas condições (`modificadores.custoPM`).
 */
export function spellPmCost(circle: 1 | 2 | 3 | 4 | 5, extra: boolean | number): number {
  return SPELL_PM_COST[circle] + (typeof extra === "number" ? extra : extra ? 1 : 0);
}

// ─── CONDIÇÕES NA FICHA ──────────────────────────────────────────────────────
// Liga as condições marcadas no modo Jogar aos números da ficha. A regra de
// acúmulo (mesmo efeito não soma, vale o mais severo) mora em effects.ts; aqui
// só se aplica o resultado e se explica de onde veio cada número.

/** Uma condição mexendo num alvo. `ignorado` = perdeu para outra mais severa. */
export interface OrigemMod {
  condicao: string;
  nome: string;
  alvo: Alvo;
  valor: number;
  ignorado: boolean;
}

export interface ValorEfetivo {
  base: number;
  efetivo: number;
  origens: OrigemMod[];
}

export interface CondicaoDerivada { id: string; nome: string; origem: string }

export interface CondicoesNaFicha {
  r: CondicoesResolvidas;
  /** Em vigor sem terem sido marcadas: impostas por outra ou por repetição. */
  derivadas: CondicaoDerivada[];
}

const nomeCond = (id: string) => CONDITION_BY_ID[id]?.name ?? id;

export function condicoesNaFicha(marcadas: string[]): CondicoesNaFicha {
  const r = resolveCondicoes(marcadas);
  const derivadas = r.ativas
    .filter((id) => !marcadas.includes(id))
    .map((id) => {
      const pai = r.ativas.find((a) => CONDITION_BY_ID[a]?.impoe?.includes(id));
      return { id, nome: nomeCond(id), origem: pai ? `imposta por ${nomeCond(pai)}` : "por repetição" };
    });
  return { r, derivadas };
}

/**
 * Origens de um grupo de alvos em que só o mais severo vale (por sinal): a
 * maior penalidade e o maior bônus ficam, o resto é marcado como ignorado.
 */
export function origensDoGrupo(ativas: string[], alvos: Alvo[]): OrigemMod[] {
  const lista: OrigemMod[] = [];
  for (const id of ativas) {
    for (const ef of CONDITION_BY_ID[id]?.effects ?? []) {
      if (!alvos.includes(ef.alvo) || !ef.valor) continue;
      lista.push({ condicao: id, nome: nomeCond(id), alvo: ef.alvo, valor: ef.valor, ignorado: true });
    }
  }
  const neg = lista.filter((o) => o.valor < 0).sort((a, b) => a.valor - b.valor)[0];
  const pos = lista.filter((o) => o.valor > 0).sort((a, b) => b.valor - a.valor)[0];
  if (neg) neg.ignorado = false;
  if (pos) pos.ignorado = false;
  return lista;
}

const somaValida = (o: OrigemMod[]) => o.filter((x) => !x.ignorado).reduce((a, x) => a + x.valor, 0);

/** Grupos de alvo que afetam uma perícia — espelha `modificadorDePericia`. */
function gruposDaPericia(skill: Skill): Alvo[][] {
  const g: Alvo[][] = [["pericias"]];
  if (skill.id === "luta" || skill.id === "pontaria") g.push(["ataque"]);
  if (skill.id === "luta") g.push(["ataqueCorpo"]);
  if (skill.id === "reflexos") g.push(["reflexos"]);
  if (skill.id === "percepcao") g.push(["percepcao"]);
  if (skill.id === "iniciativa") g.push(["iniciativa"]);
  if (skill.attr === "for" || skill.attr === "des") g.push(["fisicas", "forDes"]);
  else if (skill.attr === "con") g.push(["fisicas"]);
  else g.push(["mentais"]);
  return g;
}

export function periciaSobCondicoes(skill: Skill, base: number, r: CondicoesResolvidas): ValorEfetivo {
  const origens = gruposDaPericia(skill).flatMap((g) => origensDoGrupo(r.ativas, g));
  return { base, efetivo: base + modificadorDePericia(r.modificadores, skill), origens };
}

/** Teste de atributo puro: físicas (For/Des/Con) ou mentais (Int/Sab/Car). */
export function atributoSobCondicoes(attr: AttrKey, base: number, r: CondicoesResolvidas): ValorEfetivo {
  const grupo: Alvo[] = attr === "for" || attr === "des" ? ["fisicas", "forDes"] : attr === "con" ? ["fisicas"] : ["mentais"];
  const origens = origensDoGrupo(r.ativas, grupo);
  return { base, efetivo: base + somaValida(origens), origens };
}

export interface DefesaEfetiva extends ValorEfetivo {
  /** Ajustes que só valem contra um tipo de ataque (Caído, por exemplo). */
  situacional: OrigemMod[];
}

export function defesaSobCondicoes(base: number, r: CondicoesResolvidas): DefesaEfetiva {
  const origens = origensDoGrupo(r.ativas, ["defesa"]);
  return {
    base,
    efetivo: base + r.modificadores.defesa,
    origens,
    situacional: [
      ...origensDoGrupo(r.ativas, ["defesaCorpo"]),
      ...origensDoGrupo(r.ativas, ["defesaDistancia"]),
    ],
  };
}

export interface DeslocamentoEfetivo { base: number; efetivo: number; origens: string[] }

export function deslocamentoSobCondicoes(base: number, r: CondicoesResolvidas): DeslocamentoEfetivo {
  const origens: string[] = [];
  for (const id of r.ativas) {
    for (const ef of CONDITION_BY_ID[id]?.effects ?? []) {
      if (ef.alvo !== "deslocamento") continue;
      if (ef.fator !== undefined) origens.push(`${nomeCond(id)} ${ef.fator === 0 ? "zera" : `×${ef.fator}`}`);
      if (ef.maximo !== undefined) origens.push(`${nomeCond(id)} máx. ${ef.maximo}m`);
      if (ef.valor) origens.push(`${nomeCond(id)} ${sinal(ef.valor)}m`);
    }
  }
  return { base, efetivo: deslocamentoFinal(base, r.deslocamento), origens };
}

/** "+2" / "−5" com sinal de menos tipográfico. */
export function sinal(n: number): string {
  return n >= 0 ? `+${n}` : `−${Math.abs(n)}`;
}

/** "Desprevenido −5; Vulnerável −2 ignorado — acúmulo de efeitos". */
export function explicarOrigens(origens: OrigemMod[]): string {
  if (origens.length === 0) return "";
  const txt = origens.map((o) => `${o.nome} ${sinal(o.valor)}${o.ignorado ? " ignorado" : ""}`).join("; ");
  return origens.some((o) => o.ignorado) ? `${txt} — acúmulo de efeitos` : txt;
}

export const RESTRICAO_LABEL: Record<Restricao, string> = {
  "sem-acoes": "não pode fazer ações",
  "sem-reacoes": "não pode fazer reações",
  "so-acoes-mentais": "só ações puramente mentais",
  "falha-reflexos": "falha automaticamente em Reflexos",
  "sem-correr-investir": "não pode correr nem investir",
  "nao-ouve": "não ouve",
  "nao-observa-percepcao": "não pode fazer testes de Percepção para observar",
  "golpe-de-misericordia": "sujeito a golpe de misericórdia",
  "camuflagem-total-alvos": "todos os alvos têm camuflagem total",
};
