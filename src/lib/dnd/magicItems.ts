// ─── D&D 5e — Catálogo de itens mágicos (SRD 5.1) ────────────────────────────
// Os 237 itens mágicos do SRD 5.1 (CC BY 4.0), com descrição em tradução
// própria: só a mecânica, resumida. `srdName` é o nome oficial em inglês
// (conferido em tests/fixtures/srd51-names.json). As rolagens seguem a notação
// da mesa de dados e passam por `cleanRolls` (src/lib/items/custom.ts).
// Itens com variantes (+1/+2/+3, por tipo de gigante...) são uma entrada só,
// como no SRD; `rarities` lista as raridades possíveis quando `rarity` é "varia".
import type { ItemKind, ItemRoll } from "@/lib/items/custom";

export const MAGIC_CATEGORIES = [
  "Armadura", "Poção", "Anel", "Bastão", "Pergaminho", "Cajado", "Varinha", "Arma", "Item maravilhoso",
] as const;
export type MagicItemCategory = (typeof MAGIC_CATEGORIES)[number];

export const MAGIC_RARITIES = ["comum", "incomum", "raro", "muito raro", "lendário", "artefato", "varia"] as const;
export type MagicItemRarity = (typeof MAGIC_RARITIES)[number];

export interface MagicItem {
  id: string;
  /** Nome em português. */
  name: string;
  /** Nome oficial em inglês, exatamente como no SRD 5.1. */
  srdName: string;
  category: MagicItemCategory;
  rarity: MagicItemRarity;
  attunement: boolean;
  /** Restrição da sintonização, ex.: "por um conjurador". */
  attunementNote?: string;
  /** Raridades possíveis de um item cuja raridade "varia". */
  rarities?: Exclude<MagicItemRarity, "varia">[];
  description: string;
  rolls?: ItemRoll[];
}

/** O item pode ter esta raridade (direto ou por uma das variantes)? */
export function hasRarity(item: MagicItem, rarity: MagicItemRarity): boolean {
  return item.rarity === rarity || ((item.rarities as readonly MagicItemRarity[] | undefined)?.includes(rarity) ?? false);
}

/** "Item maravilhoso, raro, requer sintonização (por um conjurador)". */
export function magicItemSummary(item: MagicItem): string {
  const rarity = item.rarity === "varia" && item.rarities
    ? `raridade varia (${item.rarities.join(", ")})`
    : item.rarity;
  const att = item.attunement ? `, requer sintonização${item.attunementNote ? ` (${item.attunementNote})` : ""}` : "";
  return `${item.category}, ${rarity}${att}`;
}

/** Texto do item para a ficha ou a campanha: resumo + descrição. */
export function magicItemText(item: MagicItem): string {
  return `${magicItemSummary(item)}.\n\n${item.description}`;
}

/** Tipo de item personalizado que melhor corresponde à categoria. */
export function magicItemKind(item: MagicItem): ItemKind {
  if (item.category === "Arma") return "arma";
  if (item.category === "Armadura") return "protecao";
  if (item.category === "Poção" || item.category === "Pergaminho") return "consumivel";
  return "magico";
}

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Busca por nome (português ou inglês, sem acento) e filtros opcionais. */
export function searchMagicItems(opts: { query?: string; category?: MagicItemCategory | ""; rarity?: MagicItemRarity | "" }): MagicItem[] {
  const q = fold(opts.query?.trim() ?? "");
  return MAGIC_ITEMS.filter((it) =>
    (!opts.category || it.category === opts.category) &&
    (!opts.rarity || hasRarity(it, opts.rarity)) &&
    (!q || fold(it.name).includes(q) || fold(it.srdName).includes(q)),
  ).sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

export const MAGIC_ITEMS: MagicItem[] = [
  {
    id: "armadura-de-adamante", name: "Armadura de Adamante", srdName: "Adamantine Armor",
    category: "Armadura", rarity: "incomum", attunement: false,
    description: "Armadura média ou pesada reforçada com adamante, um dos materiais mais duros que existem. Enquanto você a veste, todo acerto crítico contra você vira acerto normal.",
  },
  {
    id: "amuleto-da-saude", name: "Amuleto da Saúde", srdName: "Amulet of Health",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Enquanto usa o amuleto, seu valor de Constituição passa a ser 19. Não tem efeito se sua Constituição já for 19 ou mais.",
  },
  {
    id: "amuleto-contra-deteccao-e-localizacao", name: "Amuleto contra Detecção e Localização", srdName: "Amulet of Proof against Detection and Location",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa o amuleto, você fica oculto da magia de adivinhação: não pode ser alvo dela nem ser percebido por sensores mágicos de vidência.",
  },
  {
    id: "amuleto-dos-planos", name: "Amuleto dos Planos", srdName: "Amulet of the Planes",
    category: "Item maravilhoso", rarity: "muito raro", attunement: true,
    description: "Com uma ação, nomeie um lugar que você conhece em outro plano de existência e faça um teste de Inteligência CD 15. Sucesso: você conjura Viagem Planar. Falha: você e cada criatura e objeto a até 4,5 m vão para um destino aleatório; role d100: 1-60, um ponto qualquer do plano nomeado; 61-100, um plano de existência sorteado.",
    rolls: [{ id: "r1", label: "Destino na falha", expr: "1d100" }],
  },
  {
    id: "escudo-animado", name: "Escudo Animado", srdName: "Animated Shield",
    category: "Armadura", rarity: "muito raro", attunement: true,
    description: "Com uma ação bônus, diga a palavra de comando e o escudo ganha vida: flutua no seu espaço e protege você como se você o empunhasse, deixando as mãos livres. Dura 1 minuto, até você encerrar com outra ação bônus ou até você ficar incapacitado ou morrer; então ele cai no chão, ou na sua mão se ela estiver livre.",
  },
  {
    id: "aparato-do-caranguejo", name: "Aparato do Caranguejo", srdName: "Apparatus of the Crab",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "À primeira vista, um barril de ferro Grande e lacrado, de 250 kg. Uma trava escondida (teste de Inteligência (Investigação) CD 20) abre uma escotilha por onde entram até duas criaturas Médias ou menores. Lá dentro há dez alavancas que transformam o barril numa lagosta gigante. Objeto Grande: CA 20, 200 PV, deslocamento 9 m e natação 9 m (0 com pernas e cauda recolhidas), imune a dano psíquico e de veneno. Exige um piloto. Fechado, é estanque e tem ar para 10 horas, divididas pelo número de criaturas que respiram. Flutua e mergulha até 270 m; abaixo disso sofre 2d6 de dano contundente por minuto pela pressão. Com uma ação, uma criatura lá dentro move até duas alavancas, que voltam ao neutro depois. Alavancas (para cima / para baixo): 1 estende pernas e cauda, permitindo andar e nadar / recolhe, deslocamento 0 e sem bônus de deslocamento; 2 abre / fecha a janela da frente; 3 abre / fecha as janelas laterais (duas de cada lado); 4 estende / recolhe duas pinças; 5 cada pinça estendida ataca. Corpo a corpo: +8 para acertar, alcance 1,5 m, um alvo. Dano: 7 (2d6) contundente / o mesmo ataque, mas o alvo fica agarrado (CD 15 para escapar); 6 anda ou nada para a frente / para trás; 7 gira 90° para a esquerda / para a direita; 8 os olhos dão luz plena em 9 m e penumbra por mais 9 m / apagam; 9 afunda até 6 m em líquido / sobe até 6 m; 10 a escotilha traseira se abre / fecha e veda.",
    rolls: [{ id: "r1", label: "Pinça", expr: "2d6" }, { id: "r2", label: "Pressão (por minuto)", expr: "2d6" }],
  },
  {
    id: "armadura-da-invulnerabilidade", name: "Armadura da Invulnerabilidade", srdName: "Armor of Invulnerability",
    category: "Armadura", rarity: "lendário", attunement: true,
    description: "Armadura de placas. Enquanto você a veste, tem resistência a dano não mágico. Com uma ação, você se torna imune a dano não mágico por 10 minutos ou até tirar a armadura. Essa ação só volta a funcionar no próximo amanhecer.",
  },
  {
    id: "armadura-de-resistencia", name: "Armadura de Resistência", srdName: "Armor of Resistance",
    category: "Armadura", rarity: "raro", attunement: true,
    description: "Enquanto você veste a armadura, tem resistência a um tipo de dano, escolhido pelo Mestre ou sorteado no d10: 1 ácido, 2 frio, 3 fogo, 4 força, 5 elétrico, 6 necrótico, 7 veneno, 8 psíquico, 9 radiante, 10 trovejante.",
    rolls: [{ id: "r1", label: "Tipo de dano", expr: "1d10" }],
  },
  {
    id: "armadura-da-vulnerabilidade", name: "Armadura da Vulnerabilidade", srdName: "Armor of Vulnerability",
    category: "Armadura", rarity: "raro", attunement: true,
    description: "Armadura de placas. Enquanto você a veste, tem resistência a dano contundente, cortante ou perfurante (o Mestre escolhe ou sorteia). Maldição: só se revela com Identificar ou quando você se sintoniza. A sintonização amaldiçoa você até ser alvo de Remover Maldição ou magia parecida; tirar a armadura não basta. Amaldiçoado, você tem vulnerabilidade aos outros dois desses tipos de dano.",
    rolls: [{ id: "r1", label: "Tipo de resistência", expr: "1d3" }],
  },
  {
    id: "flecha-da-matanca", name: "Flecha da Matança", srdName: "Arrow of Slaying",
    category: "Arma", rarity: "muito raro", attunement: false,
    description: "Munição mágica feita para matar um tipo de criatura; algumas são mais específicas que outras (flecha da matança de dragões, ou só de dragões azuis). Se uma criatura do tipo, raça ou grupo ligado à flecha sofrer dano dela, faz um teste de resistência de Constituição CD 17: sofre 6d10 de dano perfurante extra se falhar, ou metade disso se passar. Depois de causar o dano extra, vira uma flecha comum. Há versões para outras munições, como virotes de besta, mas flechas são as mais comuns.",
    rolls: [{ id: "r1", label: "Dano extra", expr: "6d10" }],
  },
  {
    id: "escudo-apanha-flechas", name: "Escudo Apanha-Flechas", srdName: "Arrow-Catching Shield",
    category: "Armadura", rarity: "raro", attunement: true,
    description: "Enquanto você empunha o escudo, ganha +2 na CA contra ataques à distância, somado ao bônus normal do escudo. Quando alguém faz um ataque à distância contra um alvo a até 1,5 m de você, você pode usar sua reação para se tornar o alvo desse ataque.",
  },
  {
    id: "bolsa-de-feijoes", name: "Bolsa de Feijões", srdName: "Bag of Beans",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Bolsa de pano grosso com 3d4 feijões secos; pesa 0,25 kg mais 0,125 kg por feijão. Despejar tudo no chão causa uma explosão de 3 m de raio: cada criatura na área, você incluso, faz um teste de resistência de Destreza CD 15 e sofre 5d4 de dano de fogo se falhar, ou metade se passar; o fogo acende objetos inflamáveis que ninguém esteja vestindo ou carregando. Um feijão plantado em terra ou areia e regado produz, 1 minuto depois, um efeito escolhido pelo Mestre, inventado ou sorteado no d100: 01 brotam 5d4 cogumelos; quem come um rola qualquer dado: ímpar, teste de resistência de Constituição CD 15 ou 5d6 de dano de veneno e envenenado por 1 hora; par, 5d6 PV temporários por 1 hora. 02-10 um gêiser lança água, cerveja, suco, chá, vinagre, vinho ou óleo a 9 m de altura por 1d12 rodadas. 11-20 brota um ente, com 50% de chance de ser caótico e mau e atacar. 21-30 ergue-se uma estátua de pedra imóvel e animada com a sua cara, que ameaça você, pinta você como vilão para quem chegar e sabe onde você está no mesmo plano; para após 24 horas. 31-40 uma fogueira de chamas azuis arde por 24 horas. 41-50 brotam 1d6+6 cogumelos guinchadores. 51-60 surgem 1d4+8 sapos cor-de-rosa; cada um, ao ser tocado, vira um monstro Grande ou menor à escolha do Mestre por 1 minuto. 61-70 uma bulette faminta sai do chão e ataca. 71-80 cresce uma árvore com 1d10+20 frutas, 1d8 delas funcionam como poções aleatórias e uma como veneno ingerido; a árvore some em 1 hora, as frutas colhidas guardam a magia por 30 dias. 81-90 um ninho com 1d4+3 ovos; quem come um faz teste de resistência de Constituição CD 20: sucesso, seu menor atributo sobe 1 para sempre; falha, 10d6 de dano de força. 91-99 surge uma pirâmide de base quadrada de 18 m, covil de um senhor das múmias em seu sarcófago, com tesouro. 100 um pé de feijão gigante, de altura e destino à escolha do Mestre.",
    rolls: [{ id: "r1", label: "Feijões", expr: "3d4" }, { id: "r2", label: "Explosão (fogo)", expr: "5d4" }, { id: "r3", label: "Efeito plantado", expr: "1d100" }],
  },
  {
    id: "bolsa-devoradora", name: "Bolsa Devoradora", srdName: "Bag of Devouring",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Parece uma Bolsa de Contenção, mas é a boca de uma criatura extradimensional gigantesca; virar a bolsa do avesso fecha a boca. A criatura sente o que entra: matéria animal ou vegetal posta inteira lá dentro é devorada para sempre. Quando parte de uma criatura viva entra (alguém enfia a mão, por exemplo), há 50% de chance de ela ser puxada para dentro. Quem está dentro pode usar a ação para tentar sair com um teste de Força CD 15; outra criatura pode usar a ação para puxá-la com um teste de Força CD 20, se não for puxada antes. Quem começa o turno dentro da bolsa é devorado e tem o corpo destruído. Objetos inanimados cabem até cerca de 0,03 m³, mas uma vez por dia a bolsa engole tudo e cospe em outro plano de existência (o Mestre decide quando e qual). Furada ou rasgada, ela é destruída e o conteúdo vai para um ponto aleatório do Plano Astral.",
    rolls: [{ id: "r1", label: "Chance de puxar (1-50)", expr: "1d100" }],
  },
  {
    id: "bolsa-de-contencao", name: "Bolsa de Contenção", srdName: "Bag of Holding",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Por dentro é bem maior do que por fora: boca de uns 60 cm e 1,2 m de fundo. Guarda até 250 kg, sem passar de cerca de 1,7 m³, e pesa sempre 7,5 kg. Tirar um item exige uma ação. Sobrecarregada, furada ou rasgada, ela se rompe, é destruída e o conteúdo se espalha pelo Plano Astral. Virada do avesso, derrama tudo intacto e precisa ser desvirada antes de ser usada de novo. Criaturas que respiram aguentam lá dentro um número de minutos igual a 10 dividido pelo número delas (mínimo 1 minuto), e depois começam a sufocar. Pôr a bolsa dentro de um espaço extradimensional (Mochila Prática, Buraco Portátil ou parecido) destrói os dois itens e abre um portal de mão única para o Plano Astral onde um entrou no outro: cada criatura a até 3 m é sugada para um ponto aleatório de lá e o portal se fecha para sempre.",
  },
  {
    id: "bolsa-de-truques", name: "Bolsa de Truques", srdName: "Bag of Tricks",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Bolsa de pano cinza, ferrugem ou castanho, de 0,25 kg, que parece vazia, mas guarda um objetinho peludo. Com uma ação, tire o objeto e arremesse a até 6 m: ao cair, vira uma criatura sorteada no d8 pela cor da bolsa. Ela é amistosa com você e seus companheiros e age no seu turno; com uma ação bônus você decide o movimento e a ação dela no turno seguinte, ou dá ordens gerais (como atacar seus inimigos); sem ordens, age conforme a natureza dela. Depois de três objetos, a bolsa só volta a funcionar no próximo amanhecer. Cinza: 1 doninha, 2 rato gigante, 3 texugo, 4 javali, 5 pantera, 6 texugo gigante, 7 lobo atroz, 8 alce gigante. Ferrugem: 1 rato, 2 coruja, 3 mastim, 4 bode, 5 bode gigante, 6 javali gigante, 7 leão, 8 urso-pardo. Castanho: 1 chacal, 2 macaco, 3 babuíno, 4 bico-de-machado, 5 urso-negro, 6 doninha gigante, 7 hiena gigante, 8 tigre.",
    rolls: [{ id: "r1", label: "Criatura", expr: "1d8" }],
  },
  {
    id: "conta-de-forca", name: "Conta de Força", srdName: "Bead of Force",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Esfera preta de 2 cm e uns 30 g; costumam aparecer 1d4+4 juntas. Com uma ação, arremesse a conta a até 18 m: ela explode no impacto e se destrói. Cada criatura a até 3 m do ponto faz um teste de resistência de Destreza CD 15 ou sofre 5d4 de dano de força. Em seguida uma esfera de força transparente cerca a área por 1 minuto: quem falhou e está inteiro na área fica preso dentro; quem passou, ou está só em parte na área, é empurrado para fora. Só ar respirável atravessa a parede, nenhum ataque ou efeito. Quem está preso pode usar a ação para empurrar a parede e mover a esfera até metade do próprio deslocamento de caminhada. A esfera pode ser erguida e pesa só 0,5 kg, não importa quem esteja dentro.",
    rolls: [{ id: "r1", label: "Dano", expr: "5d4" }, { id: "r2", label: "Contas encontradas", expr: "1d4+4" }],
  },
  {
    id: "cinto-do-povo-anao", name: "Cinto do Povo Anão", srdName: "Belt of Dwarvenkind",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Enquanto usa o cinto: sua Constituição aumenta em 2, até no máximo 20; você tem vantagem em testes de Carisma (Persuasão) para lidar com anões. Sintonizado, a cada amanhecer você tem 50% de chance de ganhar uma barba cheia, se puder ter barba, ou uma barba bem mais espessa, se já tiver. Se você não é anão, também ganha: vantagem em testes de resistência contra veneno e resistência a dano de veneno; visão no escuro de 18 m; fala, lê e escreve Anão.",
  },
  {
    id: "cinto-de-forca-de-gigante", name: "Cinto de Força de Gigante", srdName: "Belt of Giant Strength",
    category: "Item maravilhoso", rarity: "varia", attunement: true,
    rarities: ["raro", "muito raro", "lendário"],
    description: "Enquanto usa o cinto, seu valor de Força passa a ser o do cinto; se já for igual ou maior, ele não tem efeito. Há uma variedade para cada tipo de gigante verdadeiro: das colinas, Força 21 (raro); de pedra ou do gelo, Força 23 (muito raro; aparências diferentes, mesmo efeito); do fogo, Força 25 (muito raro); das nuvens, Força 27 (lendário); da tempestade, Força 29 (lendário).",
  },
  {
    id: "machado-do-berserker", name: "Machado do Berserker", srdName: "Berserker Axe",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Qualquer machado. Você tem +1 nas jogadas de ataque e de dano com esta arma mágica e, sintonizado, seu máximo de PV aumenta em 1 por nível que você tem. Maldição: a sintonização amaldiçoa você também. Enquanto durar, você não aceita se separar do machado e o mantém sempre ao alcance, e tem desvantagem em ataques com outras armas, a menos que não haja inimigo que você veja ou ouça a até 18 m. Sempre que uma criatura hostil causar dano a você com o machado em sua posse, faça um teste de resistência de Sabedoria CD 15 ou entre em fúria cega: a cada rodada, use sua ação para atacar com o machado a criatura mais próxima; com ataques extras, use-os também, passando à próxima mais próxima quando derrubar o alvo; havendo várias, escolha ao acaso. A fúria dura até você começar o turno sem criaturas que veja ou ouça a até 18 m.",
  },
  {
    id: "botas-elficas", name: "Botas Élficas", srdName: "Boots of Elvenkind",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Seus passos não fazem barulho, seja qual for a superfície, e você tem vantagem em testes de Destreza (Furtividade) que dependam de se mover em silêncio.",
  },
  {
    id: "botas-de-levitacao", name: "Botas de Levitação", srdName: "Boots of Levitation",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Enquanto calça as botas, você pode usar uma ação para conjurar Levitar em si mesmo, à vontade.",
  },
  {
    id: "botas-de-velocidade", name: "Botas de Velocidade", srdName: "Boots of Speed",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Com uma ação bônus, bata um calcanhar no outro: seu deslocamento de caminhada dobra e quem fizer ataque de oportunidade contra você tem desvantagem. Bater de novo encerra o efeito. Depois de 10 minutos de uso somados, a magia para de funcionar até você terminar um descanso longo.",
  },
  {
    id: "botas-de-passos-e-saltos", name: "Botas de Passos e Saltos", srdName: "Boots of Striding and Springing",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Seu deslocamento de caminhada passa a ser 9 m, a menos que já seja maior, e não diminui por carga ou armadura pesada. Você também salta o triplo da distância normal, sem ultrapassar o movimento que ainda tem.",
  },
  {
    id: "botas-das-terras-invernais", name: "Botas das Terras Invernais", srdName: "Boots of the Winterlands",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Botas forradas de pele, justas e quentes. Enquanto as calça: resistência a dano de frio; você ignora terreno difícil de gelo ou neve; aguenta até -45 °C sem outra proteção, ou até -73 °C com roupas pesadas.",
  },
  {
    id: "tigela-de-comando-de-elementais-da-agua", name: "Tigela de Comando de Elementais da Água", srdName: "Bowl of Commanding Water Elementals",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com a tigela cheia de água, use uma ação e diga a palavra de comando para invocar um elemental da água, como se conjurasse Conjurar Elemental. Só volta a funcionar assim no próximo amanhecer. Tem uns 30 cm de diâmetro e metade disso de fundo, pesa 1,5 kg e comporta cerca de 11 litros.",
  },
  {
    id: "bracadeiras-de-arquearia", name: "Braçadeiras de Arquearia", srdName: "Bracers of Archery",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa as braçadeiras, você tem proficiência com arco longo e arco curto e +2 nas jogadas de dano de ataques à distância com essas armas.",
  },
  {
    id: "bracadeiras-de-defesa", name: "Braçadeiras de Defesa", srdName: "Bracers of Defense",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Enquanto usa as braçadeiras, você ganha +2 na CA se não estiver vestindo armadura nem usando escudo.",
  },
  {
    id: "braseiro-de-comando-de-elementais-do-fogo", name: "Braseiro de Comando de Elementais do Fogo", srdName: "Brazier of Commanding Fire Elementals",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com fogo aceso no braseiro de latão, use uma ação e diga a palavra de comando para invocar um elemental do fogo, como se conjurasse Conjurar Elemental. Só volta a funcionar assim no próximo amanhecer. Pesa 2,5 kg.",
  },
  {
    id: "broche-de-protecao", name: "Broche de Proteção", srdName: "Brooch of Shielding",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa o broche, você tem resistência a dano de força e imunidade ao dano da magia Mísseis Mágicos.",
  },
  {
    id: "vassoura-voadora", name: "Vassoura Voadora", srdName: "Broom of Flying",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Vassoura de madeira de 1,5 kg que funciona como uma comum até você montar nela e dizer a palavra de comando: aí ela flutua sob você e pode ser montada no ar, com deslocamento de voo de 15 m. Carrega até 200 kg, mas voa a 9 m com mais de 100 kg. Deixa de flutuar quando você pousa. Dizendo a palavra de comando e nomeando um lugar que você conhece a até 1,5 km, você manda a vassoura sozinha até lá; outra palavra de comando a faz voltar, se ela ainda estiver a até 1,5 km.",
  },
  {
    id: "vela-da-invocacao", name: "Vela da Invocação", srdName: "Candle of Invocation",
    category: "Item maravilhoso", rarity: "muito raro", attunement: true,
    description: "Vela fina dedicada a uma divindade, com a mesma tendência dela (Detectar o Bem e o Mal revela qual). O Mestre escolhe o deus ou sorteia a tendência no d20: 1-2 caótico e mau, 3-4 caótico e neutro, 5-7 caótico e bom, 8-9 neutro e mau, 10-11 neutro, 12-13 neutro e bom, 14-15 leal e mau, 16-17 leal e neutro, 18-20 leal e bom. Acender a vela exige uma ação; depois de 4 horas acesa, ela se consome. Dá para apagá-la antes e usar o resto depois, descontando o tempo queimado em minutos. Acesa, emite penumbra num raio de 9 m. Criaturas nessa luz com a tendência da vela têm vantagem em jogadas de ataque, testes de resistência e testes de atributo, e um clérigo ou druida da mesma tendência conjura magias de 1º nível que tenha preparado sem gastar espaço (com efeito de espaço de 1º nível). Na primeira vez que acende a vela, você pode, em vez disso, conjurar Portal com ela, o que a destrói.",
    rolls: [{ id: "r1", label: "Tendência", expr: "1d20" }],
  },
  {
    id: "capa-do-charlatao", name: "Capa do Charlatão", srdName: "Cape of the Mountebank",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "A capa cheira de leve a enxofre. Com uma ação, você conjura Porta Dimensional com ela; a propriedade só volta no próximo amanhecer. Você some e reaparece em nuvens de fumaça que deixam levemente obscurecidos o espaço de saída e o de chegada até o fim do seu próximo turno; vento leve ou mais forte dispersa a fumaça.",
  },
  {
    id: "tapete-voador", name: "Tapete Voador", srdName: "Carpet of Flying",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Com uma ação e a palavra de comando, o tapete flutua e voa seguindo suas ordens faladas, desde que você esteja a até 9 m dele. O Mestre escolhe o tamanho ou sorteia no d100: 01-20, 0,9 × 1,5 m, carga 100 kg, voo 24 m; 21-55, 1,2 × 1,8 m, 200 kg, voo 18 m; 56-80, 1,5 × 2,1 m, 300 kg, voo 12 m; 81-100, 1,8 × 2,7 m, 400 kg, voo 9 m. Leva até o dobro da carga, mas voa à metade da velocidade quando passa da carga normal.",
    rolls: [{ id: "r1", label: "Tamanho", expr: "1d100" }],
  },
  {
    id: "incensario-de-controle-de-elementais-do-ar", name: "Incensário de Controle de Elementais do Ar", srdName: "Censer of Controlling Air Elementals",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com incenso queimando no incensário, use uma ação e diga a palavra de comando para invocar um elemental do ar, como se conjurasse Conjurar Elemental. Só volta a funcionar assim no próximo amanhecer. Parece um cálice com tampa enfeitada, de 15 cm de largura e 30 cm de altura; pesa 0,5 kg.",
  },
  {
    id: "sineta-da-abertura", name: "Sineta da Abertura", srdName: "Chime of Opening",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Tubo de metal oco de uns 30 cm e 0,5 kg. Com uma ação, golpeie o tubo apontando para algo que possa ser aberto a até 36 m (porta, tampa, fechadura): ele dá um toque límpido e uma tranca ou fecho do objeto se abre, a não ser que o som não chegue até ele. Sem trancas nem fechos restantes, o próprio objeto se abre. Funciona dez vezes; depois da décima, racha e perde a utilidade.",
  },
  {
    id: "diadema-explosivo", name: "Diadema Explosivo", srdName: "Circlet of Blasting",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Com uma ação, você conjura Raio Ardente com o diadema, fazendo os ataques da magia com bônus de +5. Só volta a funcionar no próximo amanhecer.",
    rolls: [{ id: "r1", label: "Ataque", expr: "1d20+5" }, { id: "r2", label: "Dano por raio", expr: "2d6" }],
  },
  {
    id: "manto-aracnideo", name: "Manto Aracnídeo", srdName: "Cloak of Arachnida",
    category: "Item maravilhoso", rarity: "muito raro", attunement: true,
    description: "Seda negra entremeada de fios prateados. Enquanto veste o manto: resistência a dano de veneno; deslocamento de escalada igual ao de caminhada; você anda por superfícies verticais e de cabeça para baixo no teto, com as mãos livres; não fica preso em teia nenhuma e atravessa teias como terreno difícil; com uma ação, conjura Teia (CD 13 para o teste de resistência), que cobre o dobro da área normal, uma vez até o próximo amanhecer.",
  },
  {
    id: "manto-do-deslocamento", name: "Manto do Deslocamento", srdName: "Cloak of Displacement",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "O manto projeta uma ilusão que faz você parecer estar um pouco ao lado de onde realmente está: qualquer criatura tem desvantagem nas jogadas de ataque contra você. Se você sofrer dano, a propriedade para até o início do seu próximo turno. Ela fica suprimida enquanto você estiver incapacitado, restringido ou sem poder se mover.",
  },
  {
    id: "manto-elfico", name: "Manto Élfico", srdName: "Cloak of Elvenkind",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Com o capuz levantado, testes de Sabedoria (Percepção) para ver você têm desvantagem e você tem vantagem em testes de Destreza (Furtividade) para se esconder, porque a cor do manto muda e camufla você. Levantar ou baixar o capuz exige uma ação.",
  },
  {
    id: "manto-de-protecao", name: "Manto de Proteção", srdName: "Cloak of Protection",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto veste o manto, você ganha +1 na CA e nos testes de resistência.",
  },
  {
    id: "manto-do-morcego", name: "Manto do Morcego", srdName: "Cloak of the Bat",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Enquanto veste o manto, você tem vantagem em testes de Destreza (Furtividade). Em penumbra ou escuridão, segurando as bordas com as duas mãos, você voa com deslocamento de 12 m; se soltar as bordas ou sair da penumbra ou escuridão, perde esse voo. Em penumbra ou escuridão, com uma ação, você pode conjurar Polimorfia em si mesmo e virar um morcego, mantendo Inteligência, Sabedoria e Carisma. Essa transformação só volta no próximo amanhecer.",
  },
  {
    id: "manto-da-arraia", name: "Manto da Arraia", srdName: "Cloak of the Manta Ray",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Com o capuz levantado, você respira debaixo d'água e tem deslocamento de natação de 18 m. Levantar ou baixar o capuz exige uma ação.",
  },
  {
    id: "bola-de-cristal", name: "Bola de Cristal", srdName: "Crystal Ball",
    category: "Item maravilhoso", rarity: "varia", attunement: true,
    rarities: ["muito raro", "lendário"],
    description: "A versão comum (muito rara) tem uns 15 cm de diâmetro. Tocando nela, você conjura Vidência (CD 17 para o teste de resistência). Três variantes lendárias têm algo a mais. Leitura da mente: durante a vidência, com uma ação, você conjura Detectar Pensamentos (CD 17) em criaturas que veja a até 9 m do sensor, sem precisar de concentração; acaba se a vidência acabar. Telepatia: durante a vidência, você se comunica por telepatia com criaturas que veja a até 9 m do sensor e, com uma ação, pode conjurar Sugestão (CD 17) em uma delas pelo sensor, sem concentração, uma vez até o próximo amanhecer; acaba se a vidência acabar. Visão verdadeira: durante a vidência, você tem visão verdadeira num raio de 36 m centrado no sensor.",
  },
  {
    id: "cubo-de-forca", name: "Cubo de Força", srdName: "Cube of Force",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Cubo de 2,5 cm com uma marca diferente em cada face. Tem 36 cargas e recupera 1d20 cargas gastas todo amanhecer. Com uma ação, aperte uma face e gaste as cargas dela: surge uma barreira de força invisível, um cubo de 4,5 m de lado centrado em você, que se move com você e dura 1 minuto, até você apertar a sexta face ou até as cargas acabarem. Sem cargas suficientes, nada acontece. Apertar outra face (pagando as cargas) troca o efeito e reinicia a duração. Se a barreira encostar num objeto sólido que não a atravessa, você não consegue se aproximar mais dele. Faces (cargas): 1 (1) gases, vento e névoa não passam; 2 (2) matéria sem vida não passa, mas paredes, piso e teto passam se você quiser; 3 (3) matéria viva não passa; 4 (4) efeitos de magia não passam; 5 (5) nada passa, salvo paredes, piso e teto se você quiser; 6 (0) desativa. A barreira perde cargas quando atingida por: Desintegrar 1d12, Trompa da Destruição 1d10, Passa-Paredes 1d6, Spray Prismático 1d20, Muralha de Fogo 1d4.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d20" }],
  },
  {
    id: "portal-cubico", name: "Portal Cúbico", srdName: "Cubic Gate",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Cubo de 7,5 cm que irradia magia palpável. Cada uma das seis faces está ligada a um plano de existência: uma ao Plano Material, as outras a planos escolhidos pelo Mestre. Com uma ação, aperte uma face para conjurar Portal para o plano dela; ou aperte a face duas vezes para conjurar Viagem Planar (CD 17) e levar os alvos para esse plano. Tem 3 cargas, cada uso gasta 1, e recupera 1d3 cargas gastas todo amanhecer.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "adaga-peconhenta", name: "Adaga Peçonhenta", srdName: "Dagger of Venom",
    category: "Arma", rarity: "raro", attunement: false,
    description: "Você tem +1 nas jogadas de ataque e de dano com esta adaga mágica. Com uma ação, a lâmina se cobre de um veneno negro e espesso, que dura 1 minuto ou até um ataque com ela acertar uma criatura. Essa criatura faz um teste de resistência de Constituição CD 15 ou sofre 2d10 de dano de veneno e fica envenenada por 1 minuto. Só volta a funcionar assim no próximo amanhecer.",
    rolls: [{ id: "r1", label: "Veneno", expr: "2d10" }],
  },
  {
    id: "espada-dancante", name: "Espada Dançante", srdName: "Dancing Sword",
    category: "Arma", rarity: "muito raro", attunement: true,
    description: "Qualquer espada. Com uma ação bônus, jogue a espada para o alto e diga a palavra de comando: ela passa a flutuar, voa até 9 m e ataca uma criatura à sua escolha a até 1,5 m dela, usando a sua jogada de ataque e o seu modificador de atributo no dano. Enquanto ela flutua, com uma ação bônus você a faz voar até 9 m para outro ponto a até 9 m de você e, na mesma ação bônus, atacar uma criatura a até 1,5 m dela. Depois do quarto ataque, ela voa até 9 m e tenta voltar à sua mão; sem mão livre, cai aos seus pés; sem caminho livre até você, chega o mais perto que puder e cai. Também para de flutuar se você a segurar ou se afastar mais de 9 m dela.",
  },
  {
    id: "jarra-da-agua-infinita", name: "Jarra da Água Infinita", srdName: "Decanter of Endless Water",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Frasco tampado de 1 kg que chacoalha como se tivesse água. Com uma ação, tire a tampa e diga uma de três palavras de comando: sai água doce ou salgada (à sua escolha) até o início do seu próximo turno. \"Riacho\": cerca de 4 litros. \"Fonte\": cerca de 19 litros. \"Gêiser\": cerca de 110 litros num jato de 9 m de comprimento e 30 cm de largura; segurando a jarra, com uma ação bônus você mira o jato numa criatura que veja a até 9 m, que faz um teste de resistência de Força CD 13 ou sofre 1d4 de dano contundente e cai. No lugar de uma criatura, pode mirar um objeto solto de até 100 kg, que tomba ou é empurrado até 4,5 m para longe de você.",
    rolls: [{ id: "r1", label: "Gêiser", expr: "1d4" }],
  },
  {
    id: "baralho-de-ilusoes", name: "Baralho de Ilusões", srdName: "Deck of Illusions",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Caixa com 34 cartas de pergaminho; achado como tesouro, costuma faltar 1d20 - 1 cartas. Só funciona se as cartas forem tiradas ao acaso. Com uma ação, tire uma carta e jogue-a num ponto a até 9 m: sobre ela surge a ilusão de uma ou mais criaturas, de tamanho certo, que parecem e agem como reais, mas não causam dano. Estando a até 36 m e vendo a ilusão, você pode usar uma ação para movê-la para qualquer ponto a até 9 m da carta. Qualquer contato físico revela a ilusão, porque os objetos a atravessam; quem usar uma ação para examiná-la percebe o truque com um teste de Inteligência (Investigação) CD 15, e ela fica translúcida. Dura até a carta ser movida ou a ilusão ser dissipada; aí a imagem da carta some e ela não serve mais. Copas: Ás dragão vermelho; Rei cavaleiro e quatro guardas; Dama súcubo ou íncubo; Valete druida; 10 gigante das nuvens; 9 ettin; 8 bugbear; 2 goblin. Ouros: Ás observador; Rei arquimago e aprendiz; Dama bruxa noturna; Valete assassino; 10 gigante do fogo; 9 ogro mago; 8 gnoll; 2 kobold. Espadas: Ás lich; Rei sacerdote e dois acólitos; Dama medusa; Valete veterano; 10 gigante do gelo; 9 troll; 8 hobgoblin; 2 goblin. Paus: Ás golem de ferro; Rei capitão bandido e três bandidos; Dama erínia; Valete berserker; 10 gigante das colinas; 9 ogro; 8 orc; 2 kobold. Curingas (2): você, o dono do baralho.",
    rolls: [{ id: "r1", label: "Cartas faltando", expr: "1d20-1" }],
  },
  {
    id: "baralho-do-destino", name: "Baralho do Destino", srdName: "Deck of Many Things",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Cartas de marfim ou velino; 75% dos baralhos têm 13, o resto 22 (as com * só existem no de 22). Declare quantas cartas vai sacar e saque ao acaso, uma até 1 hora após a outra; as excedentes não fazem nada e, se você parar antes, as que faltam voam e agem juntas. A carta some ao sair e volta ao baralho, menos Tolo e Bufão. Vizir*: em até um ano, uma pergunta feita em meditação recebe resposta verdadeira e sábia. Sol: 50.000 XP e um item maravilhoso sorteado. Lua: você conjura Desejo 1d3 vezes. Estrela: um atributo +2, até 24. Cometa*: vencer sozinho o próximo monstro ou grupo hostil dá XP para subir um nível. Destinos*: apague um acontecimento, a qualquer momento antes de morrer. Trono: proficiência em Persuasão com bônus dobrado e um pequeno castelo tomado por monstros. Chave: uma arma mágica rara ou melhor que você saiba usar. Cavaleiro: um guerreiro de 4º nível da sua raça serve você até a morte. Gema*: 25 joias de 2.000 po ou 50 gemas de 1.000 po. Garras*: seus itens mágicos se desintegram (artefatos só somem). Vazio: sua alma fica presa num objeto em lugar escolhido pelo Mestre e o corpo, incapacitado; Desejo só revela onde; pare de sacar. Chamas: um diabo poderoso persegue você até um dos dois morrer. Caveira: um avatar da morte surge a até 3 m e luta só com você; quem ajudar invoca outro; quem ele mata não volta à vida. Idiota*: Inteligência -1d4+1 para sempre (mínimo 1); pode sacar uma a mais. Masmorra*: você fica preso numa esfera extradimensional, sem seus pertences, achável só por Desejo; pare de sacar. Ruína: perde toda riqueza que não seja item mágico. Euríale: -2 nos testes de resistência até um deus ou a carta Destinos tirar a maldição. Ladino: um PdM vira seu inimigo em segredo; só Desejo ou intervenção divina desfaz. Equilíbrio*: sua tendência se inverte (leal e caótico, bom e mau). Tolo*: perde 10.000 XP, sem perder nível, e saca de novo valendo um saque só. Bufão: 10.000 XP ou duas cartas a mais.",
    rolls: [{ id: "r1", label: "Lua (desejos)", expr: "1d3" }, { id: "r2", label: "Idiota (perda de Int.)", expr: "1d4+1" }],
  },
  {
    id: "defensora", name: "Defensora", srdName: "Defender",
    category: "Arma", rarity: "lendário", attunement: true,
    description: "Qualquer espada. Você tem +3 nas jogadas de ataque e de dano com esta arma mágica. No primeiro ataque com ela em cada turno seu, você pode passar parte ou todo esse bônus para a sua CA em vez de usá-lo nos ataques do turno (por exemplo, +1 no ataque e no dano e +2 na CA). A divisão vale até o início do seu próximo turno, e você precisa estar segurando a espada para ganhar o bônus na CA.",
  },
  {
    id: "armadura-demoniaca", name: "Armadura Demoníaca", srdName: "Demon Armor",
    category: "Armadura", rarity: "muito raro", attunement: true,
    description: "Armadura de placas. Enquanto você a veste, ganha +1 na CA e entende e fala Abissal. As manoplas com garras transformam seus ataques desarmados com as mãos em armas mágicas que causam dano cortante, com +1 nas jogadas de ataque e de dano e dado de dano 1d8. Maldição: depois de vestida, só sai se você for alvo de Remover Maldição ou magia parecida. Enquanto a usa, você tem desvantagem em ataques contra demônios e em testes de resistência contra as magias e habilidades especiais deles.",
    rolls: [{ id: "r1", label: "Garras", expr: "1d8+1" }],
  },
  {
    id: "algemas-dimensionais", name: "Algemas Dimensionais", srdName: "Dimensional Shackles",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com uma ação, prenda as algemas numa criatura incapacitada; elas se ajustam a criaturas de Pequena a Grande. Além de servirem como algemas comuns, impedem quem está preso de usar qualquer forma de movimento extradimensional, como teletransporte ou viagem a outro plano de existência, mas não de atravessar um portal interdimensional. Você e quem você designar ao prendê-las podem tirá-las com uma ação. A cada 30 dias, a criatura presa pode fazer um teste de Força (Atletismo) CD 30; se passar, se solta e destrói as algemas.",
  },
  {
    id: "cota-de-escamas-de-dragao", name: "Cota de Escamas de Dragão", srdName: "Dragon Scale Mail",
    category: "Armadura", rarity: "muito raro", attunement: true,
    description: "Brunea feita com as escamas de um tipo de dragão, às vezes dadas pelo próprio dragão, às vezes tiradas de um morto. Enquanto você a veste: +1 na CA; vantagem em testes de resistência contra a Presença Aterradora e as armas de sopro de dragões; resistência a um tipo de dano conforme o dragão. Negro ou cobre: ácido. Azul ou bronze: elétrico. Latão, ouro ou vermelho: fogo. Verde: veneno. Prata ou branco: frio. Com uma ação, você concentra os sentidos e descobre a distância e a direção do dragão do mesmo tipo mais próximo a até 45 km; essa ação só volta no próximo amanhecer.",
  },
  {
    id: "mata-dragoes", name: "Mata-Dragões", srdName: "Dragon Slayer",
    category: "Arma", rarity: "raro", attunement: false,
    description: "Qualquer espada. Você tem +1 nas jogadas de ataque e de dano com esta arma mágica. Quando você acerta um dragão com ela, ele sofre 3d6 de dano extra do tipo da arma. Aqui, \"dragão\" é qualquer criatura do tipo dragão, inclusive tartarugas-dragão e serpes.",
    rolls: [{ id: "r1", label: "Dano extra (dragão)", expr: "3d6" }],
  },
  {
    id: "po-do-desaparecimento", name: "Pó do Desaparecimento", srdName: "Dust of Disappearance",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Pacotinho com um pó parecido com areia muito fina, suficiente para um uso. Com uma ação, jogue o pó para o alto: você e cada criatura e objeto a até 3 m ficam invisíveis por 2d4 minutos (a mesma duração para todos) e o pó se consome. Uma criatura afetada que atacar ou conjurar uma magia deixa de estar invisível.",
    rolls: [{ id: "r1", label: "Duração (minutos)", expr: "2d4" }],
  },
  {
    id: "po-da-secura", name: "Pó da Secura", srdName: "Dust of Dryness",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Pacotinho com 1d6 + 4 pitadas de pó. Com uma ação, salpique uma pitada sobre água: um cubo de água de 4,5 m de lado vira uma bolinha do tamanho de uma bola de gude, de peso desprezível, que flutua ou fica perto de onde o pó caiu. Com uma ação, alguém pode esmagar a bolinha numa superfície dura para liberar a água, o que acaba com a magia dela. Um elemental feito principalmente de água atingido por uma pitada faz um teste de resistência de Constituição CD 13 e sofre 10d6 de dano necrótico se falhar, ou metade se passar.",
    rolls: [{ id: "r1", label: "Pitadas", expr: "1d6+4" }, { id: "r2", label: "Dano (elemental da água)", expr: "10d6" }],
  },
  {
    id: "po-de-espirro-e-sufocacao", name: "Pó de Espirro e Sufocação", srdName: "Dust of Sneezing and Choking",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Pó parecido com areia fina, num recipiente pequeno; parece Pó do Desaparecimento, e até Identificar diz que é. Dá para um uso. Com uma ação, jogue um punhado para o alto: você e cada criatura que respira a até 9 m fazem um teste de resistência de Constituição CD 15 ou não conseguem respirar e espirram sem parar, ficando incapacitadas e sufocando. Enquanto consciente, a criatura repete o teste no fim de cada turno dela e se livra se passar. Restauração Menor também encerra o efeito.",
  },
  {
    id: "placas-anas", name: "Placas Anãs", srdName: "Dwarven Plate",
    category: "Armadura", rarity: "muito raro", attunement: false,
    description: "Armadura de placas. Enquanto você a veste, ganha +2 na CA. Se um efeito mover você contra a sua vontade pelo chão, você pode usar sua reação para reduzir a distância em até 3 m.",
  },
  {
    id: "arremessador-anao", name: "Arremessador Anão", srdName: "Dwarven Thrower",
    category: "Arma", rarity: "muito raro", attunement: true, attunementNote: "por um anão",
    description: "Martelo de guerra. Você tem +3 nas jogadas de ataque e de dano com esta arma mágica. Ela tem a propriedade arremesso, com distância normal de 6 m e longa de 18 m. Ao acertar um ataque à distância com ela, causa 1d8 de dano extra, ou 2d8 se o alvo for um gigante. Logo depois do ataque, o martelo volta voando para a sua mão.",
    rolls: [{ id: "r1", label: "Dano extra", expr: "1d8" }, { id: "r2", label: "Dano extra (gigante)", expr: "2d8" }],
  },
  {
    id: "aljava-eficiente", name: "Aljava Eficiente", srdName: "Efficient Quiver",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Cada um dos três compartimentos da aljava leva a um espaço extradimensional, e ela nunca pesa mais que 1 kg. O mais curto guarda até sessenta flechas, virotes ou objetos parecidos; o médio, até dezoito azagaias ou parecidos; o mais longo, até seis objetos compridos, como arcos, bordões ou lanças. Você saca qualquer coisa dela como de uma aljava ou bainha comum.",
  },
  {
    id: "garrafa-do-efreeti", name: "Garrafa do Efreeti", srdName: "Efreeti Bottle",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Garrafa de latão pintada, de 0,5 kg. Com uma ação, tire a tampa: sai uma fumaça espessa e, no fim do seu turno, ela some num clarão de fogo inofensivo e um efreeti aparece num espaço livre a até 9 m. Na primeira abertura, o Mestre rola d100. 01-10: o efreeti ataca você; depois de 5 rodadas de luta ele some e a garrafa perde a magia. 11-90: ele obedece você por 1 hora e volta para a garrafa, presa por uma tampa nova que não sai por 24 horas; o mesmo acontece nas duas aberturas seguintes, e na quarta ele foge, some e a garrafa perde a magia. 91-100: ele conjura Desejo três vezes para você e some ao realizar o último ou depois de 1 hora; a garrafa perde a magia.",
    rolls: [{ id: "r1", label: "Primeira abertura", expr: "1d100" }],
  },
  {
    id: "gema-elemental", name: "Gema Elemental", srdName: "Elemental Gem",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "A gema guarda uma centelha de energia elemental. Com uma ação, quebre a gema para invocar um elemental, como se conjurasse Conjurar Elemental; a gema perde a magia. O elemental depende da pedra: safira azul, do ar; diamante amarelo, da terra; coríndon vermelho, do fogo; esmeralda, da água.",
  },
  {
    id: "cota-elfica", name: "Cota Élfica", srdName: "Elven Chain",
    category: "Armadura", rarity: "raro", attunement: false,
    description: "Camisão de malha. Enquanto você o veste, ganha +1 na CA e é considerado proficiente com ele mesmo sem proficiência em armadura média.",
  },
  {
    id: "garrafa-da-fumaca-eterna", name: "Garrafa da Fumaça Eterna", srdName: "Eversmoking Bottle",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Garrafa de latão de 0,5 kg com tampa de chumbo, de onde vaza fumaça. Com uma ação, tire a tampa: uma nuvem espessa se espalha num raio de 18 m, área de escuridão densa. A cada minuto que a garrafa fica aberta dentro da nuvem, o raio cresce 3 m, até 36 m. A nuvem dura enquanto a garrafa estiver aberta; fechá-la exige uma ação e a palavra de comando, e a nuvem se desfaz 10 minutos depois. Vento moderado (18 a 32 km/h) dispersa a fumaça em 1 minuto, e vento forte (33 km/h ou mais), em 1 rodada.",
  },
  {
    id: "olhos-do-encanto", name: "Olhos do Encanto", srdName: "Eyes of Charming",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Lentes de cristal que se encaixam sobre os olhos. Têm 3 cargas e recuperam todas ao amanhecer. Usando-as, gaste 1 carga e uma ação para conjurar Enfeitiçar Pessoas (CD 13) num humanoide a até 9 m, desde que vocês dois se vejam.",
  },
  {
    id: "olhos-da-visao-minuciosa", name: "Olhos da Visão Minuciosa", srdName: "Eyes of Minute Seeing",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Lentes de cristal que se encaixam sobre os olhos. Com elas, você enxerga muito melhor que o normal até 30 cm de distância e tem vantagem em testes de Inteligência (Investigação) que dependam da visão para vasculhar uma área ou examinar um objeto nesse alcance.",
  },
  {
    id: "olhos-da-aguia", name: "Olhos da Águia", srdName: "Eyes of the Eagle",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Lentes de cristal que se encaixam sobre os olhos. Com elas, você tem vantagem em testes de Sabedoria (Percepção) que dependam da visão. Com boa visibilidade, distingue detalhes de criaturas e objetos de apenas 60 cm, mesmo muito distantes.",
  },
  {
    id: "talisma-de-pena", name: "Talismã de Pena", srdName: "Feather Token",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Objetinho em forma de pena, de uso único. O Mestre escolhe o tipo ou sorteia no d100. 01-20 Âncora: com uma ação, toque um barco ou navio; por 24 horas nada o move; tocar de novo encerra, e então o talismã some. 21-35 Pássaro: com uma ação, jogue o talismã 1,5 m para o alto e ele vira uma ave enorme e colorida com as estatísticas de um roca, que obedece ordens simples e não ataca. Leva 250 kg na velocidade máxima (25 km/h, até 230 km por dia, com 1 hora de descanso a cada 3 de voo) ou 500 kg na metade disso; some ao voar a distância máxima do dia ou chegar a 0 PV, ou com uma ação sua. 36-50 Leque: num barco ou navio, com uma ação, jogue o talismã até 3 m para o alto; surge um leque gigante que enche as velas de um navio e aumenta a velocidade dele em 8 km/h por 8 horas; dispensa-se com uma ação. 51-65 Barco-cisne: com uma ação, toque uma massa de água de pelo menos 18 m de diâmetro; surge um barco em forma de cisne de 15 m por 6 m, que anda sozinho a 9,5 km/h; a bordo, com uma ação, você manda andar ou virar até 90°. Leva trinta e duas criaturas Médias ou menores (uma Grande conta como quatro, uma Enorme como nove) e dura 24 horas; dispensa-se com uma ação. 66-90 Árvore: ao ar livre, com uma ação, toque um espaço vazio do chão; nasce um carvalho comum de 18 m de altura, tronco de 1,5 m de diâmetro e copa de 6 m de raio. 91-100 Chicote: com uma ação, jogue o talismã num ponto a até 3 m; surge um chicote flutuante. Com uma ação bônus, faça um ataque mágico corpo a corpo, bônus +9, contra uma criatura a até 3 m dele: acerto causa 1d6 + 5 de dano de força. Como ação bônus no seu turno, mova o chicote até 6 m e repita o ataque. Some após 1 hora, quando você o dispensar com uma ação ou quando ficar incapacitado ou morrer.",
    rolls: [{ id: "r1", label: "Tipo", expr: "1d100" }, { id: "r2", label: "Chicote: ataque", expr: "1d20+9" }, { id: "r3", label: "Chicote: dano", expr: "1d6+5" }],
  },
  {
    id: "estatueta-de-poder-maravilhoso", name: "Estatueta de Poder Maravilhoso", srdName: "Figurine of Wondrous Power",
    category: "Item maravilhoso", rarity: "varia", attunement: false,
    rarities: ["incomum", "raro", "muito raro"],
    description: "Estatueta de animal de bolso. Com uma ação e a palavra de comando, jogue-a num ponto do chão a até 18 m: ela vira uma criatura viva, se houver espaço livre. A criatura é amistosa com você e seus companheiros, entende seus idiomas e obedece ordens faladas; sem ordens, só se defende. Volta a ser estatueta no fim da duração, a 0 PV ou se você a tocar e repetir a palavra (uma ação); depois, só funciona após o intervalo. Grifo de bronze (rara): grifo, até 6 h; 5 dias. Mosca de ébano (rara): mosca gigante montável, até 12 h (CA 11, 19 PV (3d10 + 3), deslocamento 9 m, voo 18 m, For 14, Des 13, Con 13, Int 2, Sab 10, Car 3, visão no escuro 18 m); 2 dias. Leões de ouro (raros), em par: cada um vira leão por até 1 h; 7 dias. Bodes de marfim (raros), trio: o de viagem vira bode Grande com estatísticas de cavalo de montaria, tem 24 cargas e gasta 1 por hora ou fração; sem cargas, só volta após 7 dias, recarregado; o de labuta vira bode gigante por até 3 h; 30 dias; o do terror vira bode gigante por até 3 h que não ataca, mas os chifres viram uma lança de montaria +1 e uma espada longa +2 (uma ação cada) e, montado, ele emana aura de 9 m: inimigos que começam o turno nela fazem um teste de resistência de Sabedoria CD 15 ou ficam amedrontados por 1 minuto (repetem no fim de cada turno; quem passa fica imune por 24 h); 15 dias. Elefante de mármore (raro): elefante, até 24 h; 7 dias. Corcel de obsidiana (muito raro): pesadelo, até 24 h, que só luta para se defender; 5 dias; se você for de tendência boa, há 10% de chance por uso de ele ignorar ordens, e montá-lo assim leva vocês dois ao Hades. Cão de ônix (raro): mastim, até 6 h, com Int 8, fala Comum e visão no escuro de 18 m que vê o invisível; 7 dias. Coruja de serpentina (rara): coruja gigante, até 8 h, telepática com você no mesmo plano; 2 dias. Corvo de prata (incomum): corvo, até 12 h, e você conjura Mensageiro Animal nele à vontade; 2 dias.",
  },
  {
    id: "lingua-de-fogo", name: "Língua de Fogo", srdName: "Flame Tongue",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Qualquer espada. Com uma ação bônus, diga a palavra de comando e a lâmina se incendeia, dando luz plena num raio de 12 m e penumbra por mais 12 m. Acesa, a espada causa 2d6 de dano de fogo extra a cada alvo que acerta. As chamas duram até você repetir a palavra com uma ação bônus ou até largar ou embainhar a espada.",
    rolls: [{ id: "r1", label: "Dano extra (fogo)", expr: "2d6" }],
  },
  {
    id: "barco-dobravel", name: "Barco Dobrável", srdName: "Folding Boat",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Caixa de madeira de 30 × 15 × 15 cm, de 2 kg, que flutua e pode guardar coisas. Tem três palavras de comando, cada uma dita com uma ação. A primeira a desdobra num bote de 3 m de comprimento, 1,2 m de largura e 60 cm de fundo, com um par de remos, âncora, mastro e vela latina, para quatro criaturas Médias com conforto. A segunda a transforma num navio de 7,2 m de comprimento, 2,4 m de largura e 1,8 m de fundo, com convés, bancos de remo, cinco pares de remos, leme, âncora, cabine e mastro com vela quadrada, para quinze criaturas Médias. Como embarcação, pesa o normal para o tamanho e mantém o que estava na caixa. A terceira dobra tudo de volta, desde que não haja ninguém a bordo; o que não couber na caixa fica de fora, e o que couber vai para dentro.",
  },
  {
    id: "marca-gelida", name: "Marca Gélida", srdName: "Frost Brand",
    category: "Arma", rarity: "muito raro", attunement: true,
    description: "Qualquer espada. Ao acertar um ataque com ela, o alvo sofre 1d6 de dano de frio extra. Enquanto a segura, você tem resistência a dano de fogo. Em temperaturas congelantes, a lâmina dá luz plena num raio de 3 m e penumbra por mais 3 m. Ao sacá-la, você pode apagar todas as chamas não mágicas a até 9 m, no máximo uma vez por hora.",
    rolls: [{ id: "r1", label: "Dano extra (frio)", expr: "1d6" }],
  },
  {
    id: "manoplas-de-forca-de-ogro", name: "Manoplas de Força de Ogro", srdName: "Gauntlets of Ogre Power",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa as manoplas, seu valor de Força passa a ser 19. Não têm efeito se sua Força já for 19 ou mais.",
  },
  {
    id: "gema-do-brilho", name: "Gema do Brilho", srdName: "Gem of Brightness",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Prisma com 50 cargas. Segurando-o, use uma ação e diga uma de três palavras de comando. A primeira faz a gema dar luz plena num raio de 9 m e penumbra por mais 9 m, sem gastar carga, até você repetir a palavra com uma ação bônus ou usar outra função. A segunda gasta 1 carga e dispara um raio de luz numa criatura que você veja a até 18 m, que faz um teste de resistência de Constituição CD 15 ou fica cega por 1 minuto, repetindo o teste no fim de cada turno dela. A terceira gasta 5 cargas e solta um clarão num cone de 9 m: cada criatura no cone faz o mesmo teste do raio. Sem cargas, vira uma joia comum de 50 po.",
  },
  {
    id: "gema-da-visao", name: "Gema da Visão", srdName: "Gem of Seeing",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Tem 3 cargas e recupera 1d3 cargas gastas todo amanhecer. Com uma ação, diga a palavra de comando e gaste 1 carga: pelos próximos 10 minutos, olhando através da gema, você tem visão verdadeira até 36 m.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "mata-gigantes", name: "Mata-Gigantes", srdName: "Giant Slayer",
    category: "Arma", rarity: "raro", attunement: false,
    description: "Qualquer machado ou espada. Você tem +1 nas jogadas de ataque e de dano com esta arma mágica. Quando você acerta um gigante com ela, ele sofre 2d6 de dano extra do tipo da arma e faz um teste de resistência de Força CD 15 ou cai. Aqui, \"gigante\" é qualquer criatura do tipo gigante, inclusive ettins e trolls.",
    rolls: [{ id: "r1", label: "Dano extra (gigante)", expr: "2d6" }],
  },
  {
    id: "couro-batido-encantado", name: "Couro Batido Encantado", srdName: "Glamoured Studded Leather",
    category: "Armadura", rarity: "raro", attunement: false,
    description: "Enquanto você veste a armadura, ganha +1 na CA. Com uma ação bônus e a palavra de comando, ela assume a aparência de roupas comuns ou de outra armadura, com cor, estilo e acessórios que você decidir, mas mantém o volume e o peso normais. A aparência dura até você usar a propriedade de novo ou tirar a armadura.",
  },
  {
    id: "luvas-apanha-projeteis", name: "Luvas Apanha-Projéteis", srdName: "Gloves of Missile Snaring",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "As luvas parecem se fundir às suas mãos. Quando um ataque à distância com arma acerta você, você pode usar sua reação para reduzir o dano em 1d10 + seu modificador de Destreza, se tiver uma mão livre. Se reduzir o dano a 0, pode apanhar o projétil, caso ele caiba nessa mão.",
    rolls: [{ id: "r1", label: "Redução de dano", expr: "1d10" }],
  },
  {
    id: "luvas-de-natacao-e-escalada", name: "Luvas de Natação e Escalada", srdName: "Gloves of Swimming and Climbing",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa as luvas, escalar e nadar não custam movimento extra, e você ganha +5 em testes de Força (Atletismo) para escalar ou nadar.",
  },
  {
    id: "oculos-noturnos", name: "Óculos Noturnos", srdName: "Goggles of Night",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Com estas lentes escuras, você tem visão no escuro de 18 m. Se já tiver visão no escuro, o alcance aumenta em 18 m.",
  },
  {
    id: "martelo-dos-trovoes", name: "Martelo dos Trovões", srdName: "Hammer of Thunderbolts",
    category: "Arma", rarity: "lendário", attunement: false,
    description: "Malho. Você tem +1 nas jogadas de ataque e de dano com esta arma mágica. Ruína dos gigantes (requer sintonização): para se sintonizar, você precisa estar usando um Cinto de Força de Gigante (qualquer) e Manoplas de Força de Ogro; tirar um deles encerra a sintonização. Sintonizado e segurando o martelo, sua Força aumenta em 4 e pode passar de 20, até 30. Quando você tira 20 numa jogada de ataque com ele contra um gigante, o gigante faz um teste de resistência de Constituição CD 17 ou morre. O martelo tem 5 cargas e recupera 1d4 + 1 todo amanhecer. Sintonizado, gaste 1 carga para arremessá-lo num ataque à distância com arma, como se tivesse arremesso (6/18 m). Se acertar, ele solta um trovão ouvido a até 90 m: o alvo e cada criatura a até 9 m dele fazem um teste de resistência de Constituição CD 17 ou ficam atordoados até o fim do seu próximo turno.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d4+1" }],
  },
  {
    id: "mochila-pratica", name: "Mochila Prática", srdName: "Handy Haversack",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Mochila com um bolso central e dois laterais, cada um com espaço extradimensional. Cada lateral guarda até 10 kg, sem passar de cerca de 0,05 m³; o central, até 40 kg ou cerca de 0,2 m³. Pesa sempre 2,5 kg. Pôr algo nela segue as regras normais de interagir com objetos; tirar um item exige uma ação, e o item procurado está sempre por cima, por magia. Sobrecarregada, furada ou rasgada por algo afiado, ela se rompe e é destruída, e o conteúdo se perde para sempre (um artefato sempre reaparece em algum lugar). Virada do avesso, derrama tudo intacto e precisa ser desvirada antes de voltar a funcionar. Uma criatura que respira aguenta lá dentro até 10 minutos, depois começa a sufocar. Pôr a mochila dentro de um espaço extradimensional (Bolsa de Contenção, Buraco Portátil ou parecido) destrói os dois itens e abre um portal de mão única para o Plano Astral: cada criatura a até 3 m é sugada para um ponto aleatório de lá e o portal se fecha para sempre.",
  },
  {
    id: "chapeu-do-disfarce", name: "Chapéu do Disfarce", srdName: "Hat of Disguise",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa o chapéu, você pode usar uma ação para conjurar Disfarçar-se com ele, à vontade. A magia acaba se você tirar o chapéu.",
  },
  {
    id: "tiara-do-intelecto", name: "Tiara do Intelecto", srdName: "Headband of Intellect",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa a tiara, seu valor de Inteligência passa a ser 19. Não tem efeito se sua Inteligência já for 19 ou mais.",
  },
  {
    id: "elmo-do-brilho", name: "Elmo do Brilho", srdName: "Helm of Brilliance",
    category: "Item maravilhoso", rarity: "muito raro", attunement: true,
    description: "Elmo cravejado com 1d10 diamantes, 2d10 rubis, 3d10 opalas de fogo e 4d10 opalas. Uma gema arrancada vira pó; sem gemas, o elmo perde a magia. Enquanto o usa: com uma ação, conjure (CD 18) Luz do Dia (opala), Bola de Fogo (opala de fogo), Spray Prismático (diamante) ou Muralha de Fogo (rubi), gastando uma gema do tipo como componente, que some do elmo. Com pelo menos um diamante, o elmo dá penumbra num raio de 9 m quando há um morto-vivo nessa área, e todo morto-vivo que começa o turno ali sofre 1d6 de dano radiante. Com pelo menos um rubi, você tem resistência a dano de fogo. Com pelo menos uma opala de fogo, com uma ação e a palavra de comando, uma arma que você segura pega fogo (luz plena em 3 m e penumbra por mais 3 m, inofensiva para você e a arma) e causa 1d6 de dano de fogo extra ao acertar, até você repetir a palavra com uma ação bônus ou largar ou guardar a arma. Se você sofrer dano de fogo por falhar num teste de resistência contra magia, role d20: no 1, as gemas restantes disparam raios e cada criatura a até 18 m, menos você, faz um teste de resistência de Destreza CD 17 ou sofre dano radiante igual ao número de gemas no elmo; então o elmo e as gemas se destroem.",
    rolls: [{ id: "r1", label: "Morto-vivo na luz", expr: "1d6" }, { id: "r2", label: "Arma flamejante", expr: "1d6" }, { id: "r3", label: "Teste após dano de fogo", expr: "1d20" }],
  },
  {
    id: "elmo-da-compreensao-de-idiomas", name: "Elmo da Compreensão de Idiomas", srdName: "Helm of Comprehending Languages",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Enquanto usa o elmo, você pode usar uma ação para conjurar Compreender Idiomas com ele, à vontade.",
  },
  {
    id: "elmo-da-telepatia", name: "Elmo da Telepatia", srdName: "Helm of Telepathy",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa o elmo, com uma ação você conjura Detectar Pensamentos (CD 13) com ele. Enquanto mantiver a concentração, pode usar uma ação bônus para mandar uma mensagem telepática a uma criatura em que esteja focado, e ela pode responder com uma ação bônus enquanto o foco durar. Focado numa criatura, com uma ação, você conjura Sugestão (CD 13) nela com o elmo, uma vez até o próximo amanhecer.",
  },
  {
    id: "elmo-do-teletransporte", name: "Elmo do Teletransporte", srdName: "Helm of Teleportation",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Tem 3 cargas e recupera 1d3 cargas gastas todo amanhecer. Enquanto usa o elmo, use uma ação e gaste 1 carga para conjurar Teletransporte com ele.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "vingadora-sagrada", name: "Vingadora Sagrada", srdName: "Holy Avenger",
    category: "Arma", rarity: "lendário", attunement: true, attunementNote: "por um paladino",
    description: "Qualquer espada. Você tem +3 nas jogadas de ataque e de dano com esta arma mágica. Quando você acerta um corruptor ou morto-vivo com ela, ele sofre 2d10 de dano radiante extra. Com a espada sacada na mão, você emana uma aura de 3 m de raio: você e as criaturas amigas na aura têm vantagem em testes de resistência contra magias e outros efeitos mágicos. Com 17 ou mais níveis de paladino, o raio passa a 9 m.",
    rolls: [{ id: "r1", label: "Dano extra (radiante)", expr: "2d10" }],
  },
  {
    id: "trompa-da-destruicao", name: "Trompa da Destruição", srdName: "Horn of Blasting",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com uma ação, diga a palavra de comando e sopre a trompa: um estrondo num cone de 9 m, ouvido a 180 m. Cada criatura no cone faz um teste de resistência de Constituição CD 15: se falhar, sofre 5d6 de dano trovejante e fica surda por 1 minuto; se passar, sofre metade e não fica surda. Criaturas e objetos de vidro ou cristal têm desvantagem no teste e sofrem 10d6 de dano trovejante no lugar de 5d6. Cada uso tem 20% de chance de a trompa explodir, causando 10d6 de dano de fogo em quem sopra e se destruindo.",
    rolls: [{ id: "r1", label: "Dano (trovejante)", expr: "5d6" }, { id: "r2", label: "Dano (vidro ou cristal)", expr: "10d6" }, { id: "r3", label: "Chance de explodir (1-20)", expr: "1d100" }, { id: "r4", label: "Explosão (fogo)", expr: "10d6" }],
  },
  {
    id: "trompa-de-valhala", name: "Trompa de Valhala", srdName: "Horn of Valhalla",
    category: "Item maravilhoso", rarity: "varia", attunement: false,
    rarities: ["raro", "muito raro", "lendário"],
    description: "Com uma ação, sopre a trompa: espíritos guerreiros de Valhala surgem a até 18 m, com as estatísticas de um berserker, e voltam para lá após 1 hora ou ao chegar a 0 PV. Depois de usada, só funciona de novo após 7 dias. São quatro tipos, de metais diferentes; o Mestre escolhe ou sorteia no d100. 01-40 prata (rara): 2d4 + 2 berserkers, sem requisito. 41-75 latão (rara): 3d4 + 3, exige proficiência com todas as armas simples. 76-90 bronze (muito rara): 4d4 + 4, exige proficiência com todas as armaduras médias. 91-00 ferro (lendária): 5d4 + 5, exige proficiência com todas as armas marciais. Sem cumprir o requisito, os berserkers atacam você; cumprindo, são amistosos com você e seus companheiros e seguem suas ordens.",
    rolls: [{ id: "r1", label: "Tipo", expr: "1d100" }, { id: "r2", label: "Berserkers (prata)", expr: "2d4+2" }, { id: "r3", label: "Berserkers (latão)", expr: "3d4+3" }, { id: "r4", label: "Berserkers (bronze)", expr: "4d4+4" }, { id: "r5", label: "Berserkers (ferro)", expr: "5d4+5" }],
  },
  {
    id: "ferraduras-da-velocidade", name: "Ferraduras da Velocidade", srdName: "Horseshoes of Speed",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Jogo de quatro ferraduras de ferro. Com as quatro presas aos cascos de um cavalo ou criatura parecida, o deslocamento de caminhada dela aumenta em 9 m.",
  },
  {
    id: "ferraduras-do-zefiro", name: "Ferraduras do Zéfiro", srdName: "Horseshoes of a Zephyr",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Jogo de quatro ferraduras de ferro. Com as quatro presas aos cascos de um cavalo ou criatura parecida, ela se move normalmente flutuando 10 cm acima do chão: atravessa ou para sobre superfícies não sólidas ou instáveis, como água ou lava, não deixa rastros e ignora terreno difícil. Também anda em velocidade normal por até 12 horas por dia sem sofrer exaustão de marcha forçada.",
  },
  {
    id: "bastao-imovel", name: "Bastão Imóvel", srdName: "Immovable Rod",
    category: "Bastão", rarity: "incomum", attunement: false,
    description: "Barra de ferro achatada com um botão numa ponta. Com uma ação, aperte o botão e o bastão fica preso no lugar por magia, mesmo desafiando a gravidade, até você ou outra criatura apertar de novo com uma ação. Aguenta até 4.000 kg; mais peso o desativa e ele cai. Com uma ação, uma criatura pode fazer um teste de Força CD 30 para mover o bastão fixo até 3 m.",
  },
  {
    id: "fortaleza-instantanea", name: "Fortaleza Instantânea", srdName: "Instant Fortress",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com uma ação, ponha este cubo de metal de 2,5 cm no chão e diga a palavra de comando: ele cresce depressa até virar uma fortaleza, que fica até você usar uma ação e a palavra que a desfaz (só funciona com ela vazia). É uma torre quadrada de 6 m de lado e 9 m de altura, com seteiras nos quatro lados e ameias no topo; dentro, dois andares ligados por uma escada de mão que termina num alçapão para o telhado. Tem uma portinha virada para você, que só abre por ordem sua (ação bônus) e é imune a Arrombar e magias parecidas, como a da Sineta da Abertura. Cada criatura na área onde a torre surge faz um teste de resistência de Destreza CD 15 e sofre 10d10 de dano contundente se falhar, ou metade se passar; em qualquer caso é empurrada para um espaço livre ao lado da torre. Objetos soltos na área sofrem o dano e são empurrados. A torre é de adamante e a magia impede que tombe. Telhado, porta e cada parede têm 100 PV, imunidade a dano de armas não mágicas (exceto armas de cerco) e resistência a todo outro dano. Só Desejo a conserta (conta como reproduzir magia de 8º nível ou menor): cada conjuração devolve 50 PV ao telhado, à porta ou a uma parede.",
    rolls: [{ id: "r1", label: "Dano ao surgir", expr: "10d10" }],
  },
  {
    id: "pedra-ioun", name: "Pedra Ioun", srdName: "Ioun Stone",
    category: "Item maravilhoso", rarity: "varia", attunement: true,
    rarities: ["raro", "muito raro", "lendário"],
    description: "Com uma ação, jogue a pedra para o alto: ela passa a orbitar sua cabeça a 1d3 × 30 cm e concede um benefício. Para tirá-la de você, outra criatura usa uma ação e acerta um ataque contra CA 24 ou passa num teste de Destreza (Acrobacia) CD 24; com uma ação, você a pega e guarda. A pedra tem CA 24, 10 PV e resistência a todo dano, e conta como objeto vestido. Tipos: Absorção (muito rara, elipsoide lilás-claro): com sua reação, cancela uma magia de 4º nível ou menor, de criatura que você vê, que tenha só você como alvo; queima após cancelar 20 níveis e não cancela magia de nível acima dos que restam. Absorção maior (lendária, elipsoide lilás e verde): igual, até 8º nível e 50 níveis. Agilidade (muito rara, esfera vermelho-escura): Destreza +2, máximo 20. Consciência (rara, losango azul-escuro): você não pode ser surpreendido. Fortitude (muito rara, losango rosa): Constituição +2, máximo 20. Intuição (muito rara, esfera azul incandescente): Sabedoria +2, máximo 20. Intelecto (muito rara, esfera escarlate e azul): Inteligência +2, máximo 20. Liderança (muito rara, esfera rosa e verde): Carisma +2, máximo 20. Maestria (lendária, prisma verde-claro): bônus de proficiência +1. Proteção (rara, prisma rosa-antigo): +1 na CA. Regeneração (lendária, fuso branco-pérola): recupera 15 PV ao fim de cada hora, se tiver ao menos 1 PV. Reserva (rara, prisma roxo): guarda até 3 níveis de magia (achada, 1d4 - 1, à escolha do Mestre); qualquer criatura conjura nela uma magia de 1º a 3º nível tocando-a; orbitando, você conjura as guardadas com o nível, a CD, o bônus de ataque e o atributo de quem as guardou. Força (muito rara, losango azul-claro): Força +2, máximo 20. Sustento (rara, fuso transparente): você não precisa comer nem beber.",
    rolls: [{ id: "r1", label: "Reserva achada (níveis)", expr: "1d4-1" }],
  },
  {
    id: "faixas-de-ferro-da-prisao", name: "Faixas de Ferro da Prisão", srdName: "Iron Bands of Binding",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Esfera de ferro enferrujada de 7,5 cm e 0,5 kg. Com uma ação, diga a palavra de comando e arremesse a esfera numa criatura Enorme ou menor que você veja a até 18 m; no ar, ela se abre num emaranhado de faixas de metal. Faça uma jogada de ataque à distância com bônus igual a seu modificador de Destreza mais seu bônus de proficiência. Se acertar, o alvo fica restringido até você soltá-lo repetindo a palavra com uma ação bônus. Soltar ou errar faz as faixas voltarem a ser esfera. Qualquer criatura, inclusive a presa, pode usar uma ação para tentar romper as faixas com um teste de Força CD 20: sucesso destrói o item e liberta a presa; falha faz as próximas tentativas dessa criatura falharem por 24 horas. Depois de usadas, só voltam a funcionar no próximo amanhecer.",
  },
  {
    id: "frasco-de-ferro", name: "Frasco de Ferro", srdName: "Iron Flask",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Garrafa de ferro com tampa de latão. Com uma ação, diga a palavra de comando mirando uma criatura que você veja a até 18 m: se ela for nativa de outro plano de existência, faz um teste de resistência de Sabedoria CD 17 ou fica presa no frasco (com vantagem, se já foi presa nele antes). Cabe uma criatura por vez; presa, ela não precisa respirar, comer ou beber, nem envelhece. Com uma ação, tire a tampa para soltá-la: por 1 hora ela é amistosa com você e seus companheiros e obedece suas ordens; sem ordens, ou com uma ordem que provavelmente a mataria, só se defende. Depois disso, age conforme sua natureza e tendência. Identificar revela que há alguém dentro, mas só abrindo se sabe o quê. Achado, pode já ter algo (d100): 1-50 vazio; 51-54 demônio tipo 1; 55-58 tipo 2; 59-62 tipo 3; 63-64 tipo 4; 65 tipo 5; 66 tipo 6; 67 deva; 68-69 diabo maior; 70-73 diabo menor; 74-75 djinni; 76-77 efreeti; 78-83 elemental (qualquer); 84-86 perseguidor invisível; 87-90 bruxa noturna; 91 planetar; 92-95 salamandra; 96 solar; 97-99 súcubo ou íncubo; 100 xorn.",
    rolls: [{ id: "r1", label: "Conteúdo", expr: "1d100" }],
  },
  {
    id: "azagaia-do-relampago", name: "Azagaia do Relâmpago", srdName: "Javelin of Lightning",
    category: "Arma", rarity: "incomum", attunement: false,
    description: "Arma mágica. Ao arremessá-la e dizer a palavra de comando, ela vira um raio, uma linha de 1,5 m de largura de você até um alvo a até 36 m. Cada criatura na linha, menos você e o alvo, faz um teste de resistência de Destreza CD 13 e sofre 4d6 de dano elétrico se falhar, ou metade se passar. Ao chegar ao alvo, o raio volta a ser azagaia: faça um ataque à distância com arma; se acertar, o alvo sofre o dano da azagaia mais 4d6 de dano elétrico. A propriedade só volta no próximo amanhecer; enquanto isso, ela segue sendo uma arma mágica.",
    rolls: [{ id: "r1", label: "Dano (linha e alvo)", expr: "4d6" }],
  },
  {
    id: "lanterna-reveladora", name: "Lanterna Reveladora", srdName: "Lantern of Revealing",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Acesa, esta lanterna coberta queima por 6 horas com meio litro de óleo e dá luz plena num raio de 9 m e penumbra por mais 9 m. Criaturas e objetos invisíveis ficam visíveis enquanto estiverem na luz plena dela. Com uma ação, abaixe a cobertura para reduzir a luz a penumbra num raio de 1,5 m.",
  },
  {
    id: "lamina-da-sorte", name: "Lâmina da Sorte", srdName: "Luck Blade",
    category: "Arma", rarity: "lendário", attunement: true,
    description: "Qualquer espada. Você tem +1 nas jogadas de ataque e de dano com esta arma mágica e, com ela consigo, +1 nos testes de resistência. Sorte: com a espada consigo, sem gastar ação, repita uma jogada de ataque, teste de atributo ou teste de resistência de que não gostou; fique com a segunda. Volta no próximo amanhecer. Desejo: a espada tem 1d4 - 1 cargas; segurando-a, use uma ação e gaste 1 carga para conjurar Desejo com ela. Volta no próximo amanhecer; sem cargas, a espada perde essa propriedade.",
    rolls: [{ id: "r1", label: "Cargas de Desejo", expr: "1d4-1" }],
  },
  {
    id: "maca-da-ruptura", name: "Maça da Ruptura", srdName: "Mace of Disruption",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Quando você acerta um corruptor ou morto-vivo com esta arma mágica, ele sofre 2d6 de dano radiante extra. Se ficar com 25 PV ou menos depois desse dano, faz um teste de resistência de Sabedoria CD 15 ou é destruído; se passar, fica amedrontado por você até o fim do seu próximo turno. Enquanto você a segura, ela dá luz plena num raio de 6 m e penumbra por mais 6 m.",
    rolls: [{ id: "r1", label: "Dano extra (radiante)", expr: "2d6" }],
  },
  {
    id: "maca-do-impacto", name: "Maça do Impacto", srdName: "Mace of Smiting",
    category: "Arma", rarity: "raro", attunement: false,
    description: "Você tem +1 nas jogadas de ataque e de dano com esta arma mágica, ou +3 contra constructos. Quando tira 20 numa jogada de ataque com ela, o alvo sofre 2d6 de dano contundente extra, ou 4d6 se for um constructo; um constructo com 25 PV ou menos depois desse dano é destruído.",
    rolls: [{ id: "r1", label: "Extra no 20", expr: "2d6" }, { id: "r2", label: "Extra no 20 (constructo)", expr: "4d6" }],
  },
  {
    id: "maca-do-terror", name: "Maça do Terror", srdName: "Mace of Terror",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Arma mágica com 3 cargas; recupera 1d3 cargas gastas todo amanhecer. Segurando-a, use uma ação e gaste 1 carga para soltar uma onda de terror: cada criatura à sua escolha num raio de 9 m faz um teste de resistência de Sabedoria CD 15 ou fica amedrontada por você por 1 minuto. Assim amedrontada, ela gasta os turnos tentando se afastar ao máximo de você, não entra de propósito num espaço a até 9 m de você e não pode usar reações; como ação, só pode Disparar ou tentar escapar do que a impede de se mover, ou Esquivar se não tiver para onde ir. Repete o teste no fim de cada turno dela e se livra se passar.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "manto-de-resistencia-a-magia", name: "Manto de Resistência à Magia", srdName: "Mantle of Spell Resistance",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Vestindo este manto, você rola com vantagem os testes de resistência contra magias.",
  },
  {
    id: "manual-da-saude-corporal", name: "Manual da Saúde Corporal", srdName: "Manual of Bodily Health",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Livro de dicas de saúde e dieta, com palavras carregadas de magia. Se você passar 48 horas, em no máximo 6 dias, estudando o conteúdo e seguindo as orientações, sua Constituição aumenta em 2, e o máximo desse atributo também. Depois o manual perde a magia, que só volta em um século.",
  },
  {
    id: "manual-do-exercicio-proveitoso", name: "Manual do Exercício Proveitoso", srdName: "Manual of Gainful Exercise",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Livro de exercícios físicos, com palavras carregadas de magia. Se você passar 48 horas, em no máximo 6 dias, estudando o conteúdo e seguindo as orientações, sua Força aumenta em 2, e o máximo desse atributo também. Depois o manual perde a magia, que só volta em um século.",
  },
  {
    id: "manual-dos-golens", name: "Manual dos Golens", srdName: "Manual of Golems",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Tomo com o conhecimento e os encantamentos para criar um tipo de golem, escolhido pelo Mestre ou sorteado no d20: 1-5 barro (30 dias, 65.000 po); 6-17 carne (60 dias, 50.000 po); 18 ferro (120 dias, 100.000 po); 19-20 pedra (90 dias, 80.000 po). Para decifrá-lo, você precisa ser conjurador com pelo menos dois espaços de magia de 5º nível; quem não pode usar o manual e tenta ler sofre 6d6 de dano psíquico. Para criar o golem, trabalhe sem interrupção pelo tempo indicado, com o manual à mão e descansando no máximo 8 horas por dia, e pague o custo em materiais. Ao terminar, o livro se consome em chamas sobrenaturais; espalhar as cinzas sobre o golem o anima, e ele fica sob seu controle, entendendo e obedecendo suas ordens faladas.",
    rolls: [{ id: "r1", label: "Tipo de golem", expr: "1d20" }, { id: "r2", label: "Dano (quem não pode ler)", expr: "6d6" }],
  },
  {
    id: "manual-da-agilidade", name: "Manual da Agilidade", srdName: "Manual of Quickness of Action",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Livro de exercícios de coordenação e equilíbrio, com palavras carregadas de magia. Se você passar 48 horas, em no máximo 6 dias, estudando o conteúdo e seguindo as orientações, sua Destreza aumenta em 2, e o máximo desse atributo também. Depois o manual perde a magia, que só volta em um século.",
  },
  {
    id: "pigmentos-maravilhosos", name: "Pigmentos Maravilhosos", srdName: "Marvelous Pigments",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Costumam vir em 1d4 potes numa caixa de madeira fina com um pincel (0,5 kg no total). Com eles, você cria objetos tridimensionais pintando em duas dimensões: a tinta sai do pincel formando o objeto enquanto você se concentra na imagem. Cada pote cobre cerca de 90 m² de superfície e cria objetos inanimados ou elementos de terreno (porta, fosso, flores, árvores, celas, salas, armas) de até cerca de 280 m³; cobrir 9 m² leva 10 minutos. Terminada a pintura, o objeto vira real e não mágico: uma porta pintada na parede abre para o que houver atrás; um fosso pintado no chão é um fosso de verdade, e a profundidade conta no total de área. Nada criado pode valer mais de 25 po; um objeto mais valioso (diamante, ouro) parece autêntico, mas um exame atento mostra que é de pasta, osso ou outro material sem valor. Energia pintada, como fogo ou raio, aparece e se dissipa assim que a pintura acaba, sem causar dano.",
    rolls: [{ id: "r1", label: "Potes", expr: "1d4" }],
  },
  {
    id: "medalhao-dos-pensamentos", name: "Medalhão dos Pensamentos", srdName: "Medallion of Thoughts",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Tem 3 cargas e recupera 1d3 cargas gastas todo amanhecer. Enquanto o usa, gaste 1 carga e uma ação para conjurar Detectar Pensamentos (CD 13) com ele.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "espelho-aprisionador", name: "Espelho Aprisionador", srdName: "Mirror of Life Trapping",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Espelho de 1,2 m de altura e 25 kg; visto de lado, mostra imagens tênues de criaturas. Tem CA 11, 10 PV e vulnerabilidade a dano contundente; a 0 PV se estilhaça. Pendurado numa superfície vertical e com você a até 1,5 m, uma ação e a palavra de comando o ativam até você repetir a palavra com outra ação. Toda criatura, menos você, que vir o próprio reflexo no espelho ativo a até 9 m faz um teste de resistência de Carisma CD 15 ou fica presa, com o que veste e carrega, numa das doze celas extradimensionais (com vantagem se conhecer a natureza do espelho; constructos passam sempre). Cada cela é uma extensão infinita de névoa densa, com visibilidade de 3 m; lá ninguém envelhece nem precisa comer, beber ou dormir, e só se sai com magia de viagem planar. Com as doze celas cheias, o espelho solta um prisioneiro ao acaso para pôr o novo; quem sai aparece num espaço livre à vista do espelho, de costas para ele. Estilhaçado, solta todos perto dele. A até 1,5 m, com uma ação, diga o nome de uma criatura presa ou o número de uma cela para a imagem dela aparecer e vocês conversarem normalmente. Com uma ação e uma segunda palavra de comando, liberte uma criatura, que surge com seus pertences no espaço livre mais próximo, de costas para o espelho.",
  },
  {
    id: "armadura-de-mitral", name: "Armadura de Mitral", srdName: "Mithral Armor",
    category: "Armadura", rarity: "incomum", attunement: false,
    description: "Armadura média ou pesada de mitral, um metal leve e flexível. Um camisão de malha ou peitoral de mitral pode ser vestido sob roupas comuns. Se a armadura normalmente impõe desvantagem em testes de Destreza (Furtividade) ou exige Força mínima, a versão de mitral não impõe nem exige.",
  },
  {
    id: "colar-da-adaptacao", name: "Colar da Adaptação", srdName: "Necklace of Adaptation",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa o colar, você respira normalmente em qualquer ambiente e tem vantagem em testes de resistência contra gases e vapores nocivos, como Névoa Mortal, Nuvem Fétida, venenos inalados e o sopro de alguns dragões.",
  },
  {
    id: "colar-de-bolas-de-fogo", name: "Colar de Bolas de Fogo", srdName: "Necklace of Fireballs",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Do colar pendem 1d6 + 3 contas. Com uma ação, solte uma conta e arremesse-a a até 18 m: no fim da trajetória, ela detona como Bola de Fogo de 3º nível (CD 15). Você pode arremessar várias contas, ou o colar inteiro, numa só ação; nesse caso, a Bola de Fogo sobe 1 nível para cada conta além da primeira.",
    rolls: [{ id: "r1", label: "Contas", expr: "1d6+3" }, { id: "r2", label: "Bola de Fogo (3º nível)", expr: "8d6" }],
  },
  {
    id: "rosario-de-contas-de-oracao", name: "Rosário de Contas de Oração", srdName: "Necklace of Prayer Beads",
    category: "Item maravilhoso", rarity: "raro", attunement: true, attunementNote: "por um clérigo, druida ou paladino",
    description: "O colar tem 1d4 + 2 contas mágicas de água-marinha, pérola negra ou topázio, entre várias contas comuns (âmbar, heliotrópio, citrino, coral, jade, pérola, quartzo). Uma conta mágica tirada do colar perde a magia. O Mestre escolhe o tipo de cada conta ou sorteia no d20, e pode haver repetidas. Usando o colar, você conjura com uma ação bônus a magia de uma conta (com a sua CD, se houver teste); depois, essa conta só volta no próximo amanhecer. 1-6 bênção: Abençoar. 7-12 cura: Curar Ferimentos (2º nível) ou Restauração Menor. 13-16 favor: Restauração Maior. 17-18 golpe: Golpe Ardente. 19 chamado: Aliado Planar. 20 caminhar no vento: Caminhar no Vento.",
    rolls: [{ id: "r1", label: "Contas mágicas", expr: "1d4+2" }, { id: "r2", label: "Tipo de conta", expr: "1d20" }],
  },
  {
    id: "ladra-de-nove-vidas", name: "Ladra de Nove Vidas", srdName: "Nine Lives Stealer",
    category: "Arma", rarity: "muito raro", attunement: true,
    description: "Qualquer espada. Você tem +2 nas jogadas de ataque e de dano com esta arma mágica. Ela tem 1d8 + 1 cargas. Quando você faz um acerto crítico numa criatura com menos de 100 PV, ela faz um teste de resistência de Constituição CD 15 ou morre na hora, com a força vital arrancada pela espada (constructos e mortos-vivos são imunes). A espada perde 1 carga a cada morte assim; sem cargas, perde essa propriedade.",
    rolls: [{ id: "r1", label: "Cargas", expr: "1d8+1" }],
  },
  {
    id: "arco-do-juramento", name: "Arco do Juramento", srdName: "Oathbow",
    category: "Arma", rarity: "muito raro", attunement: true,
    description: "Arco longo. Quando você encaixa uma flecha, ele sussurra em Élfico: \"Derrota rápida aos meus inimigos.\" Ao fazer um ataque à distância com ele, você pode dizer como frase de comando: \"Morte rápida a você que me fez mal.\" O alvo vira seu inimigo jurado até morrer ou até o amanhecer do sétimo dia; só pode haver um por vez, e quando ele morre você escolhe outro depois do próximo amanhecer. Nos ataques à distância com o arco contra o inimigo jurado, você tem vantagem, ele não se beneficia de cobertura (exceto total), você não sofre desvantagem por distância longa e, se acertar, ele sofre 3d6 de dano perfurante extra. Enquanto o inimigo jurado viver, você tem desvantagem nos ataques com qualquer outra arma.",
    rolls: [{ id: "r1", label: "Dano extra (inimigo jurado)", expr: "3d6" }],
  },
  {
    id: "oleo-da-etereabilidade", name: "Óleo da Etereabilidade", srdName: "Oil of Etherealness",
    category: "Poção", rarity: "raro", attunement: false,
    description: "Óleo cinza e turvo, cujas gotas se formam fora do frasco e evaporam depressa. Cobre uma criatura Média ou menor e o equipamento que ela veste e carrega (um frasco a mais para cada categoria de tamanho acima de Média). Aplicar leva 10 minutos; a criatura então ganha o efeito de Forma Etérea por 1 hora.",
  },
  {
    id: "oleo-do-fio", name: "Óleo do Fio", srdName: "Oil of Sharpness",
    category: "Poção", rarity: "muito raro", attunement: false,
    description: "Óleo transparente e gelatinoso, cheio de lascas de prata finíssimas. Cobre uma arma cortante ou perfurante ou até 5 munições cortantes ou perfurantes. Aplicar leva 1 minuto; por 1 hora, o item fica mágico e com +3 nas jogadas de ataque e de dano.",
  },
  {
    id: "oleo-escorregadio", name: "Óleo Escorregadio", srdName: "Oil of Slipperiness",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Unguento preto e grudento, pesado no frasco, mas que escorre rápido. Cobre uma criatura Média ou menor e o equipamento que ela veste e carrega (um frasco a mais para cada categoria de tamanho acima de Média). Aplicar leva 10 minutos; a criatura ganha o efeito de Movimentação Livre por 8 horas. Ou, com uma ação, despeje o óleo no chão: ele cobre um quadrado de 3 m e reproduz ali o efeito de Gordura por 8 horas.",
  },
  {
    id: "orbe-dos-dragoes", name: "Orbe dos Dragões", srdName: "Orb of Dragonkind",
    category: "Item maravilhoso", rarity: "artefato", attunement: true,
    description: "Artefato. Há eras, elfos e humanos travaram uma guerra terrível contra dragões malignos, e magos poderosos forjaram cinco orbes para atrair os dragões e destruí-los; acredita-se que só três restem, com a magia distorcida pelos séculos: ainda chamam dragões e dão algum controle sobre eles. Cada orbe guarda a essência de um dragão maligno, que resiste a quem tenta usar sua magia. É um globo de cristal gravado de 25 cm que, em uso, cresce até 50 cm, com névoa girando dentro. Sintonizado, use uma ação para olhar o fundo do orbe, diga a palavra de comando e faça um teste de Carisma CD 15: sucesso, você controla o orbe enquanto estiver sintonizado; falha, fica enfeitiçado por ele pelo mesmo tempo. Enfeitiçado, você não consegue desfazer a sintonização, e o orbe conjura Sugestão em você à vontade (CD 18) para servir aos fins malignos da essência (destruir um povo, se libertar, espalhar sofrimento, promover o culto de um deus dragão ou o que o Mestre decidir). Propriedades aleatórias: 2 benéficas menores, 1 prejudicial menor e 1 prejudicial maior. Magias: 7 cargas, recupera 1d4 + 3 por amanhecer; controlando o orbe, com uma ação conjure (CD 18) Curar Ferimentos de 5º nível (3 cargas), Luz do Dia (1), Proteção contra a Morte (2) ou Vidência (3), ou Detectar Magia sem gastar carga. Chamar dragões: controlando o orbe, com uma ação ele emite um chamado telepático num raio de 60 km; dragões malignos ao alcance se sentem compelidos a vir pelo caminho mais direto (divindades dragão não são afetadas) e podem ficar hostis por isso; só volta após 1 hora. Destruição: parece frágil, mas resiste a quase todo dano, até ataques e sopros de dragões; Desintegrar ou um bom golpe de arma mágica +3 o destroem.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d4+3" }],
  },
  {
    id: "perola-do-poder", name: "Pérola do Poder", srdName: "Pearl of Power",
    category: "Item maravilhoso", rarity: "incomum", attunement: true, attunementNote: "por um conjurador",
    description: "Com a pérola consigo, use uma ação e diga a palavra de comando para recuperar um espaço de magia gasto. Se o espaço gasto era de 4º nível ou maior, o recuperado é de 3º. Depois de usada, só volta no próximo amanhecer.",
  },
  {
    id: "talisma-da-saude", name: "Talismã da Saúde", srdName: "Periapt of Health",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Enquanto usa este pingente, você não contrai doença nenhuma. Se já estiver doente, os efeitos da doença ficam suprimidos enquanto você o usar.",
  },
  {
    id: "talisma-contra-veneno", name: "Talismã contra Veneno", srdName: "Periapt of Proof against Poison",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Corrente fina de prata com um pingente de pedra preta lapidada. Enquanto o usa, venenos não têm efeito em você: imunidade à condição envenenado e a dano de veneno.",
  },
  {
    id: "talisma-do-fechamento-de-feridas", name: "Talismã do Fechamento de Feridas", srdName: "Periapt of Wound Closure",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Enquanto usa este pingente, você se estabiliza sempre que estiver morrendo no início do seu turno. Além disso, ao rolar um Dado de Vida para recuperar PV, dobre os PV recuperados.",
  },
  {
    id: "filtro-do-amor", name: "Filtro do Amor", srdName: "Philter of Love",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Depois de beber o filtro, a primeira criatura que você vir nos próximos 10 minutos deixa você enfeitiçado por ela por 1 hora. Se ela for de uma espécie e gênero que normalmente atraem você, você a considera seu verdadeiro amor enquanto durar. O líquido é rosado e efervescente, com uma bolha em forma de coração fácil de passar despercebida.",
  },
  {
    id: "flauta-assombrosa", name: "Flauta Assombrosa", srdName: "Pipes of Haunting",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Exige proficiência com instrumentos de sopro. Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Com uma ação, toque e gaste 1 carga para criar uma melodia sinistra e hipnótica: cada criatura a até 9 m que ouvir faz um teste de resistência de Sabedoria CD 15 ou fica amedrontada por você por 1 minuto. Se quiser, as criaturas não hostis na área passam automaticamente. Quem falha repete o teste no fim de cada turno e se livra se passar; quem passa fica imune a esta flauta por 24 horas.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "flauta-dos-esgotos", name: "Flauta dos Esgotos", srdName: "Pipes of the Sewers",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Exige proficiência com instrumentos de sopro. Sintonizado, ratos comuns e ratos gigantes ficam indiferentes a você e só atacam se forem ameaçados ou feridos. Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Se você tocar com uma ação, pode usar uma ação bônus para gastar de 1 a 3 cargas, chamando um enxame de ratos por carga, se houver ratos suficientes a até 800 m (o Mestre decide); sem ratos para formar o enxame, a carga se perde. Os enxames vêm até a música pelo caminho mais curto, mas não ficam sob seu controle. Sempre que um enxame de ratos sem dono chegar a até 9 m enquanto você toca, faça um teste de Carisma resistido pelo de Sabedoria do enxame. Se perder, ele age normalmente e não pode ser seduzido pela flauta por 24 horas. Se ganhar, ele fica amistoso com você e seus companheiros enquanto você continuar tocando a cada rodada com uma ação, obedece suas ordens e, sem ordens, só se defende. Se um enxame amistoso começar o turno sem ouvir a música, seu controle acaba e ele não pode ser seduzido de novo por 24 horas.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "placas-da-etereabilidade", name: "Placas da Etereabilidade", srdName: "Plate Armor of Etherealness",
    category: "Armadura", rarity: "lendário", attunement: true,
    description: "Enquanto você veste esta armadura de placas, pode usar uma ação e a palavra de comando para ganhar o efeito de Forma Etérea por 10 minutos, até tirar a armadura ou repetir a palavra com uma ação. Só volta no próximo amanhecer.",
  },
  {
    id: "buraco-portatil", name: "Buraco Portátil", srdName: "Portable Hole",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Pano preto fino, macio como seda, dobrado no tamanho de um lenço; aberto, é um círculo de 1,8 m de diâmetro. Com uma ação, abra o pano e ponha-o sobre ou contra uma superfície sólida: surge um buraco extradimensional de 3 m de fundo. O espaço cilíndrico fica em outro plano, então não serve para abrir passagens. Quem estiver dentro de um buraco aberto sai escalando. Com uma ação, segure as bordas e dobre o pano para fechar o buraco; o que estiver dentro fica no espaço extradimensional, e o buraco quase não pesa, qualquer que seja o conteúdo. Com ele dobrado, uma criatura lá dentro pode usar uma ação para um teste de Força CD 10; se passar, força a saída e aparece a até 1,5 m do pano ou de quem o carrega. Uma criatura que respira aguenta 10 minutos num buraco fechado, depois começa a sufocar. Pôr o buraco dentro de um espaço extradimensional (Bolsa de Contenção, Mochila Prática ou parecido) destrói os dois itens e abre um portal de mão única para o Plano Astral: cada criatura a até 3 m é sugada para um ponto aleatório de lá e o portal se fecha para sempre.",
  },
  {
    id: "pocao-de-amizade-animal", name: "Poção de Amizade Animal", srdName: "Potion of Animal Friendship",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Ao beber, você pode conjurar Amizade com Animais (CD 13) à vontade por 1 hora. Agitando o líquido barrento, aparecem pedacinhos: uma escama de peixe, uma língua de beija-flor, uma garra de gato ou um pelo de esquilo.",
  },
  {
    id: "pocao-de-clarividencia", name: "Poção de Clarividência", srdName: "Potion of Clairvoyance",
    category: "Poção", rarity: "raro", attunement: false,
    description: "Ao beber, você ganha o efeito de Clarividência. Um globo ocular boia no líquido amarelado, mas some quando a poção é aberta.",
  },
  {
    id: "pocao-de-escalada", name: "Poção de Escalada", srdName: "Potion of Climbing",
    category: "Poção", rarity: "comum", attunement: false,
    description: "Ao beber, você ganha deslocamento de escalada igual ao de caminhada por 1 hora e, nesse tempo, vantagem em testes de Força (Atletismo) para escalar. A poção tem camadas marrom, prata e cinza, como faixas de rocha, que não se misturam ao agitar.",
  },
  {
    id: "pocao-de-diminuicao", name: "Poção de Diminuição", srdName: "Potion of Diminution",
    category: "Poção", rarity: "raro", attunement: false,
    description: "Ao beber, você ganha o efeito de reduzir de Aumentar/Reduzir por 1d4 horas, sem concentração. O vermelho no líquido se encolhe até virar uma gotinha e depois se espalha de novo, sem parar, mesmo agitando o frasco.",
    rolls: [{ id: "r1", label: "Duração (horas)", expr: "1d4" }],
  },
  {
    id: "pocao-de-voo", name: "Poção de Voo", srdName: "Potion of Flying",
    category: "Poção", rarity: "muito raro", attunement: false,
    description: "Ao beber, você ganha deslocamento de voo igual ao de caminhada por 1 hora e pode pairar. Se estiver no ar quando o efeito acabar, cai, a não ser que tenha outro jeito de se manter no alto. O líquido transparente flutua no topo do frasco, com impurezas brancas e turvas.",
  },
  {
    id: "pocao-de-forma-gasosa", name: "Poção de Forma Gasosa", srdName: "Potion of Gaseous Form",
    category: "Poção", rarity: "raro", attunement: false,
    description: "Ao beber, você ganha o efeito de Forma Gasosa por 1 hora, sem concentração, ou até encerrar com uma ação bônus. O frasco parece conter uma névoa que se move e escorre como água.",
  },
  {
    id: "pocao-de-forca-de-gigante", name: "Poção de Força de Gigante", srdName: "Potion of Giant Strength",
    category: "Poção", rarity: "varia", attunement: false,
    rarities: ["incomum", "raro", "muito raro", "lendário"],
    description: "Ao beber, seu valor de Força muda por 1 hora, conforme o gigante; sem efeito se sua Força já for igual ou maior. No líquido transparente boia uma lasca de unha do gigante. Das colinas, Força 21 (incomum); do gelo ou de pedra, 23 (rara; mesmo efeito); do fogo, 25 (rara); das nuvens, 27 (muito rara); da tempestade, 29 (lendária).",
  },
  {
    id: "pocao-de-crescimento", name: "Poção de Crescimento", srdName: "Potion of Growth",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Ao beber, você ganha o efeito de aumentar de Aumentar/Reduzir por 1d4 horas, sem concentração. O vermelho no líquido se expande de uma gotinha até tingir tudo e depois se encolhe, sem parar, mesmo agitando o frasco.",
    rolls: [{ id: "r1", label: "Duração (horas)", expr: "1d4" }],
  },
  {
    id: "pocao-de-cura", name: "Poção de Cura", srdName: "Potion of Healing",
    category: "Poção", rarity: "varia", attunement: false,
    rarities: ["comum", "incomum", "raro", "muito raro"],
    description: "Beber a poção devolve PV de acordo com a força dela: comum, 2d4 + 2; maior (incomum), 4d4 + 4; superior (rara), 8d4 + 8; suprema (muito rara), 10d4 + 20. Em qualquer versão, o líquido vermelho brilha ao ser agitado.",
    rolls: [{ id: "r1", label: "Cura", expr: "2d4+2" }, { id: "r2", label: "Cura maior", expr: "4d4+4" }, { id: "r3", label: "Cura superior", expr: "8d4+8" }, { id: "r4", label: "Cura suprema", expr: "10d4+20" }],
  },
  {
    id: "pocao-de-heroismo", name: "Poção de Heroísmo", srdName: "Potion of Heroism",
    category: "Poção", rarity: "raro", attunement: false,
    description: "Ao beber, você ganha 10 PV temporários que duram 1 hora e, pelo mesmo tempo, fica sob o efeito de Abençoar, sem concentração. A poção azul borbulha e solta vapor como se fervesse.",
    rolls: [{ id: "r1", label: "Abençoar", expr: "1d4" }],
  },
  {
    id: "pocao-de-invisibilidade", name: "Poção de Invisibilidade", srdName: "Potion of Invisibility",
    category: "Poção", rarity: "muito raro", attunement: false,
    description: "O frasco parece vazio, mas dá para sentir o líquido. Ao beber, você fica invisível por 1 hora, com tudo o que veste e carrega. O efeito acaba antes se você atacar ou conjurar uma magia.",
  },
  {
    id: "pocao-de-leitura-mental", name: "Poção de Leitura Mental", srdName: "Potion of Mind Reading",
    category: "Poção", rarity: "raro", attunement: false,
    description: "Ao beber, você ganha o efeito de Detectar Pensamentos (CD 13). No líquido roxo e denso flutua uma nuvem rosa em forma de ovo.",
  },
  {
    id: "pocao-de-veneno", name: "Poção de Veneno", srdName: "Potion of Poison",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Parece, cheira e tem gosto de Poção de Cura ou outra poção boa, mas é veneno disfarçado por ilusão; Identificar revela a verdade. Quem bebe sofre 3d6 de dano de veneno e faz um teste de resistência de Constituição CD 13 ou fica envenenado. Assim envenenado, sofre 3d6 de dano de veneno no início de cada turno seu e repete o teste no fim de cada turno; a cada sucesso, o dano dos turnos seguintes cai 1d6, e o veneno acaba quando o dano chega a 0.",
    rolls: [{ id: "r1", label: "Dano (veneno)", expr: "3d6" }],
  },
  {
    id: "pocao-de-resistencia", name: "Poção de Resistência", srdName: "Potion of Resistance",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Ao beber, você ganha resistência a um tipo de dano por 1 hora, escolhido pelo Mestre ou sorteado no d10: 1 ácido, 2 frio, 3 fogo, 4 força, 5 elétrico, 6 necrótico, 7 veneno, 8 psíquico, 9 radiante, 10 trovejante.",
    rolls: [{ id: "r1", label: "Tipo de dano", expr: "1d10" }],
  },
  {
    id: "pocao-de-velocidade", name: "Poção de Velocidade", srdName: "Potion of Speed",
    category: "Poção", rarity: "muito raro", attunement: false,
    description: "Ao beber, você ganha o efeito de Velocidade por 1 minuto, sem concentração. O líquido amarelo tem listras pretas e gira sozinho.",
  },
  {
    id: "pocao-de-respirar-na-agua", name: "Poção de Respirar na Água", srdName: "Potion of Water Breathing",
    category: "Poção", rarity: "incomum", attunement: false,
    description: "Ao beber, você respira debaixo d'água por 1 hora. O líquido verde e turvo cheira a mar e tem uma bolha parecida com uma água-viva.",
  },
  {
    id: "unguento-restaurador", name: "Unguento Restaurador", srdName: "Restorative Ointment",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Pote de vidro de 7,5 cm de diâmetro com 1d4 + 1 doses de uma pasta grossa com leve cheiro de babosa; pesa 0,25 kg com o conteúdo. Com uma ação, uma dose pode ser engolida ou passada na pele: quem a recebe recupera 2d8 + 2 PV, deixa de estar envenenado e se cura de qualquer doença.",
    rolls: [{ id: "r1", label: "Doses", expr: "1d4+1" }, { id: "r2", label: "Cura", expr: "2d8+2" }],
  },
  {
    id: "anel-de-influencia-animal", name: "Anel de Influência Animal", srdName: "Ring of Animal Influence",
    category: "Anel", rarity: "raro", attunement: false,
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Usando o anel, gaste 1 carga e uma ação para conjurar: Amizade com Animais (CD 13); Medo (CD 13), só contra feras com Inteligência 3 ou menos; ou Falar com Animais.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "anel-de-invocacao-de-djinni", name: "Anel de Invocação de Djinni", srdName: "Ring of Djinni Summoning",
    category: "Anel", rarity: "lendário", attunement: true,
    description: "Com uma ação e a palavra de comando, você invoca um djinni específico do Plano Elemental do Ar, que surge num espaço livre à sua escolha a até 36 m. Ele fica enquanto você se concentrar (como numa magia), até 1 hora, ou até chegar a 0 PV, e então volta ao seu plano. Invocado, é amistoso com você e seus companheiros e obedece qualquer ordem, em qualquer idioma; sem ordens, só se defende. Depois de partir, só pode ser invocado de novo após 24 horas; se o djinni morrer, o anel perde a magia.",
  },
  {
    id: "anel-de-comando-elemental", name: "Anel de Comando Elemental", srdName: "Ring of Elemental Command",
    category: "Anel", rarity: "lendário", attunement: true,
    description: "Ligado a um dos quatro Planos Elementais, escolhido pelo Mestre ou sorteado. Usando o anel, você tem vantagem em ataques contra elementais desse plano, e eles têm desvantagem em ataques contra você. Tem 5 cargas, recupera 1d4 + 1 gastas todo amanhecer, e as magias dele têm CD 17. Em todos, 2 cargas conjuram Dominar Monstro num elemental do plano. Se você ajudar a matar um elemental do plano enquanto sintonizado, ganha as propriedades extras. Ar: ao cair, desce 18 m por rodada sem sofrer dano de queda; fala e entende Auran. Extras: resistência a dano elétrico; deslocamento de voo igual ao de caminhada, podendo pairar; Relâmpago em Cadeia (3 cargas), Lufada de Vento (2) ou Muralha de Vento (1). Terra: anda em terreno difícil de entulho, pedras ou terra como terreno normal; fala e entende Terran. Extras: resistência a dano de ácido; atravessa terra ou rocha sólida como terreno difícil (se terminar o turno lá dentro, é empurrado para o último espaço livre que ocupou); Moldar Rocha (2), Pele de Pedra (3) ou Muralha de Pedra (3). Fogo: resistência a dano de fogo; fala e entende Ignan. Extras: imunidade a dano de fogo; Mãos Flamejantes (1), Bola de Fogo (2) e Muralha de Fogo (3). Água: fica de pé e anda sobre líquidos como em chão firme; fala e entende Aquan. Extras: respira debaixo d'água e tem deslocamento de natação igual ao de caminhada; Criar ou Destruir Água (1), Controlar a Água (3), Tempestade de Gelo (2) ou Muralha de Gelo (3).",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d4+1" }, { id: "r2", label: "Plano (1 ar, 2 terra, 3 fogo, 4 água)", expr: "1d4" }],
  },
  {
    id: "anel-da-evasao", name: "Anel da Evasão", srdName: "Ring of Evasion",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Quando você falha num teste de resistência de Destreza usando o anel, pode usar sua reação e gastar 1 carga para passar no teste.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "anel-da-queda-suave", name: "Anel da Queda Suave", srdName: "Ring of Feather Falling",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Quando você cai usando este anel, desce 18 m por rodada e não sofre dano de queda.",
  },
  {
    id: "anel-da-acao-livre", name: "Anel da Ação Livre", srdName: "Ring of Free Action",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Enquanto usa o anel, terreno difícil não custa movimento extra, e magia nenhuma consegue reduzir seu deslocamento nem deixar você paralisado ou restringido.",
  },
  {
    id: "anel-da-invisibilidade", name: "Anel da Invisibilidade", srdName: "Ring of Invisibility",
    category: "Anel", rarity: "lendário", attunement: true,
    description: "Usando o anel, você fica invisível com uma ação, junto com tudo o que veste e carrega. Continua invisível até tirar o anel, atacar ou conjurar uma magia, ou até voltar a ser visível com uma ação bônus.",
  },
  {
    id: "anel-do-salto", name: "Anel do Salto", srdName: "Ring of Jumping",
    category: "Anel", rarity: "incomum", attunement: true,
    description: "Usando o anel, você conjura Salto com ele à vontade, como ação bônus, mas só em si mesmo.",
  },
  {
    id: "anel-do-escudo-mental", name: "Anel do Escudo Mental", srdName: "Ring of Mind Shielding",
    category: "Anel", rarity: "incomum", attunement: true,
    description: "Usando o anel, você é imune a magia que permita a outros ler seus pensamentos, saber se você mente, conhecer sua tendência ou seu tipo de criatura. Só se comunicam com você por telepatia se você deixar. Com uma ação, o anel fica invisível até você torná-lo visível com outra ação, tirá-lo ou morrer. Se você morrer usando o anel, sua alma entra nele, a menos que já abrigue outra; você pode ficar ali ou seguir para o além. Enquanto sua alma estiver no anel, você se comunica por telepatia com quem o usar, e quem usa não pode impedir.",
  },
  {
    id: "anel-de-protecao", name: "Anel de Proteção", srdName: "Ring of Protection",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Enquanto usa este anel, você ganha +1 na CA e nos testes de resistência.",
  },
  {
    id: "anel-da-regeneracao", name: "Anel da Regeneração", srdName: "Ring of Regeneration",
    category: "Anel", rarity: "muito raro", attunement: true,
    description: "Usando o anel, você recupera 1d6 PV a cada 10 minutos, se tiver pelo menos 1 PV. Se perder uma parte do corpo, ela volta a crescer e a funcionar por completo em 1d6 + 1 dias, se você ficar com pelo menos 1 PV o tempo todo.",
    rolls: [{ id: "r1", label: "Cura (10 minutos)", expr: "1d6" }, { id: "r2", label: "Membro (dias)", expr: "1d6+1" }],
  },
  {
    id: "anel-de-resistencia", name: "Anel de Resistência", srdName: "Ring of Resistance",
    category: "Anel", rarity: "raro", attunement: true,
    description: "A pedra do anel mostra o tipo de dano a que você resiste enquanto o usa; o Mestre escolhe ou sorteia no d10: 1 ácido (pérola), 2 frio (turmalina), 3 fogo (granada), 4 força (safira), 5 elétrico (citrino), 6 necrótico (azeviche), 7 veneno (ametista), 8 psíquico (jade), 9 radiante (topázio), 10 trovejante (espinela).",
    rolls: [{ id: "r1", label: "Tipo de dano", expr: "1d10" }],
  },
  {
    id: "anel-das-estrelas-cadentes", name: "Anel das Estrelas Cadentes", srdName: "Ring of Shooting Stars",
    category: "Anel", rarity: "muito raro", attunement: true, attunementNote: "ao ar livre, à noite",
    description: "Usando o anel em penumbra ou escuridão, você conjura Globos de Luz e Luz com ele à vontade, cada uma com uma ação. Tem 6 cargas para o resto e recupera 1d6 gastas todo amanhecer. Fogo das Fadas: 1 carga e uma ação. Relâmpago em bola: 2 cargas e uma ação criam de uma a quatro esferas elétricas de 90 cm, em espaços livres que você veja a até 36 m; duram enquanto você se concentrar (como numa magia), até 1 minuto, e cada uma dá penumbra num raio de 9 m. Com uma ação bônus, mova cada esfera até 9 m, sem passar de 36 m de você. Quando outra criatura chega a até 1,5 m de uma esfera, ela descarrega e some; a criatura faz um teste de resistência de Destreza CD 15 e, se falhar, sofre dano elétrico conforme o número de esferas criadas: 4 esferas, 2d4; 3, 2d6; 2, 5d4; 1, 4d12. Estrelas cadentes: com uma ação, gaste de 1 a 3 cargas; cada carga lança um ponto de luz até um ponto que você veja a até 18 m, e cada criatura num cubo de 4,5 m a partir dali faz um teste de resistência de Destreza CD 15, sofrendo 5d4 de dano de fogo se falhar, ou metade se passar.",
    rolls: [{ id: "r1", label: "Esfera (4)", expr: "2d4" }, { id: "r2", label: "Esfera (3)", expr: "2d6" }, { id: "r3", label: "Esfera (2)", expr: "5d4" }, { id: "r4", label: "Esfera (1)", expr: "4d12" }, { id: "r5", label: "Estrela cadente", expr: "5d4" }, { id: "r6", label: "Cargas ao amanhecer", expr: "1d6" }],
  },
  {
    id: "anel-de-armazenar-magia", name: "Anel de Armazenar Magia", srdName: "Ring of Spell Storing",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Guarda magias conjuradas nele até quem estiver sintonizado usá-las: até 5 níveis de magia ao mesmo tempo. Achado, tem 1d6 - 1 níveis guardados, escolhidos pelo Mestre. Qualquer criatura pode conjurar nele uma magia de 1º a 5º nível tocando o anel durante a conjuração; a magia não faz nada além de ficar guardada, e se não couber se perde. O nível do espaço usado define quanto ocupa. Usando o anel, você conjura qualquer magia guardada, com o nível do espaço, a CD, o bônus de ataque e o atributo de conjuração de quem a guardou; no resto, conta como conjurada por você. A magia usada sai do anel e libera o espaço.",
    rolls: [{ id: "r1", label: "Níveis guardados (achado)", expr: "1d6-1" }],
  },
  {
    id: "anel-da-reflexao-de-magia", name: "Anel da Reflexão de Magia", srdName: "Ring of Spell Turning",
    category: "Anel", rarity: "lendário", attunement: true,
    description: "Usando o anel, você tem vantagem em testes de resistência contra magias que tenham só você como alvo (não as de área). Se tirar 20 no teste e a magia for de 7º nível ou menor, ela não afeta você e vai contra quem a conjurou, com o nível do espaço, a CD, o bônus de ataque e o atributo de conjuração dele.",
  },
  {
    id: "anel-da-natacao", name: "Anel da Natação", srdName: "Ring of Swimming",
    category: "Anel", rarity: "incomum", attunement: false,
    description: "Enquanto usa este anel, você tem deslocamento de natação de 12 m.",
  },
  {
    id: "anel-da-telecinese", name: "Anel da Telecinese", srdName: "Ring of Telekinesis",
    category: "Anel", rarity: "muito raro", attunement: true,
    description: "Usando o anel, você conjura Telecinésia à vontade, mas só pode mirar objetos que ninguém esteja vestindo ou carregando.",
  },
  {
    id: "anel-dos-tres-desejos", name: "Anel dos Três Desejos", srdName: "Ring of Three Wishes",
    category: "Anel", rarity: "lendário", attunement: false,
    description: "Usando o anel, use uma ação e gaste 1 de suas 3 cargas para conjurar Desejo com ele. Ao gastar a última carga, ele perde a magia.",
  },
  {
    id: "anel-do-calor", name: "Anel do Calor", srdName: "Ring of Warmth",
    category: "Anel", rarity: "incomum", attunement: true,
    description: "Usando o anel, você tem resistência a dano de frio, e você e tudo o que veste e carrega não sofrem com temperaturas de até -45 °C.",
  },
  {
    id: "anel-de-andar-na-agua", name: "Anel de Andar na Água", srdName: "Ring of Water Walking",
    category: "Anel", rarity: "incomum", attunement: false,
    description: "Usando o anel, você fica de pé e anda sobre qualquer superfície líquida como se fosse chão firme.",
  },
  {
    id: "anel-da-visao-de-raio-x", name: "Anel da Visão de Raio X", srdName: "Ring of X-ray Vision",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Com uma ação e a palavra de comando, por 1 minuto você enxerga dentro e através de matéria sólida num raio de 9 m: objetos sólidos parecem transparentes e não bloqueiam a luz. A visão atravessa 30 cm de pedra, 2,5 cm de metal comum ou até 90 cm de madeira ou terra; materiais mais grossos a bloqueiam, assim como uma folha fina de chumbo. Cada novo uso antes de um descanso longo exige um teste de resistência de Constituição CD 15 para não ganhar um nível de exaustão.",
  },
  {
    id: "anel-do-carneiro", name: "Anel do Carneiro", srdName: "Ring of the Ram",
    category: "Anel", rarity: "raro", attunement: true,
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Usando o anel, com uma ação gaste de 1 a 3 cargas para atacar uma criatura que você veja a até 18 m: surge uma cabeça de carneiro espectral, com bônus de ataque +7. Se acertar, para cada carga gasta o alvo sofre 2d10 de dano de força e é empurrado 1,5 m para longe de você. Ou, com uma ação, gaste de 1 a 3 cargas para tentar quebrar um objeto solto que você veja a até 18 m: o anel faz um teste de Força com +5 por carga gasta.",
    rolls: [{ id: "r1", label: "Ataque", expr: "1d20+7" }, { id: "r2", label: "Dano (1 carga)", expr: "2d10" }, { id: "r3", label: "Dano (2 cargas)", expr: "4d10" }, { id: "r4", label: "Dano (3 cargas)", expr: "6d10" }, { id: "r5", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "tunica-dos-olhos", name: "Túnica dos Olhos", srdName: "Robe of Eyes",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Túnica coberta de desenhos de olhos. Enquanto a veste: você enxerga em todas as direções e tem vantagem em testes de Sabedoria (Percepção) que dependam da visão; tem visão no escuro de 36 m; vê criaturas e objetos invisíveis e enxerga o Plano Etéreo até 36 m. Os olhos da túnica não se fecham nem desviam, e mesmo que você feche ou desvie os seus, nunca conta como tendo feito isso. Luz conjurada na túnica, ou Luz do Dia a até 1,5 m dela, deixa você cego por 1 minuto; no fim de cada turno seu, faça um teste de resistência de Constituição (CD 11 para Luz, CD 15 para Luz do Dia) para encerrar a cegueira.",
  },
  {
    id: "tunica-das-cores-cintilantes", name: "Túnica das Cores Cintilantes", srdName: "Robe of Scintillating Colors",
    category: "Item maravilhoso", rarity: "muito raro", attunement: true,
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Vestindo-a, use uma ação e gaste 1 carga para a túnica exibir cores ofuscantes que mudam sem parar até o fim do seu próximo turno. Nesse tempo, ela dá luz plena num raio de 9 m e penumbra por mais 9 m, e quem pode ver você tem desvantagem nas jogadas de ataque contra você. Cada criatura na luz plena que vê você quando o poder é ativado faz um teste de resistência de Sabedoria CD 15 ou fica atordoada até o efeito acabar.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "tunica-das-estrelas", name: "Túnica das Estrelas", srdName: "Robe of Stars",
    category: "Item maravilhoso", rarity: "muito raro", attunement: true,
    description: "Túnica preta ou azul-escura bordada com estrelinhas brancas ou prateadas. Vestindo-a, você ganha +1 nos testes de resistência. Seis estrelas grandes na parte de cima da frente: com uma ação, arranque uma para conjurar Mísseis Mágicos de 5º nível; todo anoitecer, 1d6 estrelas arrancadas reaparecem. Com uma ação, você entra no Plano Astral com tudo o que veste e carrega e fica lá até usar uma ação para voltar ao plano em que estava, reaparecendo no último espaço que ocupou ou no espaço livre mais próximo.",
    rolls: [{ id: "r1", label: "Mísseis Mágicos (7 dardos, cada)", expr: "1d4+1" }, { id: "r2", label: "Estrelas que voltam", expr: "1d6" }],
  },
  {
    id: "tunica-dos-itens-uteis", name: "Túnica dos Itens Úteis", srdName: "Robe of Useful Items",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Túnica coberta de remendos de pano de formas e cores variadas. Vestindo-a, com uma ação, destaque um remendo e ele vira o objeto ou a criatura que representa; sem remendos, vira roupa comum. Tem dois de cada: adaga, lanterna furta-fogo (abastecida e acesa), espelho de aço, vara de 3 m, corda de cânhamo (15 m, enrolada) e saco. Tem também 4d4 remendos escolhidos pelo Mestre ou sorteados no d100: 01-08 bolsa com 100 po; 09-15 cofre de prata de 500 po (30 × 15 × 15 cm); 16-22 porta de ferro (até 3 × 3 m, trancada pelo lado que você escolher), que você põe numa abertura ao seu alcance e que se ajusta, se fixa e cria dobradiças; 23-30 10 gemas de 100 po; 31-44 escada de madeira de 7,2 m; 45-51 cavalo de montaria com alforjes; 52-59 fosso (cubo de 3 m de lado), posto no chão a até 3 m de você; 60-68 4 Poções de Cura; 69-75 barco a remo de 3,6 m; 76-83 Pergaminho de Magia com uma magia de 1º a 3º nível; 84-90 2 mastins; 91-96 janela (60 × 120 cm, até 60 cm de fundo), posta numa superfície vertical ao seu alcance; 97-100 aríete portátil.",
    rolls: [{ id: "r1", label: "Remendos extras", expr: "4d4" }, { id: "r2", label: "Remendo", expr: "1d100" }],
  },
  {
    id: "tunica-dos-arquimagos", name: "Túnica dos Arquimagos", srdName: "Robe of the Archmagi",
    category: "Item maravilhoso", rarity: "lendário", attunement: true, attunementNote: "por um feiticeiro, bruxo ou mago",
    description: "Túnica elegante de tecido fino branco, cinza ou preto, com runas prateadas; a cor indica a tendência para a qual foi feita (branca, bem; cinza, neutralidade; preta, mal), e você só se sintoniza se for da tendência dela. Vestindo-a: sem armadura, sua CA base é 15 + seu modificador de Destreza; vantagem em testes de resistência contra magias e outros efeitos mágicos; CD de resistência das suas magias e bônus de ataque mágico +2 cada.",
  },
  {
    id: "bastao-da-absorcao", name: "Bastão da Absorção", srdName: "Rod of Absorption",
    category: "Bastão", rarity: "muito raro", attunement: true,
    description: "Segurando o bastão, use sua reação para absorver uma magia que tenha só você como alvo, sem área de efeito: o efeito é cancelado e a energia (não a magia) fica guardada, com o nível em que foi conjurada. Ao longo da existência, absorve no máximo 50 níveis; depois disso, não absorve mais, e não afeta magias que não consiga guardar. Ao se sintonizar, você sabe quantos níveis ele já absorveu e quantos tem guardados. Se você é conjurador, pode converter a energia guardada em espaços de magia para conjurar magias que prepara ou conhece, de nível até o dos seus espaços e no máximo 5º (por exemplo, 3 níveis viram um espaço de 3º nível). Achado, já tem 1d10 níveis guardados. Sem poder absorver mais e sem energia, perde a magia.",
    rolls: [{ id: "r1", label: "Níveis guardados (achado)", expr: "1d10" }],
  },
  {
    id: "bastao-da-vigilancia", name: "Bastão da Vigilância", srdName: "Rod of Alertness",
    category: "Bastão", rarity: "muito raro", attunement: true,
    description: "Bastão de cabeça flangeada. Vigilância: segurando-o, você tem vantagem em testes de Sabedoria (Percepção) e de iniciativa. Magias: segurando-o, com uma ação, conjure Detectar o Bem e o Mal, Detectar Magia, Detectar Veneno e Doença ou Ver o Invisível. Aura protetora: com uma ação, finque a ponta do cabo no chão; a cabeça dá luz plena num raio de 18 m e penumbra por mais 18 m. Na luz plena, você e as criaturas amigas ganham +1 na CA e nos testes de resistência e sentem a posição de qualquer criatura hostil invisível também na luz plena. Dura 10 minutos ou até alguém usar uma ação para arrancar o bastão do chão; só volta no próximo amanhecer.",
    rolls: [{ id: "r1", label: "Iniciativa", expr: "2d20kh1" }],
  },
  {
    id: "bastao-do-poder-senhorial", name: "Bastão do Poder Senhorial", srdName: "Rod of Lordly Might",
    category: "Bastão", rarity: "lendário", attunement: true,
    description: "Bastão de cabeça flangeada que funciona como uma maça mágica com +3 nas jogadas de ataque e de dano. Seis botões em fila no cabo, cada um apertado com uma ação bônus; o efeito dura até você apertar outro ou o mesmo de novo (que o devolve à forma normal). Botão 1: vira uma Língua de Fogo, com uma lâmina de fogo saindo da ponta oposta. Botão 2: a cabeça se dobra e saem duas lâminas em meia-lua, um machado de batalha mágico +3. Botão 3: a cabeça se dobra, sai uma ponta de lança e o cabo se estende a 1,8 m, uma lança mágica +3. Botão 4: vira uma vara de escalada de até 15 m, com cravo embaixo e três ganchos em cima que se fixam até em granito, e degraus de 7,5 cm a cada 30 cm; aguenta 2.000 kg, e mais peso ou falta de apoio firme a desfaz. Botão 5: vira um aríete de mão e dá +10 em testes de Força para arrombar portas, barricadas e barreiras. Botão 6: fica na forma normal e aponta o norte magnético (nada acontece onde não houver), e você sabe sua profundidade aproximada no subsolo ou a altura acima do chão. Drenar vida: ao acertar um ataque corpo a corpo, o alvo faz um teste de resistência de Constituição CD 17; se falhar, sofre 4d6 de dano necrótico extra e você recupera metade disso em PV. Paralisar: ao acertar um ataque corpo a corpo, o alvo faz um teste de resistência de Força CD 17 ou fica paralisado por 1 minuto, repetindo o teste no fim de cada turno. Aterrorizar: com uma ação, cada criatura que você veja a até 9 m faz um teste de resistência de Sabedoria CD 17 ou fica amedrontada por 1 minuto, repetindo o teste no fim de cada turno. Cada uma dessas três só volta no próximo amanhecer.",
    rolls: [{ id: "r1", label: "Drenar vida", expr: "4d6" }],
  },
  {
    id: "bastao-do-dominio", name: "Bastão do Domínio", srdName: "Rod of Rulership",
    category: "Bastão", rarity: "raro", attunement: true,
    description: "Com uma ação, erga o bastão e exija obediência de cada criatura à sua escolha que você veja a até 36 m. Cada alvo faz um teste de resistência de Sabedoria CD 15 ou fica enfeitiçado por você por 8 horas, tratando você como líder de confiança. O efeito acaba para quem for ferido por você ou seus companheiros ou receber uma ordem contrária à própria natureza. Só volta no próximo amanhecer.",
  },
  {
    id: "bastao-da-seguranca", name: "Bastão da Segurança", srdName: "Rod of Security",
    category: "Bastão", rarity: "muito raro", attunement: false,
    description: "Segurando o bastão, com uma ação você o ativa e leva na hora você e até 199 outras criaturas dispostas que você veja para um paraíso num espaço extraplanar, com a forma que você escolher (jardim tranquilo, clareira, taverna alegre, palácio imenso, ilha tropical, parque fantástico...). Sempre há comida e água para todos, mas o resto só existe lá dentro: uma flor colhida some se sair do lugar. A cada hora no paraíso, cada visitante recupera PV como se gastasse 1 Dado de Vida, e ninguém envelhece, embora o tempo passe normalmente. A estadia dura até 200 dias divididos pelo número de criaturas (arredondado para baixo). Quando o tempo acaba, ou você encerra com uma ação, todos reaparecem onde estavam ao ativar o bastão, ou no espaço livre mais próximo. Só pode ser usado de novo após dez dias.",
  },
  {
    id: "corda-de-escalada", name: "Corda de Escalada", srdName: "Rope of Climbing",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Corda de seda de 18 m e 1,5 kg que aguenta até 1.500 kg. Segurando uma ponta, com uma ação e a palavra de comando, ela ganha vida. Com uma ação bônus, mande a outra ponta ir até um destino: ela anda 3 m no turno da ordem e 3 m em cada turno seu até chegar, esticar por inteiro ou você mandar parar. Também pode mandar que se amarre firme a um objeto ou se solte, que se dê nós ou se desfaça deles, ou que se enrole para ser carregada. Com nós (um a cada 30 cm), fica com 15 m e dá vantagem nos testes para escalá-la. Tem CA 20 e 20 PV, recupera 1 PV a cada 5 minutos se tiver ao menos 1 PV e se destrói a 0 PV.",
  },
  {
    id: "corda-de-enredar", name: "Corda de Enredar", srdName: "Rope of Entanglement",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Corda de 9 m e 1,5 kg. Segurando uma ponta, com uma ação e a palavra de comando, a outra ponta dispara para enredar uma criatura que você veja a até 6 m, que faz um teste de resistência de Destreza CD 15 ou fica restringida. Uma segunda palavra, com uma ação bônus, solta a criatura. Presa, ela pode usar uma ação para um teste de Força ou de Destreza CD 15 (à escolha dela) e se solta se passar. Tem CA 20 e 20 PV, recupera 1 PV a cada 5 minutos se tiver ao menos 1 PV e se destrói a 0 PV.",
  },
  {
    id: "escaravelho-da-protecao", name: "Escaravelho da Proteção", srdName: "Scarab of Protection",
    category: "Item maravilhoso", rarity: "lendário", attunement: true,
    description: "Medalhão em forma de besouro; segurado na mão por 1 rodada, revela uma inscrição que mostra sua natureza mágica. Com ele consigo: vantagem em testes de resistência contra magias; e 12 cargas: quando você falha num teste de resistência contra magia de necromancia ou efeito nocivo vindo de um morto-vivo, pode usar sua reação e gastar 1 carga para transformar a falha em sucesso. Ao gastar a última carga, o escaravelho vira pó.",
  },
  {
    id: "cimitarra-da-velocidade", name: "Cimitarra da Velocidade", srdName: "Scimitar of Speed",
    category: "Arma", rarity: "muito raro", attunement: true,
    description: "Você tem +2 nas jogadas de ataque e de dano com esta arma mágica e, em cada turno seu, pode fazer um ataque com ela como ação bônus.",
  },
  {
    id: "escudo-atrai-projeteis", name: "Escudo Atrai-Projéteis", srdName: "Shield of Missile Attraction",
    category: "Armadura", rarity: "raro", attunement: true,
    description: "Segurando o escudo, você tem resistência a dano de ataques à distância com arma. Maldição: a sintonização amaldiçoa você até ser alvo de Remover Maldição ou magia parecida; largar o escudo não basta. Sempre que alguém fizer um ataque à distância com arma contra um alvo a até 3 m de você, a maldição faz de você o alvo.",
  },
  {
    id: "sapatilhas-da-aranha", name: "Sapatilhas da Aranha", srdName: "Slippers of Spider Climbing",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Calçando estes sapatos leves, você anda por superfícies verticais e de cabeça para baixo no teto, com as mãos livres, e tem deslocamento de escalada igual ao de caminhada. Não funciona em superfícies escorregadias, como gelo ou óleo.",
  },
  {
    id: "cola-soberana", name: "Cola Soberana", srdName: "Sovereign Glue",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Substância viscosa e branca como leite que une dois objetos quaisquer para sempre. Precisa ser guardada num pote ou frasco untado por dentro com Óleo Escorregadio. Achado, o recipiente tem 1d6 + 1 porções de 30 g. Cada porção cobre uma superfície de 30 × 30 cm e leva 1 minuto para secar; depois, a união só se desfaz com Solvente Universal, Óleo da Etereabilidade ou Desejo.",
    rolls: [{ id: "r1", label: "Porções", expr: "1d6+1" }],
  },
  {
    id: "pergaminho-de-magia", name: "Pergaminho de Magia", srdName: "Spell Scroll",
    category: "Pergaminho", rarity: "varia", attunement: false,
    rarities: ["comum", "incomum", "raro", "muito raro", "lendário"],
    description: "Traz uma única magia, escrita numa cifra mística. Se a magia está na lista da sua classe, com uma ação você lê o pergaminho e a conjura sem precisar de componentes; senão, o texto é ininteligível. Se for de nível maior do que você consegue conjurar normalmente, faça um teste com seu atributo de conjuração, CD 10 + o nível da magia; se falhar, a magia some sem efeito. Conjurada, as palavras somem e o pergaminho vira pó. O nível define a CD, o bônus de ataque e a raridade: truque ou 1º nível, comum, CD 13, +5; 2º, incomum, CD 13, +5; 3º, incomum, CD 15, +7; 4º, raro, CD 15, +7; 5º, raro, CD 17, +9; 6º, muito raro, CD 17, +9; 7º ou 8º, muito raro, CD 18, +10; 9º, lendário, CD 19, +11. Uma magia de mago no pergaminho pode ser copiada como de um grimório: o copista faz um teste de Inteligência (Arcanismo) CD 10 + o nível da magia; passando ou não, o pergaminho se destrói.",
  },
  {
    id: "escudo-guarda-magia", name: "Escudo Guarda-Magia", srdName: "Spellguard Shield",
    category: "Armadura", rarity: "muito raro", attunement: true,
    description: "Com o escudo em mãos, você rola com vantagem os testes de resistência contra magias e efeitos mágicos, e ataques mágicos contra você sofrem desvantagem.",
  },
  {
    id: "esfera-da-aniquilacao", name: "Esfera da Aniquilação", srdName: "Sphere of Annihilation",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Esfera negra de 60 cm, um buraco no multiverso que flutua estabilizado por um campo mágico. Aniquila toda matéria que atravessa ou que a atravessa, exceto artefatos (a menos que sejam vulneráveis a ela). O que toca a esfera sem ser engolido por inteiro sofre 4d10 de dano de força. Fica parada até alguém controlá-la. A até 18 m de uma esfera sem controle, com uma ação, faça um teste de Inteligência (Arcanismo) CD 25: se passar, ela levita na direção que você quiser até 1,5 m × seu modificador de Inteligência (mínimo 1,5 m); se falhar, ela vem 3 m na sua direção. Uma criatura em cujo espaço ela entra faz um teste de resistência de Destreza CD 13 ou é tocada e sofre 4d10 de dano de força. Para tirar o controle de outra criatura, faça um teste de Inteligência (Arcanismo) resistido pelo dela; quem vencer controla. Se a esfera tocar um portal planar (como o de Portal) ou um espaço extradimensional (como o de um Buraco Portátil), o Mestre rola d100: 01-50 a esfera se destrói; 51-85 ela entra no portal ou no espaço; 86-00 uma fenda espacial manda cada criatura e objeto a até 54 m, a esfera inclusive, para um plano de existência aleatório.",
    rolls: [{ id: "r1", label: "Dano (força)", expr: "4d10" }, { id: "r2", label: "Contato com portal", expr: "1d100" }],
  },
  {
    id: "cajado-do-encanto", name: "Cajado do Encanto", srdName: "Staff of Charming",
    category: "Cajado", rarity: "raro", attunement: true, attunementNote: "por um bardo, clérigo, druida, feiticeiro, bruxo ou mago",
    description: "Tem 10 cargas e recupera 1d8 + 2 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira um bordão comum. Também serve como bordão mágico. Segurando-o, use uma ação e 1 carga para conjurar Enfeitiçar Pessoas, Comando ou Compreender Idiomas, com a sua CD. Se falhar num teste de resistência contra magia de encantamento que tenha só você como alvo, pode transformar a falha em sucesso, uma vez até o próximo amanhecer. Se passar nesse teste, com ou sem a ajuda do cajado, pode usar sua reação e 1 carga para devolver a magia a quem a conjurou, como se você a conjurasse.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d8+2" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "cajado-do-fogo", name: "Cajado do Fogo", srdName: "Staff of Fire",
    category: "Cajado", rarity: "muito raro", attunement: true, attunementNote: "por um druida, feiticeiro, bruxo ou mago",
    description: "Segurando o cajado, você tem resistência a dano de fogo. Tem 10 cargas e recupera 1d6 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, ele escurece, vira cinzas e se destrói. Com uma ação, gaste cargas para conjurar, com a sua CD: Mãos Flamejantes (1 carga), Bola de Fogo (3) ou Muralha de Fogo (4).",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+4" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "cajado-do-gelo", name: "Cajado do Gelo", srdName: "Staff of Frost",
    category: "Cajado", rarity: "muito raro", attunement: true, attunementNote: "por um druida, feiticeiro, bruxo ou mago",
    description: "Segurando o cajado, você tem resistência a dano de frio. Tem 10 cargas e recupera 1d6 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, ele vira água e se destrói. Com uma ação, gaste cargas para conjurar, com a sua CD: Cone de Frio (5 cargas), Nuvem de Névoa (1), Tempestade de Gelo (4) ou Muralha de Gelo (4).",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+4" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "cajado-da-cura", name: "Cajado da Cura", srdName: "Staff of Healing",
    category: "Cajado", rarity: "raro", attunement: true, attunementNote: "por um bardo, clérigo ou druida",
    description: "Tem 10 cargas e recupera 1d6 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, ele some num clarão de luz, perdido para sempre. Segurando-o, com uma ação, gaste cargas para conjurar, com a sua CD e o seu modificador de conjuração: Curar Ferimentos (1 carga por nível da magia, até o 4º), Restauração Menor (2) ou Curar Ferimentos em Massa (5).",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+4" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "cajado-do-poder", name: "Cajado do Poder", srdName: "Staff of Power",
    category: "Cajado", rarity: "muito raro", attunement: true, attunementNote: "por um feiticeiro, bruxo ou mago",
    description: "Bordão mágico com +2 nas jogadas de ataque e de dano. Segurando-o, você ganha +2 na CA, nos testes de resistência e nas jogadas de ataque mágico. Tem 20 cargas e recupera 2d8 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, mantém o +2 no ataque e no dano, mas perde o resto; no 20, recupera 1d8 + 2 cargas. Golpe de poder: ao acertar um ataque corpo a corpo com ele, gaste 1 carga para causar 1d6 de dano de força extra. Magias (com uma ação, sua CD e seu bônus de ataque mágico): Cone de Frio (5 cargas), Bola de Fogo de 5º nível (5), Globo de Invulnerabilidade (6), Imobilizar Monstro (5), Levitar (2), Relâmpago de 5º nível (5), Mísseis Mágicos (1), Raio Enfraquecedor (1) ou Muralha de Força (5). Golpe retaliatório: com uma ação, quebre o cajado no joelho ou numa superfície sólida; ele se destrói e solta a magia restante numa explosão esférica de 9 m de raio. Você tem 50% de chance de ir na hora para um plano aleatório e escapar; se não escapar, sofre dano de força igual a 16 × as cargas restantes. As outras criaturas na área fazem um teste de resistência de Destreza CD 17 e, se falharem, sofrem dano conforme a distância do centro: até 3 m, 8 × as cargas; de 3 a 6 m, 6 ×; de 6 a 9 m, 4 ×; metade se passarem.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "2d8+4" }, { id: "r2", label: "Golpe de poder", expr: "1d6" }, { id: "r3", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "cajado-do-impacto", name: "Cajado do Impacto", srdName: "Staff of Striking",
    category: "Cajado", rarity: "muito raro", attunement: true,
    description: "Bordão mágico com +3 nas jogadas de ataque e de dano. Tem 10 cargas e recupera 1d6 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira um bordão comum. Ao acertar um ataque corpo a corpo com ele, você pode gastar até 3 cargas; para cada carga, o alvo sofre 1d6 de dano de força extra.",
    rolls: [{ id: "r1", label: "Extra (1 carga)", expr: "1d6" }, { id: "r2", label: "Extra (2 cargas)", expr: "2d6" }, { id: "r3", label: "Extra (3 cargas)", expr: "3d6" }, { id: "r4", label: "Cargas ao amanhecer", expr: "1d6+4" }],
  },
  {
    id: "cajado-dos-insetos", name: "Cajado dos Insetos", srdName: "Staff of Swarming Insects",
    category: "Cajado", rarity: "muito raro", attunement: true, attunementNote: "por um bardo, clérigo, druida, feiticeiro, bruxo ou mago",
    description: "Tem 10 cargas e recupera 1d6 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, um enxame de insetos devora e destrói o cajado e se dispersa. Magias: segurando-o, com uma ação, gaste cargas para conjurar, com a sua CD, Inseto Gigante (4 cargas) ou Praga de Insetos (5). Nuvem de insetos: com uma ação e 1 carga, um enxame de insetos voadores inofensivos se espalha num raio de 9 m ao seu redor por 10 minutos, deixando a área em escuridão densa para todos menos você; o enxame se move com você, centrado em você, e vento de pelo menos 15 km/h o dispersa.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+4" }],
  },
  {
    id: "cajado-do-trovao-e-relampago", name: "Cajado do Trovão e Relâmpago", srdName: "Staff of Thunder and Lightning",
    category: "Cajado", rarity: "muito raro", attunement: true,
    description: "Bordão mágico com +2 nas jogadas de ataque e de dano. Cada propriedade abaixo, depois de usada, só volta no próximo amanhecer. Relâmpago: ao acertar um ataque corpo a corpo, o alvo sofre 2d6 de dano elétrico extra. Trovão: ao acertar um ataque corpo a corpo, o cajado solta um trovão ouvido a 90 m, e o alvo faz um teste de resistência de Constituição CD 17 ou fica atordoado até o fim do seu próximo turno. Raio: com uma ação, um relâmpago sai da ponta numa linha de 1,5 m de largura e 36 m de comprimento; cada criatura na linha faz um teste de resistência de Destreza CD 17 e sofre 9d6 de dano elétrico se falhar, ou metade se passar. Estrondo: com uma ação, um estrondo ensurdecedor, ouvido a 180 m; cada outra criatura a até 18 m faz um teste de resistência de Constituição CD 17: se falhar, sofre 2d6 de dano trovejante e fica surda por 1 minuto; se passar, metade e não fica surda. Trovão e relâmpago: com uma ação, use Raio e Estrondo ao mesmo tempo, gastando só o uso diário desta propriedade.",
    rolls: [{ id: "r1", label: "Relâmpago", expr: "2d6" }, { id: "r2", label: "Raio", expr: "9d6" }, { id: "r3", label: "Estrondo", expr: "2d6" }],
  },
  {
    id: "cajado-do-definhamento", name: "Cajado do Definhamento", srdName: "Staff of Withering",
    category: "Cajado", rarity: "raro", attunement: true, attunementNote: "por um clérigo, druida ou bruxo",
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Serve como bordão mágico: ao acertar, causa o dano normal de bordão e você pode gastar 1 carga para causar 2d10 de dano necrótico extra; o alvo também faz um teste de resistência de Constituição CD 15 ou tem desvantagem por 1 hora em testes de atributo e de resistência de Força ou Constituição.",
    rolls: [{ id: "r1", label: "Dano extra (necrótico)", expr: "2d10" }, { id: "r2", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "cajado-dos-magos", name: "Cajado dos Magos", srdName: "Staff of the Magi",
    category: "Cajado", rarity: "lendário", attunement: true, attunementNote: "por um feiticeiro, bruxo ou mago",
    description: "Bordão mágico com +2 nas jogadas de ataque e de dano; segurando-o, você ganha +2 nas jogadas de ataque mágico. Tem 50 cargas e recupera 4d6 + 2 gastas todo amanhecer; ao gastar a última, role d20: no 20, recupera 1d12 + 1. Absorção de magia: segurando-o, você tem vantagem em testes de resistência contra magias e, quando outra criatura conjura uma magia que tenha só você como alvo, pode usar sua reação para o cajado absorvê-la, cancelando o efeito e ganhando cargas iguais ao nível dela; se passar de 50 cargas, ele explode como no golpe retaliatório. Magias (com uma ação, sua CD e seu atributo de conjuração): Conjurar Elemental (7 cargas), Dissipar Magia (3), Bola de Fogo de 7º nível (7), Esfera Flamejante (2), Tempestade de Gelo (4), Invisibilidade (2), Arrombar (2), Relâmpago de 7º nível (7), Passa-Paredes (5), Viagem Planar (7), Telecinésia (5), Muralha de Fogo (4) ou Teia (2). Sem gastar cargas: Tranca Arcana, Detectar Magia, Aumentar/Reduzir, Luz, Mão Mágica ou Proteção contra o Mal e o Bem. Golpe retaliatório: com uma ação, quebre o cajado no joelho ou numa superfície sólida; ele se destrói e solta a magia restante numa explosão esférica de 9 m de raio. Você tem 50% de chance de ir na hora para um plano aleatório e escapar; se não escapar, sofre dano de força igual a 16 × as cargas restantes. As outras criaturas na área fazem um teste de resistência de Destreza CD 17 e, se falharem, sofrem dano conforme a distância do centro: até 3 m, 8 × as cargas; de 3 a 6 m, 6 ×; de 6 a 9 m, 4 ×; metade se passarem.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "4d6+2" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "cajado-da-piton", name: "Cajado da Píton", srdName: "Staff of the Python",
    category: "Cajado", rarity: "muito raro", attunement: true, attunementNote: "por um clérigo, druida ou bruxo",
    description: "Com uma ação e a palavra de comando, jogue o cajado no chão a até 3 m: ele vira uma cobra constritora gigante sob seu controle, com iniciativa própria. Com uma ação bônus e a palavra de novo, ele volta a ser cajado no espaço da cobra. No seu turno, se ela estiver a até 18 m e você não estiver incapacitado, você a comanda mentalmente: decide a ação e o movimento do próximo turno dela ou dá uma ordem geral (atacar inimigos, guardar um lugar). Se a cobra chegar a 0 PV, morre, volta a ser cajado e ele se despedaça. Se voltar à forma de cajado antes disso, recupera todos os PV.",
  },
  {
    id: "cajado-das-florestas", name: "Cajado das Florestas", srdName: "Staff of the Woodlands",
    category: "Cajado", rarity: "raro", attunement: true, attunementNote: "por um druida",
    description: "Bordão mágico com +2 nas jogadas de ataque e de dano; segurando-o, você ganha +2 nas jogadas de ataque mágico. Tem 10 cargas e recupera 1d6 + 4 gastas todo amanhecer; ao gastar a última, role d20: no 1, perde as propriedades e vira bordão comum. Magias (com uma ação e a sua CD): Amizade com Animais (1 carga), Despertar (5), Pele de Árvore (2), Localizar Animais ou Plantas (2), Falar com Animais (1), Falar com Plantas (3) ou Muralha de Espinhos (6); e Passos sem Pegadas sem gastar carga. Forma de árvore: com uma ação, finque uma ponta em terra fértil e gaste 1 carga para o cajado virar uma árvore saudável de 18 m de altura, tronco de 1,5 m de diâmetro e copa de 6 m de raio. Parece comum, mas Detectar Magia revela uma aura fraca de transmutação. Tocando a árvore, com outra ação e a palavra de comando, ela volta a ser cajado, e quem estiver nela cai.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+4" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "pedra-de-controle-de-elementais-da-terra", name: "Pedra de Controle de Elementais da Terra", srdName: "Stone of Controlling Earth Elementals",
    category: "Item maravilhoso", rarity: "raro", attunement: false,
    description: "Com a pedra tocando o chão, use uma ação e diga a palavra de comando para invocar um elemental da terra, como se conjurasse Conjurar Elemental. Só volta a funcionar assim no próximo amanhecer. Pesa 2,5 kg.",
  },
  {
    id: "pedra-da-sorte", name: "Pedra da Sorte", srdName: "Stone of Good Luck (Luckstone)",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Com esta ágata polida consigo, você ganha +1 nos testes de atributo e nos testes de resistência.",
  },
  {
    id: "lamina-solar", name: "Lâmina Solar", srdName: "Sun Blade",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Parece só o punho de uma espada longa. Segurando-o, com uma ação bônus você faz surgir ou desaparecer uma lâmina de radiância pura. Com a lâmina, é uma espada longa mágica com a propriedade acuidade; quem tem proficiência com espada curta ou espada longa tem proficiência com ela. Você tem +2 nas jogadas de ataque e de dano, e ela causa dano radiante no lugar de cortante; contra mortos-vivos, causa 1d8 de dano radiante extra. A lâmina dá luz plena num raio de 4,5 m e penumbra por mais 4,5 m, e essa luz é luz solar. Com uma ação, aumente ou diminua cada raio em 1,5 m, até no máximo 9 m e no mínimo 3 m cada.",
    rolls: [{ id: "r1", label: "Dano", expr: "1d8+2" }, { id: "r2", label: "Extra (morto-vivo)", expr: "1d8" }],
  },
  {
    id: "espada-ladra-de-vida", name: "Espada Ladra de Vida", srdName: "Sword of Life Stealing",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Qualquer espada. Quando você tira 20 numa jogada de ataque com esta arma mágica, o alvo sofre 3d6 de dano necrótico extra, se não for constructo nem morto-vivo, e você ganha PV temporários iguais a esse dano extra.",
    rolls: [{ id: "r1", label: "Extra no 20", expr: "3d6" }],
  },
  {
    id: "espada-afiada", name: "Espada Afiada", srdName: "Sword of Sharpness",
    category: "Arma", rarity: "muito raro", attunement: true,
    description: "Qualquer espada que cause dano cortante. Ao acertar um objeto com ela, os dados de dano da arma rolam o máximo. Quando você tira 20 numa jogada de ataque contra uma criatura, ela sofre 4d6 de dano cortante extra; role outro d20 e, se der 20, você decepa um membro dela (o Mestre decide o efeito), ou uma parte do corpo se ela não tiver membros. Com a palavra de comando, a lâmina dá luz plena num raio de 3 m e penumbra por mais 3 m; repetir a palavra ou embainhar apaga a luz.",
    rolls: [{ id: "r1", label: "Extra no 20", expr: "4d6" }, { id: "r2", label: "Decepar", expr: "1d20" }],
  },
  {
    id: "espada-das-feridas", name: "Espada das Feridas", srdName: "Sword of Wounding",
    category: "Arma", rarity: "raro", attunement: true,
    description: "Qualquer espada. PV perdidos pelo dano desta arma só voltam com descanso curto ou longo, nunca por regeneração, magia ou outro meio. Uma vez por turno, ao acertar uma criatura, você pode feri-la. No início de cada turno dela, sofre 1d4 de dano necrótico por ferida que você causou e então faz um teste de resistência de Constituição CD 15; se passar, encerra todas essas feridas. Ou ela, ou alguém a até 1,5 m, pode usar uma ação para um teste de Sabedoria (Medicina) CD 15, encerrando as feridas se passar.",
    rolls: [{ id: "r1", label: "Ferida (cada)", expr: "1d4" }],
  },
  {
    id: "talisma-do-bem-puro", name: "Talismã do Bem Puro", srdName: "Talisman of Pure Good",
    category: "Item maravilhoso", rarity: "lendário", attunement: true, attunementNote: "por uma criatura de tendência boa",
    description: "Símbolo poderoso da bondade. Uma criatura nem boa nem má que toca o talismã sofre 6d6 de dano radiante; uma criatura má, 8d6. Ambas sofrem o dano de novo a cada turno que terminam segurando ou carregando o talismã. Se você é clérigo ou paladino de tendência boa, pode usá-lo como símbolo sagrado e ganha +2 nas jogadas de ataque mágico enquanto o usa ou segura. Tem 7 cargas. Usando ou segurando o talismã, com uma ação gaste 1 carga e escolha uma criatura no chão que você veja a até 36 m: se ela for de tendência má, uma fenda em chamas se abre sob ela, que faz um teste de resistência de Destreza CD 20 ou cai na fenda e é destruída sem deixar restos; a fenda se fecha sem deixar rastro. Ao gastar a última carga, o talismã se desfaz em pontos de luz dourada.",
    rolls: [{ id: "r1", label: "Toque (neutro)", expr: "6d6" }, { id: "r2", label: "Toque (mau)", expr: "8d6" }],
  },
  {
    id: "talisma-do-mal-supremo", name: "Talismã do Mal Supremo", srdName: "Talisman of Ultimate Evil",
    category: "Item maravilhoso", rarity: "lendário", attunement: true, attunementNote: "por uma criatura de tendência má",
    description: "Símbolo do mal sem arrependimento. Uma criatura nem boa nem má que toca o talismã sofre 6d6 de dano necrótico; uma criatura boa, 8d6. Ambas sofrem o dano de novo a cada turno que terminam segurando ou carregando o talismã. Se você é clérigo ou paladino de tendência má, pode usá-lo como símbolo sagrado e ganha +2 nas jogadas de ataque mágico enquanto o usa ou segura. Tem 6 cargas. Usando ou segurando o talismã, com uma ação gaste 1 carga e escolha uma criatura no chão que você veja a até 36 m: se ela for de tendência boa, uma fenda em chamas se abre sob ela, que faz um teste de resistência de Destreza CD 20 ou cai na fenda e é destruída sem deixar restos; a fenda se fecha sem deixar rastro. Ao gastar a última carga, o talismã se dissolve numa gosma fedorenta.",
    rolls: [{ id: "r1", label: "Toque (neutro)", expr: "6d6" }, { id: "r2", label: "Toque (bom)", expr: "8d6" }],
  },
  {
    id: "talisma-da-esfera", name: "Talismã da Esfera", srdName: "Talisman of the Sphere",
    category: "Item maravilhoso", rarity: "lendário", attunement: true,
    description: "Segurando o talismã, você dobra seu bônus de proficiência nos testes de Inteligência (Arcanismo) para controlar uma Esfera da Aniquilação. Quando começa o turno controlando uma esfera, pode usar uma ação para levitá-la 3 m mais 3 m × seu modificador de Inteligência.",
  },
  {
    id: "tomo-do-pensamento-claro", name: "Tomo do Pensamento Claro", srdName: "Tome of Clear Thought",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Livro de exercícios de memória e lógica, com palavras carregadas de magia. Se você passar 48 horas, em no máximo 6 dias, estudando o conteúdo e seguindo as orientações, sua Inteligência aumenta em 2, e o máximo desse atributo também. Depois o tomo perde a magia, que só volta em um século.",
  },
  {
    id: "tomo-da-lideranca-e-influencia", name: "Tomo da Liderança e Influência", srdName: "Tome of Leadership and Influence",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Livro de orientações para influenciar e cativar os outros, com palavras carregadas de magia. Se você passar 48 horas, em no máximo 6 dias, estudando o conteúdo e seguindo as orientações, seu Carisma aumenta em 2, e o máximo desse atributo também. Depois o tomo perde a magia, que só volta em um século.",
  },
  {
    id: "tomo-da-compreensao", name: "Tomo da Compreensão", srdName: "Tome of Understanding",
    category: "Item maravilhoso", rarity: "muito raro", attunement: false,
    description: "Livro de exercícios de intuição e percepção, com palavras carregadas de magia. Se você passar 48 horas, em no máximo 6 dias, estudando o conteúdo e seguindo as orientações, sua Sabedoria aumenta em 2, e o máximo desse atributo também. Depois o tomo perde a magia, que só volta em um século.",
  },
  {
    id: "tridente-do-comando-dos-peixes", name: "Tridente do Comando dos Peixes", srdName: "Trident of Fish Command",
    category: "Arma", rarity: "incomum", attunement: true,
    description: "Arma mágica com 3 cargas; recupera 1d3 gastas todo amanhecer. Carregando-o, use uma ação e 1 carga para conjurar Dominar Besta (CD 15) numa fera com deslocamento de natação natural.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "solvente-universal", name: "Solvente Universal", srdName: "Universal Solvent",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Tubo com um líquido leitoso de cheiro forte de álcool. Com uma ação, despeje o conteúdo numa superfície ao seu alcance: o líquido dissolve na hora até 30 × 30 cm de qualquer adesivo que tocar, inclusive Cola Soberana.",
  },
  {
    id: "arma-cruel", name: "Arma Cruel", srdName: "Vicious Weapon",
    category: "Arma", rarity: "raro", attunement: false,
    description: "Qualquer arma. Quando você tira 20 na jogada de ataque com esta arma mágica, o acerto crítico causa 2d6 de dano extra do tipo da arma.",
    rolls: [{ id: "r1", label: "Extra no crítico", expr: "2d6" }],
  },
  {
    id: "espada-vorpal", name: "Espada Vorpal", srdName: "Vorpal Sword",
    category: "Arma", rarity: "lendário", attunement: true,
    description: "Qualquer espada que cause dano cortante. Você tem +3 nas jogadas de ataque e de dano com esta arma mágica, e ela ignora resistência a dano cortante. Quando você tira 20 na jogada de ataque contra uma criatura com pelo menos uma cabeça, corta uma delas; a criatura morre se não puder viver sem ela. É imune quem é imune a dano cortante, não tem ou não precisa de cabeça, tem ações lendárias ou é grande demais na opinião do Mestre; essa criatura sofre 6d8 de dano cortante extra no lugar.",
    rolls: [{ id: "r1", label: "Extra (sem decapitar)", expr: "6d8" }],
  },
  {
    id: "varinha-da-prisao", name: "Varinha da Prisão", srdName: "Wand of Binding",
    category: "Varinha", rarity: "raro", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Magias: segurando-a, com uma ação, gaste cargas para conjurar (CD 17) Imobilizar Monstro (5 cargas) ou Imobilizar Pessoa (2). Fuga assistida: segurando-a, use sua reação e 1 carga para ter vantagem num teste de resistência para não ficar paralisado ou restringido, ou gaste 1 carga para ter vantagem num teste para escapar de agarrão.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-de-detectar-inimigos", name: "Varinha de Detectar Inimigos", srdName: "Wand of Enemy Detection",
    category: "Varinha", rarity: "raro", attunement: true,
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, use uma ação, gaste 1 carga e diga a palavra de comando: pelo próximo minuto, você sabe a direção (não a distância) da criatura hostil mais próxima a até 18 m, mesmo etérea, invisível, disfarçada ou escondida. O efeito acaba se você soltar a varinha.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-do-medo", name: "Varinha do Medo", srdName: "Wand of Fear",
    category: "Varinha", rarity: "raro", attunement: true,
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Comando: segurando-a, com uma ação e 1 carga, mande outra criatura fugir ou se prostrar, como na magia Comando (CD 15). Cone de medo: com uma ação e 2 cargas, a ponta solta um cone de luz âmbar de 18 m; cada criatura no cone faz um teste de resistência de Sabedoria CD 15 ou fica amedrontada por você por 1 minuto. Assim amedrontada, ela gasta os turnos tentando se afastar ao máximo, não entra de propósito a até 9 m de você e não pode usar reações; como ação, só pode Disparar ou tentar escapar do que a prende, ou Esquivar se não tiver para onde ir. Repete o teste no fim de cada turno dela e se livra se passar.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-de-bolas-de-fogo", name: "Varinha de Bolas de Fogo", srdName: "Wand of Fireballs",
    category: "Varinha", rarity: "raro", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, com uma ação, gaste cargas para conjurar Bola de Fogo (CD 15): 1 carga para a versão de 3º nível e +1 nível por carga extra.",
    rolls: [{ id: "r1", label: "Bola de Fogo (1 carga)", expr: "8d6" }, { id: "r2", label: "Bola de Fogo (2 cargas)", expr: "9d6" }, { id: "r3", label: "Bola de Fogo (3 cargas)", expr: "10d6" }, { id: "r4", label: "Cargas ao amanhecer", expr: "1d6+1" }],
  },
  {
    id: "varinha-de-relampagos", name: "Varinha de Relâmpagos", srdName: "Wand of Lightning Bolts",
    category: "Varinha", rarity: "raro", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, com uma ação, gaste cargas para conjurar Relâmpago (CD 15): 1 carga para a versão de 3º nível e +1 nível por carga extra.",
    rolls: [{ id: "r1", label: "Relâmpago (1 carga)", expr: "8d6" }, { id: "r2", label: "Relâmpago (2 cargas)", expr: "9d6" }, { id: "r3", label: "Relâmpago (3 cargas)", expr: "10d6" }, { id: "r4", label: "Cargas ao amanhecer", expr: "1d6+1" }],
  },
  {
    id: "varinha-de-detectar-magia", name: "Varinha de Detectar Magia", srdName: "Wand of Magic Detection",
    category: "Varinha", rarity: "incomum", attunement: false,
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Segurando-a, gaste 1 carga e uma ação para conjurar Detectar Magia.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "varinha-de-misseis-magicos", name: "Varinha de Mísseis Mágicos", srdName: "Wand of Magic Missiles",
    category: "Varinha", rarity: "incomum", attunement: false,
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, com uma ação, gaste cargas para conjurar Mísseis Mágicos: 1 carga para a versão de 1º nível (três dardos) e +1 nível, um dardo a mais, por carga extra.",
    rolls: [{ id: "r1", label: "Dardo (cada)", expr: "1d4+1" }, { id: "r2", label: "Três dardos", expr: "3d4+3" }, { id: "r3", label: "Cargas ao amanhecer", expr: "1d6+1" }],
  },
  {
    id: "varinha-da-paralisia", name: "Varinha da Paralisia", srdName: "Wand of Paralysis",
    category: "Varinha", rarity: "raro", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, com uma ação e 1 carga, um raio azul fino sai da ponta até uma criatura que você veja a até 18 m, que faz um teste de resistência de Constituição CD 15 ou fica paralisada por 1 minuto, repetindo o teste no fim de cada turno dela.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-da-polimorfia", name: "Varinha da Polimorfia", srdName: "Wand of Polymorph",
    category: "Varinha", rarity: "muito raro", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, com uma ação e 1 carga, conjure Polimorfia (CD 15).",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-dos-segredos", name: "Varinha dos Segredos", srdName: "Wand of Secrets",
    category: "Varinha", rarity: "incomum", attunement: false,
    description: "Tem 3 cargas e recupera 1d3 gastas todo amanhecer. Segurando-a, com uma ação e 1 carga, se houver uma porta secreta ou armadilha a até 9 m, a varinha pulsa e aponta para a mais próxima.",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d3" }],
  },
  {
    id: "varinha-da-teia", name: "Varinha da Teia", srdName: "Wand of Web",
    category: "Varinha", rarity: "incomum", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 gastas todo amanhecer; ao gastar a última, role d20: no 1, vira cinzas e se destrói. Segurando-a, com uma ação e 1 carga, conjure Teia (CD 15).",
    rolls: [{ id: "r1", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r2", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-das-maravilhas", name: "Varinha das Maravilhas", srdName: "Wand of Wonder",
    category: "Varinha", rarity: "raro", attunement: true, attunementNote: "por um conjurador",
    description: "Tem 7 cargas e recupera 1d6 + 1 por amanhecer; ao gastar a última, role d20: no 1, vira pó. Com uma ação e 1 carga, escolha um alvo a até 36 m (criatura, objeto ou ponto) e role d100. Magias: CD 15, alcance 36 m, área centrada no alvo; com vários afetados possíveis, o Mestre sorteia. 01-05 Lentidão. 06-10 Fogo das Fadas. 11-15 você fica atordoado até o início do seu próximo turno, crente de que algo incrível aconteceu. 16-20 Lufada de Vento. 21-25 Detectar Pensamentos no alvo (sem criatura, você sofre 1d6 de dano psíquico). 26-30 Nuvem Fétida. 31-33 chuva forte num raio de 18 m, levemente obscurecido, até o seu próximo turno. 34-36 surge junto ao alvo um animal fora do seu controle (d100: 01-25 rinoceronte, 26-50 elefante, 51-100 rato). 37-46 Relâmpago. 47-49 600 borboletas enormes enchem um raio de 9 m por 10 minutos (escuridão densa). 50-53 aumenta o alvo como Aumentar/Reduzir (se não der, ou sem criatura, o alvo é você). 54-58 Escuridão. 59-62 grama cresce num raio de 18 m (a que já existe fica dez vezes maior por 1 minuto). 63-65 um objeto solto de até 3 m, a até 36 m do alvo, some no Plano Etéreo (o Mestre escolhe). 66-69 você se encolhe como Aumentar/Reduzir. 70-79 Bola de Fogo. 80-84 Invisibilidade em você. 85-87 brotam folhas no alvo, que caem em 24 horas. 88-90 jato de 1d4 × 10 gemas de 1 po numa linha de 9 m por 1,5 m; 1 de dano contundente por gema, dividido entre quem está na linha. 91-95 clarão num raio de 9 m a partir de você: quem enxerga, você incluso, faz um teste de resistência de Constituição CD 15 ou fica cego por 1 minuto (repete no fim de cada turno). 96-97 a pele do alvo fica azul-vivo por 1d10 dias. 98-100 o alvo (ou você, sem criatura) faz um teste de resistência de Constituição CD 15: falhando por 5 ou mais, fica petrificado; outra falha o deixa restringido até repetir o teste no fim do próximo turno (falha, petrificado; sucesso, livre); só Restauração Maior ou parecida desfaz.",
    rolls: [{ id: "r1", label: "Efeito", expr: "1d100" }, { id: "r2", label: "Cargas ao amanhecer", expr: "1d6+1" }, { id: "r3", label: "Última carga", expr: "1d20" }],
  },
  {
    id: "varinha-do-mago-de-guerra", name: "Varinha do Mago de Guerra, +1, +2 ou +3", srdName: "Wand of the War Mage, +1, +2, or +3",
    category: "Varinha", rarity: "varia", attunement: true, attunementNote: "por um conjurador",
    rarities: ["incomum", "raro", "muito raro"],
    description: "Segurando a varinha, você ganha um bônus nas jogadas de ataque mágico conforme a raridade: +1 (incomum), +2 (rara) ou +3 (muito rara). Além disso, ignora meia cobertura ao fazer ataques mágicos.",
  },
  {
    id: "arma-mais-1-2-3", name: "Arma, +1, +2 ou +3", srdName: "Weapon, +1, +2, or +3",
    category: "Arma", rarity: "varia", attunement: false,
    rarities: ["incomum", "raro", "muito raro"],
    description: "Qualquer arma. Você tem um bônus nas jogadas de ataque e de dano com esta arma mágica, conforme a raridade: +1 (incomum), +2 (rara) ou +3 (muito rara).",
  },
  {
    id: "poco-dos-muitos-mundos", name: "Poço dos Muitos Mundos", srdName: "Well of Many Worlds",
    category: "Item maravilhoso", rarity: "lendário", attunement: false,
    description: "Pano preto fino, macio como seda, dobrado no tamanho de um lenço; aberto, é um círculo de 1,8 m de diâmetro. Com uma ação, abra-o sobre uma superfície sólida para criar um portal de mão dupla para outro mundo ou plano de existência; a cada vez, o Mestre decide para onde leva. Com uma ação, segure as bordas e dobre o pano para fechar o portal. Depois de abrir um portal, só abre outro após 1d8 horas.",
    rolls: [{ id: "r1", label: "Recarga (horas)", expr: "1d8" }],
  },
  {
    id: "leque-do-vento", name: "Leque do Vento", srdName: "Wind Fan",
    category: "Item maravilhoso", rarity: "incomum", attunement: false,
    description: "Segurando o leque, com uma ação você conjura Lufada de Vento (CD 13) com ele. Depois disso, o ideal é só usar de novo no próximo amanhecer: cada uso antes disso tem 20% de chance cumulativa de falhar e o leque virar trapos inúteis, sem magia.",
    rolls: [{ id: "r1", label: "Chance de rasgar (20% por uso)", expr: "1d100" }],
  },
  {
    id: "botas-aladas", name: "Botas Aladas", srdName: "Winged Boots",
    category: "Item maravilhoso", rarity: "incomum", attunement: true,
    description: "Calçando as botas, você tem deslocamento de voo igual ao de caminhada. Voa por até 4 horas no total, de uma vez ou em vários voos, cada um gastando no mínimo 1 minuto. Se estiver voando quando o tempo acabar, desce 9 m por rodada até pousar. As botas recuperam 2 horas de voo a cada 12 horas sem uso.",
  },
  {
    id: "asas-de-voo", name: "Asas de Voo", srdName: "Wings of Flying",
    category: "Item maravilhoso", rarity: "raro", attunement: true,
    description: "Vestindo este manto, com uma ação e a palavra de comando, ele vira um par de asas de morcego ou de ave nas suas costas por 1 hora ou até você repetir a palavra com uma ação. As asas dão deslocamento de voo de 18 m. Quando somem, só podem ser usadas de novo após 1d12 horas.",
    rolls: [{ id: "r1", label: "Recarga (horas)", expr: "1d12" }],
  },
];
