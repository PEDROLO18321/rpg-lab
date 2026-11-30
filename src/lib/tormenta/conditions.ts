// ─── TORMENTA 20 — Condições (JdA, Apêndice "Lista de Condições", pág. 394-395) ─
// Cada condição tem descrição parafraseada (para leitura) e `effects`
// estruturados (para a máquina). A resolução de acúmulo fica em effects.ts.
// "A menos que especificado o contrário, condições terminam no fim da cena."

export type ConditionCategory = "geral" | "mental" | "medo" | "paralisia" | "sentidos" | "fadiga";

/**
 * O que o efeito modifica. Alvos de perícia são sempre "testes de ...":
 * - pericias: todos os testes de perícia
 * - fisicas: testes de For/Des/Con e perícias baseadas neles
 * - mentais: testes de Int/Sab/Car e perícias baseadas neles
 * - forDes: perícias baseadas em For ou Des (usado por Cego)
 * - ataque / ataqueCorpo: testes de ataque (todos / só corpo a corpo)
 * - defesaCorpo / defesaDistancia: Defesa contra esse tipo de ataque (somam com "defesa")
 * - deslocamento: ajuste fixo em metros (Sobrecarregado); fator/máximo ficam em campos próprios
 * - custoPM: aumento no custo em PM de habilidades (Alquebrado)
 * - penalidadeArmadura: penalidade de armadura adicional
 */
export type Alvo =
  | "defesa" | "defesaCorpo" | "defesaDistancia" | "reflexos"
  | "ataque" | "ataqueCorpo"
  | "pericias" | "fisicas" | "mentais" | "forDes"
  | "percepcao" | "iniciativa"
  | "deslocamento" | "custoPM" | "penalidadeArmadura";

export const ALVOS: Alvo[] = [
  "defesa", "defesaCorpo", "defesaDistancia", "reflexos", "ataque", "ataqueCorpo",
  "pericias", "fisicas", "mentais", "forDes", "percepcao", "iniciativa",
  "deslocamento", "custoPM", "penalidadeArmadura",
];

export interface ConditionEffect {
  alvo: Alvo;
  /** Soma/subtração no alvo (negativo = penalidade). */
  valor?: number;
  /** Só para deslocamento: multiplica o deslocamento (0.5 = metade, 0 = zero). */
  fator?: number;
  /** Só para deslocamento: teto em metros (Caído = 1,5m). */
  maximo?: number;
}

/** Restrições que não são números; a UI/mestre aplica. */
export type Restricao =
  | "sem-acoes" | "sem-reacoes" | "so-acoes-mentais" | "falha-reflexos"
  | "sem-correr-investir" | "nao-ouve" | "nao-observa-percepcao"
  | "golpe-de-misericordia" | "camuflagem-total-alvos";

export interface TormentaCondition {
  id: string;
  name: string;
  category: ConditionCategory;
  /** Paráfrase da regra, para exibir. */
  desc: string;
  effects: ConditionEffect[];
  /** Condições que esta impõe junto (ex.: Exausto impõe debilitado, lento, vulnerável). */
  impoe?: string[];
  /** Ficar sob esta condição de novo troca por esta outra (escalonamento). */
  repetida?: string;
  restricoes?: Restricao[];
  source: "JdA";
  page: number;
}

export const CONDITIONS: TormentaCondition[] = [
  { id: "abalado", name: "Abalado", category: "medo", source: "JdA", page: 394,
    desc: "Penalidade de –2 em testes de perícia. Abalar de novo vira apavorado.",
    effects: [{ alvo: "pericias", valor: -2 }], repetida: "apavorado" },
  { id: "agarrado", name: "Agarrado", category: "paralisia", source: "JdA", page: 394,
    desc: "Desprevenido e imóvel, –2 em ataques, só ataca com armas leves. Ataques à distância contra quem está numa manobra de agarrar têm 50% de chance de atingir o alvo errado.",
    effects: [{ alvo: "ataque", valor: -2 }], impoe: ["desprevenido", "imovel"] },
  { id: "alquebrado", name: "Alquebrado", category: "mental", source: "JdA", page: 394,
    desc: "O custo em PM das habilidades sobe em +1.",
    effects: [{ alvo: "custoPM", valor: 1 }] },
  { id: "apavorado", name: "Apavorado", category: "medo", source: "JdA", page: 394,
    desc: "–5 em testes de perícia e não pode se aproximar voluntariamente da fonte do medo.",
    effects: [{ alvo: "pericias", valor: -5 }] },
  { id: "atordoado", name: "Atordoado", category: "mental", source: "JdA", page: 395,
    desc: "Fica desprevenido e não pode fazer ações.",
    effects: [], impoe: ["desprevenido"], restricoes: ["sem-acoes"] },
  { id: "caido", name: "Caído", category: "geral", source: "JdA", page: 394,
    desc: "–5 na Defesa contra ataques corpo a corpo e +5 contra ataques à distância (somam com outras condições). Também –5 em ataques corpo a corpo e deslocamento limitado a 1,5m.",
    effects: [
      { alvo: "defesaCorpo", valor: -5 },
      { alvo: "defesaDistancia", valor: 5 },
      { alvo: "ataqueCorpo", valor: -5 },
      { alvo: "deslocamento", maximo: 1.5 },
    ] },
  { id: "cego", name: "Cego", category: "sentidos", source: "JdA", page: 394,
    desc: "Fica desprevenido e lento, não faz testes de Percepção para observar e sofre –5 em perícias de Força ou Destreza. Os alvos de seus ataques têm camuflagem total. Escuridão total conta como cegueira, salvo percepção no escuro.",
    effects: [{ alvo: "forDes", valor: -5 }], impoe: ["desprevenido", "lento"],
    restricoes: ["nao-observa-percepcao", "camuflagem-total-alvos"] },
  { id: "confuso", name: "Confuso", category: "mental", source: "JdA", page: 394,
    desc: "Age ao acaso. No início do turno rola 1d6: 1) anda em direção sorteada (1d8); 2-3) não age, só balbucia; 4-5) ataca a criatura mais próxima (ou a si, se estiver só); 6) a condição acaba.",
    effects: [] },
  { id: "debilitado", name: "Debilitado", category: "geral", source: "JdA", page: 394,
    desc: "–5 em testes de For, Des e Con e das perícias baseadas neles. Debilitar de novo deixa inconsciente.",
    effects: [{ alvo: "fisicas", valor: -5 }], repetida: "inconsciente" },
  { id: "desprevenido", name: "Desprevenido", category: "geral", source: "JdA", page: 394,
    desc: "–5 na Defesa e em Reflexos. Vale contra inimigos que você não consegue perceber.",
    effects: [{ alvo: "defesa", valor: -5 }, { alvo: "reflexos", valor: -5 }] },
  { id: "doente", name: "Doente", category: "geral", source: "JdA", page: 394,
    desc: "Sob efeito de uma doença; as regras vêm da própria doença.",
    effects: [] },
  { id: "em-chamas", name: "Em Chamas", category: "geral", source: "JdA", page: 394,
    desc: "No início de cada turno sofre 1d6 de dano de fogo. Apaga com uma ação padrão ou entrando na água.",
    effects: [] },
  { id: "enfeiticado", name: "Enfeitiçado", category: "mental", source: "JdA", page: 394,
    desc: "Fica prestativo com a fonte da condição, sem ser controlado: interpreta palavras e atos dela da forma mais favorável. A fonte ganha +10 em Diplomacia contra o alvo.",
    effects: [] },
  { id: "enjoado", name: "Enjoado", category: "geral", source: "JdA", page: 394,
    desc: "Só uma ação padrão ou de movimento por rodada (não as duas). Pode fazer investida como ação padrão, mas avança só o deslocamento normal.",
    effects: [] },
  { id: "enredado", name: "Enredado", category: "paralisia", source: "JdA", page: 394,
    desc: "Fica lento e vulnerável e sofre –2 em testes de ataque.",
    effects: [{ alvo: "ataque", valor: -2 }], impoe: ["lento", "vulneravel"] },
  { id: "envenenado", name: "Envenenado", category: "geral", source: "JdA", page: 394,
    desc: "Depende do veneno: perda de vida recorrente (que acumula) ou outra condição, como fraco ou enjoado.",
    effects: [] },
  { id: "esmorecido", name: "Esmorecido", category: "mental", source: "JdA", page: 394,
    desc: "–5 em testes de Int, Sab e Car e das perícias baseadas neles.",
    effects: [{ alvo: "mentais", valor: -5 }] },
  { id: "exausto", name: "Exausto", category: "fadiga", source: "JdA", page: 394,
    desc: "Fica debilitado, lento e vulnerável. Exaurir de novo deixa inconsciente.",
    effects: [], impoe: ["debilitado", "lento", "vulneravel"], repetida: "inconsciente" },
  { id: "fascinado", name: "Fascinado", category: "mental", source: "JdA", page: 394,
    desc: "–5 em Percepção e não pode agir, exceto observar o que o prendeu. Ação hostil contra você ou perder o objeto de vista anula; sacudi-lo gasta uma ação padrão.",
    effects: [{ alvo: "percepcao", valor: -5 }], restricoes: ["sem-acoes"] },
  { id: "fatigado", name: "Fatigado", category: "fadiga", source: "JdA", page: 395,
    desc: "Fica fraco e vulnerável. Fatigar de novo deixa exausto.",
    effects: [], impoe: ["fraco", "vulneravel"], repetida: "exausto" },
  { id: "fraco", name: "Fraco", category: "geral", source: "JdA", page: 395,
    desc: "–2 em testes de For, Des e Con e das perícias baseadas neles. Enfraquecer de novo deixa debilitado.",
    effects: [{ alvo: "fisicas", valor: -2 }], repetida: "debilitado" },
  { id: "frustrado", name: "Frustrado", category: "mental", source: "JdA", page: 395,
    desc: "–2 em testes de Int, Sab e Car e das perícias baseadas neles. Frustrar de novo deixa esmorecido.",
    effects: [{ alvo: "mentais", valor: -2 }], repetida: "esmorecido" },
  { id: "imovel", name: "Imóvel", category: "paralisia", source: "JdA", page: 395,
    desc: "Todo deslocamento cai a 0m.",
    effects: [{ alvo: "deslocamento", fator: 0 }] },
  { id: "inconsciente", name: "Inconsciente", category: "geral", source: "JdA", page: 395,
    desc: "Fica indefeso e sem ações, nem reações (ainda faz testes naturais, como Constituição para estabilizar). Acordar gasta uma ação padrão.",
    effects: [], impoe: ["indefeso"], restricoes: ["sem-acoes", "sem-reacoes"] },
  { id: "indefeso", name: "Indefeso", category: "geral", source: "JdA", page: 395,
    desc: "Fica desprevenido, mas com –10 na Defesa; falha automaticamente em Reflexos e pode sofrer golpe de misericórdia.",
    effects: [{ alvo: "defesa", valor: -10 }], impoe: ["desprevenido"],
    restricoes: ["falha-reflexos", "golpe-de-misericordia"] },
  { id: "lento", name: "Lento", category: "paralisia", source: "JdA", page: 395,
    desc: "Deslocamento pela metade (arredonda para baixo em incrementos de 1,5m); não corre nem faz investida.",
    effects: [{ alvo: "deslocamento", fator: 0.5 }], restricoes: ["sem-correr-investir"] },
  { id: "ofuscado", name: "Ofuscado", category: "sentidos", source: "JdA", page: 395,
    desc: "–2 em testes de ataque e de Percepção.",
    effects: [{ alvo: "ataque", valor: -2 }, { alvo: "percepcao", valor: -2 }] },
  { id: "paralisado", name: "Paralisado", category: "paralisia", source: "JdA", page: 395,
    desc: "Imóvel e indefeso; só realiza ações puramente mentais.",
    effects: [], impoe: ["imovel", "indefeso"], restricoes: ["so-acoes-mentais"] },
  { id: "pasmo", name: "Pasmo", category: "mental", source: "JdA", page: 395,
    desc: "Não pode fazer ações.",
    effects: [], restricoes: ["sem-acoes"] },
  { id: "petrificado", name: "Petrificado", category: "geral", source: "JdA", page: 395,
    desc: "Fica inconsciente e ganha redução de dano 8.",
    effects: [], impoe: ["inconsciente"] },
  { id: "sangrando", name: "Sangrando", category: "geral", source: "JdA", page: 395,
    desc: "No início do turno, teste de Constituição (CD 15): falhando perde 1d6 PV e segue sangrando; passando, a condição termina.",
    effects: [] },
  { id: "sobrecarregado", name: "Sobrecarregado", category: "paralisia", source: "JdA", page: 395,
    desc: "Penalidade de armadura –5 e deslocamento reduzido em 3m.",
    effects: [{ alvo: "penalidadeArmadura", valor: -5 }, { alvo: "deslocamento", valor: -3 }] },
  { id: "surdo", name: "Surdo", category: "sentidos", source: "JdA", page: 395,
    desc: "Não faz testes de Percepção para ouvir, sofre –5 em Iniciativa e conta como em condição ruim para lançar magias.",
    effects: [{ alvo: "iniciativa", valor: -5 }], restricoes: ["nao-ouve"] },
  { id: "surpreendido", name: "Surpreendido", category: "geral", source: "JdA", page: 395,
    desc: "Fica desprevenido e não pode fazer ações.",
    effects: [], impoe: ["desprevenido"], restricoes: ["sem-acoes"] },
  { id: "vulneravel", name: "Vulnerável", category: "geral", source: "JdA", page: 395,
    desc: "–2 na Defesa.",
    effects: [{ alvo: "defesa", valor: -2 }] },
];

export const CONDITION_BY_ID: Record<string, TormentaCondition> = Object.fromEntries(
  CONDITIONS.map((c) => [c.id, c]),
);

export const CATEGORY_COLOR: Record<ConditionCategory, string> = {
  geral: "#8a8f98",
  mental: "#7e6cc4",
  medo: "#b0562c",
  paralisia: "#4b86b4",
  sentidos: "#3f8f7a",
  fadiga: "#9c7b3b",
};

/** Alquebrado: "o custo em pontos de mana das habilidades aumenta em +1". */
export const ALQUEBRADO_ID = "alquebrado";
