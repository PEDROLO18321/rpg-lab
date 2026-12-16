/**
 * Antecedentes da 5ª edição conforme o SRD 5.1 (CC BY 4.0), em tradução
 * própria. O SRD publica um único antecedente (Acólito) e a regra de montar um
 * antecedente próprio, que aqui vira o "Antecedente personalizado".
 */

import { ARTISAN_TOOLS } from "./equipmentData";

export interface Background {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  icon: string;
  description: string;
  flavor: string;
  skills: string[];
  toolProficiencies: string[];
  languages: number; // number of free language choices
  feature: string;
  featureDesc: string;
  startingEquipment: string[];
  personalityTraits: string[];
  ideals: string[];
  bonds: string[];
  flaws: string[];
}

export const BACKGROUNDS: Background[] = [
  {
    id: "acolito",
    name: "Acólito",
    srdName: "Acolyte",
    icon: "",
    description: "Sua vida foi dedicada a um templo, de um deus ou de um panteão inteiro. Você conduzia ritos e oferendas e ajudava os fiéis a se aproximarem do sagrado.",
    flavor: "Ser acólito não é o mesmo que ser clérigo: celebrar cerimônias não exige canalizar poder divino. Combine com o Mestre a que divindade você serve e qual era o seu papel, de ajudante criado no templo a líder de um pequeno culto.",
    skills: ["Intuição", "Religião"],
    toolProficiencies: [],
    languages: 2,
    feature: "Abrigo dos Fiéis",
    featureDesc: "Quem partilha da sua fé respeita você, e você sabe conduzir as cerimônias da sua divindade. Em templos, santuários e outros locais da sua religião, você e os companheiros recebem cura e cuidados de graça, mas pagam os componentes materiais das magias. Os fiéis sustentam só você num padrão de vida modesto. Você tem moradia num templo da sua divindade, seja o antigo, se ainda estiver em bons termos com ele, seja um novo lar. Perto dele, pode pedir ajuda aos sacerdotes, desde que o pedido não traga perigo e você continue bem-visto lá.",
    startingEquipment: [
      "Símbolo sagrado",
      "(a) livro de orações ou (b) roda de orações",
      "5 varetas de incenso",
      "Vestes cerimoniais",
      "Roupas comuns",
      "Bolsa com 15 po",
    ],
    personalityTraits: [
      "Tenho um herói da minha fé como modelo e vivo citando o que ele fez.",
      "Acho sempre um ponto em comum entre inimigos ferrenhos e trabalho pela paz entre eles.",
      "Para mim tudo é sinal: os deuses falam o tempo todo, basta prestar atenção.",
      "Meu otimismo não se abala com nada.",
      "Tenho um provérbio ou trecho sagrado para cada ocasião, mesmo que às vezes erre a citação.",
      "Tenho opinião forte sobre as outras religiões: ou as respeito muito ou as condeno sem piedade.",
      "Me acostumei ao luxo da elite do templo, e a vida dura me irrita.",
      "Passei tanto tempo no templo que mal sei lidar com gente de fora.",
    ],
    ideals: [
      "Tradição. Os ritos antigos têm de ser mantidos como sempre foram. (Leal)",
      "Caridade. Ajudo quem precisa, custe o que custar a mim. (Bom)",
      "Mudança. Os deuses estão sempre transformando o mundo, e cabe a nós ajudar. (Caótico)",
      "Poder. Quero chegar um dia ao topo da hierarquia da minha fé. (Leal)",
      "Fé. Minha divindade guia meus passos; se eu me esforçar, tudo dará certo. (Leal)",
      "Aspiração. Quero que meus atos estejam à altura do favor do meu deus. (Qualquer)",
    ],
    bonds: [
      "Daria a vida para recuperar uma relíquia sagrada perdida há muito tempo.",
      "Um dia vou me vingar da hierarquia corrupta que me chamou de herege.",
      "Devo tudo ao sacerdote que me criou quando fiquei órfão.",
      "Tudo o que faço é pelas pessoas comuns.",
      "Faço qualquer coisa para defender o templo onde servi.",
      "Guardo um texto sagrado que meus inimigos consideram herético e querem destruir.",
    ],
    flaws: [
      "Cobro dos outros o mesmo rigor que cobro de mim, e de mim cobro muito.",
      "Confio demais em quem manda no templo.",
      "Minha devoção me faz acreditar em qualquer um que diga ter a mesma fé.",
      "Não abro mão das minhas ideias de jeito nenhum.",
      "Gente de fora me deixa com o pé atrás: conto sempre com o pior.",
      "Quando escolho um objetivo, esqueço todo o resto até cumpri-lo.",
    ],
  },
];

// ── Antecedente personalizado ─────────────────────────────────────────────────

export const CUSTOM_BACKGROUND_ID = "personalizado";

/** Escolhas do antecedente montado pelo jogador (gravadas em `notes.customBackground`). */
export interface CustomBackgroundInput {
  name: string;
  /** Exatamente duas perícias. */
  skills: string[];
  /** Proficiências com ferramentas; somadas a `languages`, dão 2. */
  tools: string[];
  /** Idiomas extras à escolha; somados a `tools`, dão 2. */
  languages: number;
  feature: string;
  featureDesc: string;
}

/** Ferramentas que um antecedente personalizado pode dar. */
export const CUSTOM_BACKGROUND_TOOLS: string[] = [
  ...ARTISAN_TOOLS,
  "Kit de disfarce", "Kit de falsificação", "Kit de jogos", "Kit de herbalismo",
  "Instrumento musical", "Ferramentas de navegação", "Kit de venenos", "Ferramentas de ladrão",
  "Veículos (terrestres)", "Veículos (aquáticos)",
];

/** Equipamento do antecedente personalizado: roupa simples e algum dinheiro. */
export const CUSTOM_BACKGROUND_EQUIPMENT = ["Roupas comuns", "Bolsa com 10 po"];

/** Erro de validação do antecedente personalizado, ou null se estiver ok. */
export function validateCustomBackground(c: CustomBackgroundInput | undefined | null, allSkills: string[]): string | null {
  if (!c) return "Preencha o antecedente personalizado.";
  if (!c.name?.trim()) return "Dê um nome ao antecedente.";
  if (c.name.trim().length > 60) return "Nome do antecedente muito longo.";
  const skills = Array.from(new Set(c.skills ?? []));
  if (skills.length !== 2 || skills.some((s) => !allSkills.includes(s))) return "O antecedente dá exatamente duas perícias.";
  const tools = Array.from(new Set(c.tools ?? []));
  if (tools.some((t) => !CUSTOM_BACKGROUND_TOOLS.includes(t))) return "Ferramenta inválida no antecedente.";
  const langs = Number(c.languages ?? 0);
  if (!Number.isInteger(langs) || langs < 0 || tools.length + langs !== 2) {
    return "Escolha ao todo duas proficiências entre ferramentas e idiomas.";
  }
  if (!c.feature?.trim() || !c.featureDesc?.trim()) return "Descreva a característica do antecedente.";
  if (c.feature.length > 80 || c.featureDesc.length > 1200) return "Característica do antecedente muito longa.";
  return null;
}

/** Monta um Background a partir das escolhas do jogador. */
export function buildCustomBackground(c: CustomBackgroundInput): Background {
  return {
    id: CUSTOM_BACKGROUND_ID,
    name: c.name.trim(),
    icon: "",
    description: "Antecedente criado pelo jogador.",
    flavor: "",
    skills: Array.from(new Set(c.skills)),
    toolProficiencies: Array.from(new Set(c.tools)),
    languages: Math.max(0, Math.floor(Number(c.languages) || 0)),
    feature: c.feature.trim(),
    featureDesc: c.featureDesc.trim(),
    startingEquipment: CUSTOM_BACKGROUND_EQUIPMENT,
    personalityTraits: [],
    ideals: [],
    bonds: [],
    flaws: [],
  };
}

/** Modelo vazio do antecedente personalizado, para o assistente. */
export const CUSTOM_BACKGROUND_PLACEHOLDER: Background = buildCustomBackground({
  name: "Antecedente personalizado",
  skills: [],
  tools: [],
  languages: 0,
  feature: "",
  featureDesc: "",
});

/**
 * Nomes dos antecedentes que saíram do catálogo, para fichas antigas que ainda
 * guardam o id. A ficha abre normalmente e mostra o nome.
 */
export const LEGACY_BACKGROUND_NAMES: Record<string, string> = {
  "artesao-de-guilda": "Artesão de Guilda",
  artista: "Artista",
  charlatao: "Charlatão",
  criminoso: "Criminoso",
  eremita: "Eremita",
  forasteiro: "Forasteiro",
  "heroi-do-povo": "Herói do Povo",
  marinheiro: "Marinheiro",
  nobre: "Nobre",
  orfao: "Órfão",
  sabio: "Sábio",
  soldado: "Soldado",
};

/**
 * Acha o antecedente de uma ficha ou do assistente. `personalizado` usa as
 * escolhas do jogador; ids antigos voltam `undefined` (use `backgroundLabel`).
 */
export function resolveBackground(id: string | null | undefined, custom?: CustomBackgroundInput | null, list: Background[] = BACKGROUNDS): Background | undefined {
  if (!id) return undefined;
  if (id === CUSTOM_BACKGROUND_ID) return custom ? buildCustomBackground(custom) : CUSTOM_BACKGROUND_PLACEHOLDER;
  return list.find((b) => b.id === id);
}

/** Nome para exibir: catálogo, nome antigo ou o próprio texto gravado. */
export function backgroundLabel(stored: string | null | undefined): string {
  if (!stored) return "";
  return BACKGROUNDS.find((b) => b.id === stored)?.name ?? LEGACY_BACKGROUND_NAMES[stored] ?? stored;
}
