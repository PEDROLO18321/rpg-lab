// ─── CYBERPUNK RED — Caminho de Vida (lifepath) ──────────────────────────────
// Todas as tabelas são de 1d10 (índice 0 = resultado 1). Rolar é opcional: o
// jogador pode escolher. A política da R. Talsorian permite em apps gerar o
// Lifepath ao acaso; as opções seguem as tabelas do livro em frases curtas nossas.
// A ficha guarda o texto, e fichas antigas seguem com o que já tinham. Sem I/O.

import type { Rng } from "./rules";
import { rollD } from "./rules";

export interface CulturalOrigin {
  region: string;
  regionEn: string;
  languages: string[];
}

/** Origem cultural: dá +4 níveis em um dos idiomas da região. */
export const CULTURAL_ORIGINS: CulturalOrigin[] = [
  { region: "Norte-americana", regionEn: "North American", languages: ["Chinese", "Cree", "Creole", "English", "French", "Navajo", "Spanish"] },
  { region: "Sul/Centro-americana", regionEn: "South/Central American", languages: ["Creole", "English", "German", "Guarani", "Mayan", "Portuguese", "Quechua", "Spanish"] },
  { region: "Europa Ocidental", regionEn: "Western European", languages: ["Dutch", "English", "French", "German", "Italian", "Norwegian", "Portuguese", "Spanish"] },
  { region: "Europa Oriental", regionEn: "Eastern European", languages: ["English", "Finnish", "Polish", "Romanian", "Russian", "Ukrainian"] },
  { region: "Oriente Médio/Norte da África", regionEn: "Middle Eastern/North African", languages: ["Arabic", "Berber", "English", "Farsi", "French", "Hebrew", "Turkish"] },
  { region: "África Subsaariana", regionEn: "Sub-Saharan African", languages: ["Arabic", "English", "French", "Hausa", "Lingala", "Oromo", "Portuguese", "Swahili", "Twi", "Yoruba"] },
  { region: "Sul da Ásia", regionEn: "South Asian", languages: ["Bengali", "Dari", "English", "Hindi", "Nepali", "Sinhalese", "Tamil", "Urdu"] },
  { region: "Sudeste Asiático", regionEn: "South East Asian", languages: ["Arabic", "Burmese", "English", "Filipino", "Hindi", "Indonesian", "Khmer", "Malayan", "Vietnamese"] },
  { region: "Leste Asiático", regionEn: "East Asian", languages: ["Cantonese Chinese", "English", "Japanese", "Korean", "Mandarin Chinese", "Mongolian"] },
  { region: "Oceania/Ilhas do Pacífico", regionEn: "Oceania/Pacific Islander", languages: ["English", "French", "Hawaiian", "Maori", "Pama-Nyungan", "Tahitian"] },
];

export const PERSONALITIES = [
  "Calado e observador",
  "Explosivo, briga por qualquer coisa",
  "Convencido e difícil de impressionar",
  "Impaciente e cabeça-dura",
  "Perfeccionista, sempre tenso",
  "Calmo mesmo sob fogo",
  "Distraído e bem-humorado",
  "Escorregadio, nunca conta tudo",
  "Frio e analítico",
  "Caloroso, faz amigos em qualquer bar",
];

export const CLOTHING_STYLES = [
  "Básico discreto",
  "Roupa de treino",
  "Neon da cabeça aos pés",
  "Terno impecável",
  "Grife da estação",
  "Camadas e estampas",
  "Remendado de propósito",
  "Cores do bairro",
  "Couro de estrada",
  "Streetwear importado",
];

export const HAIRSTYLES = [
  "Moicano",
  "Comprido e solto",
  "Espetado",
  "Despenteado",
  "Raspado",
  "Mechas",
  "Cor de neon",
  "Corte social",
  "Cacheado curto",
  "Liso até o ombro",
];

export const AFFECTATIONS = [
  "Tatuagem que muda de cor",
  "Óculos que nunca tira",
  "Cicatriz que exibe com orgulho",
  "Anéis em todos os dedos",
  "Argola na sobrancelha",
  "Vários piercings",
  "Unhas metálicas",
  "Coturnos pesados",
  "Luvas de piloto",
  "Olhos de cor impossível",
];

export const VALUES = [
  "Dinheiro", "Honra", "A própria palavra", "Honestidade", "Conhecimento",
  "Vingança", "Amor", "Poder", "Família", "Amizade",
];

export const FEELINGS_ABOUT_PEOPLE = [
  "Tanto faz",
  "Tanto faz",
  "Simpatiza fácil",
  "Desgosta da maioria",
  "Cada um tem a sua utilidade",
  "Ninguém é descartável",
  "Quem atrapalha sai da frente",
  "Só conta consigo mesmo",
  "O mundo estaria melhor vazio",
  "Gente é a melhor parte da cidade",
];

export const VALUED_PERSON = [
  "Mãe ou pai",
  "Irmã ou irmão",
  "Um amor",
  "Quem divide a casa com você",
  "Você mesmo",
  "Seu bicho",
  "Quem lhe ensinou tudo",
  "Alguém famoso",
  "Um ídolo de infância",
  "Ninguém",
];

export const VALUED_POSSESSION = [
  "A primeira arma",
  "Uma chave de boca gasta",
  "Uma jaqueta",
  "Uma foto impressa",
  "Um caderno",
  "Um áudio antigo",
  "Um violão",
  "Um anel",
  "Um boneco sem braço",
  "Um bilhete",
];

export const FAMILY_BACKGROUNDS = [
  "Diretoria de corporação: muito dinheiro, pouca presença",
  "Chefia de escritório: conforto e cobrança",
  "Oficina de corporação: salário certo, vida regrada",
  "Estrada: família grande, casa sobre rodas",
  "Gangue: proteção em troca de lealdade",
  "Bairro em guerra: portas reforçadas e toque de recolher",
  "Rua: cada noite num canto",
  "Prédio gigante: um mundo inteiro sem sair do bloco",
  "Reconstrução: morar no que os outros abandonaram",
  "Contratos: mudança a cada serviço dos pais",
];

export const CHILDHOOD_ENVIRONMENTS = [
  "Solto pela rua",
  "Condomínio com guarda armado",
  "Acampamento na estrada",
  "Porão de navio ou avião de carga",
  "Bairro que já foi bonito",
  "Quarteirão disputado a tiro",
  "Corredores de um prédio sem fim",
  "Cidade vazia sendo reerguida",
  "Plataforma no meio do mar",
  "Cobertura com vista para tudo",
];

export const FAMILY_CRISES = [
  "Um sócio levou tudo",
  "As contas engoliram a casa",
  "A família foi expulsa de onde vivia",
  "Todos foram presos, menos você",
  "Um dia a casa amanheceu vazia",
  "Um ataque levou todos, menos você",
  "Seus pais escondiam um segredo perigoso",
  "Cada um foi parar num lugar",
  "Uma briga antiga com outra família continua",
  "Uma dívida passou para o seu nome",
];

export const FRIEND_KINDS = [
  "Cuida de você como irmão mais velho",
  "Você cuida como de um irmão mais novo",
  "Quem lhe ensinou o ofício",
  "Colega de serviço",
  "Um amor que virou amizade",
  "Um inimigo que mudou de lado",
  "Quase um pai ou uma mãe",
  "Da época da escola",
  "Do seu quarteirão",
  "Parceiro de causa",
];

export const ENEMY_WHO = [
  "Amigo de antes",
  "Amor que acabou mal",
  "Parente",
  "Rival desde a escola",
  "Antigo empregado",
  "Antigo patrão",
  "Ex-parceiro de trabalho",
  "Alguém de terno",
  "Alguém de farda",
  "Alguém de gangue",
];
export const ENEMY_CAUSE = [
  "Você ficou com a fama dele",
  "Alguém querido se foi por causa disso",
  "Passou vergonha em público",
  "Um chamou o outro de covarde",
  "Você foi embora na pior hora",
  "Você disse não",
  "Nunca se bicaram",
  "Queriam a mesma pessoa",
  "Queriam o mesmo contrato",
  "Um pagou pelo crime do outro",
];
export const ENEMY_THREAT = [
  "Age sozinho, sem vontade",
  "Age sozinho",
  "Leva um amigo",
  "Leva uma turma pequena (1d6/2)",
  "Leva uma turma (1d10/2)",
  "Leva a gangue toda (1d10+5)",
  "Tem amigos na polícia",
  "Tem uma empresa ou um chefão por trás",
  "Tem uma corporação por trás",
  "Tem um governo por trás",
];
export const REVENGE_RESPONSES = [
  "Finge que não viu",
  "Finge que não viu",
  "Parte para cima",
  "Parte para cima",
  "Arma pelas costas",
  "Arma pelas costas",
  "Humilha em público",
  "Humilha em público",
  "Planta provas contra o outro",
  "Só para quando acabar com ele",
];

export const TRAGIC_LOVES = [
  "Um acidente",
  "Sumiu sem explicação",
  "Foi acabando aos poucos",
  "O trabalho veio primeiro",
  "Foi levado por alguém",
  "Perdeu-se no próprio cromo",
  "Uma perda da qual ninguém fala",
  "Estava no lugar errado do tiroteio",
  "Trocou você por outra pessoa",
  "Está preso ou longe demais",
];

export const LIFE_GOALS = [
  "Limpar o próprio nome",
  "Mandar em alguma coisa",
  "Nunca mais dormir na rua",
  "Que pensem duas vezes antes de mexer com você",
  "Deixar o passado para trás",
  "Encontrar quem causou tudo isso",
  "Recuperar o que era seu",
  "Tirar alguém de uma enrascada antiga",
  "Ter o nome no letreiro",
  "Entrar num lugar e todos se calarem",
];

// ─── Rolagem ────────────────────────────────────────────────────────────────

/**
 * Inimigo sorteado traz as quatro colunas. Inimigo escrito à mão (`custom`)
 * usa só `who` (nome) e `cause` (descrição); ameaça e vingança ficam vazias.
 * O campo é opcional para que fichas antigas continuem válidas.
 */
export interface LifepathEnemy { who: string; cause: string; threat: string; revenge: string; custom?: boolean }

/** Uma linha de texto para a ficha e para o assistente, sorteado ou escrito à mão. */
export function describeEnemy(e: LifepathEnemy): string {
  if (e.custom || (!e.threat && !e.revenge)) return e.cause ? `${e.who} — ${e.cause}` : e.who;
  return `${e.who} — ${e.cause}. Ameaça: ${e.threat}. Se for vingar: ${e.revenge}`;
}

/** Amigo ou amor escrito à mão: "Nome — descrição" (a lista guarda texto puro). */
export function customRelation(name: string, description: string): string {
  const n = name.trim();
  const d = description.trim();
  return n && d ? `${n} — ${d}` : n || d;
}

export function rollFriend(rng: Rng = Math.random): string { return pickRoll(FRIEND_KINDS, rng); }
export function rollLove(rng: Rng = Math.random): string { return pickRoll(TRAGIC_LOVES, rng); }
export function rollEnemy(rng: Rng = Math.random): LifepathEnemy {
  return {
    who: pickRoll(ENEMY_WHO, rng), cause: pickRoll(ENEMY_CAUSE, rng),
    threat: pickRoll(ENEMY_THREAT, rng), revenge: pickRoll(REVENGE_RESPONSES, rng),
  };
}

export interface Lifepath {
  origin: string;
  language: string;
  personality: string;
  clothing: string;
  hairstyle: string;
  affectation: string;
  value: string;
  feelings: string;
  person: string;
  possession: string;
  family: string;
  childhood: string;
  crisis: string;
  friends: string[];
  enemies: LifepathEnemy[];
  loves: string[];
  goal: string;
}

/** Quantidade de amigos/inimigos/amores: max(0, 1d10 − 7). */
export function rollRelationshipCount(rng?: Rng): number {
  return Math.max(0, rollD(10, rng) - 7);
}

function pickRoll<T>(table: readonly T[], rng?: Rng): T {
  return table[rollD(10, rng) - 1];
}

/** Rola o caminho de vida completo. */
export function rollLifepath(rng: Rng = Math.random): Lifepath {
  const origin = pickRoll(CULTURAL_ORIGINS, rng);
  const language = origin.languages[Math.floor(rng() * origin.languages.length)];
  return {
    origin: origin.region,
    language,
    personality: pickRoll(PERSONALITIES, rng),
    clothing: pickRoll(CLOTHING_STYLES, rng),
    hairstyle: pickRoll(HAIRSTYLES, rng),
    affectation: pickRoll(AFFECTATIONS, rng),
    value: pickRoll(VALUES, rng),
    feelings: pickRoll(FEELINGS_ABOUT_PEOPLE, rng),
    person: pickRoll(VALUED_PERSON, rng),
    possession: pickRoll(VALUED_POSSESSION, rng),
    family: pickRoll(FAMILY_BACKGROUNDS, rng),
    childhood: pickRoll(CHILDHOOD_ENVIRONMENTS, rng),
    crisis: pickRoll(FAMILY_CRISES, rng),
    friends: Array.from({ length: rollRelationshipCount(rng) }, () => rollFriend(rng)),
    enemies: Array.from({ length: rollRelationshipCount(rng) }, () => rollEnemy(rng)),
    loves: Array.from({ length: rollRelationshipCount(rng) }, () => rollLove(rng)),
    goal: pickRoll(LIFE_GOALS, rng),
  };
}
