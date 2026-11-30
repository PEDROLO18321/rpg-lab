// ─── TORMENTA 20 — Raças (Jogo do Ano, cap. 1 + Ameaças de Arton) ─────────────
// Fonte: Livro Básico "Jogo do Ano" (JdA, cap. 1) e Ameaças de Arton.
// Só mecânica é transcrita; as descrições são paráfrases curtas (ver ATTRIBUTION.md).
//
// Modelo de atributos JdA: o VALOR do atributo é usado direto (sem modificador),
// então "+1 Des, −1 Con" soma/subtrai do valor. Esta lib é pura — sem I/O.
//
// Quando o Ameaças redefine uma raça do básico, a versão do Ameaças vale
// (hoje só o Golem: chassi + fonte de energia + tamanho, Ameaças p. 134).

import type { AttrKey, CreatureSize, TormentaAttrs } from "./data";

export type RaceSource = "JdA" | "Ameaças";

/**
 * Efeito estruturado de uma habilidade de raça — só existe quando há número
 * ou regra aplicável sem interpretar texto. O texto livre fica em `description`.
 */
export type RaceEffect =
  | { kind: "trainedSkills"; count: number; fixed?: string[]; from?: string[] }
  | { kind: "skillBonus"; skills: string[]; value: number; when?: string }
  | { kind: "skillBonusChoice"; count: number; value: number; from?: string[] }
  | { kind: "vision"; type: "escuro" | "penumbra" }
  | { kind: "damageReduction"; value: number; types: string[] | "escolha" }
  | { kind: "hp"; flat?: number; perLevel?: number }
  | { kind: "mp"; perLevel: number }
  | { kind: "defense"; value: number; condition?: string }
  | { kind: "creatureType"; type: string }
  | { kind: "naturalWeapon"; name: string; damage: string; crit: string; damageType: string }
  | { kind: "spell"; spells: string[]; pick?: number; keyAttr: AttrKey; source?: "arcana" | "divina" }
  | { kind: "generalPower"; count: number }
  | { kind: "movement"; mode: "natacao" | "escalada" | "voo" | "pairar"; value: number };

export interface RaceTrait {
  name: string;
  description: string;
  effects?: RaceEffect[];
  /** Habilidade em que o jogador escolhe `pick` entre as opções abaixo. */
  options?: RaceTrait[];
  pick?: number;
}

// Algumas raças recebem "+N em K atributos diferentes" à escolha do jogador.
export interface AttrChoiceBonus {
  count: number;        // quantos atributos recebem o bônus
  amount: number;       // valor do bônus por atributo escolhido
  exclude?: AttrKey[];  // atributos que não podem ser escolhidos
}

export interface RaceVariant {
  id: string;
  name: string;
  /** Cumulativo com o `attrBonus` da raça (ex.: chassi do golem). */
  attrBonus: Partial<Record<AttrKey, number>>;
  attrChoiceBonus?: AttrChoiceBonus;
  /** Se presente, substitui o tamanho/deslocamento da raça. */
  size?: CreatureSize;
  speed?: number;
  /** Habilidades da raça que esta variante remove (por nome). */
  replacesTraits?: string[];
  traits: RaceTrait[];
  source?: RaceSource;
}

export interface Race {
  id: string;
  name: string;
  icon: string;
  rarity: "comum" | "rara" | "ameaças";
  source: RaceSource;
  page?: number;
  description: string;
  attrBonus: Partial<Record<AttrKey, number>>;
  /** Escolha de atributos (opção padrão quando há `attrChoiceAlternatives`). */
  attrChoiceBonus?: AttrChoiceBonus;
  /** Raças com "ou": o jogador escolhe UMA das alternativas (Kallyanach). */
  attrChoiceAlternatives?: AttrChoiceBonus[];
  size: CreatureSize;
  /** Ajustes de atributo por tamanho escolhido (Golem). */
  sizeOptions?: { size: CreatureSize; attrBonus?: Partial<Record<AttrKey, number>> }[];
  speed: number; // metros
  traits: RaceTrait[];
  noOrigin?: boolean; // Golem/Mashin: construído "pronto", não recebe origem
  variantLabel?: string;
  variants?: RaceVariant[];
  /** Variante opcional (Osteon/Trog): sem escolher, vale a raça base. */
  variantOptional?: boolean;
  /** Quando a versão do Ameaças substitui a do básico. */
  replacesBasic?: boolean;
  notes?: string;
}

// ── Peças recorrentes (o livro repete o texto em várias raças) ────────────────

const FARO: RaceTrait = {
  name: "Faro",
  description: "Contra inimigos em alcance curto que você não vê, não fica desprevenido, e camuflagem total causa só 20% de falha.",
};
const MEDO_ALTURA: RaceTrait = {
  name: "Medo de Altura",
  description: "Adjacente a uma queda de 3m ou mais, você fica abalado.",
};
const PES_RAPINANTES: RaceTrait = {
  name: "Pés Rapinantes",
  description: "Seus pés são duas armas naturais de garras (1d6 cada, crítico x2, corte) e podem servir de mãos. Uma vez por rodada, ao agredir com uma arma, pague 1 PM para um ataque extra com uma garra livre; também servem como arma secundária.",
  effects: [{ kind: "naturalWeapon", name: "Garras (pés)", damage: "1d6", crit: "x2", damageType: "corte" }],
};
const GARRAS: RaceTrait = {
  name: "Garras",
  description: "Suas mãos são duas armas naturais de garras (1d6 cada, crítico x2, corte). Uma vez por rodada, ao agredir com uma arma, pague 1 PM para um ataque extra com uma garra livre; também servem como arma secundária.",
  effects: [{ kind: "naturalWeapon", name: "Garras", damage: "1d6", crit: "x2", damageType: "corte" }],
};
const ASAS_VOO: RaceTrait = {
  name: "Asas",
  description: "Você pode pairar a 1,5m do chão (deslocamento 9m), ignorando terreno difícil e queda (se consciente). Sem armadura pesada, paga 1 PM por rodada para voar a 12m. Ao pairar ou voar ocupa o espaço de uma categoria de tamanho maior.",
  effects: [{ kind: "movement", mode: "voo", value: 12 }],
};

function naturalWeapon(name: string, damage: string, damageType: string, label: string): RaceTrait {
  return {
    name: label,
    description: `Você tem uma arma natural (${name}: dano ${damage}, crítico x2, ${damageType}). Uma vez por rodada, ao agredir com outra arma, pague 1 PM para um ataque corpo a corpo extra com ela.`,
    effects: [{ kind: "naturalWeapon", name, damage, crit: "x2", damageType }],
  };
}

export const RACES: Race[] = [
  // ═══ JdA — comuns ═══════════════════════════════════════════════════════════
  {
    id: "humano", name: "Humano", icon: "🧑", rarity: "comum", source: "JdA", page: 19,
    description: "O povo mais numeroso e versátil de Arton.",
    attrBonus: {},
    attrChoiceBonus: { count: 3, amount: 1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Versátil", description: "Você fica treinado em duas perícias à escolha (fora da lista da classe). Pode trocar uma delas por um poder geral.",
        effects: [{ kind: "trainedSkills", count: 2 }, { kind: "generalPower", count: 1 }] },
    ],
  },
  {
    id: "anao", name: "Anão", icon: "⛏️", rarity: "comum", source: "JdA", page: 20,
    description: "Povo resistente e tradicionalista, ligado a forja e subterrâneo.",
    attrBonus: { con: 2, sab: 1, des: -1 },
    size: "Médio", speed: 6,
    traits: [
      { name: "Conhecimento das Rochas", description: "Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo.",
        effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["percepcao", "sobrevivencia"], value: 2, when: "no subterrâneo" }] },
      { name: "Devagar e Sempre", description: "Deslocamento 6m, mas não é reduzido por armadura nem excesso de carga." },
      { name: "Duro como Pedra", description: "+3 PV no 1º nível e +1 PV por nível seguinte.", effects: [{ kind: "hp", flat: 3, perLevel: 1 }] },
      { name: "Tradição de Heredrimm", description: "Machados, martelos, marretas e picaretas contam como armas simples para você, e você recebe +2 em ataques com elas." },
    ],
  },
  {
    id: "dahllan", name: "Dahllan", icon: "🌱", rarity: "comum", source: "JdA", page: 21,
    description: "Meia-dríade ligada à natureza e a Allihanna.",
    attrBonus: { sab: 2, des: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Amiga das Plantas", description: "Você lança Controlar Plantas (atributo-chave Sabedoria). Se aprender a magia de novo, seu custo cai 1 PM.",
        effects: [{ kind: "spell", spells: ["Controlar Plantas"], keyAttr: "sab" }] },
      { name: "Armadura de Allihanna", description: "Ação de movimento + 1 PM: pele de casca, +2 na Defesa até o fim da cena.", effects: [{ kind: "defense", value: 2, condition: "ativada (1 PM), até o fim da cena" }] },
      { name: "Empatia Selvagem", description: "Comunica-se com animais por linguagem corporal e usa Adestramento para mudar atitude e persuadir animais. Se receber de novo, +2 em Adestramento." },
    ],
  },
  {
    id: "elfo", name: "Elfo", icon: "🍃", rarity: "comum", source: "JdA", page: 22,
    description: "Povo longevo, ágil e mágico.",
    attrBonus: { int: 2, des: 1, con: -1 },
    size: "Médio", speed: 12,
    traits: [
      { name: "Graça de Glórienn", description: "Deslocamento 12m (em vez de 9m)." },
      { name: "Sangue Mágico", description: "+1 PM por nível.", effects: [{ kind: "mp", perLevel: 1 }] },
      { name: "Sentidos Élficos", description: "Visão na penumbra e +2 em Misticismo e Percepção.",
        effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["misticismo", "percepcao"], value: 2 }] },
    ],
  },
  {
    id: "goblin", name: "Goblin", icon: "👹", rarity: "comum", source: "JdA", page: 23,
    description: "Pequenos, engenhosos e adaptáveis.",
    attrBonus: { des: 2, int: 1, car: -1 },
    size: "Pequeno", speed: 9,
    traits: [
      { name: "Engenhoso", description: "Sem penalidade por não usar ferramentas; se usar a ferramenta certa, +2 no teste." },
      { name: "Espelunqueiro", description: "Visão no escuro e deslocamento de escalada igual ao terrestre.",
        effects: [{ kind: "vision", type: "escuro" }, { kind: "movement", mode: "escalada", value: 9 }] },
      { name: "Peste Esguia", description: "Tamanho Pequeno, mas deslocamento continua 9m." },
      { name: "Rato das Ruas", description: "+2 em Fortitude; sua recuperação de PV e PM nunca é menor que seu nível.", effects: [{ kind: "skillBonus", skills: ["fortitude"], value: 2 }] },
    ],
  },
  {
    id: "lefou", name: "Lefou", icon: "😈", rarity: "comum", source: "JdA", page: 24,
    description: "Meio-demônio marcado pela Tormenta.",
    attrBonus: { car: -1 },
    attrChoiceBonus: { count: 3, amount: 1, exclude: ["car"] },
    size: "Médio", speed: 9,
    traits: [
      { name: "Cria da Tormenta", description: "Tipo monstro; +5 em testes de resistência contra efeitos de lefeu e da Tormenta.", effects: [{ kind: "creatureType", type: "monstro" }] },
      { name: "Deformidade", description: "+2 em duas perícias à escolha; cada bônus conta como poder da Tormenta (sem perda de Carisma). Pode trocar um deles por um poder da Tormenta (também sem perda de Carisma).",
        effects: [{ kind: "skillBonusChoice", count: 2, value: 2 }] },
    ],
  },
  {
    id: "minotauro", name: "Minotauro", icon: "🐂", rarity: "comum", source: "JdA", page: 25,
    description: "Guerreiros robustos de chifres e faro apurado.",
    attrBonus: { for: 2, con: 1, sab: -1 },
    size: "Médio", speed: 9,
    traits: [
      naturalWeapon("chifres", "1d6", "perfuração", "Chifres"),
      { name: "Couro Rígido", description: "+1 na Defesa.", effects: [{ kind: "defense", value: 1 }] },
      FARO,
      MEDO_ALTURA,
    ],
  },
  {
    id: "qareen", name: "Qareen", icon: "🧞", rarity: "comum", source: "JdA", page: 26,
    description: "Meio-gênio carismático, tatuado de magia.",
    attrBonus: { car: 2, int: 1, sab: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Desejos", description: "Se lançar uma magia que alguém pediu desde o seu último turno, o custo cai 1 PM. Fazer um desejo ao qareen é ação livre." },
      { name: "Resistência Elemental", description: "Conforme a ascendência, redução 10 a um tipo de dano à escolha: frio, eletricidade, fogo, ácido, luz ou trevas.",
        effects: [{ kind: "damageReduction", value: 10, types: "escolha" }] },
      { name: "Tatuagem Mística", description: "Lança uma magia de 1º círculo à escolha (atributo-chave Carisma). Se aprender de novo, o custo cai 1 PM.",
        effects: [{ kind: "spell", spells: ["1º círculo à escolha"], keyAttr: "car" }] },
    ],
  },

  // ═══ JdA — raras ════════════════════════════════════════════════════════════
  // O JdA traz o Golem; a versão abaixo (Ameaças, p. 134) o substitui. Ver "golem".
  {
    id: "hynne", name: "Hynne", icon: "🍄", rarity: "rara", source: "JdA", page: 27,
    description: "Pequeninos ágeis e sortudos.",
    attrBonus: { des: 2, car: 1, for: -1 },
    size: "Pequeno", speed: 6,
    traits: [
      { name: "Arremessador", description: "Com funda ou arma de arremesso, seu dano sobe um passo." },
      { name: "Pequeno e Rechonchudo", description: "Tamanho Pequeno, deslocamento 6m, +2 em Enganação e pode usar Destreza como atributo-chave de Atletismo.",
        effects: [{ kind: "skillBonus", skills: ["enganacao"], value: 2 }] },
      { name: "Sorte Salvadora", description: "Ao fazer um teste de resistência, pague 1 PM para rolá-lo de novo." },
    ],
  },
  {
    id: "kliren", name: "Kliren", icon: "🔧", rarity: "rara", source: "JdA", page: 28,
    description: "Meio-gnomos engenhosos e curiosos.",
    attrBonus: { int: 2, car: 1, for: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Híbrido", description: "Fica treinado em uma perícia à escolha.", effects: [{ kind: "trainedSkills", count: 1 }] },
      { name: "Engenhosidade", description: "Em um teste de perícia (exceto ataque), pague 2 PM para somar sua Inteligência. Se receber de novo, o custo cai 1 PM." },
      { name: "Ossos Frágeis", description: "Sofre 1 ponto extra por dado de dano de impacto." },
      { name: "Vanguardista", description: "Proficiência com armas de fogo e +2 em um Ofício à escolha.", effects: [{ kind: "skillBonus", skills: ["oficio"], value: 2, when: "um Ofício à escolha" }] },
    ],
  },
  {
    id: "medusa", name: "Medusa", icon: "🐍", rarity: "rara", source: "JdA", page: 28,
    description: "Criatura de cabelos de serpente e olhar paralisante.",
    attrBonus: { des: 2, car: 1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Cria de Megalokk", description: "Tipo monstro e visão no escuro.", effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }] },
      { name: "Natureza Venenosa", description: "Resistência a veneno +5. Ação de movimento + 1 PM: envenena a arma empunhada (perda de 1d12 PV), até acertar ou fim da cena." },
      { name: "Olhar Atordoante", description: "Ação de movimento + 1 PM: criatura em alcance curto faz Fortitude (CD Car) ou fica atordoada por 1 rodada (uma vez por cena)." },
    ],
  },
  {
    id: "osteon", name: "Osteon", icon: "💀", rarity: "rara", source: "JdA", page: 29,
    description: "Esqueleto consciente.",
    attrBonus: { con: -1 },
    attrChoiceBonus: { count: 3, amount: 1, exclude: ["con"] },
    size: "Médio", speed: 9,
    traits: [
      { name: "Armadura Óssea", description: "Redução de corte, frio e perfuração 5.", effects: [{ kind: "damageReduction", value: 5, types: ["corte", "frio", "perfuração"] }] },
      { name: "Memória Póstuma", description: "Fica treinado em uma perícia ou recebe um poder geral. Alternativa: ser osteon de outra raça humanoide (não humano), ganhando uma habilidade dela (e seu tamanho, se não Médio).",
        effects: [{ kind: "trainedSkills", count: 1 }, { kind: "generalPower", count: 1 }] },
      { name: "Natureza Esquelética", description: "Morto-vivo; visão no escuro; imune a cansaço, metabólicos, trevas e veneno; não respira, come nem dorme. Cura mágica de luz o fere e dano de trevas o cura.",
        effects: [{ kind: "creatureType", type: "morto-vivo" }, { kind: "vision", type: "escuro" }] },
      { name: "Preço da Não Vida", description: "Precisa de 8 horas sob estrelas ou no subterrâneo para recuperar PV e PM (descanso sempre normal); senão sofre fome." },
    ],
    variants: [
      {
        id: "soterrado", name: "Soterrado (Ameaças)", source: "Ameaças", attrBonus: {},
        replacesTraits: ["Armadura Óssea", "Memória Póstuma"],
        traits: [
          { name: "Abraço Gélido", description: "+2 em testes para agarrar; ataques desarmados e naturais causam +2 de dano de frio." },
          { name: "Esquife de Gelo", description: "Redução 5 a corte e perfuração e 10 a frio; sofre 1 ponto extra por dado de dano de fogo.", effects: [{ kind: "damageReduction", value: 5, types: ["corte", "perfuração"] }] },
        ],
      },
    ],
    variantLabel: "Variante", variantOptional: true,
    notes: "A variante Soterrado é opcional (Ameaças, raça variante).",
  },
  {
    id: "sereia", name: "Sereia/Tritão", icon: "🧜", rarity: "rara", source: "JdA", page: 29,
    description: "Povo marinho que também anda em terra.",
    attrBonus: {},
    attrChoiceBonus: { count: 3, amount: 1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Canção dos Mares", description: "Lança duas das magias: Amedrontar, Comando, Despedaçar, Enfeitiçar, Hipnotismo ou Sono (atributo-chave Carisma). Se aprender uma de novo, o custo cai 1 PM.",
        effects: [{ kind: "spell", spells: ["Amedrontar", "Comando", "Despedaçar", "Enfeitiçar", "Hipnotismo", "Sono"], pick: 2, keyAttr: "car" }] },
      { name: "Mestre do Tridente", description: "Tridente conta como arma simples; +2 em dano com azagaias, lanças e tridentes." },
      { name: "Transformação Anfíbia", description: "Respira debaixo d'água e tem cauda com natação 12m; fora d'água, pernas (9m). Mais de um dia sem contato com água: não recupera PM até voltar à água.",
        effects: [{ kind: "movement", mode: "natacao", value: 12 }] },
    ],
  },
  {
    id: "silfide", name: "Sílfide", icon: "🧚", rarity: "rara", source: "JdA", page: 30,
    description: "Fada minúscula alada.",
    attrBonus: { car: 2, des: 1, for: -2 },
    size: "Minúsculo", speed: 9,
    traits: [
      { name: "Asas de Borboleta", description: "Tamanho Minúsculo. Paira a 1,5m (9m), ignora terreno difícil e queda (consciente). 1 PM por rodada para voar a 12m.", effects: [{ kind: "movement", mode: "voo", value: 12 }] },
      { name: "Espírito da Natureza", description: "Tipo espírito, visão na penumbra e fala livremente com animais.", effects: [{ kind: "creatureType", type: "espírito" }, { kind: "vision", type: "penumbra" }] },
      { name: "Magia das Fadas", description: "Lança duas das magias: Criar Ilusão, Enfeitiçar, Luz (arcana) e Sono (atributo-chave Carisma). Se aprender uma de novo, o custo cai 1 PM.",
        effects: [{ kind: "spell", spells: ["Criar Ilusão", "Enfeitiçar", "Luz", "Sono"], pick: 2, keyAttr: "car", source: "arcana" }] },
    ],
  },
  {
    id: "suraggel", name: "Suraggel", icon: "👼", rarity: "rara", source: "JdA", page: 30,
    description: "Descendente de extraplanares: aggelus (luz) ou sulfure (trevas).",
    attrBonus: {},
    size: "Médio", speed: 9,
    variantLabel: "Linhagem",
    traits: [
      { name: "Herança Divina", description: "Tipo espírito e visão no escuro.", effects: [{ kind: "creatureType", type: "espírito" }, { kind: "vision", type: "escuro" }] },
    ],
    variants: [
      { id: "aggelus", name: "Aggelus", attrBonus: { sab: 2, car: 1 }, traits: [
        { name: "Luz Sagrada", description: "+2 em Diplomacia e Intuição; lança Luz (divina, atributo-chave Carisma). Se aprender de novo, o custo cai 1 PM.",
          effects: [{ kind: "skillBonus", skills: ["diplomacia", "intuicao"], value: 2 }, { kind: "spell", spells: ["Luz"], keyAttr: "car", source: "divina" }] },
      ] },
      { id: "sulfure", name: "Sulfure", attrBonus: { des: 2, int: 1 }, traits: [
        { name: "Sombras Profanas", description: "+2 em Enganação e Furtividade; lança Escuridão (divina, atributo-chave Inteligência). Se aprender de novo, o custo cai 1 PM.",
          effects: [{ kind: "skillBonus", skills: ["enganacao", "furtividade"], value: 2 }, { kind: "spell", spells: ["Escuridão"], keyAttr: "int", source: "divina" }] },
      ] },
    ],
  },
  {
    id: "trog", name: "Trog", icon: "🦎", rarity: "rara", source: "JdA", page: 31,
    description: "Homem-lagarto subterrâneo.",
    attrBonus: { con: 2, for: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Mau Cheiro", description: "Ação padrão + 2 PM: criaturas (exceto trogs) em alcance curto fazem Fortitude contra veneno (CD Con) ou ficam enjoadas por 1d6 rodadas; quem passa fica imune por um dia." },
      naturalWeapon("mordida", "1d6", "perfuração", "Mordida"),
      { name: "Reptiliano", description: "Tipo monstro, visão no escuro, +1 na Defesa e, sem armadura ou roupas pesadas, +5 em Furtividade.",
        effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }, { kind: "defense", value: 1 }, { kind: "skillBonus", skills: ["furtividade"], value: 5, when: "sem armadura ou roupas pesadas" }] },
      { name: "Sangue Frio", description: "Sofre 1 ponto extra por dado de dano de frio." },
    ],
    variants: [
      {
        id: "trog-anao", name: "Trog Anão (Ameaças)", source: "Ameaças", attrBonus: { des: -1 },
        replacesTraits: ["Reptiliano"],
        traits: [
          { name: "Quase Anão", description: "Tipo monstro, visão no escuro e +1 PV por nível. Deslocamento 6m, não reduzido por armadura ou carga.",
            effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }, { kind: "hp", perLevel: 1 }] },
        ],
      },
    ],
    variantLabel: "Variante", variantOptional: true,
    notes: "Variante Trog Anão (Ameaças): Des −1 e Quase Anão no lugar de Reptiliano. Opcional.",
  },

  // ═══ Ameaças — redefine o Golem do básico ═══════════════════════════════════
  {
    id: "golem", name: "Golem", icon: "🗿", rarity: "rara", source: "Ameaças", page: 134, replacesBasic: true,
    description: "Construto desperto, montado por chassi (material), fonte de energia e tamanho.",
    // For +1 / Car −1 são a base; cada chassi soma seus próprios ajustes.
    // O golem "padrão" (ferro, elemental, Médio) fecha For +2, Con +1, Car −1 — o mesmo do JdA.
    attrBonus: { for: 1, car: -1 },
    size: "Médio",
    sizeOptions: [
      { size: "Pequeno", attrBonus: { des: 1 } },
      { size: "Médio" },
      { size: "Grande", attrBonus: { des: -1 } },
    ],
    speed: 9,
    noOrigin: true,
    variantLabel: "Chassi",
    traits: [
      { name: "Chassi", description: "Vestir ou remover armadura leva um dia (ela é acoplada ao chassi); a armadura acoplada não conta no limite de itens (ainda só uma armadura). Escolha o material do chassi." },
      { name: "Criatura Artificial", description: "Tipo construto; visão no escuro; imune a cansaço, metabólicos e veneno; não respira, come nem dorme, mas não se beneficia de cura mundana nem de alimentação. Fica inerte 8 horas por dia para recarregar (descanso sempre normal). Cura não funciona; Ofício (artesão) a substitui.",
        effects: [{ kind: "creatureType", type: "construto" }, { kind: "vision", type: "escuro" }] },
      { name: "Fonte de Energia", description: "Escolha uma fonte de energia.", pick: 1, options: [
        { name: "Alquímica", description: "Ação padrão: ingerir um item alquímico para recuperar 1 PM." },
        { name: "Elemental", description: "Espírito elemental à escolha (água/frio, ar/eletricidade, fogo/fogo, terra/ácido): imune a esse dano; dano mágico do tipo cura metade em PV." },
        { name: "Sagrada", description: "Lança uma magia divina de 1º círculo à escolha (atributo-chave Sabedoria); trocável por ritual de um dia com Religião e um pergaminho.",
          effects: [{ kind: "spell", spells: ["1º círculo divina à escolha"], keyAttr: "sab", source: "divina" }] },
        { name: "Vapor", description: "Imune a fogo (dano de fogo vira +4,5m de deslocamento por 1 rodada); frio o deixa lento por 1 rodada. Ação padrão + PM: cone de 4,5m, 1d6 de fogo por PM e em chamas (Ref CD Con)." },
      ] },
      { name: "Propósito de Criação", description: "Construído pronto: não escolhe origem, mas recebe um poder geral à escolha.", effects: [{ kind: "generalPower", count: 1 }] },
    ],
    variants: [
      { id: "barro", name: "Barro", attrBonus: { con: 2 }, traits: [
        { name: "Chassi de Barro", description: "Deslocamento não afetado por terreno difícil; passa automaticamente em Acrobacia para espaços apertados. Mais de um dia sem água: não recupera PM até voltar à água." } ] },
      { id: "bronze", name: "Bronze", attrBonus: {}, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Chassi de Bronze", description: "Deslocamento não reduzido por armadura pesada ou carga. A armadura NÃO é acoplada: tira e põe no tempo normal e conta no limite de itens." } ] },
      { id: "carne", name: "Carne", attrBonus: { con: 2, for: 1, car: -1 }, speed: 6, traits: [
        { name: "Chassi de Carne", description: "Deslocamento 6m, não reduzido por armadura/carga. Imune a metamorfose e trevas; não pode ter fonte elemental (água/fogo) nem vapor; dano mágico de fogo e frio o deixa lento por 1d4 rodadas." } ] },
      { id: "espelhos", name: "Espelhos", attrBonus: { car: 2, sab: 1, con: -1 }, traits: [
        { name: "Chassi de Espelhos", description: "Quando criatura em alcance curto usa habilidade de classe que você vê, pague 1 PM para copiá-la até o fim do seu próximo turno (como habilidade de raça; atributo usado = Carisma). Copiar outra faz perder a anterior." } ] },
      { id: "ferro", name: "Ferro", attrBonus: { for: 1, con: 1 }, speed: 6, traits: [
        { name: "Chassi de Ferro", description: "Deslocamento 6m, não reduzido por armadura/carga. +2 na Defesa, penalidade de armadura −2.",
          effects: [{ kind: "defense", value: 2 }] } ] },
      { id: "gelo", name: "Gelo Eterno", attrBonus: { con: 2 }, speed: 6, traits: [
        { name: "Chassi de Gelo Eterno", description: "Deslocamento 6m, não reduzido por armadura/carga. Imune a frio, redução de fogo 10; não pode ter fonte elemental (fogo) nem vapor.",
          effects: [{ kind: "damageReduction", value: 10, types: ["fogo"] }] } ] },
      { id: "pedra", name: "Pedra", attrBonus: { con: 2 }, speed: 6, traits: [
        { name: "Chassi de Pedra", description: "Não corre; deslocamento 6m, não reduzido por armadura/carga. Redução de corte, fogo e perfuração 5.",
          effects: [{ kind: "damageReduction", value: 5, types: ["corte", "fogo", "perfuração"] }] } ] },
      { id: "sucata", name: "Sucata", attrBonus: { for: 1, con: 1 }, speed: 6, traits: [
        { name: "Chassi de Sucata", description: "Deslocamento 6m, não reduzido por armadura/carga. Com cuidados prolongados de Ofício (artesão), recupera +2 PV por nível no dia (em vez de +1)." } ] },
      { id: "mashin", name: "Mashin (Tamuranianos)", attrBonus: {}, attrChoiceBonus: { count: 2, amount: 1 }, size: "Médio", traits: [
        { name: "Chassi Mashin", description: "Treinado em duas perícias à escolha, podendo trocar uma por uma maravilha mecânica. Sempre Médio (sem opção de tamanho).",
          effects: [{ kind: "trainedSkills", count: 2 }] },
        { name: "Maravilha Mecânica", description: "Escolha um poder da lista (uma vez por patamar, pode pegar outro no lugar de um poder de classe).", pick: 1, options: [
          { name: "Adaptação Elemental", description: "Ao sofrer dano de ácido, eletricidade, fogo, frio, luz ou trevas, pague 2 PM: redução 10 a esse tipo até o fim da cena." },
          { name: "Arma Acoplada", description: "Arma presa ao corpo que não pode ser desarmada e conta como Saque Rápido; trocá-la custa 1 hora e T$ 100 (Ofício artesão)." },
          { name: "Arma Elemental", description: "Ação de movimento + 2 PM: arma empunhada causa +1d6 do tipo da fonte elemental até o fim da cena. Pré-req.: fonte elemental." },
          { name: "Auxílio de Mira", description: "Em ataque à distância, pague 1 PM para +2 na margem de ameaça." },
          { name: "Caminho da Perfeição", description: "+2 em uma perícia treinada à escolha." },
          { name: "Canalizar Reparos", description: "Ação completa: converte PM em PV à taxa de 5 PV por PM." },
          { name: "Canhão Energético", description: "Com arma de fogo acoplada: ação de movimento + 1 PM, próximo ataque causa +1 dado de dano (cumulativo, limitado pela Constituição). Pré-req.: Arma Acoplada." },
          { name: "Dínamo de Mana", description: "Ação de movimento: reduz em 1 PM o custo do próximo uso de uma habilidade escolhida; trocar a habilidade custa 1 hora e T$ 100." },
          { name: "Pernas Aprimoradas", description: "Pague 2 PM: +6m de deslocamento e +5 em Atletismo até o fim da cena." },
          { name: "Reservatório Alquímico", description: "Guarda até duas doses de preparados alquímicos, usadas uma vez por rodada ou consumidas como fonte de energia. Pré-req.: fonte alquímica." },
        ] },
      ] },
    ],
    notes: "Ameaças (p. 134) substitui o Golem do JdA: o chassi de ferro com fonte elemental e tamanho Médio reproduz o golem do básico (For +2, Con +1, Car −1; Defesa +2, penalidade de armadura −2). Deslocamento: o livro só diz 6m para os chassis que citam; nos demais valeu o padrão de 9m. As habilidades de classe copiadas pelo chassi de Espelhos seguem as regras de habilidades de classe do JdA.",
  },

  // ═══ Ameaças — raças novas ══════════════════════════════════════════════════
  {
    id: "meio-orc", name: "Meio-Orc", icon: "🪓", rarity: "ameaças", source: "Ameaças",
    description: "Descendente de orc e outra raça.",
    attrBonus: { for: 2 }, attrChoiceBonus: { count: 1, amount: 1, exclude: ["car"] },
    size: "Médio", speed: 9,
    traits: [
      { name: "Adaptável", description: "+2 em Intimidação e treinado em uma perícia à escolha.", effects: [{ kind: "skillBonus", skills: ["intimidacao"], value: 2 }, { kind: "trainedSkills", count: 1 }] },
      { name: "Criatura das Profundezas", description: "Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo.", effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["percepcao", "sobrevivencia"], value: 2, when: "no subterrâneo" }] },
      { name: "Sangue Orc", description: "+1 em dano com armas corpo a corpo e de arremesso; conta como orc para efeitos de raça." },
    ],
  },
  {
    id: "orc", name: "Orc", icon: "🗡️", rarity: "ameaças", source: "Ameaças",
    description: "Brutos e resistentes das cavernas.",
    attrBonus: { for: 2, con: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Feroz", description: "+2 em dano corpo a corpo e de arremesso; ao sofrer dano de um inimigo, vira +4 até o fim do seu próximo turno." },
      { name: "Habitante das Cavernas", description: "Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo; tem sensibilidade a luz.", effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["percepcao", "sobrevivencia"], value: 2, when: "no subterrâneo" }] },
      { name: "Vigor Brutal", description: "+2 em Fortitude e soma Força aos PV.", effects: [{ kind: "skillBonus", skills: ["fortitude"], value: 2 }] },
    ],
  },
  {
    id: "tabrachi", name: "Tabrachi", icon: "🐸", rarity: "ameaças", source: "Ameaças",
    description: "Povo anfíbio saltador, de língua longa.",
    attrBonus: { con: 2, for: 1, car: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Batráquio", description: "Visão na penumbra e natação igual ao deslocamento terrestre.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "movement", mode: "natacao", value: 9 }] },
      { name: "Linguarudo", description: "Língua como arma natural (alcance 3m; 1d4, crítico x2, impacto), versátil: +2 para desarmar e derrubar. Uma vez por rodada, ao agredir com outra arma, 1 PM para ataque extra com a língua.",
        effects: [{ kind: "naturalWeapon", name: "Língua", damage: "1d4", crit: "x2", damageType: "impacto" }] },
      { name: "Saltador", description: "+10 em Atletismo para saltar.", effects: [{ kind: "skillBonus", skills: ["atletismo"], value: 10, when: "para saltar" }] },
    ],
  },
  {
    id: "ogro", name: "Ogro", icon: "👺", rarity: "ameaças", source: "Ameaças",
    description: "Gigante primitivo e simplório.",
    attrBonus: { for: 3, con: 2, int: -1, car: -1 },
    size: "Grande", speed: 9,
    traits: [
      { name: "Quanto Maior o Tamanho…", description: "Humanoide do subtipo gigante, tamanho Grande, visão na penumbra.", effects: [{ kind: "vision", type: "penumbra" }] },
      { name: "…Maior a Porrada!", description: "Ao acertar um corpo a corpo, pague 1 PM para +1d8 de dano do mesmo tipo." },
      { name: "Camada de Ingenuidade", description: "−5 em Intuição e Vontade.", effects: [{ kind: "skillBonus", skills: ["intuicao", "vontade"], value: -5 }] },
    ],
  },
  {
    id: "bugbear", name: "Bugbear", icon: "🐻", rarity: "ameaças", source: "Ameaças",
    description: "Goblinoide grande e intimidador.",
    attrBonus: { for: 2, des: 1, car: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Empunhadura Poderosa", description: "Com arma de categoria de tamanho maior, a penalidade no ataque cai para −2 (se receber de novo: 0, e aceita até duas categorias com −5)." },
      { name: "Saborear Pavor", description: "Usa Força como atributo-chave de Intimidação; perto (curto) de criatura abalada ou apavorada, ganha bônus de ataque igual à penalidade da condição." },
      { name: "Sentidos de Predador", description: "Faro e visão no escuro.", effects: [{ kind: "vision", type: "escuro" }] },
    ],
  },
  {
    id: "hobgoblin", name: "Hobgoblin", icon: "🛡️", rarity: "ameaças", source: "Ameaças",
    description: "Goblinoide disciplinado e militarista.",
    attrBonus: { con: 2, des: 1, car: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Arte da Guerra", description: "Treinado em Guerra e proficiente em armas marciais (se receber de novo, +2 em dano com elas).", effects: [{ kind: "trainedSkills", count: 1, fixed: ["guerra"] }] },
      { name: "Metalurgia Hobgoblin", description: "+2 em Ofício (armeiro); se treinado, fabrica armas e armaduras superiores com uma melhoria (se aprender por outra habilidade, paga ¼ do preço das melhorias em vez de ⅓).", effects: [{ kind: "skillBonus", skills: ["oficio"], value: 2, when: "Ofício (armeiro)" }] },
      { name: "Táticas de Guerrilha", description: "Visão no escuro e +2 em Furtividade.", effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["furtividade"], value: 2 }] },
    ],
  },
  {
    id: "centauro", name: "Centauro", icon: "🐎", rarity: "ameaças", source: "Ameaças",
    description: "Corpo de cavalo, tronco humanoide.",
    attrBonus: { sab: 2, for: 1, int: -1 },
    size: "Grande", speed: 12,
    traits: [
      { name: "Avantajado", description: "Tamanho Grande e deslocamento 12m." },
      naturalWeapon("cascos", "1d8", "impacto", "Cascos"),
      { name: "Ginete Natural", description: "Conta como montado para investidas e benefícios de armas e pode pegar Carga de Cavalaria sem pré-requisitos. Não usa montaria; carregando cavaleiro sofre −2 nos testes e lança magias em condição ruim." },
      MEDO_ALTURA,
    ],
  },
  {
    id: "gnoll", name: "Gnoll", icon: "🐺", rarity: "ameaças", source: "Ameaças",
    description: "Hiena humanoide de matilha.",
    attrBonus: { con: 2, sab: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      FARO,
      naturalWeapon("mordida", "1d6", "perfuração", "Mordida"),
      { name: "Oportunista", description: "+2 em dano contra criaturas que sofreram dano de outra criatura desde o seu último turno." },
      { name: "Rendição", description: "Quando um inimigo se rende, recebe 1d4 PM temporários cumulativos. Ao cair a ¼ dos PV ou menos tende a se render; se continuar lutando, fica alquebrado." },
    ],
  },
  {
    id: "kallyanach", name: "Kallyanach", icon: "🐉", rarity: "ameaças", source: "Ameaças",
    description: "Herdeiro de sangue dracônico.",
    attrBonus: {},
    attrChoiceBonus: { count: 1, amount: 2 },
    attrChoiceAlternatives: [{ count: 1, amount: 2 }, { count: 2, amount: 1 }],
    size: "Médio", speed: 9,
    traits: [
      { name: "Herança Dracônica", description: "Tipo monstro e redução 5 a um tipo à escolha: ácido, eletricidade, fogo, frio, luz ou trevas.",
        effects: [{ kind: "creatureType", type: "monstro" }, { kind: "damageReduction", value: 5, types: "escolha" }] },
      { name: "Bênção de Kallyadranoch", description: "Escolha duas bênçãos (uma por patamar, pode pegar outra no lugar de um poder de classe).", pick: 2, options: [
        { name: "Armamento Kallyanach", description: "Arma natural 1d6, crítico x2: cauda (impacto), chifres ou mordida (perfuração); 1 PM para ataque extra uma vez por rodada." },
        { name: "Asas Dracônicas", description: "1 PM por rodada: voo 9m, ficando vulnerável enquanto voa.", effects: [{ kind: "movement", mode: "voo", value: 9 }] },
        { name: "Escamas Elementais", description: "+2 na Defesa e a redução da Herança Dracônica sobe a 10.", effects: [{ kind: "defense", value: 2 }] },
        { name: "Prática Arcana", description: "Lança uma magia arcana de 1º círculo que cause dano do tipo da herança (Inteligência); pode escolher mais de uma vez.", effects: [{ kind: "spell", spells: ["1º círculo arcana, mesmo tipo de dano"], keyAttr: "int", source: "arcana" }] },
        { name: "Sentidos Dracônicos", description: "Faro e visão no escuro.", effects: [{ kind: "vision", type: "escuro" }] },
        { name: "Sopro de Dragão", description: "Ação padrão + 1 PM: cone de 6m, 1d12 do tipo da herança (Ref CD Con reduz à metade); +1d12 a cada 4 níveis após o 1º, pagando +1 PM por dado." },
      ] },
    ],
    notes: "Kallyanach feiticeiro dracônico pode usar Carisma como atributo-chave do sopro e das magias da Prática Arcana (Ameaças).",
  },
  {
    id: "kaijin", name: "Kaijin", icon: "👾", rarity: "ameaças", source: "Ameaças",
    description: "Monstro marcado pela Tormenta, de carapaça rubra.",
    attrBonus: { for: 2, con: 1, car: -2 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Couraça Rubra", description: "Redução de dano 2; conta como poder da Tormenta (sem perda de Carisma).", effects: [{ kind: "damageReduction", value: 2, types: ["todos"] }] },
      { name: "Cria da Tormenta", description: "Tipo monstro; +5 em resistência contra efeitos de lefeu e da Tormenta e imune a efeitos da Tormenta que não afetam lefou.", effects: [{ kind: "creatureType", type: "monstro" }] },
      { name: "Disforme", description: "Não empunha nem veste itens, a menos que sejam mágicos ou adaptados (1 dia e 50% do preço, sem melhorias); itens iniciais e de origem já vêm adaptados. Conta como poder da Tormenta (sem perda de Carisma)." },
      { name: "Terror Vivo", description: "Usa Força como atributo-chave de Intimidação e recebe um poder da Tormenta à escolha (sem perda de Carisma)." },
    ],
  },
  {
    id: "kappa", name: "Kappa", icon: "🐢", rarity: "ameaças", source: "Ameaças",
    description: "Espírito aquático tamuraniano de tigela d'água na cabeça.",
    attrBonus: { des: 2, con: 1, car: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Alma da Água", description: "Tipo espírito; natação igual ao deslocamento terrestre.", effects: [{ kind: "creatureType", type: "espírito" }, { kind: "movement", mode: "natacao", value: 9 }] },
      { name: "Carapaça Kappa", description: "Não pode ser flanqueado; cobertura leve se submerso ou caído; soma Constituição na Defesa (limitado ao nível) sem armadura pesada (se já faz isso, +2 na Defesa)." },
      { name: "Cura das Águas", description: "Lança Curar Ferimentos (atributo-chave Sabedoria); se aprender de novo, o custo cai 1 PM. Não funciona com a tigela derramada.", effects: [{ kind: "spell", spells: ["Curar Ferimentos"], keyAttr: "sab" }] },
      { name: "Tigela D'água", description: "Ao falhar por 5+ em teste contra agarrar, derrubar ou empurrar, derrama a água e fica enjoado até reencher (ação padrão com fonte de água)." },
    ],
  },
  {
    id: "nezumi", name: "Nezumi", icon: "🐀", rarity: "ameaças", source: "Ameaças",
    description: "Homem-rato ágil e resistente.",
    attrBonus: { con: 2, des: 1, int: -1 },
    size: "Pequeno", speed: 9,
    traits: [
      { name: "Empunhadura Poderosa", description: "Com arma de categoria de tamanho maior, a penalidade no ataque cai para −2 (se receber de novo: 0)." },
      { name: "Pequeno, Mas Não Metade", description: "Tamanho Pequeno com deslocamento 9m; resistência a medo +5 contra criaturas maiores e +2 em Intimidação.", effects: [{ kind: "skillBonus", skills: ["intimidacao"], value: 2 }] },
      { name: "Roedor", description: "Mordida natural (1d6, crítico x2, corte); 1 PM para ataque extra uma vez por rodada. Em crítico com a mordida, avaria a armadura da vítima ou, sem armadura, +1 no multiplicador.",
        effects: [{ kind: "naturalWeapon", name: "Mordida", damage: "1d6", crit: "x2", damageType: "corte" }] },
      { name: "Sentidos Murídeos", description: "Faro e visão na penumbra.", effects: [{ kind: "vision", type: "penumbra" }] },
    ],
  },
  {
    id: "tengu", name: "Tengu", icon: "🦅", rarity: "ameaças", source: "Ameaças",
    description: "Espírito corvino alado.",
    attrBonus: { des: 2, int: 1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Asas Desorientadoras", description: "Com as asas livres (sem voar), tem os benefícios de Finta Aprimorada; se já tem o poder, o bônus de Enganação para fintar vira +5." },
      { name: "Caminhante do Céu", description: "Paira a 1,5m (9m), ignora terreno difícil e queda; 1 PM por rodada para voar a 12m. Ocupa o espaço de uma categoria maior ao pairar ou voar.", effects: [{ kind: "movement", mode: "voo", value: 12 }] },
      { name: "Espírito Corvino", description: "Tipo espírito, visão no escuro e +2 em Percepção.", effects: [{ kind: "creatureType", type: "espírito" }, { kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["percepcao"], value: 2 }] },
    ],
  },
  {
    id: "minauro", name: "Minauro", icon: "🐃", rarity: "ameaças", source: "Ameaças",
    description: "Meio-minotauro.",
    attrBonus: { for: 1 }, attrChoiceBonus: { count: 2, amount: 1 },
    size: "Médio", speed: 9,
    traits: [
      FARO,
      { name: "Mente Aberta", description: "+2 em Diplomacia e Investigação.", effects: [{ kind: "skillBonus", skills: ["diplomacia", "investigacao"], value: 2 }] },
      { name: "Plurivalente", description: "Recebe um poder geral à escolha.", effects: [{ kind: "generalPower", count: 1 }] },
    ],
  },
  {
    id: "kobolds", name: "Kobolds", icon: "🦖", rarity: "ameaças", source: "Ameaças",
    description: "Bando de kobolds que age como uma só criatura Média.",
    attrBonus: { des: 2, for: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Ajuntamento Escamoso", description: "O bando é uma só criatura Média com dois braços, mas conta como Pequena para passar por espaços; em resistência contra efeito de alvo único sem dano rola dois dados e usa o melhor. Vulnerável a dano de área." },
      { name: "Praga Monstruosa", description: "Tipo monstro, visão no escuro e +2 em Sobrevivência.", effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["sobrevivencia"], value: 2 }] },
      { name: "Sensibilidade a Luz", description: "Sob luz do sol ou similar, fica ofuscado." },
      { name: "Talentos do Bando", description: "Escolham dois poderes (um por patamar, pode pegar outro no lugar de um poder de classe).", pick: 2, options: [
        { name: "Amontoados", description: "Contam como Grande para espaço e manobras; formam qualquer figura de quatro cubos de 1,5m conectados." },
        { name: "Armadilha Terrível", description: "Armadilha portátil com uma magia de 1º círculo de alvo único ou área e efeito negativo; segue regras de engenhocas, acionada com Sobrevivência (Sabedoria)." },
        { name: "Diferentão", description: "Um poder de outra classe cujos requisitos cumpram (nível na classe = nível de personagem −4)." },
        { name: "Ex-Familiar", description: "+2 PM e os benefícios de um familiar básico de arcanista; sem atributo-chave, usam Carisma." },
        { name: "O Ousado", description: "Uma vez por cena, 1 PM + ação de movimento: um membro age sozinho (9m; ação padrão para 2d4 de corte; Pequeno, 1 PV; volta ao ser 'morto' ou no fim da cena)." },
        { name: "Os do Fundo", description: "Um terceiro braço para empunhar objeto; com arma leve, 1 PM para ataque extra uma vez por rodada. Pré-req.: Organizadinhos." },
        { name: "Organizadinhos", description: "Usam Destreza para o limite de carga e têm um item vestido adicional." },
      ] },
    ],
  },
  {
    id: "harpia", name: "Harpia", icon: "🪶", rarity: "ameaças", source: "Ameaças",
    description: "Asas no lugar dos braços e garras nos pés.",
    attrBonus: { des: 2, car: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Asas de Abutre", description: "Asas no lugar de braços e mãos. Paira a 1,5m (12m); sem armadura pesada, 1 PM por rodada para voar a 12m.", effects: [{ kind: "movement", mode: "voo", value: 12 }] },
      { name: "Cria de Masmorra", description: "Tipo monstro, visão no escuro e +2 em Intimidação e Sobrevivência.", effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["intimidacao", "sobrevivencia"], value: 2 }] },
      { name: "Grito Aterrorizante", description: "Ação padrão + 1 PM: criaturas em alcance curto ficam abaladas (Vontade CD Car evita)." },
      PES_RAPINANTES,
    ],
  },
  {
    id: "ceratops", name: "Ceratops", icon: "🦕", rarity: "ameaças", source: "Ameaças",
    description: "Thera de chifres, grande e robusto.",
    attrBonus: { con: 2, for: 1, des: -1, int: -1 },
    size: "Grande", speed: 9,
    traits: [
      naturalWeapon("chifres", "1d8", "perfuração", "Chifres"),
      { name: "Paquidérmico", description: "Tamanho Grande, +1 na Defesa e usa Força como atributo-chave de Intimidação.", effects: [{ kind: "defense", value: 1 }] },
      { name: "Papel Tribal", description: "Treinado em uma perícia entre Cura, Intimidação, Ofício ou Sobrevivência.", effects: [{ kind: "trainedSkills", count: 1, from: ["cura", "intimidacao", "oficio", "sobrevivencia"] }] },
      MEDO_ALTURA,
    ],
  },
  {
    id: "pteros", name: "Pteros", icon: "🦇", rarity: "ameaças", source: "Ameaças",
    description: "Thera voador de mãos rudimentares.",
    attrBonus: { sab: 2, des: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Ligação Natural", description: "Vínculo mental com uma criatura inteligente (Int −3 ou mais): comunicação em alcance longo e sempre sabe direção e distância; troca o vínculo a cada aventura." },
      { name: "Mãos Rudimentares", description: "Não empunha nem veste itens, a menos que sejam mágicos ou adaptados (1 dia e 50% do preço, sem melhorias); itens iniciais e de origem já vêm adaptados." },
      PES_RAPINANTES,
      { name: "Senhor dos Céus", description: "Paira a 1,5m (9m), ignora terreno difícil e queda; sem armadura pesada, 1 PM por rodada para voar a 12m; ocupa espaço de uma categoria maior.", effects: [{ kind: "movement", mode: "voo", value: 12 }] },
      { name: "Sentidos Rapinantes", description: "Visão na penumbra e +2 em Percepção e Sobrevivência.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["percepcao", "sobrevivencia"], value: 2 }] },
    ],
  },
  {
    id: "velocis", name: "Velocis", icon: "🦌", rarity: "ameaças", source: "Ameaças",
    description: "Thera veloz e esquivo.",
    attrBonus: { des: 2, sab: 1, int: -1 },
    size: "Médio", speed: 12,
    traits: [
      { name: "Através de Espinheiros", description: "Redução 2 a corte e perfuração; deslocamento não é reduzido por terreno difícil natural.", effects: [{ kind: "damageReduction", value: 2, types: ["corte", "perfuração"] }] },
      { name: "Sentidos Selvagens", description: "+2 em Sobrevivência, visão na penumbra e faro.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["sobrevivencia"], value: 2 }] },
      { name: "Velocista da Planície", description: "Deslocamento 12m; usa Destreza como atributo-chave de Atletismo e rola dois dados (usa o melhor) ao correr ou saltar." },
    ],
  },
  {
    id: "voracis", name: "Voracis", icon: "🐆", rarity: "ameaças", source: "Ameaças",
    description: "Thera predador de garras.",
    attrBonus: { des: 2, con: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      GARRAS,
      { name: "Rainha da Selva", description: "Escalada 9m, +2 em Atletismo e recupera +1 PV por nível ao descansar.", effects: [{ kind: "movement", mode: "escalada", value: 9 }, { kind: "skillBonus", skills: ["atletismo"], value: 2 }] },
      { name: "Sentidos Selvagens", description: "+2 em Sobrevivência, visão na penumbra e faro.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["sobrevivencia"], value: 2 }] },
    ],
  },
  {
    id: "yidishan", name: "Yidishan", icon: "🦾", rarity: "ameaças", source: "Ameaças",
    description: "Híbrido de corpo orgânico e peças mecânicas.",
    attrBonus: { car: -2 },
    attrChoiceBonus: { count: 3, amount: 1, exclude: ["car"] },
    size: "Médio", speed: 9,
    traits: [
      { name: "Híbrido Mecânico", description: "Tipo construto; visão no escuro; imune a cansaço, metabólicos e veneno; não respira, come nem dorme; cura mundana reduzida à metade. Fica inerte 8 horas por dia (descanso sempre normal).",
        effects: [{ kind: "creatureType", type: "construto" }, { kind: "vision", type: "escuro" }] },
      { name: "Natureza Orgânica", description: "Fica treinado em uma perícia ou recebe um poder geral. Alternativa: ser yidishan de outra raça humanoide (não humano), ganhando uma habilidade dela (e seu tamanho).",
        effects: [{ kind: "trainedSkills", count: 1 }, { kind: "generalPower", count: 1 }] },
      { name: "Peças Metálicas", description: "+2 na Defesa e penalidade de armadura −2.", effects: [{ kind: "defense", value: 2 }] },
    ],
  },
  {
    id: "moreau", name: "Moreau", icon: "🦊", rarity: "ameaças", source: "Ameaças", page: 303,
    description: "Humano com herança animal; conta também como humano.",
    attrBonus: {},
    size: "Médio", speed: 9,
    variantLabel: "Herança",
    traits: [
      { name: "Herança", description: "Escolha uma herança; ela define seus atributos e demais habilidades. Você também é considerado humano para todos os fins." },
    ],
    variants: [
      { id: "coruja", name: "Coruja", attrBonus: { sab: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Espreitador", description: "Visão no escuro e +2 em Percepção e Vontade.", effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["percepcao", "vontade"], value: 2 }] },
        GARRAS,
        { name: "Sapiência", description: "Lança uma magia de 1º círculo de adivinhação à escolha (Sabedoria).", effects: [{ kind: "spell", spells: ["1º círculo de adivinhação"], keyAttr: "sab" }] } ] },
      { id: "hiena", name: "Hiena", attrBonus: { sab: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Destemor", description: "+2 em dano e em resistência contra criaturas maiores que você." },
        FARO, naturalWeapon("mordida", "1d6", "perfuração", "Mordida") ] },
      { id: "raposa", name: "Raposa", attrBonus: { int: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Agarra-me Se Puderes", description: "Deslocamento 12m e visão na penumbra.", effects: [{ kind: "vision", type: "penumbra" }] },
        { name: "Esperteza Vulpina", description: "+2 em duas perícias baseadas em Inteligência ou Carisma, à escolha.", effects: [{ kind: "skillBonusChoice", count: 2, value: 2 }] },
        FARO ] },
      { id: "serpente", name: "Serpente", attrBonus: { int: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Arborícola", description: "Escalada 6m e +2 em Furtividade.", effects: [{ kind: "movement", mode: "escalada", value: 6 }, { kind: "skillBonus", skills: ["furtividade"], value: 2 }] },
        { name: "Constritor", description: "+2 em testes para agarrar e em dano contra criaturas que você agarra." },
        { name: "Instintos Traiçoeiros", description: "Visão no escuro e +2 em Diplomacia e na CD de efeitos mentais.", effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["diplomacia"], value: 2 }] } ] },
      { id: "bufalo", name: "Búfalo", attrBonus: { for: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        naturalWeapon("chifres", "1d6", "perfuração", "Chifres"),
        FARO,
        { name: "Marrada Impressionante", description: "+2 em ataques de investida e em empurrar; usa Força como atributo-chave de Intimidação." } ] },
      { id: "coelho", name: "Coelho", attrBonus: { des: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Patas Ligeiras", description: "Deslocamento 12m; em investida ou Atletismo para correr, não precisa de linha reta." },
        { name: "Pé de Coelho", description: "Em teste de perícia baseada em Destreza (exceto ataque), pague 1 PM para rolar dois dados e usar o melhor." },
        { name: "Senso de Preservação", description: "Visão na penumbra e +2 em Percepção e Reflexos.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["percepcao", "reflexos"], value: 2 }] } ] },
      { id: "crocodilo", name: "Crocodilo", attrBonus: { con: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "Mordida Poderosa", description: "Mordida natural (1d6, crítico x2, perfuração) com +2 para agarrar; 1 PM para ataque extra uma vez por rodada.",
          effects: [{ kind: "naturalWeapon", name: "Mordida", damage: "1d6", crit: "x2", damageType: "perfuração" }] },
        { name: "Predador Aquático", description: "Natação 6m, +1 na Defesa e +2 em Furtividade.", effects: [{ kind: "movement", mode: "natacao", value: 6 }, { kind: "defense", value: 1 }, { kind: "skillBonus", skills: ["furtividade"], value: 2 }] },
        { name: "Surto Reptiliano", description: "Uma vez por cena, 1 PM para uma ação de movimento adicional no turno." } ] },
      { id: "gato", name: "Gato", attrBonus: { car: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        { name: "As Muitas Vidas de um Gato", description: "Soma Carisma em Constituição para estabilizar e em Acrobacia; consciente numa queda, reduz o dano em 3d6." },
        GARRAS,
        { name: "Sentidos Felinos", description: "Visão na penumbra e +2 em Furtividade e Percepção.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["furtividade", "percepcao"], value: 2 }] } ] },
      { id: "leao", name: "Leão", attrBonus: { for: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        naturalWeapon("mordida", "1d8", "perfuração", "Mordida"),
        { name: "Rugido Imponente", description: "Ação de movimento + 1 PM: inimigos em alcance curto sofrem −2 em dano por 1 rodada (medo)." },
        { name: "Sentidos da Realeza", description: "Visão na penumbra e +2 em Intimidação e Percepção.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["intimidacao", "percepcao"], value: 2 }] } ] },
      { id: "lobo", name: "Lobo", attrBonus: { car: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        FARO, naturalWeapon("mordida", "1d6", "perfuração", "Mordida"),
        { name: "Táticas de Matilha", description: "+2 em dano e na margem de ameaça contra oponentes que você flanqueia." } ] },
      { id: "morcego", name: "Morcego", attrBonus: { des: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, traits: [
        ASAS_VOO,
        { name: "Criatura da Noite", description: "Visão no escuro e +2 em Furtividade e Percepção.", effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["furtividade", "percepcao"], value: 2 }] },
        { name: "Ecolocalização", description: "Pague 1 PM: percepção às cegas em alcance médio por 1 rodada." } ] },
      { id: "urso", name: "Urso", attrBonus: { con: 1 }, attrChoiceBonus: { count: 2, amount: 1 }, size: "Grande", traits: [
        { name: "Abraço de Urso", description: "Tamanho Grande; usa Constituição como atributo-chave de Intimidação." },
        FARO, naturalWeapon("mordida", "1d8", "perfuração", "Mordida") ] },
    ],
    notes: "Moreau 'mais humano que humano': traços só cosméticos, mecanicamente é o Humano. Ambiguidade do livro: os '+1 em dois atributos' não dizem se excluem o atributo fixo da herança; aqui são dois atributos diferentes entre si, sem exclusões.",
  },
  {
    id: "elfo-do-mar", name: "Elfo-do-Mar", icon: "🧝", rarity: "ameaças", source: "Ameaças",
    description: "Elfo aquático de pele marinha.",
    attrBonus: { des: 2, con: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Arsenal do Oceano", description: "Proficiência com arpão, rede e tridente e +2 em ataques com elas (se receber proficiência de novo, pode tratá-la como arma leve)." },
      { name: "Cria das Águas", description: "Natação igual ao deslocamento e visão na penumbra; dentro d'água, percepção às cegas e +2 na Defesa, em Furtividade e em Sobrevivência.",
        effects: [{ kind: "vision", type: "penumbra" }, { kind: "movement", mode: "natacao", value: 9 }] },
      { name: "Dependência de Água", description: "Mais de um dia sem contato com água: não recupera PM até voltar à água." },
    ],
  },
  {
    id: "nagah", name: "Nagah", icon: "🐍", rarity: "ameaças", source: "Ameaças",
    description: "Povo serpentino devoto de Sszzaas.",
    attrBonus: {},
    size: "Médio", speed: 9,
    variantLabel: "Sexo",
    traits: [
      naturalWeapon("cauda", "1d6", "impacto", "Cauda"),
      { name: "Inocência Dissimulada", description: "+2 em Enganação; pague 2 PM para substituir um teste de perícia baseada em Inteligência, Sabedoria ou Carisma por Enganação.", effects: [{ kind: "skillBonus", skills: ["enganacao"], value: 2 }] },
      { name: "Presentes de Sszzaas", description: "Visão na penumbra, +1 na Defesa e resistência a veneno +5.", effects: [{ kind: "vision", type: "penumbra" }, { kind: "defense", value: 1 }] },
      { name: "Fraquezas Ofídicas", description: "Sofre 1 ponto extra por dado de dano de frio e −5 em resistência contra músicas de bardo." },
    ],
    variants: [
      { id: "macho", name: "Macho", attrBonus: { for: 1, des: 1, con: 1 }, traits: [] },
      { id: "femea", name: "Fêmea", attrBonus: { int: 1, sab: 1, car: 1 }, traits: [] },
    ],
  },
  {
    id: "finntroll", name: "Finntroll", icon: "🌿", rarity: "ameaças", source: "Ameaças",
    description: "Troll nobre de corpo vegetal; personagens jogadores são sempre dissidentes do Império Trollkyrka.",
    attrBonus: { int: 2, con: 1, for: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Corpo Vegetal", description: "Tipo monstro, natureza vegetal e visão no escuro.", effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }] },
      { name: "Presença Arcana", description: "+2 em Misticismo e resistência a magia +2.", effects: [{ kind: "skillBonus", skills: ["misticismo"], value: 2 }] },
      { name: "Regeneração Vegetal", description: "Uma vez por rodada, pague 1 PM para recuperar 5 PV; não cura dano de ácido ou fogo." },
      { name: "Intolerância a Luz", description: "Sensibilidade a luz; sob luz do sol ou similar não ativa Regeneração Vegetal." },
    ],
  },
];

export const RACE_BY_ID: Record<string, Race> = Object.fromEntries(
  RACES.map((r) => [r.id, r]),
);

// ── Escolhas do jogador e atributos finais ────────────────────────────────────

export interface RaceChoices {
  variantId?: string | null;
  /** Atributos escolhidos para o "+N em K atributos". */
  picks?: AttrKey[];
  /** Índice em `attrChoiceAlternatives` (Kallyanach); padrão 0. */
  option?: number;
  /** Tamanho escolhido entre `sizeOptions` (Golem). */
  size?: CreatureSize;
}

/** Escolha de atributos que vale para esta raça + variante + opção. */
export function activeAttrChoice(race: Race, escolhas: RaceChoices = {}): AttrChoiceBonus | undefined {
  const variant = race.variants?.find((v) => v.id === escolhas.variantId);
  if (variant?.attrChoiceBonus) return variant.attrChoiceBonus;
  if (race.attrChoiceAlternatives) return race.attrChoiceAlternatives[escolhas.option ?? 0] ?? race.attrChoiceAlternatives[0];
  return race.attrChoiceBonus;
}

/** Picks aceitos: distintos, fora de `exclude` e até `count` (o excedente é ignorado). */
function validPicks(choice: AttrChoiceBonus, picks: AttrKey[] = []): AttrKey[] {
  const out: AttrKey[] = [];
  for (const k of picks) {
    if (out.length >= choice.count) break;
    if (out.includes(k) || choice.exclude?.includes(k)) continue;
    out.push(k);
  }
  return out;
}

/** Mensagens de erro para a escolha do jogador (vazio = completa e válida). */
export function validateRaceChoices(race: Race, escolhas: RaceChoices = {}): string[] {
  const erros: string[] = [];
  if (race.variants && !race.variantOptional) {
    if (!race.variants.some((v) => v.id === escolhas.variantId)) erros.push(`Escolha: ${race.variantLabel}.`);
  } else if (escolhas.variantId && !race.variants?.some((v) => v.id === escolhas.variantId)) {
    erros.push("Variante inexistente.");
  }
  if (race.sizeOptions && escolhas.size && !race.sizeOptions.some((s) => s.size === escolhas.size)) erros.push("Tamanho inválido.");
  const choice = activeAttrChoice(race, escolhas);
  if (choice) {
    const picks = escolhas.picks ?? [];
    if (new Set(picks).size !== picks.length) erros.push("Atributos repetidos.");
    if (picks.some((k) => choice.exclude?.includes(k))) erros.push("Atributo não permitido.");
    if (validPicks(choice, picks).length < choice.count) erros.push(`Escolha ${choice.count} atributo(s).`);
  }
  return erros;
}

/** Tamanho final: variante > escolha de tamanho > padrão da raça. */
export function raceSize(race: Race, escolhas: RaceChoices = {}): CreatureSize {
  const variant = race.variants?.find((v) => v.id === escolhas.variantId);
  if (variant?.size) return variant.size;
  return race.sizeOptions?.find((s) => s.size === escolhas.size)?.size ?? race.size;
}

/** Deslocamento final (m): a variante pode substituir o da raça. */
export function raceSpeed(race: Race, escolhas: RaceChoices = {}): number {
  return race.variants?.find((v) => v.id === escolhas.variantId)?.speed ?? race.speed;
}

/** Habilidades finais: as da raça, menos as substituídas pela variante, mais as dela. */
export function getRaceTraits(race: Race, variantId?: string | null): RaceTrait[] {
  const variant = race.variants?.find((v) => v.id === variantId);
  if (!variant) return race.traits;
  const removed = new Set(variant.replacesTraits ?? []);
  return [...race.traits.filter((t) => !removed.has(t.name)), ...variant.traits];
}

/**
 * Atributos finais = base + bônus fixo da raça + bônus da variante (cumulativo)
 * + ajuste do tamanho + escolhas. Função pura; escolhas inválidas são ignoradas
 * (use `validateRaceChoices` para mostrar o erro ao jogador).
 */
export function applyRaceAttrs(base: TormentaAttrs, race: Race, escolhas: RaceChoices = {}): TormentaAttrs {
  const out: TormentaAttrs = { ...base };
  const add = (b?: Partial<Record<AttrKey, number>>) => {
    for (const k of Object.keys(b ?? {}) as AttrKey[]) out[k] += b![k] ?? 0;
  };
  add(race.attrBonus);
  const variant = race.variants?.find((v) => v.id === escolhas.variantId);
  add(variant?.attrBonus);
  // Chassi com tamanho fixo (Mashin) ignora a escolha de tamanho.
  if (!variant?.size) add(race.sizeOptions?.find((s) => s.size === (escolhas.size ?? race.size))?.attrBonus);
  const choice = activeAttrChoice(race, escolhas);
  if (choice) for (const k of validPicks(choice, escolhas.picks)) out[k] += choice.amount;
  return out;
}
