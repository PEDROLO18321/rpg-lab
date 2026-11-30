// ─── TORMENTA 20 (JdA) — Arcanista, Bárbaro, Bardo, Bucaneiro, Caçador ───────
// Fonte: Livro Básico JdA, cap. 1 (pág. 36–51). Descrições parafraseadas.
// Cada classe exporta: LEVELS (tabela 1-5…1-9, nível a nível), FEATURES
// (habilidades de classe com efeito) e POWERS (lista "Poder de <classe>").
// "Aumento de Atributo" fica em ATTRIBUTE_INCREASE_POWER (types.ts).
import { cp } from "./build";
import type { Power } from "./types";

export interface ClassLevelRow { level: number; text: string }
export interface ClassFeature { name: string; level: number; description: string }

// Monta as 20 linhas da tabela a partir de um array indexado por nível-1.
export function rows(texts: string[]): ClassLevelRow[] {
  return texts.map((text, i) => ({ level: i + 1, text }));
}

// ── Arcanista ────────────────────────────────────────────────────────────
const A = "arcanista";
export const ARCANISTA_LEVELS: ClassLevelRow[] = rows([
  "Caminho do arcanista, magias (1º círculo)",
  "Poder de arcanista", "Poder de arcanista", "Poder de arcanista",
  "Magias (2º círculo), poder de arcanista",
  "Poder de arcanista", "Poder de arcanista", "Poder de arcanista",
  "Magias (3º círculo), poder de arcanista",
  "Poder de arcanista", "Poder de arcanista", "Poder de arcanista",
  "Magias (4º círculo), poder de arcanista",
  "Poder de arcanista", "Poder de arcanista", "Poder de arcanista",
  "Magias (5º círculo), poder de arcanista",
  "Poder de arcanista", "Poder de arcanista",
  "Alta arcana, poder de arcanista",
]);

export const ARCANISTA_FEATURES: ClassFeature[] = [
  { level: 1, name: "Caminho do Arcanista", description: "Escolha permanente entre Bruxo (magia via foco, Int), Feiticeiro (magia inata de uma linhagem, Car) e Mago (magia memorizada de grimório, Int). Define o atributo-chave das magias." },
  { level: 1, name: "Magias", description: "Lança magias arcanas de 1º círculo; novo círculo a cada 4 níveis (2º no 5º, 3º no 9º, 4º no 13º, 5º no 17º). Começa com 3 magias de 1º círculo e aprende 1 magia de círculo acessível a cada nível. Soma o atributo-chave ao total de PM." },
  { level: 2, name: "Poder de Arcanista", description: "Do 2º nível em diante, escolha um poder da lista de arcanista a cada nível." },
  { level: 20, name: "Alta Arcana", description: "O custo em PM de todas as suas magias arcanas cai pela metade, depois de aplicados aprimoramentos e outras reduções." },
];

// Detalhes dos Caminhos (usados em classes.ts).
export const ARCANISTA_PATH_RULES = {
  bruxo: "Precisa empunhar o foco com uma mão (ou passar em Misticismo CD 20 + custo da magia; se falhar perde os PM). O foco tem RD 10 e PV iguais à metade dos seus, regenera ao recuperar PM; se destruído você fica atordoado 1 rodada e leva uma semana e T$ 100 para repor.",
  feiticeiro: "Escolhe uma linhagem sobrenatural e recebe sua herança básica. Aprende magia só em níveis ímpares (3º, 5º, 7º…). Não depende de item nem de estudo.",
  mago: "Só lança magias memorizadas: estudando o grimório por 1 hora por dia, escolhe metade das magias conhecidas. Começa com 4 magias (1 extra) e ganha 1 magia extra a cada novo círculo. Grimório tem as estatísticas do foco.",
} as const;

export interface Lineage { id: string; name: string; basic: string; improved: string; superior: string }
export const ARCANISTA_LINEAGES: Lineage[] = [
  { id: "draconica", name: "Linhagem Dracônica",
    basic: "Escolha ácido, eletricidade, fogo ou frio. Soma Carisma aos PV iniciais e ganha RD 5 contra esse tipo.",
    improved: "Magias do tipo escolhido custam –1 PM e causam +1 de dano por dado.",
    superior: "Soma o dobro do Carisma nos PV iniciais, fica imune ao tipo escolhido e, ao zerar inimigos com magia desse tipo, ganha PM temporários iguais ao círculo da magia." },
  { id: "feerica", name: "Linhagem Feérica",
    basic: "Fica treinado em Enganação e aprende uma magia de 1º círculo de encantamento ou ilusão (arcana ou divina).",
    improved: "CD das magias de encantamento e ilusão +2 e elas custam –1 PM.",
    superior: "+2 em Carisma. Se alguém passar no teste contra sua magia de encantamento/ilusão, você fica alquebrado até o fim da cena." },
  { id: "rubra", name: "Linhagem Rubra",
    basic: "Recebe um poder da Tormenta e pode perder outro atributo (não só Carisma) pelos poderes da Tormenta.",
    improved: "Escolhe uma magia por poder da Tormenta que possui; elas custam –1 PM. Esta herança conta como poder da Tormenta (exceto para perda de Carisma).",
    superior: "+4 PM por poder da Tormenta que possui. Conta como poder da Tormenta (exceto para perda de Carisma)." },
];

// Familiares (poder "Familiar"): um bônus por tipo de animal.
export const ARCANISTA_FAMILIARS: { name: string; effect: string }[] = [
  { name: "Borboleta", effect: "+1 na CD de Vontade contra suas magias." },
  { name: "Cobra", effect: "+1 na CD de Fortitude contra suas magias." },
  { name: "Coruja", effect: "Pagando 1 PM, magia de toque passa a alcance curto." },
  { name: "Corvo", effect: "Em Misticismo ou Vontade, paga 1 PM para rolar dois dados e ficar com o melhor." },
  { name: "Falcão", effect: "Não pode ser surpreendido nem ficar desprevenido." },
  { name: "Gato", effect: "Visão no escuro e +2 em Furtividade." },
  { name: "Lagarto", effect: "+1 na CD de Reflexos contra suas magias." },
  { name: "Morcego", effect: "Percepção às cegas em alcance curto." },
  { name: "Rato", effect: "Pode usar o atributo-chave em Fortitude no lugar de Constituição." },
  { name: "Sapo", effect: "Soma o atributo-chave aos PV (cumulativo)." },
];

export const ARCANISTA_POWERS: Power[] = [
  cp(A, "Arcano de Batalha", "Ao lançar uma magia, soma o atributo-chave na rolagem de dano."),
  cp(A, "Caldeirão do Bruxo", "Cria poções como o poder geral Preparar Poção; se tiver ambos, pode criar poções até 5º círculo.", "Bruxo, treinado em Ofício (alquimista)", { skills: ["oficio"], other: "Bruxo" }),
  cp(A, "Conhecimento Mágico", "Aprende duas magias de qualquer círculo que já possa lançar. Pode ser escolhido várias vezes."),
  cp(A, "Contramágica Aprimorada", "Uma vez por rodada, faz contramágica como reação.", "Dissipar Magia", { other: "Magia Dissipar Magia" }),
  cp(A, "Envolto em Mistério", "Aparência e postura assombrosas: +5 em Enganação e Intimidação contra quem não é treinado em Conhecimento ou Misticismo (o mestre define quem se encaixa)."),
  cp(A, "Escriba Arcano", "Aprende magias copiando pergaminhos e grimórios alheios: um dia de trabalho e T$ 250 por PM de custo da magia.", "Mago, treinado em Ofício (escriba)", { skills: ["oficio"], other: "Mago" }),
  cp(A, "Especialista em Escola", "Escolha uma escola: a CD para resistir às suas magias dela aumenta em +2.", "Bruxo ou Mago", { other: "Bruxo ou Mago" }),
  cp(A, "Familiar", "Você tem um animal mágico: parceiro telepático (alcance longo) que dá um bônus conforme o tipo (ver lista de familiares). Se morrer, você fica atordoado 1 rodada; um novo exige um dia de ritual e T$ 100."),
  cp(A, "Fluxo de Mana", "Mantém dois efeitos sustentados ao mesmo tempo com uma só ação livre, pagando o custo de cada um.", "10º nível de arcanista", { classLevel: 10 }),
  cp(A, "Foco Vital", "Se segurar o foco e o dano o levaria a 0 PV ou menos, fica com 1 PV e o foco absorve o excedente (se destruído, você sofre o que sobrar).", "Bruxo", { other: "Bruxo" }),
  cp(A, "Fortalecimento Arcano", "+1 na CD das suas magias; +2 se já puder lançar magias de 4º círculo.", "5º nível de arcanista", { classLevel: 5 }),
  cp(A, "Herança Aprimorada", "Recebe a herança aprimorada da sua linhagem.", "Feiticeiro, 6º nível de arcanista", { classLevel: 6, other: "Feiticeiro" }),
  cp(A, "Herança Superior", "Recebe a herança superior da sua linhagem.", "Herança Aprimorada, 11º nível de arcanista", { classLevel: 11, powers: ["arcanista-heranca-aprimorada"] }),
  cp(A, "Magia Pungente", "Ao lançar uma magia, pode pagar 1 PM para +2 na CD de resistência a ela."),
  cp(A, "Mestre em Escola", "Escolha uma escola em que seja Especialista: suas magias dela custam –1 PM.", "Especialista em Escola (mesma escola), 8º nível de arcanista", { classLevel: 8, powers: ["arcanista-especialista-em-escola"] }),
  cp(A, "Poder Mágico", "+1 PM por nível de arcanista (cresce ao subir de nível; se pegar no 4º, recebe 4 PM)."),
  cp(A, "Raio Arcano", "Ação padrão: 1d8 de dano de essência em alcance curto, +1d8 por círculo acima do 1º que você lance; Reflexos (CD atributo-chave) reduz à metade. Conta como magia.", "—", undefined, { magic: true }),
  cp(A, "Raio Elemental", "Ao usar Raio Arcano, pague 1 PM para trocar o dano por ácido, eletricidade, fogo, frio ou trevas; se falhar em Reflexos, o alvo sofre condição do tipo (vulnerável, ofuscado, em chamas, lento ou sem curar PV, por 1 rodada, conforme o tipo).", "Raio Arcano", { powers: ["arcanista-raio-arcano"] }, { magic: true }),
  cp(A, "Raio Poderoso", "Os dados do Raio Arcano passam a d12 e o alcance a médio.", "Raio Arcano", { powers: ["arcanista-raio-arcano"] }, { magic: true }),
  cp(A, "Tinta do Mago", "Cria pergaminhos como o poder Escrever Pergaminho; se tiver ambos, o custo cai à metade.", "Mago, treinado em Ofício (escriba)", { skills: ["oficio"], other: "Mago" }),
];

// ── Bárbaro ──────────────────────────────────────────────────────────────
const B = "barbaro";
export const BARBARO_LEVELS: ClassLevelRow[] = rows([
  "Fúria +2", "Poder de bárbaro", "Instinto selvagem +1, poder de bárbaro", "Poder de bárbaro",
  "Poder de bárbaro, redução de dano 2", "Fúria +3, poder de bárbaro", "Poder de bárbaro",
  "Poder de bárbaro, redução de dano 4", "Instinto selvagem +2, poder de bárbaro", "Poder de bárbaro",
  "Fúria +4, poder de bárbaro, redução de dano 6", "Poder de bárbaro", "Poder de bárbaro",
  "Poder de bárbaro, redução de dano 8", "Instinto selvagem +3, poder de bárbaro",
  "Fúria +5, poder de bárbaro", "Poder de bárbaro, redução de dano 10", "Poder de bárbaro",
  "Poder de bárbaro", "Fúria titânica, poder de bárbaro",
]);

export const BARBARO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Fúria", description: "Gasta 2 PM: +2 em ataque e dano corpo a corpo, mas sem ações que exijam calma (Furtividade, magias). A cada 5 níveis pode gastar +1 PM para +1 no bônus. Termina se, no fim da rodada, você não atacou nem foi alvo de efeito hostil." },
  { level: 2, name: "Poder de Bárbaro", description: "Do 2º nível em diante, escolha um poder da lista de bárbaro a cada nível." },
  { level: 3, name: "Instinto Selvagem", description: "+1 em dano, Percepção e Reflexos; +1 a mais a cada 6 níveis (9º, 15º)." },
  { level: 5, name: "Redução de Dano", description: "RD 2 no 5º nível; sobe +2 a cada 3 níveis, até RD 10 no 17º." },
  { level: 20, name: "Fúria Titânica", description: "O bônus de ataque e dano da Fúria é dobrado." },
];

export const BARBARO_TOTEMS: { animal: string; spell: string }[] = [
  { animal: "Coruja", spell: "Orientação" }, { animal: "Corvo", spell: "Visão Mística" },
  { animal: "Falcão", spell: "Detectar Ameaças" }, { animal: "Grifo", spell: "Primor Atlético" },
  { animal: "Lobo", spell: "Concentração de Combate" }, { animal: "Raposa", spell: "Imagem Espelhada" },
  { animal: "Tartaruga", spell: "Armadura Arcana" },
  { animal: "Urso", spell: "Vitalidade Fantasma (e aprimoramentos como druida do mesmo nível)" },
];

export const BARBARO_POWERS: Power[] = [
  cp(B, "Alma de Bronze", "Ao entrar em fúria, recebe PV temporários iguais ao nível + Força."),
  cp(B, "Brado Assustador", "Ação de movimento + 1 PM: todos os inimigos em alcance curto ficam vulneráveis até o fim da cena (efeito de medo).", "Treinado em Intimidação", { skills: ["intimidacao"] }),
  cp(B, "Crítico Brutal", "+1 no multiplicador de crítico com armas corpo a corpo e de arremesso.", "6º nível de bárbaro", { classLevel: 6 }),
  cp(B, "Destruidor", "Com arma corpo a corpo de duas mãos, pode rerrolar resultados 1 ou 2 nos dados de dano.", "For 1", { attrs: { for: 1 } }),
  cp(B, "Espírito Inquebrável", "Em fúria, não fica inconsciente com 0 PV ou menos (só morre ao chegar a negativo igual à metade dos PV máximos).", "Alma de Bronze", { powers: ["barbaro-alma-de-bronze"] }),
  cp(B, "Esquiva Sobrenatural", "Seus instintos o impedem de ser surpreendido."),
  cp(B, "Força Indomável", "Gasta 1 PM para somar seu nível num teste de Força ou Atletismo (pode usar após rolar, antes do resultado ser declarado)."),
  cp(B, "Frenesi", "Uma vez por rodada, em fúria, ao agredir corpo a corpo ou com arremesso, gasta 2 PM para um ataque adicional."),
  cp(B, "Fúria da Savana", "+3m de deslocamento e a Fúria também vale para armas de arremesso."),
  cp(B, "Fúria Raivosa", "Se a fúria fosse acabar por falta de combate, paga 1 PM para mantê-la nesta rodada."),
  cp(B, "Golpe Poderoso", "Ao acertar corpo a corpo ou arremesso, gasta 1 PM para um dado extra de dano da arma."),
  cp(B, "Ímpeto", "Gasta 1 PM para +6m de deslocamento por uma rodada."),
  cp(B, "Investida Imprudente", "Na investida, pode aumentar a penalidade na Defesa para –5 e ganhar +1d12 no dano."),
  cp(B, "Pele de Aço", "O bônus de Pele de Ferro passa a +8.", "Pele de Ferro, 8º nível de bárbaro", { classLevel: 8, powers: ["barbaro-pele-de-ferro"] }),
  cp(B, "Pele de Ferro", "+4 na Defesa, exceto com armadura pesada."),
  cp(B, "Sangue dos Inimigos", "Em fúria, ao acertar crítico ou zerar um inimigo, ganha +1 cumulativo em ataque e dano (limitado ao nível) até o fim da cena."),
  cp(B, "Superstição", "Você odeia magia: resistência a magia +5."),
  cp(B, "Totem Espiritual", "Soma Sabedoria aos PM, escolhe um animal totêmico e aprende a magia dele (atributo-chave Sab), podendo lançá-la mesmo em fúria.", "Sab 1, 4º nível de bárbaro", { attrs: { sab: 1 }, classLevel: 4 }, { magic: true }),
  cp(B, "Vigor Primal", "Ação de movimento + PM (limitado por Constituição): cura 1d12 PV por PM gasto."),
];

// ── Bardo ────────────────────────────────────────────────────────────────
const D = "bardo";
export const BARDO_LEVELS: ClassLevelRow[] = rows([
  "Inspiração +1, magias (1º círculo)", "Poder de bardo, eclético", "Poder de bardo", "Poder de bardo",
  "Inspiração +2, poder de bardo", "Magias (2º círculo), poder de bardo", "Poder de bardo", "Poder de bardo",
  "Inspiração +3, poder de bardo", "Magias (3º círculo), poder de bardo", "Poder de bardo", "Poder de bardo",
  "Inspiração +4, poder de bardo", "Magias (4º círculo), poder de bardo", "Poder de bardo", "Poder de bardo",
  "Inspiração +5, poder de bardo", "Poder de bardo", "Poder de bardo", "Artista completo, poder de bardo",
]);

export const BARDO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Inspiração", description: "Ação padrão + 2 PM: você e aliados em alcance curto ganham +1 em testes de perícia até o fim da cena. A cada 4 níveis pode gastar +2 PM para +1 no bônus." },
  { level: 1, name: "Magias", description: "Escolhe permanentemente três escolas de magia e lança magias arcanas delas. Círculos: 2º no 6º nível, 3º no 10º, 4º no 14º. Começa com 2 magias de 1º círculo e aprende 1 magia a cada nível par. Atributo-chave Carisma, somado aos PM; lança de armadura leve sem testes." },
  { level: 2, name: "Poder de Bardo", description: "Do 2º nível em diante, escolha um poder da lista de bardo a cada nível." },
  { level: 2, name: "Eclético", description: "Gasta 1 PM para receber, em um teste, os benefícios de ser treinado na perícia." },
  { level: 20, name: "Artista Completo", description: "Inspiração vira ação livre e, sob sua Inspiração, as habilidades de bardo (incluindo magias) custam metade dos PM." },
];

// Regras comuns aos poderes "Música".
export const BARDO_MUSIC_RULES = "Ativar uma música exige ser treinado em Atuação e empunhar um instrumento; gasta ação padrão e 1 PM; alcance curto.";

export const BARDO_POWERS: Power[] = [
  cp(D, "Arte Mágica", "Sob Inspiração, a CD das suas habilidades de bardo aumenta em +2."),
  cp(D, "Aumentar Repertório", "Aprende duas magias de qualquer círculo que possa lançar, das suas escolas (arcanas ou divinas). Pode ser escolhido várias vezes."),
  cp(D, "Dança das Lâminas", "Ao lançar magia de ação padrão, gasta 1 PM para um ataque corpo a corpo como ação livre.", "Esgrima Mágica, 10º nível de bardo", { classLevel: 10, powers: ["bardo-esgrima-magica"] }),
  cp(D, "Esgrima Mágica", "Sob Inspiração, pode usar Atuação no lugar de Luta em ataques com armas corpo a corpo leves ou de uma mão."),
  cp(D, "Estrelato", "Fama: ao impressionar plateia com Atuação, o bônus em perícias de Carisma sobe para +5 (mas é difícil passar despercebido).", "6º nível de bardo", { classLevel: 6 }),
  cp(D, "Fascinar em Massa", "Em Balada Fascinante, +2 PM para afetar todas as criaturas escolhidas no alcance com um único teste de Atuação.", "Música: Balada Fascinante", { powers: ["bardo-musica-balada-fascinante"] }),
  cp(D, "Golpe Elemental", "Sob Inspiração, ao acertar corpo a corpo gasta 1 PM por +1d6 de dano de ácido, eletricidade, fogo ou frio; +1 PM por +1d6 a cada 4 níveis.", "Golpe Mágico", { powers: ["bardo-golpe-magico"] }, { magic: true }),
  cp(D, "Golpe Mágico", "Sob Inspiração, cada acerto corpo a corpo dá 2 PM temporários cumulativos (máx. por cena igual ao seu nível).", "Esgrima Mágica", { powers: ["bardo-esgrima-magica"] }, { magic: true }),
  cp(D, "Inspiração Marcial", "O bônus da Inspiração vale também em rolagens de dano, para você e aliados."),
  cp(D, "Lendas e Histórias", "Gasta 1 PM para rerrolar teste de Conhecimento, Misticismo, Nobreza ou Religião (informação, identificar criaturas ou itens mágicos).", "Int 1", { attrs: { int: 1 } }),
  cp(D, "Manipular", "Gasta 1 PM: criatura fascinada por você fica enfeitiçada até o fim da cena (Vontade, CD Car, anula; se passar fica imune por um dia).", "Música: Balada Fascinante", { powers: ["bardo-musica-balada-fascinante"] }),
  cp(D, "Manipular em Massa", "Ao usar Manipular, +2 PM para afetar todas as criaturas escolhidas em alcance curto.", "Fascinar em Massa, Manipular, 10º nível de bardo", { classLevel: 10, powers: ["bardo-fascinar-em-massa", "bardo-manipular"] }),
  cp(D, "Melodia Restauradora", "Em Melodia Curativa, +2 PM para remover das afetadas uma condição à escolha (abalado, alquebrado, apavorado, atordoado, cego, confuso, enfeitiçado, esmorecido, exausto, fatigado, frustrado, pasmo ou surdo).", "Música: Melodia Curativa", { powers: ["bardo-musica-melodia-curativa"] }),
  cp(D, "Mestre dos Sussurros", "Rola dois dados (fica com o melhor) em Investigação para interrogar e Enganação para intriga; em ambientes sociais faz isso em uma hora e sem custo.", "Car 1, treinado em Enganação e Investigação", { attrs: { car: 1 }, skills: ["enganacao", "investigacao"] }),
  cp(D, "Música: Balada Fascinante", "Atuação oposta a Vontade de uma criatura: se vencer, ela fica fascinada enquanto você se concentrar (ação padrão por rodada). Alvo hostil ou em combate ganha +5 e novo teste a cada concentração; quem passa fica imune por um dia."),
  cp(D, "Música: Canção Assustadora", "Um teste de Atuação oposto à Vontade de cada criatura escolhida no alcance: as que falharem ficam abaladas até o fim da cena; as que passarem ficam imunes por um dia."),
  cp(D, "Música: Melodia Curativa", "Criaturas escolhidas no alcance recuperam 1d6 PV; cada PM extra soma +1d6."),
  cp(D, "Paródia", "Uma vez por rodada, ao ver alguém lançar magia em alcance médio, paga 1 PM e testa Atuação (CD 15 + custo da magia): se passar, pode lançar essa magia até o fim do seu próximo turno.", "—", undefined, { magic: true }),
  cp(D, "Prestidigitação", "Ao fazer uma ação padrão, esconde o lançamento de magia de execução maior: Atuação (CD 15 + custo); se passar, lança como ação livre; se falhar, perde os PM. Só percebem com Misticismo CD 20.", "6º nível de bardo", { classLevel: 6 }),
];

// ── Bucaneiro ────────────────────────────────────────────────────────────
const U = "bucaneiro";
export const BUCANEIRO_LEVELS: ClassLevelRow[] = rows([
  "Audácia, insolência", "Evasão, poder de bucaneiro", "Esquiva sagaz +1, poder de bucaneiro", "Poder de bucaneiro",
  "Panache, poder de bucaneiro", "Poder de bucaneiro", "Esquiva sagaz +2, poder de bucaneiro", "Poder de bucaneiro",
  "Poder de bucaneiro", "Evasão aprimorada, poder de bucaneiro", "Esquiva sagaz +3, poder de bucaneiro",
  "Poder de bucaneiro", "Poder de bucaneiro", "Poder de bucaneiro", "Esquiva sagaz +4, poder de bucaneiro",
  "Poder de bucaneiro", "Poder de bucaneiro", "Poder de bucaneiro", "Esquiva sagaz +5, poder de bucaneiro",
  "Poder de bucaneiro, sorte de Nimb",
]);

export const BUCANEIRO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Audácia", description: "Em teste de perícia (menos ataque), gasta 2 PM para somar Carisma ao teste." },
  { level: 1, name: "Insolência", description: "Soma Carisma na Defesa (limitado pelo nível). Exige liberdade de movimentos: não vale com armadura pesada ou imóvel." },
  { level: 2, name: "Evasão", description: "Em teste de Reflexos para reduzir dano à metade, se passar não sofre dano. Exige liberdade de movimentos." },
  { level: 2, name: "Poder de Bucaneiro", description: "Do 2º nível em diante, escolha um poder da lista de bucaneiro a cada nível." },
  { level: 3, name: "Esquiva Sagaz", description: "+1 na Defesa e em Reflexos, +1 a cada 4 níveis. Exige liberdade de movimentos." },
  { level: 5, name: "Panache", description: "Ao fazer acerto crítico ou zerar um inimigo, recupera 1 PM." },
  { level: 10, name: "Evasão Aprimorada", description: "No teste de Reflexos para reduzir dano à metade: passando, nenhum dano; falhando, só metade. Exige liberdade de movimentos." },
  { level: 20, name: "Sorte de Nimb", description: "Gasta 5 PM para rerrolar um teste recém feito; qualquer resultado 11+ no segundo dado conta como 20 natural." },
];

// Regras comuns às Bravatas.
export const BUCANEIRO_BRAVATA_RULES = "Uma Bravata exige desafio real (ND igual ou maior que o nível do bucaneiro); só uma de cada tipo ativa; se falhar ou desistir, perde todos os PM até o dia seguinte; cumprida, dá benefício até o fim da aventura.";

export const BUCANEIRO_POWERS: Power[] = [
  cp(U, "Abusar dos Fracos", "Ao atacar criatura sob condição de medo, o dano sobe um passo.", "Flagelo dos Mares", { powers: ["bucaneiro-flagelo-dos-mares"] }),
  cp(U, "Amigos no Porto", "Ao chegar a um porto, teste de Carisma (CD 10): se passar, acha um amigo que faz um favor ou ajuda como parceiro veterano por um dia.", "Car 1, 6º nível de bucaneiro", { attrs: { car: 1 }, classLevel: 6 }),
  cp(U, "Aparar", "Uma vez por rodada, ao ser atingido, gasta 1 PM e faz um ataque com bônus igual ao nível; se superar o do oponente, evita o golpe. Só com arma corpo a corpo leve ou ágil.", "Esgrimista", { powers: ["bucaneiro-esgrimista"] }),
  cp(U, "Apostador", "Gasta um dia numa mesa de jogo: escolhe um valor e testa Jogatina contra CD (T$ 100 = 15, 200 = 20, 400 = 25, 800 = 30, 1.600 = 35…). Passou, ganha o valor; falhou, perde.", "Treinado em Jogatina", { skills: ["jogatina"] }),
  cp(U, "Ataque Acrobático", "Ao se aproximar com salto ou pirueta (Atletismo/Acrobacia) e atacar no mesmo turno, +2 no ataque e no dano."),
  cp(U, "Aventureiro Ávido", "Uma vez por rodada, gasta 5 PM para uma ação padrão ou de movimento adicional (com Surto Heroico, o custo cai –2 PM)."),
  cp(U, "Bravata Audaz", "Jura uma façanha específica; se cumprir, seus PM aumentam em +2 por nível de bucaneiro até o fim da aventura."),
  cp(U, "Bravata Imprudente", "Na 1ª rodada do combate, jura vencer com uma restrição que o prejudique (uma mão nas costas, olhos vendados…); vencendo, recebe +2 em ataque e margem de ameaça até o fim da aventura."),
  cp(U, "En Garde", "Ação de movimento + 1 PM: até o fim da cena, com arma corpo a corpo leve ou ágil, +2 na margem de ameaça e +2 na Defesa.", "Esgrimista", { powers: ["bucaneiro-esgrimista"] }),
  cp(U, "Esgrimista", "Com arma corpo a corpo leve ou ágil, soma Inteligência no dano (limitado pelo nível).", "Int 1", { attrs: { int: 1 } }),
  cp(U, "Flagelo dos Mares", "Aprende e lança Amedrontar (atributo-chave Carisma); não é mágico, vem da sua capacidade de intimidar.", "Treinado em Intimidação", { skills: ["intimidacao"] }),
  cp(U, "Folião", "Em festas, +2 em perícias de Carisma e a atitude de todos melhora em uma categoria.", "Car 1", { attrs: { car: 1 } }),
  cp(U, "Grudar o Cano", "Ataque à distância com arma de fogo contra adjacente: sem a penalidade de –5 e dano um passo maior.", "Treinado em Luta, Pistoleiro", { skills: ["luta"], powers: ["bucaneiro-pistoleiro"] }),
  cp(U, "Pernas do Mar", "+2 em Acrobacia e Atletismo; ao se equilibrar ou escalar, não fica desprevenido nem tem deslocamento reduzido."),
  cp(U, "Pistoleiro", "Proficiência com armas de fogo e +2 no dano com elas."),
  cp(U, "Presença Paralisante", "Soma Carisma em Iniciativa e, se for o primeiro, ganha uma ação padrão extra na primeira rodada.", "Car 1, 4º nível de bucaneiro", { attrs: { car: 1 }, classLevel: 4 }),
  cp(U, "Ripostar", "Ao evitar um ataque com Aparar, gasta 1 PM para um ataque corpo a corpo imediato contra quem atacou.", "Aparar, 12º nível de bucaneiro", { classLevel: 12, powers: ["bucaneiro-aparar"] }),
  cp(U, "Touché", "Ao se aproximar e atacar com arma leve ou ágil, gasta 2 PM: dano um passo maior e +5 na margem de ameaça.", "Esgrimista, 10º nível de bucaneiro", { classLevel: 10, powers: ["bucaneiro-esgrimista"] }),
];

// ── Caçador ──────────────────────────────────────────────────────────────
const C = "cacador";
export const CACADOR_LEVELS: ClassLevelRow[] = rows([
  "Marca da presa +1d4, rastreador", "Poder de caçador", "Explorador, poder de caçador", "Poder de caçador",
  "Caminho do explorador, marca da presa +1d8, poder de caçador", "Poder de caçador", "Explorador, poder de caçador",
  "Poder de caçador", "Marca da presa +1d12, poder de caçador", "Poder de caçador", "Explorador, poder de caçador",
  "Poder de caçador", "Marca da presa +2d8, poder de caçador", "Poder de caçador", "Explorador, poder de caçador",
  "Poder de caçador", "Marca da presa +2d10, poder de caçador", "Poder de caçador", "Explorador, poder de caçador",
  "Mestre caçador, poder de caçador",
]);

export const CACADOR_FEATURES: ClassFeature[] = [
  { level: 1, name: "Marca da Presa", description: "Ação de movimento + 1 PM: analisa criatura em alcance curto e ganha +1d4 de dano contra ela até o fim da cena. A cada 4 níveis o dado sobe (1d8 no 5º, 1d12 no 9º, 2d8, 2d10) pagando +1 PM." },
  { level: 1, name: "Rastreador", description: "+2 em Sobrevivência e pode rastrear em deslocamento normal sem penalidade." },
  { level: 2, name: "Poder de Caçador", description: "Do 2º nível em diante, escolha um poder da lista de caçador a cada nível." },
  { level: 3, name: "Explorador", description: "Escolhe um tipo de terreno (aquático, ártico, colina, deserto, floresta, montanha, pântano, planície, subterrâneo, urbano; área de Tormenta a partir do 11º). Nele soma Sabedoria (mín. +1) na Defesa e em Acrobacia, Atletismo, Furtividade, Percepção e Sobrevivência. A cada 4 níveis escolhe outro terreno ou +2 num já escolhido." },
  { level: 5, name: "Caminho do Explorador", description: "Nos terrenos de Explorador, ignora terreno difícil e a CD para rastrear você sobe +10." },
  { level: 20, name: "Mestre Caçador", description: "Marca da Presa vira ação livre; pagando 5 PM, +2 na margem de ameaça contra a presa; zerar a presa devolve 5 PM." },
];

export const CACADOR_TRAP_RULES = "Preparar armadilha: ação completa e 3 PM, área de 3m adjacente, ativada pela primeira criatura que entrar; quem a vê sendo armada sabe dela; achar exige Investigação (CD Sab); aceita veneno; usa materiais naturais em ambiente propício.";

export const CACADOR_POWERS: Power[] = [
  cp(C, "Ambidestria", "Com duas armas (uma leve), ao agredir faz dois ataques, um com cada, com –2 em ataques até seu próximo turno.", "Des 2", { attrs: { des: 2 } }),
  cp(C, "Armadilha: Arataca", "Vítima sofre 2d6 de perfuração e fica agarrada (escapa com ação padrão e Força ou Acrobacia, CD Sab)."),
  cp(C, "Armadilha: Espinhos", "Vítima sofre 6d6 de perfuração; Reflexos (CD Sab) reduz à metade."),
  cp(C, "Armadilha: Laço", "Reflexos (CD Sab): se passar, cai; se falhar, fica agarrada (solta-se com ação padrão e Força ou Acrobacia, CD Sab)."),
  cp(C, "Armadilha: Rede", "Todos na área ficam enredados e a área vira terreno difícil; escapa-se com ação padrão e Força ou Acrobacia (CD 25). Você define quantas criaturas ativam a armadilha."),
  cp(C, "Armadilheiro", "Soma Sabedoria no dano e na CD das armadilhas (cumulativo).", "Um poder de armadilha, 5º nível de caçador", { classLevel: 5, other: "Um poder de Armadilha" }),
  cp(C, "Arqueiro", "Com arma de ataque à distância, soma Sabedoria no dano (limitado pelo nível).", "Sab 1", { attrs: { sab: 1 } }),
  cp(C, "Bote", "Empunhando duas armas, na investida paga 1 PM para um ataque adicional com a arma secundária.", "Ambidestria, 6º nível de caçador", { classLevel: 6, powers: ["cacador-ambidestria"] }),
  cp(C, "Camuflagem", "Gasta 2 PM para se esconder mesmo sem camuflagem ou cobertura.", "6º nível de caçador", { classLevel: 6 }),
  cp(C, "Chuva de Lâminas", "Uma vez por rodada, ao usar Ambidestria, paga 2 PM por um ataque adicional com a arma primária.", "Des 4, Ambidestria, 12º nível de caçador", { attrs: { des: 4 }, classLevel: 12, powers: ["cacador-ambidestria"] }),
  cp(C, "Companheiro Animal", "Você recebe um companheiro animal.", "Car 1, treinado em Adestramento", { attrs: { car: 1 }, skills: ["adestramento"] }),
  cp(C, "Elo com a Natureza", "Soma Sabedoria aos PM e aprende Caminhos da Natureza (atributo-chave Sab).", "Sab 1, 3º nível de caçador", { attrs: { sab: 1 }, classLevel: 3 }, { magic: true }),
  cp(C, "Emboscar", "Gasta 2 PM para uma ação padrão adicional, só na primeira rodada do combate.", "Treinado em Furtividade", { skills: ["furtividade"] }),
  cp(C, "Empatia Selvagem", "Comunica-se com animais por linguagem corporal e usa Adestramento para mudar atitude e persuadi-los."),
  cp(C, "Escaramuça", "Ao se mover 6m ou mais, +2 na Defesa e Reflexos e +1d8 de dano em ataques em alcance curto até seu próximo turno. Não vale com armadura pesada.", "Des 2, 6º nível de caçador", { attrs: { des: 2 }, classLevel: 6 }),
  cp(C, "Escaramuça Superior", "Os bônus de Escaramuça sobem para +5 em Defesa e Reflexos e +1d12 de dano.", "Escaramuça, 12º nível de caçador", { classLevel: 12, powers: ["cacador-escaramuca"] }),
  cp(C, "Espreitar", "Ao usar Marca da Presa, +1 em perícias contra a criatura marcada, +1 por PM adicional; dobra com Inimigo."),
  cp(C, "Ervas Curativas", "Ação completa + PM (limitado por Sabedoria): cura 2d6 PV ou remove um envenenamento por PM, em você ou aliado adjacente."),
  cp(C, "Ímpeto", "Gasta 1 PM para +6m de deslocamento por uma rodada."),
  cp(C, "Inimigo de (Criatura)", "Escolhe um tipo de criatura (animal, construto, espírito, monstro, morto-vivo) ou duas raças humanoides: contra eles, dobra os dados de bônus da Marca da Presa. Pode ser escolhido outras vezes para outros inimigos."),
  cp(C, "Olho do Falcão", "Pode usar Marca da Presa em criaturas em alcance longo."),
  cp(C, "Ponto Fraco", "Ao usar Marca da Presa, +2 na margem de ameaça contra a presa (dobra com Inimigo)."),
];
