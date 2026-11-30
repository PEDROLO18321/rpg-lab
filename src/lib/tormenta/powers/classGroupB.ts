// ─── TORMENTA 20 (JdA) — Cavaleiro, Clérigo, Druida, Guerreiro, Inventor ────
// Fonte: Livro Básico JdA, cap. 1 (pág. 52–69). Descrições parafraseadas.
import { cp } from "./build";
import { rows, type ClassFeature, type ClassLevelRow } from "./classGroupA";
import type { Power } from "./types";

// ── Cavaleiro ────────────────────────────────────────────────────────────
const V = "cavaleiro";
export const CAVALEIRO_LEVELS: ClassLevelRow[] = rows([
  "Baluarte +2, código de honra", "Duelo +2, poder de cavaleiro", "Poder de cavaleiro", "Poder de cavaleiro",
  "Caminho do cavaleiro, baluarte +4, poder de cavaleiro", "Poder de cavaleiro",
  "Baluarte (aliados adjacentes), duelo +3, poder de cavaleiro", "Poder de cavaleiro",
  "Baluarte +6, poder de cavaleiro", "Poder de cavaleiro", "Poder de cavaleiro, resoluto",
  "Duelo +4, poder de cavaleiro", "Baluarte +8, poder de cavaleiro", "Poder de cavaleiro",
  "Baluarte (aliados em alcance curto), poder de cavaleiro", "Poder de cavaleiro",
  "Baluarte +10, duelo +5, poder de cavaleiro", "Poder de cavaleiro", "Poder de cavaleiro",
  "Bravura final, poder de cavaleiro",
]);

export const CAVALEIRO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Código de Honra", description: "Não pode atacar pelas costas (flanquear), nem oponente caído, desprevenido ou incapaz de lutar. Se violar, perde todos os PM até o dia seguinte." },
  { level: 1, name: "Baluarte", description: "Ao sofrer ataque ou fazer teste de resistência, gasta 1 PM para +2 na Defesa e nos testes de resistência até o início do próximo turno. A cada 4 níveis, +1 PM para +2 no bônus. No 7º nível, +2 PM estende o bônus a aliados adjacentes; no 15º, +5 PM estende a aliados em alcance curto." },
  { level: 2, name: "Duelo", description: "Gasta 2 PM para escolher um oponente em alcance curto: +2 em ataque e dano contra ele até o fim da cena (atacar outro encerra). A cada 5 níveis, +1 PM para +1 no bônus." },
  { level: 2, name: "Poder de Cavaleiro", description: "Do 2º nível em diante, escolha um poder da lista de cavaleiro a cada nível." },
  { level: 5, name: "Caminho do Cavaleiro", description: "Escolha entre Bastião (RD 5 usando armadura pesada) e Montaria (cavalo de guerra: +5 em Adestramento e Cavalgar; parceiro veterano, mestre a partir do 11º nível)." },
  { level: 11, name: "Resoluto", description: "Gasta 1 PM para refazer teste de resistência contra uma condição que o afeta, com +5; se passar, cancela o efeito. Uma vez por efeito." },
  { level: 20, name: "Bravura Final", description: "Se chegar a 0 PV ou menos, gasta 3 PM para continuar consciente e de pé (efeito sustentado). Ao fim, sofre as consequências dos PV atuais." },
];

export const CAVALEIRO_STANCE_RULES = "Assumir postura: ação de movimento e 2 PM; dura até o fim da cena; só uma postura por vez.";

export const CAVALEIRO_POWERS: Power[] = [
  cp(V, "Armadura da Honra", "No início de cada cena, ganha PV temporários iguais ao nível + Carisma, até o fim da cena."),
  cp(V, "Autoridade Feudal", "Uma hora e 2 PM para conclamar o povo: conta como um parceiro iniciante à sua escolha até o fim da aventura. Só funciona onde seu posto tem influência.", "6º nível de cavaleiro", { classLevel: 6 }),
  cp(V, "Desprezar os Covardes", "RD 5 enquanto estiver caído, desprevenido ou flanqueado."),
  cp(V, "Escudeiro", "Ganha um escudeiro (parceiro especial): armas +1 de dano, armadura +1 de Defesa; paga 1 PM para ajuda em combate (uma ação de movimento para levantar, sacar item ou trazer a montaria). Não conta no limite de parceiros."),
  cp(V, "Especialização em Armadura", "RD 5 usando armadura pesada (cumulativa com Bastião).", "12º nível de cavaleiro", { classLevel: 12 }),
  cp(V, "Estandarte", "No início de cada cena, você e aliados que vejam seu estandarte ganham PM temporários iguais ao seu Carisma (mín. 1).", "Título, 14º nível de cavaleiro", { classLevel: 14, powers: ["cavaleiro-titulo"] }),
  cp(V, "Etiqueta", "+2 em Diplomacia ou Nobreza e gasta 1 PM para rerrolar um teste recém feito de uma delas."),
  cp(V, "Investida Destruidora", "Ao investir, gasta 2 PM (antes do ataque) para +2d8 de dano."),
  cp(V, "Montaria Corajosa", "Sua montaria dá +1d6 de dano corpo a corpo (cumulativo com o que já fornece).", "Montaria", { other: "Caminho: Montaria" }),
  cp(V, "Pajem", "Ganha um pajem (parceiro): +2 em Diplomacia e a condição de descanso sobe uma categoria. Não conta no limite de parceiros."),
  cp(V, "Postura de Combate: Aríete Implacável", "Bônus de ataque em investidas +2 (+1 por 2 PM extras ao assumir); investida contra construto ou objeto causa +2d8. Exige se deslocar todo turno."),
  cp(V, "Postura de Combate: Castigo de Ferro", "Quando aliado adjacente sofre ataque corpo a corpo, gasta 1 PM para atacar quem o atacou."),
  cp(V, "Postura de Combate: Foco de Batalha", "Cada vez que um inimigo o ataca, ganha 1 PM temporário cumulativo (máx. por cena igual ao nível)."),
  cp(V, "Postura de Combate: Muralha Intransponível", "Exige escudo. +1 na Defesa e Reflexos (+1 por 2 PM extras) e não sofre dano se passar em teste de Reflexos que reduziria à metade. Deslocamento cai para 3m."),
  cp(V, "Postura de Combate: Provocação Petulante", "Inimigos que iniciem turno em alcance curto testam Vontade (CD Car); se falharem, ações hostis suas devem ter você como alvo. Efeito mental."),
  cp(V, "Postura de Combate: Torre Inabalável", "Imune a ser deslocado. Não pode se mover, soma Constituição na Defesa e pode usar Fortitude no lugar de Reflexos e Vontade."),
  cp(V, "Solidez", "Com escudo, soma o bônus de Defesa dele também nos testes de resistência."),
  cp(V, "Título", "Você ganha um título de nobreza (detalhes com o mestre). Em regra: 20 TO por nível de cavaleiro no início de cada aventura ou ajuda de um parceiro veterano.", "Autoridade Feudal, 10º nível de cavaleiro, ter conquistado terras ou servido um nobre", { classLevel: 10, powers: ["cavaleiro-autoridade-feudal"] }),
  cp(V, "Torre Armada", "Quando um inimigo erra um ataque contra você, gasta 1 PM para +5 de dano contra ele até o fim do seu próximo turno."),
];

// ── Clérigo ──────────────────────────────────────────────────────────────
const L = "clerigo";
export const CLERIGO_LEVELS: ClassLevelRow[] = rows([
  "Devoto fiel, magias (1º círculo)", "Poder de clérigo", "Poder de clérigo", "Poder de clérigo",
  "Magias (2º círculo), poder de clérigo", "Poder de clérigo", "Poder de clérigo", "Poder de clérigo",
  "Magias (3º círculo), poder de clérigo", "Poder de clérigo", "Poder de clérigo", "Poder de clérigo",
  "Magias (4º círculo), poder de clérigo", "Poder de clérigo", "Poder de clérigo", "Poder de clérigo",
  "Magias (5º círculo), poder de clérigo", "Poder de clérigo", "Poder de clérigo",
  "Mão da divindade, poder de clérigo",
]);

export const CLERIGO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Devoto Fiel", description: "Torna-se devoto de um deus maior e, ao contrário dos devotos comuns, recebe DOIS poderes concedidos. Alternativa: cultuar o Panteão inteiro (sem poder concedido; única restrição é não usar armas cortantes ou perfurantes; arma preferida maça; canaliza energia positiva ou negativa, escolha permanente)." },
  { level: 1, name: "Magias", description: "Lança magias divinas de 1º círculo; novo círculo a cada 4 níveis (2º no 5º, 3º no 9º…). Começa com 3 magias de 1º círculo e aprende 1 magia por nível. Atributo-chave Sabedoria, somado aos PM." },
  { level: 2, name: "Poder de Clérigo", description: "Do 2º nível em diante, escolha um poder da lista de clérigo a cada nível." },
  { level: 20, name: "Mão da Divindade", description: "Ação completa + 15 PM: lança três magias divinas quaisquer (qualquer círculo, mesmo desconhecidas) como ação livre e sem PM (paga aprimoramentos e outros custos). Depois fica atordoado 1d4 rodadas." },
];

export const CLERIGO_MASS_RULES = "Missa: leva uma hora e T$ 25 em materiais (cada poder de Missa adicional na mesma celebração +T$ 25); afeta até 1 + Sabedoria pessoas presentes; efeitos duram um dia; a mesma Missa só vale uma vez por dia por criatura.";

export const CLERIGO_POWERS: Power[] = [
  cp(L, "Abençoar Arma", "Fica proficiente na arma preferida do deus. Ação de movimento + 3 PM: a arma vira mágica, ilumina e tem dano um passo maior; pode usar Sabedoria no ataque e no dano com ela.", "—", undefined, { magic: true }),
  cp(L, "Autoridade Eclesiástica", "Posição formal na igreja: +5 em Diplomacia ou Intimidação com devotos do seu deus e metade do preço de itens alquímicos, poções e serviços nos templos dele.", "5º nível de clérigo, devoto de um deus maior", { classLevel: 5, other: "Devoto de um deus maior" }),
  cp(L, "Canalizar Energia Positiva/Negativa", "Ação padrão + PM: onda de luz (energia positiva) ou trevas (negativa) em alcance curto; por PM, 1d6 de cura (ou dano a mortos-vivos, Vontade CD Sab reduz à metade) — a trevas inverte o efeito.", "—", undefined, { magic: true }),
  cp(L, "Canalizar Amplo", "Ao Canalizar Energia, +2 PM para alcance médio.", "Canalizar Energia Positiva ou Negativa", { powers: ["clerigo-canalizar-energia-positiva-negativa"] }),
  cp(L, "Comunhão Vital", "Ao lançar magia de cura, paga +2 PM para outra criatura em alcance curto (pode ser você) recuperar metade dos PV da cura original.", "—", undefined, { magic: true }),
  cp(L, "Conhecimento Mágico", "Aprende duas magias divinas de qualquer círculo que possa lançar. Pode ser escolhido várias vezes."),
  cp(L, "Expulsar/Comandar Mortos-Vivos", "Ação padrão + 3 PM: expulsa (energia positiva; apavorados 1d6 rodadas) ou comanda (negativa; não inteligentes obedecem por um dia até ND somado = nível + 3; inteligentes ficam fascinados 1 rodada) mortos-vivos em alcance curto. Vontade (CD Sab) evita.", "Canalizar Energia Positiva ou Negativa", { powers: ["clerigo-canalizar-energia-positiva-negativa"] }, { magic: true }),
  cp(L, "Liturgia Mágica", "Ação de movimento: a CD da sua próxima habilidade de clérigo (usada até o fim do próximo turno) aumenta em +2."),
  cp(L, "Magia Sagrada/Profana", "Ao lançar magia divina de dano, paga +1 PM para trocar o tipo de dano para luz (energia positiva) ou trevas (negativa)."),
  cp(L, "Mestre Celebrante", "Suas Missas afetam dez vezes mais pessoas e os benefícios dobram.", "Qualquer poder de Missa, 12º nível de clérigo", { classLevel: 12, other: "Qualquer poder de Missa" }),
  cp(L, "Missa: Bênção da Vida", "Participantes ganham PV temporários iguais ao seu nível + Sabedoria."),
  cp(L, "Missa: Chamado às Armas", "Participantes ganham +1 em ataque e dano."),
  cp(L, "Missa: Elevação do Espírito", "Participantes ganham PM temporários iguais à sua Sabedoria."),
  cp(L, "Missa: Escudo Divino", "Participantes ganham +1 na Defesa e em testes de resistência."),
  cp(L, "Missa: Superar as Limitações", "Cada participante ganha +1d6 em um teste à escolha, usável mesmo após rolar."),
  cp(L, "Prece de Combate", "Ao lançar em si mesmo magia divina de ação padrão, paga +2 PM para lançar como ação de movimento."),
  cp(L, "Símbolo Sagrado Energizado", "Ação de movimento + 1 PM: energiza seu símbolo sagrado até o fim da cena (ilumina como tocha); empunhando-o, suas magias divinas custam –1 PM.", "—", undefined, { magic: true }),
];

// ── Druida ───────────────────────────────────────────────────────────────
const R = "druida";
export const DRUIDA_LEVELS: ClassLevelRow[] = rows([
  "Devoto fiel, empatia selvagem, magias (1º círculo)", "Caminho dos ermos, poder de druida",
  "Poder de druida", "Poder de druida", "Poder de druida", "Magias (2º círculo), poder de druida",
  "Poder de druida", "Poder de druida", "Poder de druida", "Magias (3º círculo), poder de druida",
  "Poder de druida", "Poder de druida", "Poder de druida", "Magias (4º círculo), poder de druida",
  "Poder de druida", "Poder de druida", "Poder de druida", "Poder de druida", "Poder de druida",
  "Força da natureza, poder de druida",
]);

export const DRUIDA_FEATURES: ClassFeature[] = [
  { level: 1, name: "Devoto Fiel", description: "Devoto de Allihanna, Megalokk ou Oceano, com DOIS poderes concedidos (em vez de um)." },
  { level: 1, name: "Empatia Selvagem", description: "Comunica-se com animais por linguagem corporal e usa Adestramento para mudar atitude e persuadi-los." },
  { level: 1, name: "Magias", description: "Escolhe permanentemente três escolas e lança magias divinas delas. Círculos: 2º no 6º nível, 3º no 10º, 4º no 14º. Começa com 2 magias de 1º círculo e aprende 1 por nível par. Atributo-chave Sabedoria, somado aos PM." },
  { level: 2, name: "Caminho dos Ermos", description: "Atravessa terreno difícil sem perder deslocamento e a CD para rastreá-lo sobe +10, em terrenos naturais." },
  { level: 2, name: "Poder de Druida", description: "Do 2º nível em diante, escolha um poder da lista de druida a cada nível." },
  { level: 20, name: "Força da Natureza", description: "Suas magias custam –2 PM e têm +2 na CD (o dobro, –4 PM e +4 na CD, em terrenos naturais)." },
];

// Forma Selvagem: ação completa + 3 PM. Valores normal / aprimorada / superior.
export const DRUIDA_WILD_SHAPE_RULES = "Forma Selvagem: ação completa e 3 PM; não fala, não empunha itens, não lança magias (equipamento some, bônus de itens vestidos continuam); Percepção oposta a Enganação (+10 para você) revela que não é animal comum; dura até você querer, ou até ficar inconsciente.";
export const DRUIDA_WILD_FORMS: { name: string; base: string; improved: string; superior: string }[] = [
  { name: "Forma Ágil", base: "Des +2; duas armas naturais 1d6, margem 19 (atacar com ambas dá –2 nos ataques).", improved: "Des +4, +3m de deslocamento, armas 1d8; vira Grande.", superior: "Des +6, +6m de deslocamento, armas 1d10; vira Grande." },
  { name: "Forma Feroz", base: "For +3, +2 na Defesa, arma natural 1d8.", improved: "For +5, +4 na Defesa, arma 2d6; vira Grande.", superior: "For +10, +6 na Defesa, arma 4d6; vira Enorme." },
  { name: "Forma Resistente", base: "+5 na Defesa, RD 5, arma natural 1d6.", improved: "For +3, +8 na Defesa, RD 8, arma 1d8; vira Grande.", superior: "For +5, +10 na Defesa, RD 10, arma 2d6; vira Enorme." },
  { name: "Forma Sorrateira", base: "Des +2, arma natural 1d4; vira Pequeno.", improved: "Des +4; vira Minúsculo.", superior: "Des +6, voo 18m; Minúsculo." },
  { name: "Forma Veloz", base: "Des +2, arma 1d6 e um de: deslocamento 15m, escalada 9m ou natação 9m.", improved: "Des +4, arma 1d6 e um de: 18m, escalada 12m ou natação 12m.", superior: "Des +6, arma 1d6 e um de: natação 18m ou voo 24m." },
];
export const DRUIDA_COMPANION_TYPES = ["ajudante", "assassino", "atirador", "fortão", "guardião", "perseguidor"] as const;

export const DRUIDA_POWERS: Power[] = [
  cp(R, "Aspecto do Inverno", "Aprende uma magia de convocação ou evocação (arcana ou divina) que possa lançar; RD a frio 5 e +1 de dano por dado nas suas magias de frio."),
  cp(R, "Aspecto do Outono", "Aprende uma magia de necromancia (arcana ou divina) que possa lançar; gasta 1 PM para –2 nos testes de resistência de todos os inimigos em alcance curto até seu próximo turno."),
  cp(R, "Aspecto da Primavera", "Aprende uma magia de encantamento ou ilusão (arcana ou divina) que possa lançar; escolhe magias em número igual ao seu Carisma (mín. 1) que custam –1 PM."),
  cp(R, "Aspecto do Verão", "Aprende uma magia de transmutação (arcana ou divina) que possa lançar; gasta 1 PM para cobrir uma arma de chamas até o fim da cena (+1d6 de fogo; cada acerto dá 1 PM temporário, máx. por cena igual ao nível).", "—", undefined, { magic: true }),
  cp(R, "Companheiro Animal", "Ganha um companheiro animal (parceiro de um tipo: ajudante, assassino, atirador, fortão, guardião, perseguidor ou montaria; iniciante, veterano no 7º nível, mestre no 15º). Escolhível várias vezes com companheiros diferentes, respeitando o limite de parceiros.", "Car 1, treinado em Adestramento", { attrs: { car: 1 }, skills: ["adestramento"] }),
  cp(R, "Companheiro Animal Aprimorado", "Um companheiro ganha um segundo tipo, com os bônus do seu nível.", "Companheiro Animal, 6º nível de druida", { classLevel: 6, powers: ["druida-companheiro-animal"] }),
  cp(R, "Companheiro Animal Lendário", "Um companheiro dobra os bônus do seu tipo original.", "Companheiro Animal, 18º nível de druida", { classLevel: 18, powers: ["druida-companheiro-animal"] }),
  cp(R, "Companheiro Animal Mágico", "Um companheiro ganha segundo tipo à escolha entre adepto, destruidor, magivocador ou médico.", "Companheiro Animal, 8º nível de druida", { classLevel: 8, powers: ["druida-companheiro-animal"] }),
  cp(R, "Coração da Selva", "+2 na CD dos seus efeitos de veneno e +1 de perda de vida por dado."),
  cp(R, "Espírito dos Equinócios", "Gasta 4 PM: até o fim da cena, pode rerrolar qualquer resultado 1 nos dados.", "Aspecto da Primavera, Aspecto do Outono, 10º nível de druida", { classLevel: 10, powers: ["druida-aspecto-da-primavera", "druida-aspecto-do-outono"] }, { magic: true }),
  cp(R, "Espírito dos Solstícios", "Ao lançar magia, paga +4 PM para maximizar seus efeitos numéricos variáveis.", "Aspecto do Inverno, Aspecto do Verão, 10º nível de druida", { classLevel: 10, powers: ["druida-aspecto-do-inverno", "druida-aspecto-do-verao"] }),
  cp(R, "Força dos Penhascos", "+2 em Fortitude. Ao sofrer dano em contato com solo ou pedra, gasta PM (limitado por Sabedoria) para reduzir 10 de dano por PM.", "4º nível de druida", { classLevel: 4 }),
  cp(R, "Forma Primal", "Ao usar Forma Selvagem, recebe os benefícios de dois tipos de animais (bônus iguais não se acumulam).", "18º nível de druida", { classLevel: 18 }),
  cp(R, "Forma Selvagem", "Você se transforma em animais (ver formas selvagens).", "—", undefined, { magic: true }),
  cp(R, "Forma Selvagem Aprimorada", "Ao usar Forma Selvagem, gasta 6 PM no total para assumir forma aprimorada.", "Forma Selvagem, 6º nível de druida", { classLevel: 6, powers: ["druida-forma-selvagem"] }, { magic: true }),
  cp(R, "Forma Selvagem Superior", "Ao usar Forma Selvagem, gasta 10 PM no total para assumir forma superior.", "Forma Selvagem Aprimorada, 12º nível de druida", { classLevel: 12, powers: ["druida-forma-selvagem-aprimorada"] }, { magic: true }),
  cp(R, "Liberdade da Pradaria", "+2 em Reflexos. Ao ar livre, gasta 1 PM ao lançar magia para aumentar o alcance em um passo."),
  cp(R, "Magia Natural", "Em forma selvagem, pode lançar magias e empunhar catalisadores e esotéricos.", "Forma Selvagem", { powers: ["druida-forma-selvagem"] }),
  cp(R, "Presas Afiadas", "+2 na margem de ameaça das suas armas naturais."),
  cp(R, "Segredos da Natureza", "Aprende duas magias de qualquer círculo que possa lançar, das suas escolas (arcanas ou divinas). Pode ser escolhido várias vezes."),
  cp(R, "Tranquilidade dos Lagos", "+2 em Vontade. Portando recipiente com água, uma vez por rodada paga 1 PM para refazer um teste de resistência."),
];

// ── Guerreiro ────────────────────────────────────────────────────────────
const G = "guerreiro";
export const GUERREIRO_LEVELS: ClassLevelRow[] = rows([
  "Ataque especial +4", "Poder de guerreiro", "Durão, poder de guerreiro", "Poder de guerreiro",
  "Ataque especial +8, poder de guerreiro", "Ataque extra, poder de guerreiro", "Poder de guerreiro",
  "Poder de guerreiro", "Ataque especial +12, poder de guerreiro", "Poder de guerreiro", "Poder de guerreiro",
  "Poder de guerreiro", "Ataque especial +16, poder de guerreiro", "Poder de guerreiro", "Poder de guerreiro",
  "Poder de guerreiro", "Ataque especial +20, poder de guerreiro", "Poder de guerreiro", "Poder de guerreiro",
  "Campeão, poder de guerreiro",
]);

export const GUERREIRO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Ataque Especial", description: "Ao atacar, gasta 1 PM para +4 no ataque ou no dano (pode dividir). A cada 4 níveis, +1 PM para +4 no bônus (até +20 no 17º)." },
  { level: 2, name: "Poder de Guerreiro", description: "Do 2º nível em diante, escolha um poder da lista de guerreiro a cada nível." },
  { level: 3, name: "Durão", description: "Ao sofrer dano, gasta 3 PM para reduzi-lo à metade." },
  { level: 6, name: "Ataque Extra", description: "Ao agredir, gasta 2 PM para um ataque adicional, uma vez por rodada." },
  { level: 20, name: "Campeão", description: "Dano de todos os ataques um passo maior; ao acertar com Ataque Especial ou Golpe Pessoal, recupera metade dos PM gastos nele." },
];

// Efeitos do poder Golpe Pessoal: [nome, custo em PM, efeito].
export const GOLPE_PESSOAL_EFFECTS: { name: string; cost: number; effect: string }[] = [
  { name: "Amplo", cost: 3, effect: "Atinge todas as criaturas em alcance curto (inclusive aliados); um teste de ataque contra a Defesa de cada." },
  { name: "Atordoante", cost: 2, effect: "Quem sofrer dano fica atordoado 1 rodada (uma vez por cena; Fortitude CD For anula)." },
  { name: "Brutal", cost: 1, effect: "Um dado extra de dano do mesmo tipo." },
  { name: "Conjurador", cost: 1, effect: "Custo = custo da magia + 1. Escolhe magia de 1º/2º círculo com alvo ou área; se acertar, lança-a como ação livre sobre o alvo atingido." },
  { name: "Destruidor", cost: 2, effect: "+1 no multiplicador de crítico." },
  { name: "Distante", cost: 1, effect: "Alcance sobe um passo (corpo a corpo para curto, médio, longo)." },
  { name: "Elemental", cost: 2, effect: "+2d6 de dano de ácido, eletricidade, fogo ou frio; repetível por +2 PM cada." },
  { name: "Impactante", cost: 1, effect: "Empurra o alvo 1,5m por 10 pontos de dano." },
  { name: "Letal", cost: 2, effect: "+2 na margem de ameaça (duas vezes: +5)." },
  { name: "Penetrante", cost: 1, effect: "Ignora 10 pontos de RD." },
  { name: "Preciso", cost: 1, effect: "Rola dois dados no ataque e usa o melhor." },
  { name: "Qualquer Arma", cost: 1, effect: "Pode usar o golpe com qualquer tipo de arma." },
  { name: "Ricocheteante", cost: 1, effect: "A arma volta após o ataque (só arremesso)." },
  { name: "Teleguiado", cost: 1, effect: "Ignora penalidades de camuflagem e cobertura leves." },
  { name: "Lento", cost: -2, effect: "Exige ação completa." },
  { name: "Perto da Morte", cost: -2, effect: "Só usável com um quarto dos PV ou menos." },
  { name: "Sacrifício", cost: -2, effect: "Perde 10 PV a cada uso." },
];

export const GUERREIRO_POWERS: Power[] = [
  cp(G, "Ambidestria", "Com duas armas (uma leve), ao agredir faz dois ataques, um com cada, com –2 em ataques até seu próximo turno.", "Des 2", { attrs: { des: 2 } }),
  cp(G, "Arqueiro", "Com arma de ataque à distância, soma Sabedoria no dano (limitado pelo nível).", "Sab 1", { attrs: { sab: 1 } }),
  cp(G, "Ataque Reflexo", "Se um alvo ao alcance ficar desprevenido ou sair voluntariamente do alcance, gasta 1 PM para atacá-lo corpo a corpo (uma vez por alvo por rodada).", "Des 1", { attrs: { des: 1 } }),
  cp(G, "Bater e Correr", "Na investida, continua se movendo após o ataque até o deslocamento; com 2 PM, investe em terreno difícil sem a penalidade de Defesa."),
  cp(G, "Destruidor", "Com arma corpo a corpo de duas mãos, pode rerrolar resultados 1 ou 2 nos dados de dano.", "For 1", { attrs: { for: 1 } }),
  cp(G, "Esgrimista", "Com arma corpo a corpo leve ou ágil, soma Inteligência no dano (limitado pelo nível).", "Int 1", { attrs: { int: 1 } }),
  cp(G, "Especialização em Arma", "Escolha uma arma: +2 no dano com ela. Repetível para armas diferentes."),
  cp(G, "Especialização em Armadura", "RD 5 usando armadura pesada.", "12º nível de guerreiro", { classLevel: 12 }),
  cp(G, "Golpe de Raspão", "Uma vez por rodada, ao errar um ataque, gasta 2 PM para causar metade do dano normal (ignorando efeitos extras do acerto)."),
  cp(G, "Golpe Demolidor", "Ao quebrar ou atacar objeto, gasta 2 PM para ignorar a RD dele."),
  cp(G, "Golpe Pessoal", "Constrói uma técnica única somando efeitos da lista de Golpe Pessoal (custo total mín. 1 PM), ligada a um tipo de arma; pode reconstruí-la ao subir de nível. Repetível para outros golpes; limite de PM por rodada em golpes pessoais = seu limite de PM.", "5º nível de guerreiro", { classLevel: 5 }),
  cp(G, "Ímpeto", "Gasta 1 PM para +6m de deslocamento por uma rodada."),
  cp(G, "Mestre em Arma", "Escolha uma arma de Especialização: dano um passo maior e gasta 2 PM para rerrolar um ataque com ela.", "Especialização em Arma (mesma arma), 12º nível de guerreiro", { classLevel: 12, powers: ["guerreiro-especializacao-em-arma"] }),
  cp(G, "Planejamento Marcial", "Uma vez por dia, gasta uma hora e 3 PM para escolher um poder de guerreiro ou de combate cujo pré-requisito cumpra; tem seus benefícios até o próximo dia.", "Treinado em Guerra, 10º nível de guerreiro", { skills: ["guerra"], classLevel: 10 }),
  cp(G, "Romper Resistências", "Ao fazer Ataque Especial, gasta 1 PM adicional para ignorar 10 pontos de RD."),
  cp(G, "Solidez", "Com escudo, aplica o bônus de Defesa dele também em testes de resistência."),
  cp(G, "Tornado de Dor", "Ação padrão + 2 PM: um ataque corpo a corpo contra a Defesa de cada inimigo ao alcance; o dano tem +2 cumulativo por acerto.", "6º nível de guerreiro", { classLevel: 6 }),
  cp(G, "Valentão", "+2 em ataque e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos."),
];

// ── Inventor ─────────────────────────────────────────────────────────────
const I = "inventor";
export const INVENTOR_LEVELS: ClassLevelRow[] = rows([
  "Engenhosidade, protótipo", "Fabricar item superior (1 melhoria), poder de inventor", "Comerciante, poder de inventor",
  "Poder de inventor", "Fabricar item superior (2 melhorias), poder de inventor", "Poder de inventor",
  "Encontrar fraqueza, poder de inventor", "Fabricar item superior (3 melhorias), poder de inventor",
  "Fabricar item mágico (menor), poder de inventor", "Olho do dragão, poder de inventor",
  "Fabricar item superior (4 melhorias), poder de inventor", "Poder de inventor",
  "Fabricar item mágico (médio), poder de inventor", "Poder de inventor", "Poder de inventor", "Poder de inventor",
  "Fabricar item mágico (maior), poder de inventor", "Poder de inventor", "Poder de inventor",
  "Obra-prima, poder de inventor",
]);

export const INVENTOR_FEATURES: ClassFeature[] = [
  { level: 1, name: "Engenhosidade", description: "Em teste de perícia (menos ataque), gasta 2 PM para somar Inteligência ao teste." },
  { level: 1, name: "Protótipo", description: "Começa com um item superior ou 10 itens alquímicos, de preço total até T$ 500." },
  { level: 2, name: "Fabricar Item Superior", description: "Recebe um item superior de até T$ 2.000 e fabrica itens superiores com 1 melhoria; nos níveis 5, 8 e 11 passa a 2, 3 e 4 melhorias (pode trocar o item sem custo)." },
  { level: 2, name: "Poder de Inventor", description: "Do 2º nível em diante, escolha um poder da lista de inventor a cada nível." },
  { level: 3, name: "Comerciante", description: "Vende itens 10% mais caro (não cumulativo com barganha)." },
  { level: 7, name: "Encontrar Fraqueza", description: "Ação de movimento + 2 PM: analisa objeto em alcance curto e ignora a RD dele; contra inimigo de armadura ou construto, +2 em ataques. Dura até o fim da cena." },
  { level: 9, name: "Fabricar Item Mágico", description: "Recebe um item mágico menor e fabrica itens mágicos menores; nos níveis 13 e 17 passa a médios e maiores (troca sem custo)." },
  { level: 10, name: "Olho do Dragão", description: "Ação completa para analisar um item: descobre se é mágico, suas propriedades e como usá-las." },
  { level: 20, name: "Obra-Prima", description: "Fabrica uma obra-prima, item definido com o mestre, em regra equivalente a cinco melhorias e quatro encantos, sem custo." },
];

export const INVENTOR_GADGET_RULES =
  "Engenhoca: invenção que simula uma magia arcana ou divina (1º círculo; 2º a partir do 6º nível, e um círculo a mais a cada 4 níveis). Custo T$ 100 x PM da magia e Ofício (engenhoqueiro) CD 20 + PM; leva uma semana. Máximo de engenhocas = Inteligência. Só o criador ativa: ação padrão e Ofício CD 15 + PM (+5 por ativação extra no dia); falhar enguiça (conserto: 1 hora). Aprimoramentos até custo = Inteligência (+1 CD por PM). Efeito mundano (não dissipável). Item Minúsculo, Defesa 15, PV = metade dos seus, RD 5.";

export const INVENTOR_POWERS: Power[] = [
  cp(I, "Agite Antes de Usar", "Ao usar preparado alquímico de dano, gasta PM (limitado por Inteligência): um dado extra de dano do mesmo tipo por PM.", "Treinado em Ofício (alquimista)", { skills: ["oficio"] }),
  cp(I, "Ajuste de Mira", "Ação padrão + PM (limitado por Inteligência): +1 de dano por PM numa arma à distância até o fim da cena.", "Balística", { powers: ["inventor-balistica"] }),
  cp(I, "Alquimista de Batalha", "Soma Inteligência no dano de preparados alquímicos e poções de dano.", "Alquimista Iniciado", { powers: ["inventor-alquimista-iniciado"] }),
  cp(I, "Alquimista Iniciado", "Recebe um livro de fórmulas (3 de 1º círculo, +1 por nível; 2º círculo a partir do 6º) e fabrica poções com elas.", "Int 1, Sab 1, treinado em Ofício (alquimista)", { attrs: { int: 1, sab: 1 }, skills: ["oficio"] }),
  cp(I, "Armeiro", "Proficiência com armas marciais corpo a corpo; pode usar Inteligência no lugar de Força em ataque e dano corpo a corpo.", "Treinado em Luta e Ofício (armeiro)", { skills: ["luta", "oficio"] }),
  cp(I, "Ativação Rápida", "Paga 2 PM para ativar uma engenhoca com ação de movimento em vez de padrão.", "Engenhoqueiro, 7º nível de inventor", { classLevel: 7, powers: ["inventor-engenhoqueiro"] }),
  cp(I, "Autômato", "Fabrica um autômato (construto parceiro iniciante: ajudante, assassino, atirador, combatente, guardião, montaria ou vigilante; veterano no 7º nível, mestre no 15º). Se destruído, novo em uma semana e T$ 100.", "Engenhoqueiro", { powers: ["inventor-engenhoqueiro"] }),
  cp(I, "Autômato Prototipado", "Ação padrão + 2 PM: rola 1d6; em 2–6 o autômato sobe um nível de parceiro ou ganha habilidade de outro tipo até o fim da cena; em 1 enguiça.", "Autômato", { powers: ["inventor-automato"] }),
  cp(I, "Balística", "Proficiência com armas marciais à distância ou de fogo; pode usar Inteligência no lugar de Destreza no ataque à distância.", "Treinado em Pontaria e Ofício (armeiro)", { skills: ["pontaria", "oficio"] }),
  cp(I, "Blindagem", "Usa Inteligência na Defesa com armadura pesada (e então não soma Destreza).", "Couraceiro, 8º nível de inventor", { classLevel: 8, powers: ["inventor-couraceiro"] }),
  cp(I, "Cano Raiado", "Arma de disparo feita por você: +1 na margem de ameaça.", "Balística, 5º nível de inventor", { classLevel: 5, powers: ["inventor-balistica"] }),
  cp(I, "Catalisador Instável", "Ação completa + 3 PM: fabrica na hora preparado ou poção que conheça, por metade do custo e sem teste, mas dura só até o fim da cena.", "Alquimista Iniciado", { powers: ["inventor-alquimista-iniciado"] }),
  cp(I, "Chutes e Palavrões", "Uma vez por rodada, paga 1 PM para repetir um teste de Ofício (engenhoqueiro) de ativação.", "Engenhoqueiro", { powers: ["inventor-engenhoqueiro"] }),
  cp(I, "Conhecimento de Fórmulas", "Aprende três fórmulas de círculos que possa aprender. Pode ser escolhido várias vezes.", "Alquimista Iniciado", { powers: ["inventor-alquimista-iniciado"] }),
  cp(I, "Couraceiro", "Proficiência com armaduras pesadas e escudos; usa Inteligência no lugar de Destreza na Defesa com armadura.", "Treinado em Ofício (armeiro)", { skills: ["oficio"] }),
  cp(I, "Engenhoqueiro", "Pode fabricar engenhocas (ver regras de engenhoca).", "Int 3, treinado em Ofício (engenhoqueiro)", { attrs: { int: 3 }, skills: ["oficio"] }),
  cp(I, "Farmacêutico", "Ao usar item alquímico de cura, gasta PM (limitado por Inteligência): um dado extra de cura por PM.", "Sab 1, treinado em Ofício (alquimista)", { attrs: { sab: 1 }, skills: ["oficio"] }),
  cp(I, "Ferreiro", "Arma corpo a corpo feita por você tem dano um passo maior.", "Armeiro, 5º nível de inventor", { classLevel: 5, powers: ["inventor-armeiro"] }),
  cp(I, "Granadeiro", "Arremessa itens alquímicos e poções em alcance médio e pode usar Inteligência para a CD deles.", "Alquimista de Batalha", { powers: ["inventor-alquimista-de-batalha"] }),
  cp(I, "Homúnculo", "Você tem um homúnculo (criatura Minúscula alquímica, parceiro ajudante iniciante, telepatia em alcance longo); perdendo 1d6 PV ele também vira guardião iniciante até o fim da cena.", "Alquimista Iniciado", { powers: ["inventor-alquimista-iniciado"] }),
  cp(I, "Invenção Potente", "Ao usar item ou engenhoca feito por você, paga 1 PM para +2 na CD de resistência."),
  cp(I, "Maestria em Perícia", "Escolha perícias treinadas em número igual à Inteligência: nelas, gasta 1 PM para escolher 10 em qualquer situação (menos ataque)."),
  cp(I, "Manutenção Eficiente", "+3 no máximo de engenhocas e cada uma ocupa meio espaço.", "Engenhoqueiro, 5º nível de inventor", { classLevel: 5, powers: ["inventor-engenhoqueiro"] }),
  cp(I, "Mestre Alquimista", "Fabrica poções de fórmulas de qualquer círculo (círculos novos nos níveis 10, 14 e 18).", "Int 3, Sab 3, Alquimista Iniciado, 10º nível de inventor", { attrs: { int: 3, sab: 3 }, classLevel: 10, powers: ["inventor-alquimista-iniciado"] }),
  cp(I, "Mestre Cuca", "Comidas que você cozinha têm bônus numérico +1.", "Treinado em Ofício (cozinheiro)", { skills: ["oficio"] }),
  cp(I, "Mistura Fervilhante", "Gasta 2 PM para dobrar a área de um item alquímico ou poção.", "Alquimista Iniciado, 5º nível de inventor", { classLevel: 5, powers: ["inventor-alquimista-iniciado"] }),
  cp(I, "Oficina de Campo", "Uma hora e 2 PM: cada membro do grupo escolhe arma (+1 ataque) ou armadura/escudo (+1 Defesa) por um dia.", "Treinado em Ofício (armeiro)", { skills: ["oficio"] }),
  cp(I, "Pedra de Amolar", "Ação de movimento + PM (limitado por Inteligência): +1 de dano por PM numa arma corpo a corpo até o fim da cena.", "Armeiro", { powers: ["inventor-armeiro"] }),
  cp(I, "Síntese Rápida", "Ao fabricar item alquímico ou poção, produz o dobro de doses no mesmo tempo (pagando a matéria-prima de cada).", "Alquimista Iniciado", { powers: ["inventor-alquimista-iniciado"] }),
];
