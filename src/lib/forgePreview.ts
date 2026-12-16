// O que o sorteio realmente escolheu, no formato em que a animação preenche a ficha.

export interface ForgePreview {
  name: string;
  /** Na ordem em que a ficha do sistema mostra os atributos. */
  attrs: number[];
  /** Por etapa (id em forgePhases), um valor para cada campo daquela etapa. */
  rows: Record<string, string[]>;
}

/** Lista curta para caber numa linha: os primeiros nomes e quantos faltam. */
export function shortList(names: string[], empty: string, show = 3): string {
  if (names.length === 0) return empty;
  const rest = names.length - show;
  return names.slice(0, show).map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(", ") + (rest > 0 ? ` e mais ${rest}` : "");
}
