// ─── Raças jogáveis ───────────────────────────────────────────────────────────
// Mecânica aberta sob a OGL 1.0a (texto em /licencas/ogl); nomes e descrições
// de cenário são do Ficha Forge. Os `id` não mudam: as fichas salvas apontam para eles.
//
// O VALOR do atributo é usado direto (sem modificador), então "+1 Des, −1 Con"
// soma/subtrai do valor. Esta lib é pura, sem I/O.

import type { AttrKey, CreatureSize, TormentaAttrs } from "./data";

export type RaceSource = "JdA";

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
  rarity: "comum" | "rara";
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
  /** Fora do catálogo; só para abrir fichas antigas. */
  retired?: true;
  notes?: string;
}

// ── Peças recorrentes (o livro repete o texto em várias raças) ────────────────

const FARO: RaceTrait = {
  name: "Faro",
  description: "Contra inimigos em alcance curto que você não vê, não fica desprevenido, e camuflagem total causa só 20% de falha.",
};
const MEDO_ALTURA: RaceTrait = {
  name: "Medo de Altura",
  description: "Fica abalado enquanto estiver ao lado de um desnível de 3m ou mais.",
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
    id: "humano", name: "Humano", icon: "", rarity: "comum", source: "JdA", page: 19,
    description: "O povo mais numeroso e versátil.",
    attrBonus: {},
    attrChoiceBonus: { count: 3, amount: 1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Versátil", description: "Você fica treinado em duas perícias à escolha (fora da lista da classe). Pode trocar uma delas por um poder geral.",
        effects: [{ kind: "trainedSkills", count: 2 }, { kind: "generalPower", count: 1 }] },
    ],
  },
  {
    id: "anao", name: "Anão", icon: "", rarity: "comum", source: "JdA", page: 20,
    description: "Povo resistente e tradicionalista, ligado a forja e subterrâneo.",
    attrBonus: { con: 2, sab: 1, des: -1 },
    size: "Médio", speed: 6,
    traits: [
      { name: "Conhecimento das Rochas", description: "Visão no escuro e +2 em Percepção e Sobrevivência no subterrâneo.",
        effects: [{ kind: "vision", type: "escuro" }, { kind: "skillBonus", skills: ["percepcao", "sobrevivencia"], value: 2, when: "no subterrâneo" }] },
      { name: "Devagar e Sempre", description: "Deslocamento 6m, mas não é reduzido por armadura nem excesso de carga." },
      { name: "Duro como Pedra", description: "+3 PV no 1º nível e +1 PV por nível seguinte.", effects: [{ kind: "hp", flat: 3, perLevel: 1 }] },
      { name: "Tradição da Forja", description: "Machados, martelos, marretas e picaretas contam como armas simples para você, e você recebe +2 em ataques com elas." },
    ],
  },
  {
    id: "dahllan", name: "Meio-Dríade", icon: "", rarity: "comum", source: "JdA", page: 21,
    description: "Filha de gente e de árvore, atenta a tudo o que cresce.",
    attrBonus: { sab: 2, des: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Amiga das Plantas", description: "Você lança Controlar Plantas (atributo-chave Sabedoria). Se aprender a magia de novo, seu custo cai 1 PM.",
        effects: [{ kind: "spell", spells: ["Controlar Plantas"], keyAttr: "sab" }] },
      { name: "Pele de Casca", description: "Ação de movimento + 1 PM: pele de casca, +2 na Defesa até o fim da cena.", effects: [{ kind: "defense", value: 2, condition: "ativada (1 PM), até o fim da cena" }] },
      { name: "Empatia Selvagem", description: "Comunica-se com animais por linguagem corporal e usa Adestramento para mudar atitude e persuadir animais. Se receber de novo, +2 em Adestramento." },
    ],
  },
  {
    id: "elfo", name: "Elfo", icon: "", rarity: "comum", source: "JdA", page: 22,
    description: "Povo longevo, ágil e mágico.",
    attrBonus: { int: 2, des: 1, con: -1 },
    size: "Médio", speed: 12,
    traits: [
      { name: "Passo Leve", description: "Deslocamento 12m (em vez de 9m)." },
      { name: "Sangue Mágico", description: "+1 PM por nível.", effects: [{ kind: "mp", perLevel: 1 }] },
      { name: "Sentidos Élficos", description: "Visão na penumbra e +2 em Misticismo e Percepção.",
        effects: [{ kind: "vision", type: "penumbra" }, { kind: "skillBonus", skills: ["misticismo", "percepcao"], value: 2 }] },
    ],
  },
  {
    id: "goblin", name: "Goblin", icon: "", rarity: "comum", source: "JdA", page: 23,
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
    id: "lefou", name: "Maculado", icon: "", rarity: "comum", source: "JdA", page: 24,
    description: "Nasceu com a marca da Ruína no corpo e aprendeu a usá-la.",
    attrBonus: { car: -1 },
    attrChoiceBonus: { count: 3, amount: 1, exclude: ["car"] },
    size: "Médio", speed: 9,
    traits: [
      { name: "Cria da Ruína", description: "Tipo monstro; +5 em testes de resistência contra efeitos da Ruína e de suas criaturas.", effects: [{ kind: "creatureType", type: "monstro" }] },
      { name: "Deformidade", description: "+2 em duas perícias à escolha; cada bônus conta como poder da Ruína (sem perda de Carisma). Pode trocar um deles por um poder da Ruína (também sem perda de Carisma).",
        effects: [{ kind: "skillBonusChoice", count: 2, value: 2 }] },
    ],
  },
  {
    id: "minotauro", name: "Minotauro", icon: "", rarity: "comum", source: "JdA", page: 25,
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
    id: "qareen", name: "Meio-Gênio", icon: "", rarity: "comum", source: "JdA", page: 26,
    description: "Carismático, com magia desenhada na pele.",
    attrBonus: { car: 2, int: 1, sab: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Desejos", description: "Se lançar uma magia que alguém pediu desde o seu último turno, o custo cai 1 PM. Fazer um desejo a você é ação livre." },
      { name: "Resistência Elemental", description: "Conforme a ascendência, redução 10 a um tipo de dano à escolha: frio, eletricidade, fogo, ácido, luz ou trevas.",
        effects: [{ kind: "damageReduction", value: 10, types: "escolha" }] },
      { name: "Tatuagem Mística", description: "Lança uma magia de 1º círculo à escolha (atributo-chave Carisma). Se aprender de novo, o custo cai 1 PM.",
        effects: [{ kind: "spell", spells: ["1º círculo à escolha"], keyAttr: "car" }] },
    ],
  },

  // ═══ JdA — raras ════════════════════════════════════════════════════════════
  {
    id: "hynne", name: "Halfling", icon: "", rarity: "rara", source: "JdA", page: 27,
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
    id: "kliren", name: "Meio-Gnomo", icon: "", rarity: "rara", source: "JdA", page: 28,
    description: "Metade gente, metade engrenagem: curiosos e inventivos.",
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
    id: "medusa", name: "Medusa", icon: "", rarity: "rara", source: "JdA", page: 28,
    description: "Criatura de cabelos de serpente e olhar paralisante.",
    attrBonus: { des: 2, car: 1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Sangue Monstruoso", description: "Tipo monstro e visão no escuro.", effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }] },
      { name: "Natureza Venenosa", description: "Resistência a veneno +5. Ação de movimento + 1 PM: envenena a arma empunhada (perda de 1d12 PV), até acertar ou fim da cena." },
      { name: "Olhar Atordoante", description: "Ação de movimento + 1 PM: criatura em alcance curto faz Fortitude (CD Car) ou fica atordoada por 1 rodada (uma vez por cena)." },
    ],
  },
  {
    id: "osteon", name: "Esqueleto Desperto", icon: "", rarity: "rara", source: "JdA", page: 29,
    description: "Morreu, levantou e continua sendo quem era.",
    attrBonus: { con: -1 },
    attrChoiceBonus: { count: 3, amount: 1, exclude: ["con"] },
    size: "Médio", speed: 9,
    traits: [
      { name: "Armadura Óssea", description: "Redução de corte, frio e perfuração 5.", effects: [{ kind: "damageReduction", value: 5, types: ["corte", "frio", "perfuração"] }] },
      { name: "Memória Póstuma", description: "Fica treinado em uma perícia ou recebe um poder geral. Alternativa: ser esqueleto de outra raça humanoide (não humano), ganhando uma habilidade dela (e seu tamanho, se não Médio).",
        effects: [{ kind: "trainedSkills", count: 1 }, { kind: "generalPower", count: 1 }] },
      { name: "Natureza Esquelética", description: "Morto-vivo; visão no escuro; imune a cansaço, metabólicos, trevas e veneno; não respira, come nem dorme. Cura mágica de luz o fere e dano de trevas o cura.",
        effects: [{ kind: "creatureType", type: "morto-vivo" }, { kind: "vision", type: "escuro" }] },
      { name: "Preço da Não Vida", description: "Precisa de 8 horas sob estrelas ou no subterrâneo para recuperar PV e PM (descanso sempre normal); senão sofre fome." },
    ],
  },
  {
    id: "sereia", name: "Sereia/Tritão", icon: "", rarity: "rara", source: "JdA", page: 29,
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
    id: "silfide", name: "Sílfide", icon: "", rarity: "rara", source: "JdA", page: 30,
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
    id: "suraggel", name: "Meio-Extraplanar", icon: "", rarity: "rara", source: "JdA", page: 30,
    description: "Descende de seres de outros planos, de luz ou de trevas.",
    attrBonus: {},
    size: "Médio", speed: 9,
    variantLabel: "Linhagem",
    traits: [
      { name: "Herança Divina", description: "Tipo espírito e visão no escuro.", effects: [{ kind: "creatureType", type: "espírito" }, { kind: "vision", type: "escuro" }] },
    ],
    variants: [
      { id: "aggelus", name: "Celestial", attrBonus: { sab: 2, car: 1 }, traits: [
        { name: "Luz Sagrada", description: "+2 em Diplomacia e Intuição; lança Luz (divina, atributo-chave Carisma). Se aprender de novo, o custo cai 1 PM.",
          effects: [{ kind: "skillBonus", skills: ["diplomacia", "intuicao"], value: 2 }, { kind: "spell", spells: ["Luz"], keyAttr: "car", source: "divina" }] },
      ] },
      { id: "sulfure", name: "Abissal", attrBonus: { des: 2, int: 1 }, traits: [
        { name: "Sombras Profanas", description: "+2 em Enganação e Furtividade; lança Escuridão (divina, atributo-chave Inteligência). Se aprender de novo, o custo cai 1 PM.",
          effects: [{ kind: "skillBonus", skills: ["enganacao", "furtividade"], value: 2 }, { kind: "spell", spells: ["Escuridão"], keyAttr: "int", source: "divina" }] },
      ] },
    ],
  },
  {
    id: "trog", name: "Troglodita", icon: "", rarity: "rara", source: "JdA", page: 31,
    description: "Homem-lagarto subterrâneo.",
    attrBonus: { con: 2, for: 1, int: -1 },
    size: "Médio", speed: 9,
    traits: [
      { name: "Mau Cheiro", description: "Ação padrão + 2 PM: criaturas (exceto trogloditas) em alcance curto fazem Fortitude contra veneno (CD Con) ou ficam enjoadas por 1d6 rodadas; quem passa fica imune por um dia." },
      naturalWeapon("mordida", "1d6", "perfuração", "Mordida"),
      { name: "Reptiliano", description: "Tipo monstro, visão no escuro, +1 na Defesa e, sem armadura ou roupas pesadas, +5 em Furtividade.",
        effects: [{ kind: "creatureType", type: "monstro" }, { kind: "vision", type: "escuro" }, { kind: "defense", value: 1 }, { kind: "skillBonus", skills: ["furtividade"], value: 5, when: "sem armadura ou roupas pesadas" }] },
      { name: "Sangue Frio", description: "Sofre 1 ponto extra por dado de dano de frio." },
    ],
  },

  {
    id: "golem", name: "Golem", icon: "", rarity: "rara", source: "JdA",
    description: "Corpo de metal e pedra movido por um espírito elemental.",
    attrBonus: { for: 2, con: 1, car: -1 },
    size: "Médio", speed: 6, noOrigin: true,
    traits: [
      { name: "Canalizar Reparos", description: "Ação completa: converte PM em PV, 5 PV por PM." },
      { name: "Chassi", description: "+2 na Defesa e penalidade de armadura −2. Vestir ou tirar armadura leva um dia.", effects: [{ kind: "defense", value: 2 }] },
      { name: "Criatura Artificial", description: "Tipo construto; visão no escuro; imune a cansaço, metabólicos e veneno; não respira, come nem dorme e não se beneficia de cura nem de itens ingeríveis. Fica inerte 8 horas por dia para recuperar PM (descanso sempre normal).",
        effects: [{ kind: "creatureType", type: "construto" }, { kind: "vision", type: "escuro" }] },
      { name: "Fonte de Energia", description: "Escolha o espírito que move o corpo: você fica imune a esse dano e, quando ele for mágico, recupera metade em PV.", pick: 1, options: [
        { name: "Água", description: "Imune a frio; frio mágico cura metade." },
        { name: "Ar", description: "Imune a eletricidade; eletricidade mágica cura metade." },
        { name: "Fogo", description: "Imune a fogo; fogo mágico cura metade." },
        { name: "Terra", description: "Imune a ácido; ácido mágico cura metade." },
      ] },
      { name: "Propósito de Criação", description: "Não escolhe origem, mas recebe um poder geral à escolha.", effects: [{ kind: "generalPower", count: 1 }] },
    ],
  },
];

// Raças que saíram do catálogo por falta de licença. Guardam só nome, tamanho e
// deslocamento, para a ficha antiga continuar abrindo; não aparecem na criação
// nem no gerador, e o servidor recusa fichas novas com elas.
const RETIRED: [id: string, name: string, size: CreatureSize, speed: number][] = [
  ["meio-orc", "Meio-Orc", "Médio", 9],
  ["orc", "Orc", "Médio", 9],
  ["tabrachi", "Homem-Sapo", "Médio", 9],
  ["ogro", "Ogro", "Grande", 9],
  ["bugbear", "Goblinoide Robusto", "Médio", 9],
  ["hobgoblin", "Goblinoide Marcial", "Médio", 9],
  ["centauro", "Centauro", "Grande", 12],
  ["gnoll", "Homem-Hiena", "Médio", 9],
  ["kallyanach", "Meio-Dragão", "Médio", 9],
  ["kaijin", "Maculado Encouraçado", "Médio", 9],
  ["kappa", "Povo da Lagoa", "Médio", 9],
  ["nezumi", "Homem-Rato", "Pequeno", 9],
  ["tengu", "Homem-Corvo", "Médio", 9],
  ["minauro", "Meio-Minotauro", "Médio", 9],
  ["kobolds", "Bando de Kobolds", "Médio", 9],
  ["harpia", "Harpia", "Médio", 9],
  ["ceratops", "Povo-Chifre", "Grande", 9],
  ["pteros", "Povo-Asa", "Médio", 9],
  ["velocis", "Povo-Veloz", "Médio", 12],
  ["voracis", "Povo-Garra", "Médio", 9],
  ["yidishan", "Meio-Autômato", "Médio", 9],
  ["moreau", "Povo-Fera", "Médio", 9],
  ["elfo-do-mar", "Elfo Aquático", "Médio", 9],
  ["nagah", "Povo-Serpente", "Médio", 9],
  ["finntroll", "Meio-Troll", "Médio", 9],
];
const RETIRED_RACES: Race[] = RETIRED.map(([id, name, size, speed]) => ({
  id, name, size, speed, icon: "", rarity: "rara", source: "JdA", retired: true, attrBonus: {},
  description: "Raça fora do catálogo atual.",
  traits: [{ name: "Raça fora do catálogo", description: "Os números já somados nesta ficha continuam valendo. Anote as habilidades nas suas anotações." }],
}));

export const RACE_BY_ID: Record<string, Race> = Object.fromEntries(
  [...RACES, ...RETIRED_RACES].map((r) => [r.id, r]),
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
