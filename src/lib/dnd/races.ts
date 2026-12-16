/**
 * Raças da 5ª edição conforme o SRD 5.1 (CC BY 4.0), em tradução própria.
 * Só as sub-raças que o SRD publica. As listas de nomes são inventadas para o
 * app. Deslocamento em metros (1,5 m = 5 pés).
 */

export type AbilityKey = "str" | "dex" | "con" | "int" | "wis" | "cha";
export type AbilityBonus = Partial<Record<AbilityKey, number>>;

export interface Subrace {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  description: string;
  bonus: AbilityBonus;
  traits: string[];
  speed?: number;
  languages?: number;
}

export interface RaceAbilityBonusChoice {
  count: number;
  amount: number;
  exclude?: AbilityKey[];
}

export interface RaceNames {
  male: string[];
  female: string[];
  family?: string[];
  childhood?: string[];
  honorific?: string[];
  nickname?: string[];
}

export interface Race {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  icon: string;
  description: string;
  baseBonus: AbilityBonus;
  speed: number;
  size: "Pequeno" | "Médio";
  rarity: "comum" | "incomum";
  traits: string[];
  languages: string[];
  subraces: Subrace[];
  names: RaceNames;
  languageBonus?: number;
  abilityBonusChoices?: RaceAbilityBonusChoice;
  racialSkills?: { count: number };
  /** Perícias que a raça dá sempre (sem escolha). */
  fixedSkills?: string[];
}

/** Sub-raças fora do SRD, para mostrar o nome em fichas que guardam só o id. */
export const OTHER_SUBRACE_NAMES: Record<string, string> = {
  "anao-montanha": "Anão da Montanha",
  "elfo-floresta": "Elfo da Floresta",
  drow: "Elfo Negro (Drow)",
  "halfling-robusto": "Halfling Robusto",
  "gnomo-floresta": "Gnomo da Floresta",
};

export const RACES: Race[] = [
  {
    id: "anao",
    name: "Anão",
    srdName: "Dwarf",
    icon: "",
    description: "Povo baixo e robusto, de memória longa e palavra firme. Valoriza o clã, o trabalho bem-feito na pedra e no metal e não esquece uma ofensa.",
    baseBonus: { con: 2 },
    speed: 7.5,
    size: "Médio",
    rarity: "comum",
    traits: [
      "Deslocamento 7,5 m (armadura pesada não reduz)",
      "Visão no Escuro (18 m; penumbra como luz plena e escuridão como penumbra, sem cores)",
      "Resiliência Anã (vantagem em testes de resistência contra veneno e resistência a dano de veneno)",
      "Treinamento Anão em Combate (proficiência com machado de batalha, machadinha, martelo leve e martelo de guerra)",
      "Proficiência com Ferramentas (escolha entre ferramentas de pedreiro, de ferreiro ou suprimentos de cervejeiro)",
      "Conhecimento de Pedras (em testes de Inteligência (História) sobre a origem de trabalhos em pedra, conta como proficiente e soma o dobro do bônus)",
    ],
    languages: ["Comum", "Anão"],
    subraces: [
      {
        id: "anao-colina",
        name: "Anão da Colina",
        srdName: "Hill Dwarf",
        description: "Sentidos afiados, intuição apurada e uma resistência acima até da média dos anões.",
        bonus: { wis: 1 },
        traits: ["Tenacidade Anã (+1 PV máximo agora e +1 a cada nível)"],
      },
    ],
    names: {
      male: ["Borvak", "Dumrin", "Gharim", "Korval", "Thurmek", "Baldrun", "Orvik", "Tharnok", "Durgal", "Brumir", "Kelgran", "Rodmar", "Fendrik", "Hargun", "Volmek", "Grundal", "Tormik", "Ulvrak", "Sandrok", "Morvin"],
      female: ["Brisna", "Dagmira", "Helvra", "Kortha", "Runilde", "Thyra", "Vesga", "Ormelda", "Grethil", "Baldis", "Marunna", "Svelda", "Torvina", "Hulda", "Ingra", "Dorvessa", "Kelmira", "Rathga"],
      family: ["Martelo-de-Brasa", "Barba-de-Ferro", "Veio-Fundo", "Pedra-Velha", "Bigorna-Alta", "Punho-de-Cobre", "Malho-Rubro", "Forja-Antiga", "Rocha-Firme", "Elmo-Partido", "Cinza-Funda", "Mina-Clara"],
    },
  },
  {
    id: "elfo",
    name: "Elfo",
    srdName: "Elf",
    icon: "",
    description: "Povo esguio e longevo, ligado à magia e à beleza. Vive séculos, pensa no longo prazo e raramente se apressa.",
    baseBonus: { dex: 2 },
    speed: 9,
    size: "Médio",
    rarity: "comum",
    fixedSkills: ["Percepção"],
    traits: [
      "Visão no Escuro (18 m; penumbra como luz plena e escuridão como penumbra, sem cores)",
      "Sentidos Aguçados (proficiência em Percepção)",
      "Ancestralidade Feérica (vantagem contra ficar enfeitiçado; magia não faz você dormir)",
      "Transe (em vez de dormir, medita 4 horas semiconsciente e descansa como num sono de 8)",
    ],
    languages: ["Comum", "Élfico"],
    subraces: [
      {
        id: "alto-elfo",
        name: "Alto Elfo",
        srdName: "High Elf",
        description: "Mente afiada e algum domínio da magia arcana desde cedo.",
        bonus: { int: 1 },
        traits: [
          "Treinamento Élfico com Armas (proficiência com espada longa, espada curta, arco curto e arco longo)",
          "Truque (um truque de mago à escolha, usando Inteligência)",
          "Idioma Adicional (um idioma à escolha)",
        ],
        languages: 1,
      },
    ],
    names: {
      male: ["Aelvar", "Corathiel", "Eluvan", "Faelor", "Ilmaran", "Lirathel", "Naevir", "Olandril", "Saeric", "Thalvien", "Varethis", "Ynarel", "Caelith", "Mirandel", "Sylvaren", "Eredhan", "Quivarel", "Tirandil"],
      female: ["Aelira", "Caelwen", "Elaneth", "Faenyra", "Ilythra", "Lumiel", "Naerith", "Ovelyn", "Saelara", "Thalindra", "Vaelis", "Ysmira", "Miravel", "Sirawen", "Erethiel", "Quenara", "Talyse", "Nimriel"],
      childhood: ["Fen", "Lio", "Mira", "Tael", "Sil", "Ryn", "Ael", "Nim", "Vey", "Lis"],
      family: ["Folha-de-Prata", "Véu-da-Lua", "Brisa-Alta", "Galho-Antigo", "Orvalho-Claro", "Estrela-Calma", "Rio-Sereno", "Flor-do-Crepúsculo", "Canto-do-Bosque", "Luz-Velada"],
    },
  },
  {
    id: "halfling",
    name: "Halfling",
    srdName: "Halfling",
    icon: "",
    description: "Gente pequena, simples e de bom humor, que gosta de casa cheia e comida farta, mas tem coragem de sobra quando precisa.",
    baseBonus: { dex: 2 },
    speed: 7.5,
    size: "Pequeno",
    rarity: "comum",
    traits: [
      "Sortudo (ao tirar 1 no d20 de ataque, teste de atributo ou de resistência, role de novo e use o novo resultado)",
      "Bravura (o medo pega menos: vantagem para resistir a ficar amedrontado)",
      "Agilidade Halfling (atravessa o espaço de criaturas de tamanho maior que o seu)",
    ],
    languages: ["Comum", "Halfling"],
    subraces: [
      {
        id: "halfling-pes-leves",
        name: "Pés Leves",
        srdName: "Lightfoot",
        description: "Discreto e simpático, some de vista com facilidade e se dá bem com quase todo mundo.",
        bonus: { cha: 1 },
        traits: ["Furtividade Natural (pode tentar se esconder quando só uma criatura maior que você o encobre)"],
      },
    ],
    names: {
      male: ["Bilo", "Dodric", "Fennel", "Gorrin", "Hobbe", "Jomo", "Larrin", "Milo", "Perrick", "Rolo", "Tobin", "Wendo", "Corbie", "Nedwin", "Sammel", "Tumbo", "Pipwell", "Barlo"],
      female: ["Amaris", "Belba", "Cora", "Daisy", "Elsie", "Fia", "Hilde", "Junie", "Lottie", "Mabel", "Nella", "Posy", "Rosamel", "Tansy", "Wilma", "Petunia", "Clover", "Merrin"],
      family: ["Pé-Ligeiro", "Copo-Cheio", "Colina-Verde", "Toca-Funda", "Mel-de-Trevo", "Folha-de-Chá", "Pão-Quente", "Riso-Fácil", "Bota-Gasta", "Vale-Manso"],
    },
  },
  {
    id: "humano",
    name: "Humano",
    srdName: "Human",
    icon: "",
    description: "O povo mais numeroso e variado. Vive pouco, por isso tem pressa: constrói reinos, inventa, explora e se espalha por toda parte.",
    baseBonus: { str: 1, dex: 1, con: 1, int: 1, wis: 1, cha: 1 },
    speed: 9,
    size: "Médio",
    rarity: "comum",
    traits: ["Aumento de Atributos (+1 em todos os atributos)", "Idioma Adicional (um idioma à escolha)"],
    languages: ["Comum", "+ 1 idioma à escolha"],
    languageBonus: 1,
    subraces: [],
    names: {
      male: ["Aldo", "Bento", "Caio", "Davi", "Elias", "Fausto", "Gael", "Heitor", "Ivo", "Joel", "Lauro", "Murilo", "Nestor", "Otávio", "Rui", "Sávio", "Tadeu", "Vicente", "Edgar", "Brás"],
      female: ["Alba", "Beatriz", "Celina", "Dália", "Elisa", "Flora", "Glória", "Helena", "Irene", "Joana", "Lívia", "Marta", "Nina", "Olga", "Rita", "Sara", "Teresa", "Vera", "Inês", "Clara"],
      family: ["Pedreira", "Moinhos", "Vale-Seco", "Ferraz", "Cordeiro", "Porto-Velho", "Ventura", "Ribeiro", "Torres", "Valadares", "Bragança", "Monte-Alto"],
    },
  },
  {
    id: "draconato",
    name: "Draconato",
    srdName: "Dragonborn",
    icon: "",
    description: "Humanoides de escamas e porte imponente, com sangue de dragão. Prezam a honra, o clã e a superação pessoal.",
    baseBonus: { str: 2, cha: 1 },
    speed: 9,
    size: "Médio",
    rarity: "incomum",
    traits: [
      "Ancestral Dracônico (escolha um dragão: negro e cobre, ácido; azul e bronze, elétrico; latão, ouro e vermelho, fogo; verde, veneno; prata e branco, frio)",
      "Arma de Sopro (ação, uma vez por descanso curto ou longo: linha de 1,5 por 9 m para negro, azul, latão, bronze e cobre, ou cone de 4,5 m para ouro, verde, vermelho, prata e branco; teste de resistência de Destreza, ou de Constituição contra veneno e frio, CD 8 + mod. de Constituição + bônus de proficiência; 2d6 de dano, metade se passar; 3d6 no 6° nível, 4d6 no 11° e 5d6 no 16°)",
      "Resistência a Dano (resistência ao tipo de dano do seu ancestral)",
    ],
    languages: ["Comum", "Dracônico"],
    subraces: [],
    names: {
      male: ["Azrakhar", "Bharzul", "Draventh", "Ghorrax", "Kravesh", "Medrakhan", "Norrath", "Qorvash", "Rhazmir", "Toraxis", "Vorkhaan", "Zarthek", "Szorran", "Ixharun", "Dhurvakk"],
      female: ["Akhyra", "Bhasira", "Dravika", "Ghessa", "Kaivra", "Morrhea", "Nyxara", "Qeshira", "Rhessa", "Thavira", "Vyrakka", "Zesshi", "Sorkha", "Ilvaxa", "Dharra"],
      childhood: ["Cinza", "Faísca", "Garra-Curta", "Olho-Vivo", "Rabo-Torto", "Pedrinha", "Brasa", "Sopro-Fraco"],
      family: ["Kharvoss", "Drazhan", "Myrkhal", "Vorreth", "Zhaldris", "Ostrakhin", "Thuvarr", "Ghelmadh", "Rhaskor", "Ixendar"],
    },
  },
  {
    id: "gnomo",
    name: "Gnomo",
    srdName: "Gnome",
    icon: "",
    description: "Gente miúda, curiosa e falante, que vive séculos e mesmo assim acha pouco tempo para tudo o que quer inventar e descobrir.",
    baseBonus: { int: 2 },
    speed: 7.5,
    size: "Pequeno",
    rarity: "incomum",
    traits: [
      "Visão no Escuro (18 m; penumbra como luz plena e escuridão como penumbra, sem cores)",
      "Esperteza Gnômica (contra magia, seus testes de resistência de Inteligência, Sabedoria e Carisma têm vantagem)",
    ],
    languages: ["Comum", "Gnômico"],
    subraces: [
      {
        id: "gnomo-rochas",
        name: "Gnomo das Rochas",
        srdName: "Rock Gnome",
        description: "Engenhoso e resistente, mexe com mecanismos e objetos mágicos como poucos.",
        bonus: { con: 1 },
        traits: [
          "Saber de Artífice (em testes de Inteligência (História) sobre itens mágicos, objetos alquímicos ou aparelhos tecnológicos, soma o dobro do bônus de proficiência)",
          "Engenhoqueiro (proficiência com ferramentas de funileiro; com 1 hora e 10 po de material, monta um aparelho Miúdo de CA 5 e 1 PV, que para após 24 horas sem manutenção: brinquedo de corda, acendedor de fogo ou caixa de música; até três ao mesmo tempo)",
        ],
      },
    ],
    names: {
      male: ["Bimbel", "Dozzik", "Fibbin", "Glimmo", "Jorbo", "Kessik", "Nackle", "Pobbin", "Quillo", "Tibbs", "Wizzel", "Zandro", "Orrin", "Fizwick"],
      female: ["Bibbi", "Dimbla", "Fizza", "Gimbelle", "Lollin", "Mippa", "Nissa", "Pennet", "Quibbi", "Tilly", "Wenna", "Zinnia", "Orla", "Sprocka"],
      family: ["Engrenagem", "Mola-Solta", "Chave-Torta", "Parafuso", "Faísca-Azul", "Vidro-Fino", "Cobre-Velho", "Roda-Dentada"],
      nickname: ["Bolso-Fundo", "Dedo-Queimado", "Pergunta", "Tique-Taque", "Pó-de-Ferro", "Sopa-Fria"],
    },
  },
  {
    id: "meio-elfo",
    name: "Meio-Elfo",
    srdName: "Half-Elf",
    icon: "",
    description: "Filhos de dois povos, com a curiosidade e a ambição humanas e os sentidos e a graça élficos. Em casa em toda parte e em parte alguma.",
    baseBonus: { cha: 2 },
    abilityBonusChoices: { count: 2, amount: 1, exclude: ["cha"] },
    racialSkills: { count: 2 },
    languageBonus: 1,
    speed: 9,
    size: "Médio",
    rarity: "incomum",
    traits: [
      "Aumento de Atributos (Carisma +2 e +1 em dois outros atributos à escolha)",
      "Visão no Escuro (18 m; penumbra como luz plena e escuridão como penumbra, sem cores)",
      "Ancestralidade Feérica (vantagem contra ficar enfeitiçado; magia não faz você dormir)",
      "Versatilidade em Perícias (proficiência em duas perícias à escolha)",
    ],
    languages: ["Comum", "Élfico", "+ 1 idioma"],
    subraces: [],
    names: {
      male: ["Aldrel", "Cássio", "Dorien", "Elrin", "Fabrel", "Lorian", "Marcel", "Nathiel", "Orlen", "Tarvel", "Valen", "Severin"],
      female: ["Aline", "Calien", "Dariel", "Elora", "Fianna", "Lorena", "Mirela", "Naiel", "Selene", "Tamsin", "Vianne", "Ysolde"],
      family: ["Ribeira-Clara", "Bosque-Alto", "Ventania", "Folha-Seca", "Marés", "Duas-Luas", "Campo-Largo", "Sereno"],
    },
  },
  {
    id: "meio-orc",
    name: "Meio-Orc",
    srdName: "Half-Orc",
    icon: "",
    description: "Herdeiros da força orc e da teimosia humana. Muitos crescem tendo que provar o próprio valor, e provam.",
    baseBonus: { str: 2, con: 1 },
    speed: 9,
    size: "Médio",
    rarity: "incomum",
    fixedSkills: ["Intimidação"],
    traits: [
      "Visão no Escuro (18 m; penumbra como luz plena e escuridão como penumbra, sem cores)",
      "Ameaçador (proficiência em Intimidação)",
      "Resistência Implacável (ao cair a 0 PV sem morrer na hora, fica com 1 PV; uma vez por descanso longo)",
      "Ataques Selvagens (em acerto crítico corpo a corpo com arma, role mais um dado de dano da arma)",
    ],
    languages: ["Comum", "Orc"],
    subraces: [],
    names: {
      male: ["Brakk", "Durgash", "Grommul", "Harrok", "Krull", "Mogran", "Narvuk", "Rugdar", "Thokk", "Urzag", "Vorgash", "Zurrak"],
      female: ["Bagrha", "Durza", "Ghessa", "Karrha", "Morgha", "Nurka", "Rhaza", "Shurra", "Thogga", "Urzha", "Vashka", "Zogra"],
    },
  },
  {
    id: "tiefling",
    name: "Tiefling",
    srdName: "Tiefling",
    icon: "",
    description: "Humanos marcados por um antigo pacto infernal: chifres, cauda, olhos sem pupila. Desconfiados por todos, aprendem cedo a contar consigo mesmos.",
    baseBonus: { int: 1, cha: 2 },
    speed: 9,
    size: "Médio",
    rarity: "incomum",
    traits: [
      "Visão no Escuro (18 m; penumbra como luz plena e escuridão como penumbra, sem cores)",
      "Resistência Infernal (resistência a dano de fogo)",
      "Legado Infernal (truque taumaturgia; no 3° nível, repreensão infernal como magia de 2° nível uma vez por descanso longo; no 5° nível, escuridão uma vez por descanso longo; usa Carisma)",
    ],
    languages: ["Comum", "Infernal"],
    subraces: [],
    names: {
      male: ["Azzerak", "Belzor", "Caztiel", "Damakos", "Ezrith", "Kalvaros", "Malzeth", "Orvax", "Razzor", "Sethrak", "Valzeth", "Xerith"],
      female: ["Azara", "Bryxis", "Calyra", "Damira", "Ezra", "Kallista", "Lyzeth", "Nemyra", "Orissa", "Seraxa", "Vexia", "Zethra"],
      honorific: ["Esperança", "Cântico", "Silêncio", "Ruína", "Vigília", "Promessa", "Lamento", "Aurora", "Errante", "Ousadia"],
    },
  },
];

export const ABILITY_LABELS: Record<AbilityKey, string> = {
  str: "FOR",
  dex: "DES",
  con: "CON",
  int: "INT",
  wis: "SAB",
  cha: "CAR",
};

export function formatBonuses(bonus: AbilityBonus): string {
  return Object.entries(bonus)
    .filter(([, v]) => v && v !== 0)
    .map(([k, v]) => `${ABILITY_LABELS[k as AbilityKey]} ${v! > 0 ? "+" : ""}${v}`)
    .join(", ");
}
