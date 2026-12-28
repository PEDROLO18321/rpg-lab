// Divindades do catálogo. Nomes, símbolos, crenças e descrições são criações
// próprias do Ficha Forge; a mecânica (poderes concedidos, canal de energia, arma,
// obrigações) é conteúdo aberto sob a OGL 1.0a (texto em /licencas/ogl).
// Os `id` são antigos e continuam iguais porque as fichas salvas apontam para
// eles. Sem I/O: só dados e regras puras. Fonte única do vínculo deus<->poder:
// `grantedPowers` aqui; os testes conferem que bate com `Power.gods`.

import { GRANTED_POWER_LIST } from "./powers/granted";
import type { Power } from "./powers/types";

export type EnergyChannel = "Positiva" | "Negativa" | "Qualquer";

export interface God {
  id: string;
  name: string;
  title: string;
  symbol: string;
  beliefs: string;          // Crenças e Objetivos (paráfrase)
  edict: string;            // Obrigações & Restrições (paráfrase)
  grantedPowers: string[];  // ids em GRANTED_POWERS
  energyChannel: EnergyChannel;
  favoredWeapon: string;    // "Nenhuma" quando o deus não tem arma preferida
  description: string;
  // Quem pode ser devoto: raça OU classe listada (humanos e clérigos sempre podem).
  devotos: { races: string[]; classes: string[]; any?: boolean; note?: string };
  paladinAllowed: boolean;
  clericAllowed: boolean;   // clérigos podem servir qualquer deus maior
  druidAllowed: boolean;
  source: "JdA";
  page: number;
}

const g = (x: Omit<God, "clericAllowed" | "source" | "druidAllowed" | "paladinAllowed"> & { paladinAllowed?: boolean; druidAllowed?: boolean }): God => ({
  clericAllowed: true, paladinAllowed: false, druidAllowed: false, source: "JdA", ...x,
});

export const GODS: God[] = [
  g({ id: "aharadak", name: "Vorhul", title: "Deus da Ruína", symbol: "Olho rubro aberto no centro de uma mandíbula",
    beliefs: "Servir à Ruína e abrir caminho para ela; tratar regras e afetos como correntes; aceitar que tudo o que existe vai apodrecer.",
    edict: "Seguidores que tentam se conter pagam por isso: no início de toda cena de ação rolam 1d6 e, em resultado ímpar, ficam fascinados na primeira rodada (mesmo se imunes).",
    grantedPowers: ["afinidade-com-a-tormenta", "extase-da-loucura", "percepcao-temporal", "rejeicao-divina"],
    energyChannel: "Negativa", favoredWeapon: "Corrente de espinhos",
    description: "Uma fome antiga que aprendeu a falar. Quem a escuta por tempo demais passa a responder.",
    devotos: { races: [], classes: [], any: true, note: "Qualquer raça ou classe." }, page: 96 }),
  g({ id: "allihanna", name: "Sylvara", title: "Deusa dos Bosques", symbol: "Folha aberta sobre uma pegada",
    beliefs: "Cuidar das matas e dos bichos, ensinar as vilas a viver sem devastar e enfrentar mortos-vivos e monstros que adoecem a terra.",
    edict: "Não usa armadura nem escudo de metal (só acolchoada, couro, gibão de peles, escudo leve ou materiais não metálicos). Não descansa em comunidade maior que uma aldeia (nesse caso não recupera PV nem PM).",
    grantedPowers: ["compreender-os-ermos", "dedo-verde", "descanso-natural", "voz-da-natureza"],
    energyChannel: "Positiva", favoredWeapon: "Bordão",
    description: "Dizem que cada floresta antiga é um dos sonhos dela. Druidas e caçadores pedem licença antes de entrar.",
    devotos: { races: ["dahllan", "elfo", "silfide"], classes: ["barbaro", "cacador", "druida"] }, druidAllowed: true, page: 97 }),
  g({ id: "arsenal", name: "Hadrok", title: "Deus da Guerra", symbol: "Duas armas cruzadas diante de uma muralha",
    beliefs: "Preparar-se sempre, lutar para ganhar, não pedir trégua e transformar cada fraqueza em treino.",
    edict: "É proibido ser derrotado em qualquer combate ou disputa (inclusive teste oposto de força); a derrota do grupo também viola.",
    grantedPowers: ["conjurar-arma", "coragem-total", "fe-guerreira", "sangue-de-ferro"],
    energyChannel: "Qualquer", favoredWeapon: "Martelo de guerra",
    description: "Padroeiro dos quartéis e dos campeões. Seus templos têm mais bonecos de treino do que bancos.",
    devotos: { races: ["anao", "minotauro"], classes: ["barbaro", "cavaleiro", "guerreiro", "lutador"] }, page: 98 }),
  g({ id: "azgher", name: "Solenar", title: "Deus do Sol", symbol: "Disco dourado com doze raios",
    beliefs: "Agradecer pela luz, falar a verdade, repartir o que se tem e levar claridade aonde a noite faz vítimas.",
    edict: "Mantém o rosto sempre coberto (máscara, capuz ou trapos), revelado só ao superior da ordem ou no funeral. Doa 20% de todo tesouro ao templo, em ouro.",
    grantedPowers: ["espada-solar", "fulgor-solar", "habitante-do-deserto", "inimigo-de-tenebra"],
    energyChannel: "Positiva", favoredWeapon: "Cimitarra",
    description: "O viajante que cruza o céu todo dia e vê tudo. Povos do deserto contam a ele os seus nomes ao amanhecer.",
    devotos: { races: ["aggelus", "qareen"], classes: ["arcanista", "barbaro", "cacador", "cavaleiro", "guerreiro", "nobre", "paladino"] }, paladinAllowed: true, page: 98 }),
  g({ id: "hyninn", name: "Fintel", title: "Deus dos Trapaceiros", symbol: "Máscara sorridente com uma moeda no lugar do olho",
    beliefs: "Viver de esperteza, rir da autoridade, nunca pagar o preço pedido e provar que toda tranca tem um jeito.",
    edict: "Não recusa participar de golpe, trapaça ou artimanha (exceto se prejudicar aliados) e faz um ato furtivo, ousado ou proibido por dia (ou por sessão, o que demorar mais): teste de Enganação ou Ladinagem com CD mínima 15 + metade do nível.",
    grantedPowers: ["apostar-com-o-trapaceiro", "farsa-do-fingidor", "forma-de-macaco", "golpista-divino"],
    energyChannel: "Qualquer", favoredWeapon: "Adaga",
    description: "Ganhou o próprio trono num jogo de cartas e até hoje ninguém achou a carta marcada.",
    devotos: { races: ["hynne", "goblin", "silfide"], classes: ["bardo", "bucaneiro", "ladino", "nobre"] }, page: 98 }),
  g({ id: "kallyadranoch", name: "Drakhemar", title: "Deus dos Dragões", symbol: "Espiral de escamas coloridas",
    beliefs: "Buscar grandeza, guardar o que é seu, responder toda ofensa e honrar os dragões como primeiros reis do mundo.",
    edict: "Para subir de nível, além do XP, faz oferenda em tesouro de 20% da diferença entre o dinheiro inicial do nível a alcançar e o atual (ex.: M$ 80 para o 4º nível).",
    grantedPowers: ["aura-de-medo", "escamas-draconicas", "presas-primordiais", "servos-do-dragao"],
    energyChannel: "Negativa", favoredWeapon: "Lança",
    description: "O primeiro tesouro do mundo foi dele, e ele ainda sabe o peso de cada moeda que falta.",
    devotos: { races: ["elfo", "medusa", "sulfure"], classes: ["arcanista", "cavaleiro", "guerreiro", "lutador", "nobre"] }, page: 98 }),
  g({ id: "khalmyr", name: "Justarion", title: "Deus da Justiça", symbol: "Balança equilibrada na ponta de uma lâmina",
    beliefs: "Proteger quem não tem defesa, cumprir a palavra, julgar sem pressa e dar ao culpado a chance de se corrigir.",
    edict: "Não recusa pedido de ajuda de inocentes, cumpre ordens de devotos de nível maior na igreja e só usa itens mágicos permanentes criados por devotos da mesma fé.",
    grantedPowers: ["coragem-total", "dom-da-verdade", "espada-justiceira", "reparar-injustica"],
    energyChannel: "Positiva", favoredWeapon: "Espada longa",
    description: "Juízes, cavaleiros e gente simples juram em seu nome. Ele lembra de cada juramento.",
    devotos: { races: ["aggelus", "anao"], classes: ["cavaleiro", "guerreiro", "nobre", "paladino"] }, paladinAllowed: true, page: 99 }),
  g({ id: "lena", name: "Amara", title: "Deusa da Cura", symbol: "Mãos em concha segurando uma gota de luz",
    beliefs: "Defender a vida desde o primeiro dia, tratar toda dor que encontrar e perdoar quando houver arrependimento.",
    edict: "Não causa dano letal nem perda de PV a criaturas vivas (nem fornece bônus de dano letal); pode causar dano não letal e impor condições.",
    grantedPowers: ["ataque-piedoso", "aura-restauradora", "cura-gentil", "curandeira-perfeita"],
    energyChannel: "Positiva", favoredWeapon: "Nenhuma (devotos não lançam Arma Espiritual e similares)",
    description: "Parteiras e curandeiros repetem o nome dela em voz baixa, e as feridas parecem doer menos.",
    devotos: { races: ["dahllan", "qareen"], classes: ["nobre", "paladino"] }, paladinAllowed: true, page: 99 }),
  g({ id: "lin-wu", name: "Raijun", title: "Deus da Honra", symbol: "Lâmina embainhada envolta por uma fita branca",
    beliefs: "Cumprir o dever, agir às claras, tratar adversários com respeito e reparar cada falta cometida.",
    edict: "Comportamento honrado, sem mentiras ou subterfúgios: não tenta ações que exijam Enganação, Furtividade ou Ladinagem.",
    grantedPowers: ["coragem-total", "kiai-divino", "mente-vazia", "tradicao-de-lin-wu"],
    energyChannel: "Qualquer", favoredWeapon: "Katana",
    description: "O guerreiro que perdeu tudo menos a palavra. Quem o segue vive como se ele estivesse olhando.",
    devotos: { races: ["anao"], classes: ["cavaleiro", "guerreiro", "nobre", "paladino"] }, paladinAllowed: true, page: 99 }),
  g({ id: "marah", name: "Paxiel", title: "Deusa da Paz", symbol: "Pomba pousada em um ramo em flor",
    beliefs: "Acolher, reconciliar, celebrar as coisas pequenas e mostrar que existe saída sem sangue.",
    edict: "Não causa dano, perda de PV nem condições (exceto enfeitiçado, fascinado e pasmo), nem fornece bônus de dano. Em combate só protege, cura, foge, se rende ou aceita a morte.",
    grantedPowers: ["aura-de-paz", "dom-da-esperanca", "palavras-de-bondade", "talento-artistico"],
    energyChannel: "Positiva", favoredWeapon: "Nenhuma (devotos não lançam Arma Espiritual e similares)",
    description: "Já encerrou guerras com uma canção. Seus devotos tentam repetir o feito toda semana.",
    devotos: { races: ["aggelus", "elfo", "hynne", "qareen"], classes: ["bardo", "nobre", "paladino"] }, paladinAllowed: true, page: 100 }),
  g({ id: "megalokk", name: "Gorvath", title: "Deus das Feras", symbol: "Marca de três garras",
    beliefs: "Obedecer ao instinto, tomar lugar pela força, recusar coleiras e nunca deixar um inimigo de pé.",
    edict: "Rejeita modos civilizados: não usa perícias de Inteligência ou Carisma (exceto Adestramento e Intimidação) e não prepara ação, escolhe 10 ou 20, nem lança magias sustentadas.",
    grantedPowers: ["olhar-amedrontador", "presas-primordiais", "urro-divino", "voz-dos-monstros"],
    energyChannel: "Negativa", favoredWeapon: "Maça",
    description: "Tudo o que ruge no escuro é filho dele. Não há templos, só clareiras com ossos.",
    devotos: { races: ["goblin", "medusa", "minotauro", "sulfure", "trog"], classes: ["barbaro", "cacador", "druida", "lutador"] }, druidAllowed: true, page: 101 }),
  g({ id: "nimb", name: "Kaszar", title: "Deus do Acaso", symbol: "Dado girando, sem face definida",
    beliefs: "Confiar na sorte, quebrar rotinas, rir do plano perfeito e aceitar o azar como parte do jogo.",
    edict: "Sem obrigações verdadeiras (nunca perde PM por descumprir), mas sofre –5 em perícias de Carisma e, no início de cada cena de ação, rola 1d6: em 1 fica confuso (mesmo se imune).",
    grantedPowers: ["extase-da-loucura", "poder-oculto", "sorte-dos-loucos", "transmissao-da-loucura"],
    energyChannel: "Qualquer", favoredWeapon: "Nenhuma e todas (qualquer objeto, a critério do mestre)",
    description: "Ninguém sabe o que ele quer. Talvez ele também não saiba, e essa é a graça.",
    devotos: { races: ["goblin", "qareen", "silfide"], classes: ["arcanista", "barbaro", "bardo", "bucaneiro", "ladino"] }, page: 101 }),
  g({ id: "oceano", name: "Maruan", title: "Deus das Águas", symbol: "Onda dobrada sobre uma pérola",
    beliefs: "Respeitar as marés, proteger quem vive nelas e cobrar de quem toma do mar sem devolver.",
    edict: "Só usa azagaia, lança, tridente e rede; só armaduras leves; não fica longe do oceano por mais de um mês.",
    grantedPowers: ["anfibio", "arsenal-das-profundezas", "mestre-dos-mares", "sopro-do-mar"],
    energyChannel: "Qualquer", favoredWeapon: "Tridente",
    description: "Calmo como um porto de manhã e, uma hora depois, o motivo de existirem faróis.",
    devotos: { races: ["dahllan", "hynne", "minotauro", "sereia"], classes: ["barbaro", "bucaneiro", "cacador", "druida"] }, druidAllowed: true, page: 101 }),
  g({ id: "sszzaas", name: "Nathrax", title: "Deus da Intriga", symbol: "Serpente enrolada em um punhal",
    beliefs: "Ouvir mais do que falar, guardar segredos como armas, fazer os outros lutarem por você e nunca confiar.",
    edict: "Faz um ato de traição, intriga ou corrupção por dia (ou por sessão, o que demorar mais), contra aliado ou inimigo: Enganação com CD mínima 15 + metade do nível.",
    grantedPowers: ["astucia-da-serpente", "familiar-ofidico", "presas-venenosas", "sangue-ofidico"],
    energyChannel: "Negativa", favoredWeapon: "Adaga",
    description: "Todo reino tem um culto dele. Todo rei jura que o seu não tem.",
    devotos: { races: ["medusa"], classes: ["arcanista", "bardo", "bucaneiro", "ladino", "nobre"] }, page: 102 }),
  g({ id: "tanna-toh", name: "Letária", title: "Deusa do Saber", symbol: "Livro aberto com uma chama no meio",
    beliefs: "Aprender, ensinar e registrar; desfazer mentiras e manter escolas e bibliotecas abertas para qualquer um.",
    edict: "Nunca recusa missão de buscar conhecimento ou informação, sempre diz a verdade, nunca recusa responder pergunta direta e não esconde conhecimento.",
    grantedPowers: ["conhecimento-enciclopedico", "mente-analitica", "pesquisa-abencoada", "voz-da-civilizacao"],
    energyChannel: "Qualquer", favoredWeapon: "Bordão",
    description: "Cada pergunta sincera é uma prece. As respostas ela prefere que o devoto encontre sozinho.",
    devotos: { races: ["golem", "kliren"], classes: ["arcanista", "bardo", "nobre", "paladino"] }, paladinAllowed: true, page: 102 }),
  g({ id: "tenebra", name: "Noctira", title: "Deusa da Noite", symbol: "Lua escura com um anel de estrelas",
    beliefs: "Guardar o que está oculto, honrar os mortos que ainda andam e buscar abrigo na escuridão.",
    edict: "Nunca pode ser tocado pela luz do sol: cobre-se inteiramente durante o dia, sem expor a pele.",
    grantedPowers: ["caricia-sombria", "manto-da-penumbra", "visao-nas-trevas", "zumbificar"],
    energyChannel: "Negativa", favoredWeapon: "Adaga",
    description: "Mãe de tudo o que abre os olhos quando as lamparinas se apagam.",
    devotos: { races: ["anao", "medusa", "qareen", "osteon", "sulfure", "trog"], classes: ["arcanista", "bardo", "ladino"] }, page: 103 }),
  g({ id: "thwor", name: "Grumak", title: "Deus dos Povos Goblinoides", symbol: "Punho erguido sobre uma fogueira",
    beliefs: "Unir os clãs, lutar lado a lado, não abandonar os seus e abrir espaço no mundo para quem sempre foi expulso.",
    edict: "Precisa ser aceito por um clã goblinoide, qualquer que seja a raça; trabalha pela união dos clãs, busca alianças com goblinoides e só luta contra eles em último caso.",
    grantedPowers: ["almejar-o-impossivel", "furia-divina", "olhar-amedrontador", "tropas-duyshidakk"],
    energyChannel: "Qualquer", favoredWeapon: "Machado de guerra",
    description: "Foi um chefe de guerra mortal. Os clãs o seguiram até o fim e depois continuaram seguindo.",
    devotos: { races: [], classes: [], any: true, note: "Qualquer personagem aceito por um clã goblinoide (a critério do mestre)." }, page: 103 }),
  g({ id: "thyatis", name: "Fenyra", title: "Deusa do Recomeço", symbol: "Pena em chamas sobre cinzas",
    beliefs: "Oferecer segundas chances, guiar quem se perdeu e tratar a morte como porta, não como castigo.",
    edict: "Não mata criaturas inteligentes (Int –3 ou mais): pode atacar e ferir, mas nunca levar à morte, preferindo armas e ataques não letais.",
    grantedPowers: ["ataque-piedoso", "dom-da-imortalidade", "dom-da-profecia", "dom-da-ressurreicao"],
    energyChannel: "Positiva", favoredWeapon: "Espada longa",
    description: "Queima e renasce a cada era, e por isso não desiste de ninguém.",
    devotos: { races: ["aggelus"], classes: ["cavaleiro", "guerreiro", "lutador", "paladino"] }, paladinAllowed: true, page: 104 }),
  g({ id: "valkaria", name: "Audaria", title: "Deusa da Aventura", symbol: "Estrada que sobe até uma estrela",
    beliefs: "Ir mais longe, desafiar tiranos, apostar no novo e levantar depois de cada queda.",
    edict: "Não fixa moradia: no máximo 2d10+10 dias na mesma cidade (ou vila, aldeia…) ou 1d4+2 meses no mesmo reino. Não se casa nem forma união estável.",
    grantedPowers: ["almejar-o-impossivel", "armas-da-ambicao", "coragem-total", "liberdade-divina"],
    energyChannel: "Positiva", favoredWeapon: "Mangual",
    description: "Padroeira de quem arruma a mochila antes de saber o destino.",
    devotos: { races: [], classes: [], any: true, note: "Aventureiros: membros de todas as classes." }, paladinAllowed: true, page: 104 }),
  g({ id: "wynna", name: "Mirael", title: "Deusa da Magia", symbol: "Anel de luz com sete cores",
    beliefs: "Estudar e espalhar a magia, dividir o que se aprende e usar o poder para melhorar a vida de alguém.",
    edict: "Bondade e generosidade: nunca recusa pedido de ajuda de inocente e não mata seres mágicos (elfos, meio-gênios, sílfides e outros a critério do mestre) nem conjuradores arcanos.",
    grantedPowers: ["bencao-do-mana", "centelha-magica", "escudo-magico", "teurgista-mistico"],
    energyChannel: "Qualquer", favoredWeapon: "Adaga",
    description: "Para ela, negar magia a quem pede com honestidade seria como negar água.",
    devotos: { races: ["elfo", "golem", "qareen", "silfide"], classes: ["arcanista", "bardo"] }, page: 105 }),
];

export const GOD_BY_ID: Record<string, God> = Object.fromEntries(GODS.map((x) => [x.id, x]));

// Poderes concedidos por id (cap. 2). Os poderes comuns a vários deuses existem
// uma única vez; `Power.gods` lista quem os concede.
export const GRANTED_POWERS: Record<string, Power> = Object.fromEntries(
  GRANTED_POWER_LIST.map((p) => [p.id, p]),
);

// Deuses de uso restrito por classe (listas da habilidade de classe).
export const DRUID_GOD_IDS = ["allihanna", "megalokk", "oceano"];
export const PALADIN_GOD_IDS = ["azgher", "khalmyr", "lena", "lin-wu", "marah", "tanna-toh", "thyatis", "valkaria"];

// Quantos poderes concedidos o personagem recebe ao se tornar devoto. Devoto
// comum recebe 1; clérigo, druida e paladino recebem 2 ("Devoto Fiel"/
// "Abençoado"). Clérigo do Panteão e paladino "do bem" não têm deus: 0 poderes.
export function poderesConcedidosIniciais(classId: string, comDeus = true): number {
  if (!comDeus) return 0;
  return classId === "clerigo" || classId === "druida" || classId === "paladino" ? 2 : 1;
}

// Regra de devoção (cap. 1, pág. 96): raça OU classe precisa constar em
// "Devotos" do deus; humanos e clérigos podem servir qualquer deus. Druidas e
// paladinos ficam limitados à lista da classe, mesmo que a raça esteja listada.
export function podeSerDevoto(godId: string, raceId: string, classId: string): boolean {
  const god = GOD_BY_ID[godId];
  if (!god) return false;
  if (classId === "druida") return god.druidAllowed;
  if (classId === "paladino") return god.paladinAllowed;
  if (classId === "clerigo" || raceId === "humano") return true;
  if (god.devotos.any) return true;
  return god.devotos.races.includes(raceId) || god.devotos.classes.includes(classId);
}

// Poderes concedidos disponíveis para escolha por um deus (já resolvidos).
export function poderesDoDeus(godId: string): Power[] {
  const god = GOD_BY_ID[godId];
  return god ? god.grantedPowers.map((id) => GRANTED_POWERS[id]).filter(Boolean) : [];
}
