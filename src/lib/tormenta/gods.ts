// ─── TORMENTA 20 (JdA) — Deuses do Panteão (cap. 1, pág. 96–105) ────────────
// Os 20 deuses maiores. Textos parafraseados (ver ATTRIBUTION.md). Os poderes
// concedidos são ids de GRANTED_POWERS (cap. 2). Sem I/O: só dados e regras puras.
// Fonte única de verdade do vínculo deus<->poder: `grantedPowers` aqui; os
// testes conferem que bate com `Power.gods` em powers/granted.ts.
//
// IDs de raça usados em `devotos.races` seguem races.ts (aggelus, anao, dahllan,
// elfo, goblin, golem, hynne, kliren, medusa, minotauro, osteon, qareen,
// sereia, silfide, sulfure, trog, humano...). Se a frente de raças renomear um
// id, atualizar aqui.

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
  g({ id: "aharadak", name: "Aharadak", title: "Deus da Tormenta", symbol: "Olho de pupila vertical cercado de espinhos",
    beliefs: "Reverenciar a Tormenta e anunciar sua chegada; praticar devassidão e perversão; deturpar o que é correto e abraçar agonia, crueldade e loucura.",
    edict: "Devotos que resistem a cometer atrocidades pagam um preço: no início de toda cena de ação, rolam 1d6; em resultado ímpar ficam fascinados na primeira rodada (mesmo se imunes).",
    grantedPowers: ["afinidade-com-a-tormenta", "extase-da-loucura", "percepcao-temporal", "rejeicao-divina"],
    energyChannel: "Negativa", favoredWeapon: "Corrente de espinhos",
    description: "Antigo lorde da Tormenta que ascendeu ao Panteão; cultuado só pelos mais depravados.",
    devotos: { races: [], classes: [], any: true, note: "Qualquer raça ou classe." }, page: 96 }),
  g({ id: "allihanna", name: "Allihanna", title: "Deusa da Natureza", symbol: "Pequena árvore (ou o animal totêmico do devoto)",
    beliefs: "Reverenciar os seres da natureza, proteger a vida selvagem, promover harmonia entre natureza e civilização e combater monstros e mortos-vivos que perturbam o equilíbrio.",
    edict: "Não usa armadura nem escudo de metal (só acolchoada, couro, gibão de peles, escudo leve ou materiais não metálicos). Não descansa em comunidade maior que uma aldeia (nesse caso não recupera PV nem PM).",
    grantedPowers: ["compreender-os-ermos", "dedo-verde", "descanso-natural", "voz-da-natureza"],
    energyChannel: "Positiva", favoredWeapon: "Bordão",
    description: "Divindade principal dos druidas, também cultuada por bárbaros.",
    devotos: { races: ["dahllan", "elfo", "silfide"], classes: ["barbaro", "cacador", "druida"] }, druidAllowed: true, page: 97 }),
  g({ id: "arsenal", name: "Arsenal", title: "Deus da Guerra", symbol: "Martelo de guerra e espada longa cruzados sobre um escudo",
    beliefs: "Promover guerra e conflito, vencer a qualquer custo, nunca oferecer nem aceitar rendição, eliminar as próprias fraquezas e criar condições de vitória quando não existirem.",
    edict: "É proibido ser derrotado em qualquer combate ou disputa (inclusive teste oposto de força); a derrota do grupo também viola.",
    grantedPowers: ["conjurar-arma", "coragem-total", "fe-guerreira", "sangue-de-ferro"],
    energyChannel: "Qualquer", favoredWeapon: "Martelo de guerra",
    description: "Ex-mortal que derrotou o antigo deus da guerra em combate e tomou seu lugar.",
    devotos: { races: ["anao", "minotauro"], classes: ["barbaro", "cavaleiro", "guerreiro", "lutador"] }, page: 98 }),
  g({ id: "azgher", name: "Azgher", title: "Deus-Sol", symbol: "Sol dourado",
    beliefs: "Gratidão ao sol, honestidade, caridade e altruísmo; proteger necessitados, oferecer clemência e combater o mal.",
    edict: "Mantém o rosto sempre coberto (máscara, capuz ou trapos), revelado só ao sumo-sacerdote ou no funeral. Doa 20% de todo tesouro à igreja, em ouro.",
    grantedPowers: ["espada-solar", "fulgor-solar", "habitante-do-deserto", "inimigo-de-tenebra"],
    energyChannel: "Positiva", favoredWeapon: "Cimitarra",
    description: "Deus-Sol dos povos do deserto, de viajantes e de quem combate as trevas.",
    devotos: { races: ["aggelus", "qareen"], classes: ["arcanista", "barbaro", "cacador", "cavaleiro", "guerreiro", "nobre", "paladino"] }, paladinAllowed: true, page: 98 }),
  g({ id: "hyninn", name: "Hyninn", title: "Deus da Trapaça", symbol: "Adaga atravessando uma máscara, ou uma raposa",
    beliefs: "Astúcia e esperteza, mostrar que honestidade leva ao fracasso, desafiar lei e ordem e levar vantagem em tudo.",
    edict: "Não recusa participar de golpe, trapaça ou artimanha (exceto se prejudicar aliados) e faz um ato furtivo, ousado ou proibido por dia (ou por sessão, o que demorar mais): teste de Enganação ou Ladinagem com CD mínima 15 + metade do nível.",
    grantedPowers: ["apostar-com-o-trapaceiro", "farsa-do-fingidor", "forma-de-macaco", "golpista-divino"],
    energyChannel: "Qualquer", favoredWeapon: "Adaga",
    description: "Deus ardiloso, favorito de foras da lei, piratas e golpistas.",
    devotos: { races: ["hynne", "goblin", "silfide"], classes: ["bardo", "bucaneiro", "ladino", "inventor", "nobre"] }, page: 98 }),
  g({ id: "kallyadranoch", name: "Kallyadranoch", title: "Deus dos Dragões", symbol: "Escamas de cinco cores diferentes",
    beliefs: "Soberania, orgulho e majestade; acumular riquezas, proteger posses e dignidade, ser implacável com inimigos e reverenciar dragões.",
    edict: "Para subir de nível, além do XP, faz oferenda em tesouro de 20% da diferença entre o dinheiro inicial do nível a alcançar e o atual (ex.: T$ 80 para o 4º nível).",
    grantedPowers: ["aura-de-medo", "escamas-draconicas", "presas-primordiais", "servos-do-dragao"],
    energyChannel: "Negativa", favoredWeapon: "Lança",
    description: "Deus dos dragões, restaurado ao Panteão; venerado também por arcanistas malignos.",
    devotos: { races: ["elfo", "medusa", "sulfure"], classes: ["arcanista", "cavaleiro", "guerreiro", "lutador", "nobre"] }, page: 98 }),
  g({ id: "khalmyr", name: "Khalmyr", title: "Deus da Justiça", symbol: "Espada sobreposta a uma balança",
    beliefs: "Caridade e altruísmo, defender lei, ordem e necessitados, combater mentira, crime e mal, oferecer perdão e lutar o bom combate.",
    edict: "Não recusa pedido de ajuda de inocentes, cumpre ordens de devotos de nível maior na igreja e só usa itens mágicos permanentes criados por devotos de Khalmyr.",
    grantedPowers: ["coragem-total", "dom-da-verdade", "espada-justiceira", "reparar-injustica"],
    energyChannel: "Positiva", favoredWeapon: "Espada longa",
    description: "Antigo líder do Panteão; as duas maiores ordens de cavalaria foram criadas em sua honra.",
    devotos: { races: ["aggelus", "anao"], classes: ["cavaleiro", "guerreiro", "nobre", "paladino"] }, paladinAllowed: true, page: 99 }),
  g({ id: "lena", name: "Lena", title: "Deusa da Vida", symbol: "Lua crescente prateada",
    beliefs: "Proteger a vida, reverenciar fertilidade, maternidade e infância, caridade, perdão e aliviar a dor física, mental ou espiritual.",
    edict: "Não causa dano letal nem perda de PV a criaturas vivas (nem fornece bônus de dano letal); pode causar dano não letal e impor condições. Só mulheres são devotas; clériga precisa ter dado à luz antes de receber poderes. Paladinos podem ser homens ou mulheres.",
    grantedPowers: ["ataque-piedoso", "aura-restauradora", "cura-gentil", "curandeira-perfeita"],
    energyChannel: "Positiva", favoredWeapon: "Nenhuma (devotos não lançam Arma Espiritual e similares)",
    description: "Deusa da vida e da fertilidade, servida quase só por mulheres.",
    devotos: { races: ["dahllan", "qareen"], classes: ["nobre", "paladino"], note: "Apenas mulheres (exceto paladinos)." }, paladinAllowed: true, page: 99 }),
  g({ id: "lin-wu", name: "Lin-Wu", title: "Deus Samurai", symbol: "Placa de metal com a silhueta de um dragão-serpente celestial",
    beliefs: "Honra acima de tudo, proteger Tamu-ra e o Reinado, honestidade, coragem, cortesia, compaixão, lealdade e buscar redenção após a desonra.",
    edict: "Comportamento honrado, sem mentiras ou subterfúgios: não tenta ações que exijam Enganação, Furtividade ou Ladinagem. (Antigas proibições a estrangeiros e mulheres não valem mais.)",
    grantedPowers: ["coragem-total", "kiai-divino", "mente-vazia", "tradicao-de-lin-wu"],
    energyChannel: "Qualquer", favoredWeapon: "Katana",
    description: "Deus samurai, que manteve a dignidade mesmo com a quase extinção do seu povo.",
    devotos: { races: ["anao"], classes: ["cavaleiro", "guerreiro", "nobre", "paladino"] }, paladinAllowed: true, page: 99 }),
  g({ id: "marah", name: "Marah", title: "Deusa da Paz", symbol: "Coração vermelho",
    beliefs: "Amor e gratidão pela vida, paz, harmonia, felicidade, aliviar dor e trazer conforto, caridade e perdão.",
    edict: "Não causa dano, perda de PV nem condições (exceto enfeitiçado, fascinado e pasmo), nem fornece bônus de dano. Em combate só protege, cura, foge, se rende ou aceita a morte.",
    grantedPowers: ["aura-de-paz", "dom-da-esperanca", "palavras-de-bondade", "talento-artistico"],
    energyChannel: "Positiva", favoredWeapon: "Nenhuma (devotos não lançam Arma Espiritual e similares)",
    description: "Deusa cujos devotos protegem Arton sem violência.",
    devotos: { races: ["aggelus", "elfo", "hynne", "qareen"], classes: ["bardo", "nobre", "paladino"] }, paladinAllowed: true, page: 100 }),
  g({ id: "megalokk", name: "Megalokk", title: "Deus dos Monstros", symbol: "Garra de monstro",
    beliefs: "Violência e soberania do mais forte, nunca reprimir instintos, nunca ser domado, nunca perdoar e destruir inimigos.",
    edict: "Rejeita modos civilizados: não usa perícias de Inteligência ou Carisma (exceto Adestramento e Intimidação) e não prepara ação, escolhe 10 ou 20, nem lança magias sustentadas.",
    grantedPowers: ["olhar-amedrontador", "presas-primordiais", "urro-divino", "voz-dos-monstros"],
    energyChannel: "Negativa", favoredWeapon: "Maça",
    description: "Deus dos monstros, irmão sanguinário de Allihanna.",
    devotos: { races: ["goblin", "medusa", "minotauro", "sulfure", "trog"], classes: ["barbaro", "cacador", "druida", "lutador"] }, druidAllowed: true, page: 101 }),
  g({ id: "nimb", name: "Nimb", title: "Deus do Caos", symbol: "Dado de seis faces",
    beliefs: "Caos, acaso, sorte e azar; ousadia e rebeldia, desafiar regras e rejeitar o bom senso.",
    edict: "Sem obrigações verdadeiras (nunca perde PM por descumprir), mas sofre –5 em perícias de Carisma e, no início de cada cena de ação, rola 1d6: em 1 fica confuso (mesmo se imune).",
    grantedPowers: ["extase-da-loucura", "poder-oculto", "sorte-dos-loucos", "transmissao-da-loucura"],
    energyChannel: "Qualquer", favoredWeapon: "Nenhuma e todas (qualquer objeto, a critério do mestre)",
    description: "Deus do caos, mais temido do que venerado.",
    devotos: { races: ["goblin", "qareen", "silfide"], classes: ["arcanista", "barbaro", "bardo", "bucaneiro", "inventor", "ladino"] }, page: 101 }),
  g({ id: "oceano", name: "Oceano", title: "Deus dos Mares", symbol: "Concha",
    beliefs: "Reverenciar mares e seus habitantes, harmonia entre oceano e mundo seco, proteger seres marinhos e quem navega e exigir respeito ao mar.",
    edict: "Só usa azagaia, lança, tridente e rede; só armaduras leves; não fica longe do oceano por mais de um mês.",
    grantedPowers: ["anfibio", "arsenal-das-profundezas", "mestre-dos-mares", "sopro-do-mar"],
    energyChannel: "Qualquer", favoredWeapon: "Tridente",
    description: "Deus sereno dos mares, cultuado por marinheiros, piratas e povos marinhos.",
    devotos: { races: ["dahllan", "hynne", "minotauro", "sereia"], classes: ["barbaro", "bucaneiro", "cacador", "druida"] }, druidAllowed: true, page: 101 }),
  g({ id: "sszzaas", name: "Sszzaas", title: "Deus da Traição", symbol: "Naja vertendo veneno pelas presas",
    beliefs: "Mentira e trapaça, a solução mais inteligente, lealdade e confiança como fraquezas, rivalidade e desconfiança, usar recursos do inimigo e levar outros a se sacrificarem.",
    edict: "Faz um ato de traição, intriga ou corrupção por dia (ou por sessão, o que demorar mais), contra aliado ou inimigo: Enganação com CD mínima 15 + metade do nível.",
    grantedPowers: ["astucia-da-serpente", "familiar-ofidico", "presas-venenosas", "sangue-ofidico"],
    energyChannel: "Negativa", favoredWeapon: "Adaga",
    description: "Deus da traição, o mais inteligente e perigoso do Panteão.",
    devotos: { races: ["medusa"], classes: ["arcanista", "bardo", "bucaneiro", "inventor", "ladino", "nobre"] }, page: 102 }),
  g({ id: "tanna-toh", name: "Tanna-Toh", title: "Deusa do Conhecimento", symbol: "Pergaminho e pena",
    beliefs: "Reverenciar a mente racional, o conhecimento, a civilização e a verdade; promover ensino, artes e ciências, revelar mentiras e não tolerar a ignorância.",
    edict: "Nunca recusa missão de buscar conhecimento ou informação, sempre diz a verdade, nunca recusa responder pergunta direta e não esconde conhecimento.",
    grantedPowers: ["conhecimento-enciclopedico", "mente-analitica", "pesquisa-abencoada", "voz-da-civilizacao"],
    energyChannel: "Qualquer", favoredWeapon: "Bordão",
    description: "Deusa que leva educação e cultura a todos no Reinado.",
    devotos: { races: ["golem", "kliren"], classes: ["arcanista", "bardo", "inventor", "nobre", "paladino"] }, paladinAllowed: true, page: 102 }),
  g({ id: "tenebra", name: "Tenebra", title: "Deusa das Trevas", symbol: "Estrela negra de cinco pontas",
    beliefs: "Reverenciar a noite, a escuridão, a lua e as estrelas; proteger segredos e o que é oculto; reverenciar a não vida, propagar a necromancia e rejeitar o sol.",
    edict: "Nunca pode ser tocado por Azgher: cobre-se inteiramente durante o dia, sem expor pele ao sol.",
    grantedPowers: ["caricia-sombria", "manto-da-penumbra", "visao-nas-trevas", "zumbificar"],
    energyChannel: "Negativa", favoredWeapon: "Adaga",
    description: "Deusa das trevas e mãe das criaturas noturnas e subterrâneas.",
    devotos: { races: ["anao", "medusa", "qareen", "osteon", "sulfure", "trog"], classes: ["arcanista", "bardo", "ladino"] }, page: 103 }),
  g({ id: "thwor", name: "Thwor", title: "Deus dos Goblinoides", symbol: "Grande punho fechado",
    beliefs: "Lealdade, força e coragem; união entre povos goblinoides e humanoides afins, caos e mutação, proteger a cultura goblinoide e destruir os elfos.",
    edict: "Precisa ser aceito como duyshidakk (membro do povo goblinoide), qualquer que seja a raça; trabalha pelo “Mundo Como Deve Ser”, busca alianças com goblinoides e só luta contra eles em último caso.",
    grantedPowers: ["almejar-o-impossivel", "furia-divina", "olhar-amedrontador", "tropas-duyshidakk"],
    energyChannel: "Qualquer", favoredWeapon: "Machado de guerra",
    description: "Ex-imperador bugbear que derrotou o deus da morte e ascendeu ao Panteão.",
    devotos: { races: [], classes: [], any: true, note: "Qualquer duyshidakk (aceito como goblinoide pelo mestre)." }, page: 103 }),
  g({ id: "thyatis", name: "Thyatis", title: "Deus da Ressurreição e Profecia", symbol: "Ave fênix",
    beliefs: "Proteger a vida e quem precisa de novas chances, renegar a morte e a mentira, ajudar os perdidos a achar seus caminhos e oferecer perdão e redenção.",
    edict: "Não mata criaturas inteligentes (Int –3 ou mais): pode atacar e ferir, mas nunca levar à morte, preferindo armas e ataques não letais.",
    grantedPowers: ["ataque-piedoso", "dom-da-imortalidade", "dom-da-profecia", "dom-da-ressurreicao"],
    energyChannel: "Positiva", favoredWeapon: "Espada longa",
    description: "Deus do perdão e das segundas chances.",
    devotos: { races: ["aggelus"], classes: ["cavaleiro", "guerreiro", "inventor", "lutador", "paladino"] }, paladinAllowed: true, page: 104 }),
  g({ id: "valkaria", name: "Valkaria", title: "Deusa da Ambição", symbol: "Estátua de Valkaria ou seis faixas entrelaçadas",
    beliefs: "Otimismo, evolução e rebeldia; desafiar limites, combater opressão e tirania, proteger a liberdade e aceitar o novo; ambição, paixão e coragem.",
    edict: "Não fixa moradia: no máximo 2d10+10 dias na mesma cidade (ou vila, aldeia…) ou 1d4+2 meses no mesmo reino. Não se casa nem forma união estável.",
    grantedPowers: ["almejar-o-impossivel", "armas-da-ambicao", "coragem-total", "liberdade-divina"],
    energyChannel: "Positiva", favoredWeapon: "Mangual",
    description: "Atual líder do Panteão; padroeira dos aventureiros.",
    devotos: { races: [], classes: [], any: true, note: "Aventureiros: membros de todas as classes." }, paladinAllowed: true, page: 104 }),
  g({ id: "wynna", name: "Wynna", title: "Deusa da Magia", symbol: "Anel metálico",
    beliefs: "Reverenciar a magia arcana e seus praticantes, promover seu ensino e usá-la para proteger necessitados e trazer felicidade.",
    edict: "Bondade e generosidade: nunca recusa pedido de ajuda de inocente e não mata seres mágicos (elfos, qareen, sílfides e outros a critério do mestre) nem conjuradores arcanos.",
    grantedPowers: ["bencao-do-mana", "centelha-magica", "escudo-magico", "teurgista-mistico"],
    energyChannel: "Qualquer", favoredWeapon: "Adaga",
    description: "Deusa generosa da magia, que nunca nega poder arcano a quem pede.",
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
