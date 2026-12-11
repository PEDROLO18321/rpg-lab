// Catálogo de equipamento do sistema 5E — SRD 5.1 (CC BY 4.0), seção "Equipment".
// Tradução própria; preços e números iguais ao SRD. Medidas: 1 lb = 0,5 kg, 5 pés = 1,5 m.

export type WeaponCategory =
  | "arma-simples-cac"
  | "arma-simples-dist"
  | "arma-marcial-cac"
  | "arma-marcial-dist";

export type WeaponEntry = {
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  category: WeaponCategory;
  damage: string;       // "1d6"
  damageType: string;   // "perfurante"
  finesse: boolean;     // acuidade — uses max(str, dex)
  ranged: boolean;
  range?: string;       // thrown or ranged range "6/18"
  twoHanded?: boolean;
  versatile?: string;   // "1d8" when used two-handed
  cost?: string;        // "2 po"
  weight?: string;      // "0,5 kg"
  /** Propriedades da tabela de armas: leve, acuidade, arremesso, duas mãos, versátil, pesada, alcance, munição, recarga, especial. */
  properties?: string[];
};

export const WEAPONS: WeaponEntry[] = [
  // ── Simples corpo-a-corpo ──────────────────────────────────────────────
  { name: "Adaga",        srdName: "Dagger",       category: "arma-simples-cac", damage: "1d4",  damageType: "perfurante", finesse: true,  ranged: false, range: "6/18", cost: "2 po", weight: "0,5 kg", properties: ["acuidade", "leve", "arremesso"] },
  { name: "Azagaia",      srdName: "Javelin",      category: "arma-simples-cac", damage: "1d6",  damageType: "perfurante", finesse: false, ranged: false, range: "9/36", cost: "5 pp", weight: "1 kg", properties: ["arremesso"] },
  { name: "Bordão",       srdName: "Quarterstaff", category: "arma-simples-cac", damage: "1d6",  damageType: "contundente", finesse: false, ranged: false, versatile: "1d8", cost: "2 pp", weight: "2 kg", properties: ["versátil"] },
  { name: "Clava Grande", srdName: "Greatclub",    category: "arma-simples-cac", damage: "1d8",  damageType: "contundente", finesse: false, ranged: false, twoHanded: true, cost: "2 pp", weight: "5 kg", properties: ["duas mãos"] },
  { name: "Foice Curta",  srdName: "Sickle",       category: "arma-simples-cac", damage: "1d4",  damageType: "cortante",   finesse: false, ranged: false, cost: "1 po", weight: "1 kg", properties: ["leve"] },
  { name: "Lança",        srdName: "Spear",        category: "arma-simples-cac", damage: "1d6",  damageType: "perfurante", finesse: false, ranged: false, range: "6/18", versatile: "1d8", cost: "1 po", weight: "1,5 kg", properties: ["arremesso", "versátil"] },
  { name: "Maça",         srdName: "Mace",         category: "arma-simples-cac", damage: "1d6",  damageType: "contundente", finesse: false, ranged: false, cost: "5 po", weight: "2 kg", properties: [] },
  { name: "Machadinha",   srdName: "Handaxe",      category: "arma-simples-cac", damage: "1d6",  damageType: "cortante",   finesse: false, ranged: false, range: "6/18", cost: "5 po", weight: "1 kg", properties: ["leve", "arremesso"] },
  { name: "Martelo Leve", srdName: "Light hammer", category: "arma-simples-cac", damage: "1d4",  damageType: "contundente", finesse: false, ranged: false, range: "6/18", cost: "2 po", weight: "1 kg", properties: ["leve", "arremesso"] },
  { name: "Porrete",      srdName: "Club",         category: "arma-simples-cac", damage: "1d4",  damageType: "contundente", finesse: false, ranged: false, cost: "1 pp", weight: "1 kg", properties: ["leve"] },
  // ── Simples à distância ───────────────────────────────────────────────
  { name: "Arco Curto",   srdName: "Shortbow",        category: "arma-simples-dist", damage: "1d6",  damageType: "perfurante", finesse: false, ranged: true,  range: "24/96", twoHanded: true, cost: "25 po", weight: "1 kg", properties: ["munição", "duas mãos"] },
  { name: "Besta Leve",   srdName: "Crossbow, light", category: "arma-simples-dist", damage: "1d8",  damageType: "perfurante", finesse: false, ranged: true,  range: "24/96", twoHanded: true, cost: "25 po", weight: "2,5 kg", properties: ["munição", "recarga", "duas mãos"] },
  { name: "Dardo",        srdName: "Dart",            category: "arma-simples-dist", damage: "1d4",  damageType: "perfurante", finesse: true,  ranged: true,  range: "6/18", cost: "5 pc", weight: "0,125 kg", properties: ["acuidade", "arremesso"] },
  { name: "Funda",        srdName: "Sling",           category: "arma-simples-dist", damage: "1d4",  damageType: "contundente", finesse: false, ranged: true,  range: "9/36", cost: "1 pp", weight: "—", properties: ["munição"] },
  // ── Marcial corpo-a-corpo ─────────────────────────────────────────────
  { name: "Alabarda",           srdName: "Halberd",     category: "arma-marcial-cac", damage: "1d10", damageType: "cortante",   finesse: false, ranged: false, twoHanded: true, cost: "20 po", weight: "3 kg", properties: ["pesada", "alcance", "duas mãos"] },
  { name: "Cimitarra",          srdName: "Scimitar",    category: "arma-marcial-cac", damage: "1d6",  damageType: "cortante",   finesse: true,  ranged: false, cost: "25 po", weight: "1,5 kg", properties: ["acuidade", "leve"] },
  { name: "Chicote",            srdName: "Whip",        category: "arma-marcial-cac", damage: "1d4",  damageType: "cortante",   finesse: true,  ranged: false, cost: "2 po", weight: "1,5 kg", properties: ["acuidade", "alcance"] },
  { name: "Espada Curta",       srdName: "Shortsword",  category: "arma-marcial-cac", damage: "1d6",  damageType: "perfurante", finesse: true,  ranged: false, cost: "10 po", weight: "1 kg", properties: ["acuidade", "leve"] },
  { name: "Espada Grande",      srdName: "Greatsword",  category: "arma-marcial-cac", damage: "2d6",  damageType: "cortante",   finesse: false, ranged: false, twoHanded: true, cost: "50 po", weight: "3 kg", properties: ["pesada", "duas mãos"] },
  { name: "Espada Longa",       srdName: "Longsword",   category: "arma-marcial-cac", damage: "1d8",  damageType: "cortante",   finesse: false, ranged: false, versatile: "1d10", cost: "15 po", weight: "1,5 kg", properties: ["versátil"] },
  { name: "Glaive",             srdName: "Glaive",      category: "arma-marcial-cac", damage: "1d10", damageType: "cortante",   finesse: false, ranged: false, twoHanded: true, cost: "20 po", weight: "3 kg", properties: ["pesada", "alcance", "duas mãos"] },
  { name: "Lança de Montaria",  srdName: "Lance",       category: "arma-marcial-cac", damage: "1d12", damageType: "perfurante", finesse: false, ranged: false, cost: "10 po", weight: "3 kg", properties: ["alcance", "especial"] },
  { name: "Lança Longa",        srdName: "Pike",        category: "arma-marcial-cac", damage: "1d10", damageType: "perfurante", finesse: false, ranged: false, twoHanded: true, cost: "5 po", weight: "9 kg", properties: ["pesada", "alcance", "duas mãos"] },
  { name: "Maça Estrela",       srdName: "Morningstar", category: "arma-marcial-cac", damage: "1d8",  damageType: "perfurante", finesse: false, ranged: false, cost: "15 po", weight: "2 kg", properties: [] },
  { name: "Machado Grande",     srdName: "Greataxe",    category: "arma-marcial-cac", damage: "1d12", damageType: "cortante",   finesse: false, ranged: false, twoHanded: true, cost: "30 po", weight: "3,5 kg", properties: ["pesada", "duas mãos"] },
  { name: "Machado de Batalha", srdName: "Battleaxe",   category: "arma-marcial-cac", damage: "1d8",  damageType: "cortante",   finesse: false, ranged: false, versatile: "1d10", cost: "10 po", weight: "2 kg", properties: ["versátil"] },
  { name: "Malho",              srdName: "Maul",        category: "arma-marcial-cac", damage: "2d6",  damageType: "contundente", finesse: false, ranged: false, twoHanded: true, cost: "10 po", weight: "5 kg", properties: ["pesada", "duas mãos"] },
  { name: "Mangual",            srdName: "Flail",       category: "arma-marcial-cac", damage: "1d8",  damageType: "contundente", finesse: false, ranged: false, cost: "10 po", weight: "1 kg", properties: [] },
  { name: "Martelo de Guerra",  srdName: "Warhammer",   category: "arma-marcial-cac", damage: "1d8",  damageType: "contundente", finesse: false, ranged: false, versatile: "1d10", cost: "15 po", weight: "1 kg", properties: ["versátil"] },
  { name: "Picareta de Guerra", srdName: "War pick",    category: "arma-marcial-cac", damage: "1d8",  damageType: "perfurante", finesse: false, ranged: false, cost: "5 po", weight: "1 kg", properties: [] },
  { name: "Rapieira",           srdName: "Rapier",      category: "arma-marcial-cac", damage: "1d8",  damageType: "perfurante", finesse: true,  ranged: false, cost: "25 po", weight: "1 kg", properties: ["acuidade"] },
  { name: "Tridente",           srdName: "Trident",     category: "arma-marcial-cac", damage: "1d6",  damageType: "perfurante", finesse: false, ranged: false, range: "6/18", versatile: "1d8", cost: "5 po", weight: "2 kg", properties: ["arremesso", "versátil"] },
  // ── Marcial à distância ───────────────────────────────────────────────
  { name: "Arco Longo",   srdName: "Longbow",         category: "arma-marcial-dist", damage: "1d8",  damageType: "perfurante", finesse: false, ranged: true, range: "45/180", twoHanded: true, cost: "50 po", weight: "1 kg", properties: ["munição", "pesada", "duas mãos"] },
  { name: "Besta de Mão", srdName: "Crossbow, hand",  category: "arma-marcial-dist", damage: "1d6",  damageType: "perfurante", finesse: false, ranged: true, range: "9/36", cost: "75 po", weight: "1,5 kg", properties: ["munição", "leve", "recarga"] },
  { name: "Besta Pesada", srdName: "Crossbow, heavy", category: "arma-marcial-dist", damage: "1d10", damageType: "perfurante", finesse: false, ranged: true, range: "30/120", twoHanded: true, cost: "50 po", weight: "9 kg", properties: ["munição", "pesada", "recarga", "duas mãos"] },
  // A rede não causa dano: prende o alvo (ver regra de armas especiais).
  { name: "Rede",         srdName: "Net",             category: "arma-marcial-dist", damage: "0",    damageType: "nenhum",     finesse: false, ranged: true, range: "1,5/4,5", cost: "1 po", weight: "1,5 kg", properties: ["especial", "arremesso"] },
  { name: "Zarabatana",   srdName: "Blowgun",         category: "arma-marcial-dist", damage: "1",    damageType: "perfurante", finesse: false, ranged: true, range: "7,5/30", cost: "10 po", weight: "0,5 kg", properties: ["munição", "recarga"] },
];

// ── Armaduras (SRD 5.1) — para cálculo de Classe de Armadura ──────────────
export type ArmorEntry = {
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  baseAC: number;
  dexCap: number | null; // null = sem limite (leve); número = limite (média); 0 = não soma DES (pesada)
  strMin?: number;
  /** Desvantagem em Destreza (Furtividade). */
  stealthDisadvantage?: boolean;
  cost?: string;
  weight?: string;
};

export const ARMORS: ArmorEntry[] = [
  // Leve — soma DES sem limite
  { name: "Acolchoada",   srdName: "Padded",          baseAC: 11, dexCap: null, stealthDisadvantage: true, cost: "5 po",  weight: "4 kg" },
  { name: "Couro",        srdName: "Leather",         baseAC: 11, dexCap: null, cost: "10 po", weight: "5 kg" },
  { name: "Couro Batido", srdName: "Studded Leather", baseAC: 12, dexCap: null, cost: "45 po", weight: "6,5 kg" },
  // Média — soma DES até +2
  { name: "Gibão de Peles",    srdName: "Hide",        baseAC: 12, dexCap: 2, cost: "10 po",  weight: "6 kg" },
  { name: "Camisão de Malha",  srdName: "Chain Shirt", baseAC: 13, dexCap: 2, cost: "50 po",  weight: "10 kg" },
  { name: "Brunea",            srdName: "Scale mail",  baseAC: 14, dexCap: 2, stealthDisadvantage: true, cost: "50 po", weight: "22,5 kg" },
  { name: "Peitoral",          srdName: "Breastplate", baseAC: 14, dexCap: 2, cost: "400 po", weight: "10 kg" },
  { name: "Meia-Armadura",     srdName: "Half plate",  baseAC: 15, dexCap: 2, stealthDisadvantage: true, cost: "750 po", weight: "20 kg" },
  // Pesada — não soma DES
  { name: "Cota de Anéis", srdName: "Ring mail",  baseAC: 14, dexCap: 0, stealthDisadvantage: true, cost: "30 po", weight: "20 kg" },
  { name: "Cota de Malha", srdName: "Chain mail", baseAC: 16, dexCap: 0, strMin: 13, stealthDisadvantage: true, cost: "75 po", weight: "27,5 kg" },
  { name: "Cota de Talas", srdName: "Splint",     baseAC: 17, dexCap: 0, strMin: 15, stealthDisadvantage: true, cost: "200 po", weight: "30 kg" },
  { name: "Placas",        srdName: "Plate",      baseAC: 18, dexCap: 0, strMin: 15, stealthDisadvantage: true, cost: "1.500 po", weight: "32,5 kg" },
];

export const SHIELD_AC_BONUS = 2;

export const SHIELD = { name: "Escudo", srdName: "Shield", acBonus: SHIELD_AC_BONUS, cost: "10 po", weight: "3 kg" } as const;

// ── Picker item list (todo o equipamento do SRD 5.1) ──────────────────────

export type PickerItem = {
  name: string;
  group: string;
  cost: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  weight?: string;
  /** Regra curta, conteúdo do pacote ou deslocamento/carga da montaria. */
  desc?: string;
};

type Row = [name: string, srdName: string, cost: string, weight?: string, desc?: string];
const rows = (group: string, list: Row[]): PickerItem[] =>
  list.map(([name, srdName, cost, weight, desc]) => ({
    name, group, cost, srdName,
    ...(weight ? { weight } : {}),
    ...(desc ? { desc } : {}),
  }));

const GEAR: Row[] = [
  ["Ábaco",                   "Abacus",                  "2 po",  "1 kg"],
  ["Ácido (vidro)",           "Acid (vial)",             "25 po", "0,5 kg", "Ação: arremesse até 6 m ou espirre a até 1,5 m; ataque à distância como arma improvisada. Acerto: 2d6 de dano ácido."],
  ["Fogo Alquímico (frasco)", "Alchemist's fire (flask)", "50 po", "0,5 kg", "Ação: arremesse até 6 m; ataque à distância como arma improvisada. Acerto: o alvo sofre 1d4 de fogo no início de cada turno dele, até gastar uma ação num teste de Destreza CD 10 para apagar."],
  ["Flechas (20)",            "Arrows (20)",             "1 po",  "0,5 kg"],
  ["Agulhas de Zarabatana (50)", "Blowgun needles (50)", "1 po",  "0,5 kg"],
  ["Virotes de Besta (20)",   "Crossbow bolts (20)",     "1 po",  "0,75 kg"],
  ["Balas de Funda (20)",     "Sling bullets (20)",      "4 pc",  "0,75 kg"],
  ["Antídoto (vidro)",        "Antitoxin (vial)",        "50 po", undefined, "Quem bebe tem vantagem em testes de resistência contra veneno por 1 hora. Não funciona em mortos-vivos nem constructos."],
  ["Foco Arcano (Bastão)",    "Rod",                     "10 po", "1 kg",   "Foco de conjuração de feiticeiro, bruxo ou mago."],
  ["Foco Arcano (Cajado)",    "Staff",                   "5 po",  "2 kg",   "Foco de conjuração de feiticeiro, bruxo ou mago."],
  ["Foco Arcano (Cristal)",   "Crystal",                 "10 po", "0,5 kg", "Foco de conjuração de feiticeiro, bruxo ou mago."],
  ["Foco Arcano (Orbe)",      "Orb",                     "20 po", "1,5 kg", "Foco de conjuração de feiticeiro, bruxo ou mago."],
  ["Foco Arcano (Varinha)",   "Wand",                    "10 po", "0,5 kg", "Foco de conjuração de feiticeiro, bruxo ou mago."],
  ["Mochila",                 "Backpack",                "2 po",  "2,5 kg", "Leva até 30 dm³ ou 15 kg de equipamento; dá para amarrar itens do lado de fora."],
  ["Esferas de Metal (saco com 1.000)", "Ball bearings (bag of 1,000)", "1 po", "1 kg", "Ação: cobrem um quadrado de 3 m. Quem atravessa faz teste de resistência de Destreza CD 10 ou cai; quem anda à metade do deslocamento não precisa testar."],
  ["Barril",                  "Barrel",                  "2 po",  "35 kg",  "Guarda 160 litros de líquido ou 120 dm³ de sólidos."],
  ["Cesto",                   "Basket",                  "4 pp",  "1 kg",   "Leva até 60 dm³ ou 20 kg."],
  ["Saco de Dormir",          "Bedroll",                 "1 po",  "3,5 kg"],
  ["Sino",                    "Bell",                    "1 po"],
  ["Cobertor de Inverno",     "Blanket",                 "5 pp",  "1,5 kg"],
  ["Roldana e Polia",         "Block and tackle",        "1 po",  "2,5 kg", "Polias com cabo e gancho: ergue até 4× o que você ergueria sem ela."],
  ["Livro",                   "Book",                    "25 po", "2,5 kg"],
  ["Garrafa de Vidro",        "Bottle, glass",           "2 po",  "1 kg",   "Cabe cerca de 0,75 litro."],
  ["Balde",                   "Bucket",                  "5 pc",  "1 kg",   "Cabe 12 litros de líquido ou 15 dm³ de sólidos."],
  ["Estrepes (bolsa com 20)", "Caltrops (bag of 20)",    "1 po",  "1 kg",   "Ação: cobrem um quadrado de 1,5 m. Quem entra faz teste de resistência de Destreza CD 15 ou para, sofre 1 perfurante e perde 3 m de deslocamento até recuperar 1 PV. Andar à metade do deslocamento dispensa o teste."],
  ["Vela",                    "Candle",                  "1 pc",  undefined, "Por 1 hora: luz plena em 1,5 m e penumbra por mais 1,5 m."],
  ["Estojo de Virotes",       "Case, crossbow bolt",     "1 po",  "0,5 kg", "Guarda até 20 virotes."],
  ["Porta Mapas/Pergaminhos", "Case, map or scroll",     "1 po",  "0,5 kg", "Guarda até 10 folhas de papel ou 5 de pergaminho enroladas."],
  ["Corrente (3m)",           "Chain (10 feet)",         "5 po",  "5 kg",   "10 PV. Arrebentar exige teste de Força CD 20."],
  ["Giz (1 pedaço)",          "Chalk (1 piece)",         "1 pc"],
  ["Baú",                     "Chest",                   "5 po",  "12,5 kg", "Leva até 360 dm³ ou 150 kg."],
  ["Kit de Escalada",         "Climber's kit",           "25 po", "6 kg",   "Ação: você se ancora; não cai mais de 7,5 m do ponto de ancoragem nem sobe além disso sem soltá-la."],
  ["Roupas Comuns",           "Clothes, common",         "5 pp",  "1,5 kg"],
  ["Fantasia",                "Clothes, costume",        "5 po",  "2 kg"],
  ["Roupas Finas",            "Clothes, fine",           "15 po", "3 kg"],
  ["Roupas de Viajante",      "Clothes, traveler's",     "2 po",  "2 kg"],
  ["Bolsa de Componentes",    "Component pouch",         "25 po", "1 kg",   "Substitui os componentes materiais sem custo indicado."],
  ["Pé de Cabra",             "Crowbar",                 "2 po",  "2,5 kg", "Vantagem em testes de Força em que a alavanca ajude."],
  ["Foco Druídico",           "Druidic focus",           "varia", undefined, "Ramo de visco, totem, cajado de madeira ou varinha de teixo; foco de conjuração do druida."],
  ["Foco Druídico (Ramo de Visco)",      "Sprig of mistletoe", "1 po"],
  ["Foco Druídico (Totem)",              "Totem",              "1 po"],
  ["Foco Druídico (Cajado de Madeira)",  "Wooden staff",       "5 po",  "2 kg"],
  ["Foco Druídico (Varinha de Teixo)",   "Yew wand",           "10 po", "0,5 kg"],
  ["Equipamento de Pesca",    "Fishing tackle",          "1 po",  "2 kg"],
  ["Frasco ou Caneca",        "Flask or tankard",        "2 pc",  "0,5 kg", "Cabe cerca de meio litro."],
  ["Arpéu",                   "Grappling hook",          "2 po",  "2 kg"],
  ["Martelo",                 "Hammer",                  "1 po",  "1,5 kg"],
  ["Marreta",                 "Hammer, sledge",          "2 po",  "5 kg"],
  ["Kit de Primeiros Socorros", "Healer's kit",          "5 po",  "1,5 kg", "10 usos. Ação: gaste um uso para estabilizar uma criatura com 0 PV, sem teste de Sabedoria (Medicina)."],
  ["Símbolo Sagrado",         "Holy symbol",             "5 po",  undefined, "Foco de conjuração de clérigo ou paladino: segure na mão, use à vista ou leve no escudo."],
  ["Símbolo Sagrado (Amuleto)",  "Amulet",               "5 po",  "0,5 kg"],
  ["Símbolo Sagrado (Emblema)",  "Emblem",               "5 po"],
  ["Símbolo Sagrado (Relicário)", "Reliquary",           "5 po",  "1 kg"],
  ["Água Benta (frasco)",     "Holy water (flask)",      "25 po", "0,5 kg", "Ação: arremesse até 6 m ou espirre a até 1,5 m; ataque à distância como arma improvisada. Corruptor ou morto-vivo atingido sofre 2d6 radiante."],
  ["Ampulheta",               "Hourglass",               "25 po", "0,5 kg"],
  ["Armadilha de Caça",       "Hunting trap",            "5 po",  "12,5 kg", "Quem pisa faz teste de resistência de Destreza CD 13 ou sofre 1d4 perfurante e para. Soltar-se: ação e teste de Força CD 13 (cada falha causa 1 perfurante)."],
  ["Tinta (frasco de 30 ml)", "Ink (1 ounce bottle)",    "10 po"],
  ["Pena de Escrever",        "Ink pen",                 "2 pc"],
  ["Jarro",                   "Jug or pitcher",          "2 pc",  "2 kg",   "Cabe cerca de 4 litros."],
  ["Escada (3 m)",            "Ladder (10-foot)",        "1 pp",  "12,5 kg"],
  ["Lâmpada",                 "Lamp",                    "5 pp",  "0,5 kg", "Luz plena em 4,5 m e penumbra por mais 9 m; 6 horas por frasco de óleo."],
  ["Lanterna Furta-Fogo",     "Lantern, bullseye",       "10 po", "1 kg",   "Luz plena num cone de 18 m e penumbra por mais 18 m; 6 horas por frasco de óleo."],
  ["Lanterna Coberta",        "Lantern, hooded",         "5 po",  "1 kg",   "Luz plena em 9 m e penumbra por mais 9 m; 6 horas por frasco de óleo. Ação: baixar a cobertura reduz a penumbra a 1,5 m."],
  ["Fechadura",               "Lock",                    "10 po", "0,5 kg", "Vem com chave. Sem ela, quem tem proficiência com ferramentas de ladrão abre com teste de Destreza CD 15."],
  ["Lente de Aumento",        "Magnifying glass",        "100 po", undefined, "Vantagem para avaliar ou examinar objeto pequeno ou detalhado. Acende fogo com sol forte em uns 5 minutos."],
  ["Algemas",                 "Manacles",                "2 po",  "3 kg",   "Prendem criatura Pequena ou Média. Escapar: Destreza CD 20; quebrar: Força CD 20; abrir sem chave: Destreza CD 15 com ferramentas de ladrão. 15 PV."],
  ["Kit de Refeição",         "Mess kit",                "2 pp",  "0,5 kg"],
  ["Espelho de Aço",          "Mirror, steel",           "5 po",  "0,25 kg"],
  ["Óleo (frasco)",           "Oil (flask)",             "1 pp",  "0,5 kg", "Ação: arremesse até 6 m; quem for coberto e sofrer fogo no minuto seguinte leva +5 de fogo. No chão, cobre 1,5 m e queima por 2 rodadas, 5 de fogo a quem entra ou termina o turno ali."],
  ["Papel (uma folha)",       "Paper (one sheet)",       "2 pp"],
  ["Pergaminho (uma folha)",  "Parchment (one sheet)",   "1 pp"],
  ["Perfume (vidro)",         "Perfume (vial)",          "5 po"],
  ["Picareta de Minerador",   "Pick, miner's",           "2 po",  "5 kg"],
  ["Pitão",                   "Piton",                   "5 pc",  "0,125 kg"],
  ["Veneno Básico (vidro)",   "Poison, basic (vial)",    "100 po", undefined, "Ação: cubra uma arma cortante ou perfurante ou até 3 munições. Quem for atingido faz teste de resistência de Constituição CD 10 ou sofre 1d4 de veneno. Dura 1 minuto."],
  ["Vara (3 m)",              "Pole (10-foot)",          "5 pc",  "3,5 kg"],
  ["Panela de Ferro",         "Pot, iron",               "2 po",  "5 kg",   "Cabe cerca de 4 litros."],
  ["Poção de Cura",           "Potion of healing",       "50 po", "0,25 kg", "Quem bebe recupera 2d4 + 2 PV. Beber ou dar a alguém custa uma ação."],
  ["Algibeira",               "Pouch",                   "5 pp",  "0,5 kg", "Guarda 20 balas de funda ou 50 agulhas de zarabatana, entre outras coisas."],
  ["Aljava",                  "Quiver",                  "1 po",  "0,5 kg", "Guarda até 20 flechas."],
  ["Aríete Portátil",         "Ram, portable",           "4 po",  "17,5 kg", "+4 no teste de Força para arrombar portas; um ajudante concede vantagem."],
  ["Rações de Viagem (1 dia)", "Rations (1 day)",        "5 pp",  "1 kg"],
  ["Túnica",                  "Robes",                   "1 po",  "2 kg"],
  ["Corda de Cânhamo (15m)",  "Rope, hempen (50 feet)",  "1 po",  "5 kg",   "2 PV; arrebenta com teste de Força CD 17."],
  ["Corda de Seda (15m)",     "Rope, silk (50 feet)",    "10 po", "2,5 kg", "2 PV; arrebenta com teste de Força CD 17."],
  ["Saco",                    "Sack",                    "1 pc",  "0,25 kg", "Leva até 30 dm³ ou 15 kg."],
  ["Balança de Mercador",     "Scale, merchant's",       "5 po",  "1,5 kg"],
  ["Lacre",                   "Sealing wax",             "5 pp"],
  ["Pá",                      "Shovel",                  "2 po",  "2,5 kg"],
  ["Apito de Advertência",    "Signal whistle",          "5 pc"],
  ["Anel de Sinete",          "Signet ring",             "5 po"],
  ["Sabão",                   "Soap",                    "2 pc"],
  ["Grimório",                "Spellbook",               "50 po", "1,5 kg", "Tomo de couro com 100 páginas em branco para registrar magias."],
  ["Cravos de Ferro (10)",    "Spikes, iron (10)",       "1 po",  "2,5 kg"],
  ["Luneta",                  "Spyglass",                "1.000 po", "0,5 kg", "Aumenta o tamanho aparente dos objetos em duas vezes."],
  ["Tenda",                   "Tent, two-person",        "2 po",  "10 kg",  "Abrigo de lona para duas pessoas."],
  ["Caixa de Fogo",           "Tinderbox",               "5 pp",  "0,5 kg", "Acender tocha ou combustível exposto: uma ação. Outro fogo: 1 minuto."],
  ["Tocha",                   "Torch",                   "1 pc",  "0,5 kg", "Queima por 1 hora: luz plena em 6 m e penumbra por mais 6 m. Como arma, causa 1 de fogo."],
  ["Ampola",                  "Vial",                    "1 po",  undefined, "Cabe cerca de 120 ml."],
  ["Cantil",                  "Waterskin",               "2 pp",  "2,5 kg (cheio)", "Cabe cerca de 2 litros."],
  ["Pedra de Amolar",         "Whetstone",               "1 pc",  "0,5 kg"],
];

const TOOLS: Row[] = [
  ["Suprimentos de Alquimista",   "Alchemist's supplies",     "50 po", "4 kg"],
  ["Suprimentos de Cervejeiro",   "Brewer's supplies",        "20 po", "4,5 kg"],
  ["Suprimentos de Caligrafia",   "Calligrapher's supplies",  "10 po", "2,5 kg"],
  ["Ferramentas de Carpinteiro",  "Carpenter's tools",        "8 po",  "3 kg"],
  ["Ferramentas de Cartógrafo",   "Cartographer's tools",     "15 po", "3 kg"],
  ["Ferramentas de Sapateiro",    "Cobbler's tools",          "5 po",  "2,5 kg"],
  ["Utensílios de Cozinheiro",    "Cook's utensils",          "1 po",  "4 kg"],
  ["Ferramentas de Vidreiro",     "Glassblower's tools",      "30 po", "2,5 kg"],
  ["Ferramentas de Joalheiro",    "Jeweler's tools",          "25 po", "1 kg"],
  ["Ferramentas de Coureiro",     "Leatherworker's tools",    "5 po",  "2,5 kg"],
  ["Ferramentas de Pedreiro",     "Mason's tools",            "10 po", "4 kg"],
  ["Ferramentas de Pintor",       "Painter's supplies",       "10 po", "2,5 kg"],
  ["Ferramentas de Oleiro",       "Potter's tools",           "10 po", "1,5 kg"],
  ["Ferramentas de Ferreiro",     "Smith's tools",            "20 po", "4 kg"],
  ["Ferramentas de Funileiro",    "Tinker's tools",           "50 po", "5 kg"],
  ["Ferramentas de Costureiro",   "Weaver's tools",           "1 po",  "2,5 kg"],
  ["Ferramentas de Entalhador",   "Woodcarver's tools",       "1 po",  "2,5 kg"],
  ["Kit de Disfarce",             "Disguise kit",             "25 po", "1,5 kg", "Proficiência soma ao teste para criar um disfarce visual."],
  ["Kit de Falsificação",         "Forgery kit",              "15 po", "2,5 kg", "Proficiência soma ao teste para falsificar um documento físico."],
  ["Jogo de Dados",               "Dice set",                 "1 pp"],
  ["Baralho",                     "Playing card set",         "5 pp"],
  ["Kit de Herbalismo",           "Herbalism kit",            "5 po",  "1,5 kg", "Proficiência soma ao identificar ou aplicar ervas; necessária para fazer antídoto e poção de cura."],
  ["Ferramentas de Navegação",    "Navigator's tools",        "25 po", "1 kg",   "Traçar rota no mar; proficiência soma ao teste para não se perder no mar."],
  ["Kit de Venenos",              "Poisoner's kit",           "50 po", "1 kg",   "Proficiência soma ao preparar ou usar venenos."],
  ["Ferramentas de Ladrão",       "Thieves' tools",           "25 po", "0,5 kg", "Proficiência soma ao desarmar armadilhas e abrir fechaduras."],
];

const INSTRUMENTS: Row[] = [
  ["Gaita de Foles", "Bagpipes", "30 po", "3 kg"],
  ["Tambor",         "Drum",     "6 po",  "1,5 kg"],
  ["Xilofone",       "Dulcimer", "25 po", "5 kg"],
  ["Flauta",         "Flute",    "2 po",  "0,5 kg"],
  ["Alaúde",         "Lute",     "35 po", "1 kg"],
  ["Lira",           "Lyre",     "30 po", "1 kg"],
  ["Trombeta",       "Horn",     "3 po",  "1 kg"],
  ["Flauta de Pã",   "Pan flute", "12 po", "1 kg"],
  ["Oboé",           "Shawm",    "2 po",  "0,5 kg"],
  ["Violino",        "Viol",     "30 po", "0,5 kg"],
];

const PACKS: Row[] = [
  ["Pacote de Assaltante", "Burglar's Pack", "16 po", undefined,
    "Mochila, saco com 1.000 esferas de metal, 3 m de barbante, sino, 5 velas, pé de cabra, martelo, 10 pitões, lanterna coberta, 2 frascos de óleo, rações para 5 dias, caixa de fogo e cantil; 15 m de corda de cânhamo presos por fora."],
  ["Pacote de Diplomata", "Diplomat's Pack", "39 po", undefined,
    "Baú, 2 porta-mapas, roupas finas, frasco de tinta, pena de escrever, lâmpada, 2 frascos de óleo, 5 folhas de papel, vidro de perfume, lacre e sabão."],
  ["Pacote de Aventureiro", "Dungeoneer's Pack", "12 po", undefined,
    "Mochila, pé de cabra, martelo, 10 pitões, 10 tochas, caixa de fogo, rações para 10 dias e cantil; 15 m de corda de cânhamo presos por fora."],
  ["Pacote de Artista", "Entertainer's Pack", "40 po", undefined,
    "Mochila, saco de dormir, 2 fantasias, 5 velas, rações para 5 dias, cantil e kit de disfarce."],
  ["Pacote de Explorador", "Explorer's Pack", "10 po", undefined,
    "Mochila, saco de dormir, kit de refeição, caixa de fogo, 10 tochas, rações para 10 dias e cantil; 15 m de corda de cânhamo presos por fora."],
  ["Pacote de Sacerdote", "Priest's Pack", "19 po", undefined,
    "Mochila, cobertor, 10 velas, caixa de fogo, caixa de esmolas, 2 blocos de incenso, incensário, vestes, rações para 2 dias e cantil."],
  ["Pacote de Estudioso", "Scholar's Pack", "40 po", undefined,
    "Mochila, livro de saberes, frasco de tinta, pena de escrever, 10 folhas de pergaminho, saquinho de areia e faca pequena."],
];

const MOUNTS_VEHICLES: Row[] = [
  // Montarias e outros animais — deslocamento e capacidade de carga
  ["Camelo",              "Camel",          "50 po",  undefined, "Deslocamento 15 m; carga 240 kg."],
  ["Burro ou Mula",       "Donkey or mule", "8 po",   undefined, "Deslocamento 12 m; carga 210 kg."],
  ["Elefante",            "Elephant",       "200 po", undefined, "Deslocamento 12 m; carga 660 kg."],
  ["Cavalo de Tração",    "Horse, draft",   "50 po",  undefined, "Deslocamento 12 m; carga 270 kg."],
  ["Cavalo de Montaria",  "Horse, riding",  "75 po",  undefined, "Deslocamento 18 m; carga 240 kg."],
  ["Mastim",              "Mastiff",        "25 po",  undefined, "Deslocamento 12 m; carga 97,5 kg."],
  ["Pônei",               "Pony",           "30 po",  undefined, "Deslocamento 12 m; carga 112,5 kg."],
  ["Cavalo de Guerra",    "Warhorse",       "400 po", undefined, "Deslocamento 18 m; carga 270 kg."],
  // Arreios, selas e veículos de tração
  ["Barda",               "Barding",        "4× a armadura", "2× a armadura", "Armadura para montaria: qualquer armadura da tabela, pelo quádruplo do preço e o dobro do peso."],
  ["Freio e Rédeas",      "Bit and bridle", "2 po",   "0,5 kg"],
  ["Carruagem",           "Carriage",       "100 po", "300 kg"],
  ["Carroça",             "Cart",           "15 po",  "100 kg"],
  ["Biga",                "Chariot",        "250 po", "50 kg"],
  ["Forragem (por dia)",  "Feed (per day)", "5 pc",   "5 kg"],
  ["Sela Exótica",        "Saddle, exotic", "60 po",  "20 kg",   "Necessária para montar criatura aquática ou voadora."],
  ["Sela Militar",        "Saddle, military", "20 po", "15 kg",  "Vantagem em testes para se manter montado."],
  ["Sela de Carga",       "Saddle, pack",   "5 po",   "7,5 kg"],
  ["Sela de Montaria",    "Saddle, riding", "10 po",  "12,5 kg"],
  ["Alforjes",            "Saddlebags",     "4 po",   "4 kg"],
  ["Trenó",               "Sled",           "20 po",  "150 kg"],
  ["Estábulo (por dia)",  "Stabling (per day)", "5 pp"],
  ["Carroção",            "Wagon",          "35 po",  "200 kg"],
  // Veículos aquáticos — velocidade
  ["Galé",                "Galley",         "30.000 po", undefined, "Velocidade 6 km/h."],
  ["Barco de Quilha",     "Keelboat",       "3.000 po",  undefined, "Velocidade 1,5 km/h. Movido a remo, em rios e lagos."],
  ["Barco Longo",         "Longship",       "10.000 po", undefined, "Velocidade 4,5 km/h."],
  ["Bote a Remo",         "Rowboat",        "50 po",     undefined, "Velocidade 2,25 km/h. Pesa 50 kg, dá para carregar por terra."],
  ["Navio a Vela",        "Sailing ship",   "10.000 po", undefined, "Velocidade 3 km/h."],
  ["Navio de Guerra",     "Warship",        "25.000 po", undefined, "Velocidade 3,75 km/h."],
];

const TRADE_GOODS: Row[] = [
  ["Trigo (0,5 kg)",              "1 lb. of wheat",              "1 pc"],
  ["Farinha (0,5 kg)",            "1 lb. of flour",              "2 pc"],
  ["Galinha",                     "One chicken",                 "2 pc"],
  ["Sal (0,5 kg)",                "1 lb. of salt",               "5 pc"],
  ["Ferro (0,5 kg)",              "1 lb. of iron",               "1 pp"],
  ["Lona (0,8 m²)",               "1 sq. yd. of canvas",         "1 pp"],
  ["Cobre (0,5 kg)",              "1 lb. of copper",             "5 pp"],
  ["Tecido de Algodão (0,8 m²)",  "1 sq. yd. of cotton cloth",   "5 pp"],
  ["Gengibre (0,5 kg)",           "1 lb. of ginger",             "1 po"],
  ["Cabra",                       "One goat",                    "1 po"],
  ["Canela (0,5 kg)",             "1 lb. of cinnamon",           "2 po"],
  ["Pimenta (0,5 kg)",            "1 lb. of pepper",             "2 po"],
  ["Ovelha",                      "One sheep",                   "2 po"],
  ["Cravo-da-índia (0,5 kg)",     "1 lb. of cloves",             "3 po"],
  ["Porco",                       "One pig",                     "3 po"],
  ["Prata (0,5 kg)",              "1 lb. of silver",             "5 po"],
  ["Linho (0,8 m²)",              "1 sq. yd. of linen",          "5 po"],
  ["Seda (0,8 m²)",               "1 sq. yd. of silk",           "10 po"],
  ["Vaca",                        "One cow",                     "10 po"],
  ["Açafrão (0,5 kg)",            "1 lb. of saffron",            "15 po"],
  ["Boi",                         "One ox",                      "15 po"],
  ["Ouro (0,5 kg)",               "1 lb. of gold",               "50 po"],
  ["Platina (0,5 kg)",            "1 lb. of platinum",           "500 po"],
];

export const ALL_PHB_ITEMS: PickerItem[] = [
  // Weapons
  ...WEAPONS.map((w) => ({
    name: w.name,
    group: w.category.startsWith("arma-simples") ? "Arma Simples" : "Arma Marcial",
    cost: w.cost ?? "",
    srdName: w.srdName,
    weight: w.weight,
  })),
  // Armor & Shields
  ...ARMORS.map((a) => ({ name: a.name, group: "Armadura", cost: a.cost ?? "", srdName: a.srdName, weight: a.weight })),
  { name: SHIELD.name, group: "Armadura", cost: SHIELD.cost, srdName: SHIELD.srdName, weight: SHIELD.weight },
  ...rows("Equipamento", GEAR),
  ...rows("Pacote", PACKS),
  ...rows("Ferramenta", TOOLS),
  ...rows("Instrumento", INSTRUMENTS),
  ...rows("Montaria e Veículo", MOUNTS_VEHICLES),
  ...rows("Bens de Troca", TRADE_GOODS),
];

export const PICKER_GROUPS = ["Tudo", "Arma Simples", "Arma Marcial", "Armadura", "Equipamento", "Pacote", "Ferramenta", "Instrumento", "Montaria e Veículo", "Bens de Troca"] as const;
export type PickerGroup = typeof PICKER_GROUPS[number];

// ── Despesas (SRD 5.1, "Expenses") — custos que não são itens de inventário ──
export type ExpenseEntry = { name: string; srdName: string; cost: string; desc?: string };

/** Estilo de vida: preço por dia. */
export const LIFESTYLE_EXPENSES: ExpenseEntry[] = [
  { name: "Miserável",     srdName: "Wretched",     cost: "—",      desc: "Sem teto; dorme onde der, exposto a violência, doença e fome. Quase ninguém repara em você." },
  { name: "Sórdido",       srdName: "Squalid",      cost: "1 pp",   desc: "Abrigo precário em estábulo ou cortiço infestado; ambiente perigoso e pouca proteção da lei." },
  { name: "Pobre",         srdName: "Poor",         cost: "2 pp",   desc: "Comida e pouso simples, roupa gasta; alguma proteção legal, mas crime e doença por perto." },
  { name: "Modesto",       srdName: "Modest",       cost: "1 po",   desc: "Quarto alugado em bairro antigo, comida garantida e equipamento em dia." },
  { name: "Confortável",   srdName: "Comfortable",  cost: "2 po",   desc: "Casa pequena ou quarto privado numa boa estalagem; convive com mercadores e oficiais." },
  { name: "Rico",          srdName: "Wealthy",      cost: "4 po",   desc: "Casa espaçosa em bom bairro, alguns criados; padrão de mercador bem-sucedido." },
  { name: "Aristocrático", srdName: "Aristocratic", cost: "10 po (mínimo)", desc: "Mansão e criados, círculo dos poderosos da cidade — e as intrigas que vêm junto." },
];

export const FOOD_DRINK_LODGING: ExpenseEntry[] = [
  { name: "Cerveja (jarra de 4 L)",         srdName: "Ale, gallon",               cost: "2 pp" },
  { name: "Cerveja (caneca)",               srdName: "Ale, mug",                  cost: "4 pc" },
  { name: "Banquete (por pessoa)",          srdName: "Banquet (per person)",      cost: "10 po" },
  { name: "Pão (filão)",                    srdName: "Bread, loaf",               cost: "2 pc" },
  { name: "Queijo (pedaço)",                srdName: "Cheese, hunk",              cost: "1 pp" },
  { name: "Estalagem, por dia: sórdida",       srdName: "Inn stay (per day), squalid",      cost: "7 pc" },
  { name: "Estalagem, por dia: pobre",         srdName: "Inn stay (per day), poor",         cost: "1 pp" },
  { name: "Estalagem, por dia: modesta",       srdName: "Inn stay (per day), modest",       cost: "5 pp" },
  { name: "Estalagem, por dia: confortável",   srdName: "Inn stay (per day), comfortable",  cost: "8 pp" },
  { name: "Estalagem, por dia: rica",          srdName: "Inn stay (per day), wealthy",      cost: "2 po" },
  { name: "Estalagem, por dia: aristocrática", srdName: "Inn stay (per day), aristocratic", cost: "4 po" },
  { name: "Refeições, por dia: sórdidas",       srdName: "Meals (per day), squalid",      cost: "3 pc" },
  { name: "Refeições, por dia: pobres",         srdName: "Meals (per day), poor",         cost: "6 pc" },
  { name: "Refeições, por dia: modestas",       srdName: "Meals (per day), modest",       cost: "3 pp" },
  { name: "Refeições, por dia: confortáveis",   srdName: "Meals (per day), comfortable",  cost: "5 pp" },
  { name: "Refeições, por dia: ricas",          srdName: "Meals (per day), wealthy",      cost: "8 pp" },
  { name: "Refeições, por dia: aristocráticas", srdName: "Meals (per day), aristocratic", cost: "2 po" },
  { name: "Carne (pedaço)",                 srdName: "Meat, chunk",               cost: "3 pp" },
  { name: "Vinho comum (jarra)",            srdName: "Wine, common (pitcher)",    cost: "2 pp" },
  { name: "Vinho fino (garrafa)",           srdName: "Wine, fine (bottle)",       cost: "10 po" },
];

export const SERVICES: ExpenseEntry[] = [
  { name: "Carruagem de aluguel, entre cidades", srdName: "Coach cab, between towns", cost: "3 pc a cada 1,5 km" },
  { name: "Carruagem de aluguel, na cidade",     srdName: "Coach cab, within a city", cost: "1 pc" },
  { name: "Contratado qualificado",              srdName: "Hireling, skilled",        cost: "2 po por dia", desc: "Quem usa alguma proficiência (mercenário, artesão, escriba...). É o mínimo; especialistas cobram mais." },
  { name: "Contratado sem treino",               srdName: "Hireling, untrained",      cost: "2 pp por dia", desc: "Trabalho braçal: carregadores, faxineiros, operários." },
  { name: "Mensageiro",                          srdName: "Messenger",                cost: "2 pc a cada 1,5 km" },
  { name: "Pedágio de estrada ou portão",        srdName: "Road or gate toll",        cost: "1 pc" },
  { name: "Passagem de navio",                   srdName: "Ship's passage",           cost: "1 pp a cada 1,5 km" },
];

/**
 * Calcula a Classe de Armadura a partir dos itens equipados (nomes livres,
 * como retornados por resolveEquipment). Ignora armadura se nenhuma constar
 * na lista; adiciona +2 de Escudo se presente. `unarmoredBase` é o valor sem
 * armadura já considerando defesas de classe (bárbaro/monge).
 */
export function computeArmorAC(itemNames: string[], dexMod: number, unarmoredBase: number): number {
  const has = (name: string) => itemNames.some((i) => i.toLowerCase() === name.toLowerCase());
  const armor = ARMORS.find((a) => has(a.name));
  const shieldBonus = has("Escudo") ? SHIELD_AC_BONUS : 0;

  if (!armor) return unarmoredBase + shieldBonus;
  if (armor.dexCap === 0) return armor.baseAC + shieldBonus; // pesada: DES não é somada

  const dexBonus = armor.dexCap === null ? dexMod : Math.min(dexMod, armor.dexCap);
  return armor.baseAC + dexBonus + shieldBonus;
}
