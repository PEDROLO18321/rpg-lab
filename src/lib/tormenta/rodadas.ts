// ─── Rodadas: condições com duração no rastreador do mestre ──────────────────
// O combatente guarda as condições como lista de strings (coluna JSON que já
// existia). Para caber a duração sem migration, cada entrada é "id" (dura a
// cena, o padrão do livro) ou "id|N" (termina no fim da rodada N). Repetir o
// mesmo id na lista é proposital: é assim que o acúmulo de efeitos enxerga
// "fatigado duas vezes" e escala para exausto.

import { resolveCondicoes } from "./effects";

export interface CondicaoAplicada {
  id: string;
  /** Última rodada em que a condição vale; null = até o fim da cena. */
  ate: number | null;
}

export function lerCondicao(raw: string): CondicaoAplicada {
  const [id, n] = raw.split("|");
  const ate = n !== undefined && /^\d+$/.test(n) ? Number(n) : null;
  return { id, ate };
}

export function gravarCondicao(c: CondicaoAplicada): string {
  return c.ate === null ? c.id : `${c.id}|${c.ate}`;
}

/** Aplica uma condição por `rodadas` a partir da rodada atual (null = cena). */
export function aplicar(lista: string[], id: string, rodadaAtual: number, rodadas: number | null): string[] {
  const ate = rodadas === null || rodadas <= 0 ? null : rodadaAtual + rodadas - 1;
  return [...lista, gravarCondicao({ id, ate })];
}

/** Remove uma ocorrência (a última) da condição. */
export function remover(lista: string[], id: string): string[] {
  const i = lista.map((r) => lerCondicao(r).id).lastIndexOf(id);
  return i < 0 ? lista : [...lista.slice(0, i), ...lista.slice(i + 1)];
}

/** Ao virar a rodada: tira o que terminou na rodada que acabou. */
export function expirar(lista: string[], rodadaQueAcabou: number): { restantes: string[]; expiradas: string[] } {
  const restantes: string[] = [];
  const expiradas: string[] = [];
  for (const raw of lista) {
    const c = lerCondicao(raw);
    if (c.ate !== null && c.ate <= rodadaQueAcabou) expiradas.push(c.id);
    else restantes.push(raw);
  }
  return { restantes, expiradas };
}

/** Situação do combatente: condições ativas (com acúmulo) e Defesa efetiva. */
export function situacao(lista: string[], defesaBase: number | null) {
  const r = resolveCondicoes(lista.map((raw) => lerCondicao(raw).id));
  const mod = r.modificadores.defesa ?? 0;
  return {
    ...r,
    defesaEfetiva: defesaBase === null ? null : defesaBase + mod,
    modDefesa: mod,
  };
}
