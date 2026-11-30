// ─── TORMENTA 20 — Acúmulo de Efeitos (JdA) ──────────────────────────────────
// Funções puras, sem I/O. Duas regras do livro, ambas implementadas aqui:
//
// 1) Apêndice, pág. 394 ("Lista de Condições"): "condições com os mesmos
//    efeitos não se acumulam; aplique apenas os mais severos" (vulnerável +
//    desprevenido = –5 na Defesa, não –7). Vale entre condições, não importa a
//    fonte. É o que `resolveCondicoes` faz.
// 2) Cap. 5, "Acumulando Efeitos" (pág. 232): a interação depende da ORIGEM
//    do efeito. Habilidades e perícias acumulam entre si, exceto se vierem da
//    mesma habilidade/perícia; itens, magias, parceiros e ambiente acumulam
//    com outras origens, mas não entre si (dois itens +1 não dão +2).
//    É o que `acumularBonus` faz — para bônus, que não são condições.

import {
  CONDITION_BY_ID,
  ALVOS,
  type Alvo,
  type Restricao,
} from "./conditions";
import type { Skill } from "./data";

export interface DeslocamentoResolvido {
  /** Multiplicador (menor fator entre as condições; 1 = sem alteração). */
  fator: number;
  /** Teto em metros (menor entre as condições), ou null. */
  maximo: number | null;
  /** Ajuste fixo em metros (ex.: Sobrecarregado –3). */
  ajuste: number;
}

export interface CondicoesResolvidas {
  /** Condições em vigor depois de escalonar e expandir as impostas. */
  ativas: string[];
  /** Modificador final por alvo (penalidade mais severa + bônus mais forte). */
  modificadores: Record<Alvo, number>;
  deslocamento: DeslocamentoResolvido;
  restricoes: Restricao[];
  avisos: string[];
}

const nome = (id: string) => CONDITION_BY_ID[id]?.name ?? id;

/**
 * Aplica as condições na ordem dada. Ficar sob uma condição que você já tem
 * a troca pela versão pior (`repetida`): fatigado duas vezes → exausto.
 */
function escalonar(ids: string[], avisos: string[]): string[] {
  const atuais: string[] = [];

  const adicionar = (id: string) => {
    const cond = CONDITION_BY_ID[id];
    if (!cond) {
      avisos.push(`Condição desconhecida ignorada: ${id}.`);
      return;
    }
    if (!atuais.includes(id)) {
      atuais.push(id);
      return;
    }
    if (!cond.repetida) return; // sem escalonamento previsto: a repetição não muda nada
    atuais.splice(atuais.indexOf(id), 1);
    avisos.push(`${cond.name} duas vezes → ${nome(cond.repetida)}.`);
    adicionar(cond.repetida);
  };

  ids.forEach(adicionar);
  return atuais;
}

/** Soma as condições impostas (exausto → debilitado, lento, vulnerável...), recursivamente. */
function expandir(ids: string[]): string[] {
  const out: string[] = [];
  const visitar = (id: string) => {
    if (out.includes(id) || !CONDITION_BY_ID[id]) return;
    out.push(id);
    CONDITION_BY_ID[id].impoe?.forEach(visitar);
  };
  ids.forEach(visitar);
  return out;
}

const zerados = (): Record<Alvo, number> =>
  Object.fromEntries(ALVOS.map((a) => [a, 0])) as Record<Alvo, number>;

export function resolveCondicoes(ids: string[]): CondicoesResolvidas {
  const avisos: string[] = [];
  const ativas = expandir(escalonar(ids, avisos));

  // Por alvo, guardamos de quem veio cada valor para escolher o mais severo.
  const pior: Partial<Record<Alvo, { valor: number; de: string }>> = {};
  const melhor: Partial<Record<Alvo, { valor: number; de: string }>> = {};
  const contagem: Partial<Record<Alvo, Map<string, number>>> = {};
  let fator = 1;
  let maximo: number | null = null;
  let ajuste = 0;
  const restricoes = new Set<Restricao>();

  for (const id of ativas) {
    const cond = CONDITION_BY_ID[id];
    cond.restricoes?.forEach((r) => restricoes.add(r));
    for (const ef of cond.effects) {
      if (ef.alvo === "deslocamento") {
        if (ef.fator !== undefined) fator = Math.min(fator, ef.fator);
        if (ef.maximo !== undefined) maximo = maximo === null ? ef.maximo : Math.min(maximo, ef.maximo);
        if (ef.valor !== undefined) ajuste += ef.valor;
        continue;
      }
      const v = ef.valor ?? 0;
      if (v === 0) continue;
      (contagem[ef.alvo] ??= new Map()).set(id, v);
      if (v < 0 && (!pior[ef.alvo] || v < pior[ef.alvo]!.valor)) pior[ef.alvo] = { valor: v, de: id };
      if (v > 0 && (!melhor[ef.alvo] || v > melhor[ef.alvo]!.valor)) melhor[ef.alvo] = { valor: v, de: id };
    }
  }

  const modificadores = zerados();
  for (const alvo of ALVOS) {
    if (alvo === "deslocamento") continue;
    modificadores[alvo] = (pior[alvo]?.valor ?? 0) + (melhor[alvo]?.valor ?? 0);

    // Aviso didático quando duas condições competem pelo mesmo alvo e mesmo sinal.
    const negativas = [...(contagem[alvo]?.entries() ?? [])].filter(([, v]) => v < 0);
    if (negativas.length > 1) {
      const nomes = negativas.map(([c]) => nome(c)).join(" e ");
      avisos.push(`${nomes} afetam ${alvo}: vale só o mais severo (${pior[alvo]!.valor}), não a soma.`);
    }
  }
  modificadores.deslocamento = ajuste;

  return {
    ativas,
    modificadores,
    deslocamento: { fator, maximo, ajuste },
    restricoes: [...restricoes],
    avisos,
  };
}

/** Deslocamento final em metros: fator, depois ajuste fixo, depois teto. Arredonda p/ baixo em 1,5m. */
export function deslocamentoFinal(base: number, d: DeslocamentoResolvido): number {
  let v = base * d.fator;
  if (d.fator < 1) v = Math.floor(v / 1.5) * 1.5;
  v += d.ajuste;
  if (d.maximo !== null) v = Math.min(v, d.maximo);
  return Math.max(0, v);
}

/**
 * Penalidade de condições num teste de perícia. Soma os alvos distintos que
 * se aplicam; o livro não diz como combinar, por exemplo, abalado (–2 em
 * perícias) com debilitado (–5 em perícias físicas), então tratamos como
 * efeitos diferentes. Exceção: "fisicas" e "forDes" descrevem o mesmo
 * universo de testes (Cego usa For/Des), então vale só o mais severo.
 * Ataques (Luta/Pontaria) também são testes de perícia.
 */
export function modificadorDePericia(mod: Record<Alvo, number>, skill: Skill): number {
  let total = mod.pericias;
  if (skill.id === "luta" || skill.id === "pontaria") total += mod.ataque;
  if (skill.id === "luta") total += mod.ataqueCorpo;
  if (skill.id === "reflexos") total += mod.reflexos;
  if (skill.id === "percepcao") total += mod.percepcao;
  if (skill.id === "iniciativa") total += mod.iniciativa;

  const fisicaAfetada = skill.attr === "for" || skill.attr === "des" || skill.attr === "con";
  const forDesAfetada = skill.attr === "for" || skill.attr === "des";
  const fisico = Math.min(fisicaAfetada ? mod.fisicas : 0, forDesAfetada ? mod.forDes : 0);
  total += fisico;
  if (skill.attr === "int" || skill.attr === "sab" || skill.attr === "car") total += mod.mentais;
  return total;
}

// ─── ACÚMULO DE BÔNUS POR ORIGEM (cap. 5) ────────────────────────────────────

export type OrigemEfeito = "habilidade" | "pericia" | "item" | "magia" | "parceiro" | "ambiente";

export interface BonusFonte {
  /** Categoria da origem. */
  origem: OrigemEfeito;
  /** Nome da habilidade/perícia/item/magia específica (ex.: "Pele de Ferro"). */
  fonte: string;
  valor: number;
}

/**
 * Habilidades e perícias: somam entre si, exceto duas vezes da mesma
 * habilidade/perícia (fica a maior). Itens, magias, parceiros e ambiente: um
 * por categoria (o maior), e as categorias somam entre si e com habilidades.
 */
export function acumularBonus(bonus: BonusFonte[]): number {
  const porChave = new Map<string, number>();
  for (const b of bonus) {
    const habil = b.origem === "habilidade" || b.origem === "pericia";
    const chave = habil ? `${b.origem}:${b.fonte}` : b.origem;
    const atual = porChave.get(chave);
    porChave.set(chave, atual === undefined ? b.valor : Math.max(atual, b.valor));
  }
  return [...porChave.values()].reduce((a, b) => a + b, 0);
}

// ─── TEXTO PARA O MESTRE ─────────────────────────────────────────────────────

/** Resumo parafraseado para exibir na tela do mestre. */
export const REGRA_ACUMULO =
  "Condições que causam o mesmo efeito não se somam: vale só a mais severa " +
  "(vulnerável –2 e desprevenido –5 na Defesa dão –5, não –7). Repetir uma " +
  "condição a agrava: abalado→apavorado, fraco→debilitado→inconsciente, " +
  "frustrado→esmorecido, fatigado→exausto→inconsciente. Fora das condições: " +
  "habilidades e perícias acumulam entre si, menos quando são a mesma " +
  "habilidade; itens, magias, parceiros e ambiente acumulam com outras " +
  "origens, mas não entre si.";

export const EXEMPLOS_ACUMULO: { titulo: string; ids: string[]; resultado: string }[] = [
  { titulo: "Vulnerável + desprevenido", ids: ["vulneravel", "desprevenido"], resultado: "Defesa –5 (não –7)" },
  { titulo: "Fatigado duas vezes", ids: ["fatigado", "fatigado"], resultado: "vira exausto" },
  { titulo: "Exausto duas vezes", ids: ["exausto", "exausto"], resultado: "vira inconsciente" },
  { titulo: "Abalado duas vezes", ids: ["abalado", "abalado"], resultado: "vira apavorado (–5 em perícias)" },
  { titulo: "Caído + desprevenido", ids: ["caido", "desprevenido"], resultado: "Defesa –5 e mais –5 contra corpo a corpo (cumulativos)" },
];
