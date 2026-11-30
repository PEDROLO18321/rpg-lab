// ─── TORMENTA 20 (JdA) — Ladino, Lutador, Nobre, Paladino ────────────────────
// Fonte: Livro Básico JdA, cap. 1 (pág. 72–84). Descrições parafraseadas.
import { cp } from "./build";
import { rows, type ClassFeature, type ClassLevelRow } from "./classGroupA";
import type { Power } from "./types";

// ── Ladino ───────────────────────────────────────────────────────────────
const L = "ladino";
export const LADINO_LEVELS: ClassLevelRow[] = rows([
  "Ataque furtivo +1d6, especialista", "Evasão, poder de ladino", "Ataque furtivo +2d6, poder de ladino",
  "Esquiva sobrenatural, poder de ladino", "Ataque furtivo +3d6, poder de ladino", "Poder de ladino",
  "Ataque furtivo +4d6, poder de ladino", "Olhos nas costas, poder de ladino", "Ataque furtivo +5d6, poder de ladino",
  "Evasão aprimorada, poder de ladino", "Ataque furtivo +6d6, poder de ladino", "Poder de ladino",
  "Ataque furtivo +7d6, poder de ladino", "Poder de ladino", "Ataque furtivo +8d6, poder de ladino",
  "Poder de ladino", "Ataque furtivo +9d6, poder de ladino", "Poder de ladino", "Ataque furtivo +10d6, poder de ladino",
  "A pessoa certa para o trabalho, poder de ladino",
]);

export const LADINO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Ataque Furtivo", description: "Uma vez por rodada, +1d6 de dano ao atingir (corpo a corpo ou alcance curto) criatura desprevenida ou que você flanqueia; +1d6 a cada 2 níveis. Imunes a crítico são imunes a ele." },
  { level: 1, name: "Especialista", description: "Escolhe perícias treinadas em número igual à Inteligência (mín. 1); ao testá-las, gasta 1 PM para dobrar o bônus de treinamento (não em ataques)." },
  { level: 2, name: "Evasão", description: "Em teste de Reflexos para reduzir dano à metade, se passar não sofre dano. Exige liberdade de movimentos." },
  { level: 2, name: "Poder de Ladino", description: "Do 2º nível em diante, escolha um poder da lista de ladino a cada nível." },
  { level: 4, name: "Esquiva Sobrenatural", description: "Você nunca fica surpreendido." },
  { level: 8, name: "Olhos nas Costas", description: "Você não pode ser flanqueado." },
  { level: 10, name: "Evasão Aprimorada", description: "No teste de Reflexos que reduz dano à metade: passando, nenhum dano; falhando, só metade. Exige liberdade de movimentos." },
  { level: 20, name: "A Pessoa Certa para o Trabalho", description: "Ao fazer ataque furtivo ou usar perícia da lista de ladino, gasta 5 PM para +10 no teste." },
];

export const LADINO_POWERS: Power[] = [
  cp(L, "Assassinar", "Ação de movimento + 3 PM: analisa criatura em alcance curto; seu primeiro Ataque Furtivo que a ferir até o fim do próximo turno tem os dados extras dobrados.", "5º nível de ladino", { classLevel: 5 }),
  cp(L, "Contatos no Submundo", "Ao chegar a vila ou maior, gasta 2 PM e testa Carisma (CD 10): se passar, +5 em Investigação para interrogar, 20% de desconto em itens mundanos, poções e pergaminhos e acesso a itens e serviços proibidos."),
  cp(L, "Emboscar", "Na primeira rodada do combate, gasta 2 PM para uma ação padrão adicional.", "Treinado em Furtividade", { skills: ["furtividade"] }),
  cp(L, "Escapista", "+5 em Acrobacia para escapar, passar por espaço apertado e passar por inimigo, e em testes contra efeitos de movimento."),
  cp(L, "Fuga Formidável", "Ação completa + 1 PM: analisa o local; até o fim da cena +3m de deslocamento, +5 em Acrobacia e Atletismo e ignora terreno difícil — mas só enquanto agir para fugir (ou ajudar aliados a fugir).", "Int 1", { attrs: { int: 1 } }),
  cp(L, "Gatuno", "+2 em Atletismo; ao escalar não fica desprevenido e avança seu deslocamento normal."),
  cp(L, "Ladrão Arcano", "Ao causar ataque furtivo em conjurador, “rouba” (1 PM por círculo, até 4º) uma magia que já o viu lançar e pode lançá-la até o fim da cena (atributo-chave Int).", "Roubo de Mana, 13º nível de ladino", { classLevel: 13, powers: ["ladino-roubo-de-mana"] }, { magic: true }),
  cp(L, "Mão na Boca", "+2 para agarrar; ao acertar ataque furtivo em desprevenido, faz agarrar como ação livre e a vítima não pode falar enquanto agarrada.", "Treinado em Luta", { skills: ["luta"] }),
  cp(L, "Mãos Rápidas", "Uma vez por rodada, paga 1 PM para fazer um teste de Ladinagem (abrir fechadura, ocultar item, punga, sabotar) como ação livre.", "Des 2, treinado em Ladinagem", { attrs: { des: 2 }, skills: ["ladinagem"] }),
  cp(L, "Mente Criminosa", "Soma Inteligência em Ladinagem e Furtividade.", "Int 1", { attrs: { int: 1 } }),
  cp(L, "Oportunismo", "Uma vez por rodada, quando um inimigo adjacente sofre dano de um aliado, gasta 2 PM para atacá-lo corpo a corpo.", "6º nível de ladino", { classLevel: 6 }),
  cp(L, "Rolamento Defensivo", "Ao sofrer dano, gasta 2 PM para reduzi-lo à metade; depois fica caído.", "Treinado em Reflexos", { skills: ["reflexos"] }),
  cp(L, "Roubo de Mana", "Ao causar ataque furtivo, ganha 1 PM temporário por 1d6 do ataque furtivo e a criatura perde 1 PM por dado; uma vez por cena por criatura.", "Truque Mágico, 7º nível de ladino", { classLevel: 7, powers: ["ladino-truque-magico"] }, { magic: true }),
  cp(L, "Saqueador de Tumbas", "+5 em Investigação para achar armadilhas e em resistência contra elas; desabilita mecanismos com ação padrão (em vez de 1d4 rodadas)."),
  cp(L, "Sombra", "+2 em Furtividade, sem penalidade por se mover em deslocamento normal e a penalidade por ataques e ações chamativas cai para –10.", "Treinado em Furtividade", { skills: ["furtividade"] }),
  cp(L, "Truque Mágico", "Aprende e lança uma magia arcana de 1º círculo (atributo-chave Int), pagando o custo normal. Repetível.", "Int 1", { attrs: { int: 1 } }, { magic: true }),
  cp(L, "Velocidade Ladina", "Uma vez por rodada, gasta 2 PM para uma ação de movimento adicional.", "Des 2, treinado em Iniciativa", { attrs: { des: 2 }, skills: ["iniciativa"] }),
  cp(L, "Veneno Persistente", "Uma dose de veneno numa arma dura por três ataques.", "Veneno Potente, 8º nível de ladino", { classLevel: 8, powers: ["ladino-veneno-potente"] }),
  cp(L, "Veneno Potente", "+5 na CD dos venenos que você usa.", "Treinado em Ofício (alquimista)", { skills: ["oficio"] }),
];

// ── Lutador ──────────────────────────────────────────────────────────────
const T = "lutador";
export const LUTADOR_LEVELS: ClassLevelRow[] = rows([
  "Briga (1d6), golpe relâmpago", "Poder de lutador", "Casca grossa (Con), poder de lutador", "Poder de lutador",
  "Briga (1d8), golpe cruel, poder de lutador", "Poder de lutador", "Casca grossa (Con+1), poder de lutador",
  "Poder de lutador", "Briga (1d10), golpe violento, poder de lutador", "Poder de lutador",
  "Casca grossa (Con+2), poder de lutador", "Poder de lutador", "Briga (2d6), poder de lutador", "Poder de lutador",
  "Casca grossa (Con+3), poder de lutador", "Poder de lutador", "Briga (2d8), poder de lutador", "Poder de lutador",
  "Casca grossa (Con+4), poder de lutador", "Dono da rua (2d10), poder de lutador",
]);

export const LUTADOR_FEATURES: ClassFeature[] = [
  { level: 1, name: "Briga", description: "Ataques desarmados causam 1d6 (letal ou não letal sem penalidade); sobe a cada 4 níveis (1d8 no 5º, 1d10 no 9º, 2d6 no 13º, 2d8 no 17º). Valores para criaturas Pequenas e Médias; Minúsculas descem um passo, Grandes e Enormes sobem um, Colossais sobem dois." },
  { level: 1, name: "Golpe Relâmpago", description: "Ao agredir desarmado, gasta 1 PM para um ataque desarmado adicional." },
  { level: 2, name: "Poder de Lutador", description: "Do 2º nível em diante, escolha um poder da lista de lutador a cada nível." },
  { level: 3, name: "Casca Grossa", description: "Soma Constituição na Defesa (limitado pelo nível; não vale com armadura pesada). No 7º nível e a cada 4 níveis, +1 na Defesa." },
  { level: 5, name: "Golpe Cruel", description: "+1 na margem de ameaça de ataques desarmados." },
  { level: 9, name: "Golpe Violento", description: "+1 no multiplicador de crítico de ataques desarmados." },
  { level: 20, name: "Dono da Rua", description: "Dano desarmado sobe para 2d10 (criaturas Médias); ao agredir desarmado faz dois ataques em vez de um (Golpe Relâmpago dá um terceiro)." },
];

export const LUTADOR_POWERS: Power[] = [
  cp(T, "Arma Improvisada", "Atacar com arma improvisada conta como ataque desarmado com dano um passo maior. Ação de movimento + Percepção (CD 20) para achar uma; ela quebra se você errar com d20 ímpar."),
  cp(T, "Até Acertar", "Ao errar ataque desarmado, ganha +2 cumulativo em ataque e dano desarmados contra o mesmo oponente até acertar ou o fim da cena."),
  cp(T, "Braços Calejados", "Sem armadura, soma Força na Defesa (limitado pelo nível)."),
  cp(T, "Cabeçada", "Em ataque desarmado, gasta 2 PM para deixar o oponente desprevenido contra ele (uma vez por cena por alvo)."),
  cp(T, "Chave", "Agarrando uma criatura e fazendo manobra para causar dano, o dano desarmado sobe um passo.", "Int 1, Lutador de Chão, 4º nível de lutador", { attrs: { int: 1 }, classLevel: 4, powers: ["lutador-lutador-de-chao"] }),
  cp(T, "Confiança dos Ringues", "Quando um inimigo erra ataque corpo a corpo contra você, ganha 2 PM temporários cumulativos (máx. por cena igual ao nível).", "8º nível de lutador", { classLevel: 8 }),
  cp(T, "Convencido", "Resistência a medo e a efeitos mentais +5."),
  cp(T, "Golpe Baixo", "Em ataque desarmado, gasta 2 PM; se acertar, Fortitude (CD For) ou o alvo fica atordoado 1 rodada (uma vez por cena)."),
  cp(T, "Golpe Imprudente", "Ao usar Golpe Relâmpago, seus ataques desarmados ganham um dado extra de dano, mas você sofre –5 na Defesa até seu próximo turno."),
  cp(T, "Imobilização", "Agarrando alguém, ação completa e teste de manobra: se passar, a criatura fica indefesa e só pode tentar se soltar (manobra).", "Chave, 8º nível de lutador", { classLevel: 8, powers: ["lutador-chave"] }),
  cp(T, "Língua dos Becos", "Paga 1 PM para usar Força no lugar de Carisma num teste de perícia de Carisma.", "For 1, treinado em Intimidação", { attrs: { for: 1 }, skills: ["intimidacao"] }),
  cp(T, "Lutador de Chão", "+2 em ataques para agarrar e derrubar; ao agarrar, gasta 1 PM para derrubar como ação livre."),
  cp(T, "Nome na Arena", "Uma vez por cena, ação completa e Luta (CD 10): se passar, +2 em perícias de Carisma até o fim da cena (+2 a cada 10 acima da CD) e fãs de luta o tratam melhor.", "11º nível de lutador", { classLevel: 11 }),
  cp(T, "Punhos de Adamante", "Ataques desarmados ignoram 10 pontos de RD.", "8º nível de lutador", { classLevel: 8 }),
  cp(T, "Rasteira", "Em ataque desarmado contra criatura até uma categoria maior, gasta 2 PM; se acertar, ela fica caída."),
  cp(T, "Sarado", "Soma Força aos PV totais e em Fortitude; pode usar Força no lugar de Carisma em Diplomacia com quem aprecia físicos.", "For 3", { attrs: { for: 3 } }),
  cp(T, "Sequência Destruidora", "No início do turno, gasta 2 PM e anuncia um número (mín. 2); se acertar essa quantidade de ataques, o último ganha +4 de dano por ataque feito.", "Trocação, 12º nível de lutador", { classLevel: 12, powers: ["lutador-trocacao"] }),
  cp(T, "Trincado", "Soma Constituição no dano desarmado.", "Con 3, Sarado, 10º nível de lutador", { attrs: { con: 3 }, classLevel: 10, powers: ["lutador-sarado"] }),
  cp(T, "Trocação", "Ao acertar ataque desarmado, pode atacar de novo o mesmo alvo pagando PM igual aos ataques já feitos no turno, até errar ou faltar PM.", "6º nível de lutador", { classLevel: 6 }),
  cp(T, "Trocação Tumultuosa", "Ao agredir desarmado, gasta 2 PM para atingir todas as criaturas adjacentes (inclusive aliados), comparando o ataque com a Defesa de cada.", "Trocação, 8º nível de lutador", { classLevel: 8, powers: ["lutador-trocacao"] }),
  cp(T, "Valentão", "+2 em ataque e dano contra oponentes caídos, desprevenidos, flanqueados ou indefesos."),
  cp(T, "Voadora", "Em investida desarmada, gasta 2 PM: +1d6 de dano a cada 3m percorridos até o oponente (limitado pelo nível)."),
];

// ── Nobre ────────────────────────────────────────────────────────────────
const N = "nobre";
export const NOBRE_LEVELS: ClassLevelRow[] = rows([
  "Autoconfiança, espólio, orgulho", "Palavras afiadas (2d6), poder de nobre", "Poder de nobre, riqueza",
  "Gritar ordens, poder de nobre", "Poder de nobre, presença aristocrática", "Palavras afiadas (4d6), poder de nobre",
  "Poder de nobre", "Poder de nobre", "Poder de nobre", "Palavras afiadas (6d6), poder de nobre", "Poder de nobre",
  "Poder de nobre", "Poder de nobre", "Palavras afiadas (8d6), poder de nobre", "Poder de nobre", "Poder de nobre",
  "Poder de nobre", "Palavras afiadas (10d6), poder de nobre", "Poder de nobre", "Realeza, poder de nobre",
]);

export const NOBRE_FEATURES: ClassFeature[] = [
  { level: 1, name: "Autoconfiança", description: "Pode usar Carisma no lugar de Destreza na Defesa (sem somar atributo com armadura pesada)." },
  { level: 1, name: "Espólio", description: "Recebe um item à escolha de até T$ 2.000." },
  { level: 1, name: "Orgulho", description: "Em teste de perícia, gasta PM (limitado por Carisma) para +2 no teste por PM." },
  { level: 2, name: "Palavras Afiadas", description: "Ação padrão + 1 PM: Diplomacia ou Intimidação oposta à Vontade de criatura inteligente (Int –3 ou mais) em alcance curto; vencendo, causa 2d6 psíquico não letal (metade se perder). Se zerar, ela se rende (Diplomacia) ou foge apavorada (Intimidação). A cada 4 níveis, +1 PM e +2d6." },
  { level: 2, name: "Poder de Nobre", description: "Do 2º nível em diante, escolha um poder da lista de nobre a cada nível." },
  { level: 3, name: "Riqueza", description: "Uma vez por aventura, testa Carisma com bônus igual ao nível de nobre e recebe TO igual ao resultado (depende de a família, patrono ou negócios o alcançarem)." },
  { level: 4, name: "Gritar Ordens", description: "Gasta PM (limitado por Carisma): aliados em alcance curto ganham, até seu próximo turno, bônus em perícias igual aos PM gastos." },
  { level: 5, name: "Presença Aristocrática", description: "Quando criatura inteligente tenta feri-lo, gasta 2 PM: Vontade (CD Car) ou ela não consegue e perde a ação. Uma vez por cena por criatura." },
  { level: 20, name: "Realeza", description: "+5 na CD da Presença Aristocrática; quem falhar por 10 ou mais luta ao seu lado pela cena; criatura zerada por Palavras Afiadas não sofre o dano e passa a lutar a seu lado." },
];

export const NOBRE_POWERS: Power[] = [
  cp(N, "Armadura Brilhante", "Usa Carisma na Defesa com armadura pesada (e então não soma Destreza).", "8º nível de nobre", { classLevel: 8 }),
  cp(N, "Autoridade Feudal", "Uma hora e 2 PM para conclamar o povo: conta como parceiro iniciante à escolha até o fim da aventura. Só onde seu posto tem influência.", "6º nível de nobre", { classLevel: 6 }),
  cp(N, "Educação Privilegiada", "Fica treinado em duas perícias de nobre à escolha."),
  cp(N, "Estrategista", "Ação padrão + 1 PM por aliado (limitado por Carisma) em alcance curto: no próximo turno de cada um, ele ganha uma ação de movimento.", "Int 1, treinado em Guerra, 6º nível de nobre", { attrs: { int: 1 }, skills: ["guerra"], classLevel: 6 }),
  cp(N, "Favor", "Gasta 5 PM e uma hora para pedir um favor a pessoa poderosa (como persuasão de Diplomacia, mas com pedidos mais caros ou perigosos); se falhar, não repete o pedido por uma semana."),
  cp(N, "General", "Ao usar Estrategista, aliados direcionados ganham 1d4 PM temporários até o fim do turno deles (não servem para efeitos que concedam PM).", "Estrategista, 12º nível de nobre", { classLevel: 12, powers: ["nobre-estrategista"] }),
  cp(N, "Grito Tirânico", "Usa Palavras Afiadas como ação completa: dados de dano viram d8 e atinge todos os inimigos em alcance curto.", "8º nível de nobre", { classLevel: 8 }),
  cp(N, "Inspirar Confiança", "Quando aliado em alcance curto faz um teste, gasta 2 PM para ele poder rolar de novo."),
  cp(N, "Inspirar Glória", "Uma vez por rodada, gasta 5 PM para um aliado em alcance curto ganhar ação padrão adicional no próximo turno (uma vez por cena por aliado).", "Inspirar Confiança, 8º nível de nobre", { classLevel: 8, powers: ["nobre-inspirar-confianca"] }),
  cp(N, "Jogo da Corte", "Gasta 1 PM para rerrolar teste de Diplomacia, Intuição ou Nobreza."),
  cp(N, "Liderar pelo Exemplo", "Gasta 2 PM: até seu próximo turno, aliados em alcance curto que testem a mesma perícia podem usar o seu resultado se você passar.", "6º nível de nobre", { classLevel: 6 }),
  cp(N, "Língua de Ouro", "Ação padrão + 4 PM: efeito de Enfeitiçar (sugerir ação, todas as criaturas no alcance; CD Car). Não é mágico.", "Língua de Prata, 8º nível de nobre", { classLevel: 8, powers: ["nobre-lingua-de-prata"] }),
  cp(N, "Língua de Prata", "Em teste de perícia de Carisma, gasta 2 PM para bônus igual à metade do nível."),
  cp(N, "Língua Rápida", "Mudar atitude com Diplomacia como ação completa custa –5 em vez de –10."),
  cp(N, "Presença Majestosa", "A Presença Aristocrática afeta qualquer criatura com Inteligência (até animais) e pode ser usada mais de uma vez por cena contra a mesma criatura.", "16º nível de nobre", { classLevel: 16 }),
  cp(N, "Título", "Você ganha um título de nobreza (detalhes com o mestre). Em regra: 20 TO por nível de nobre no início de cada aventura ou ajuda de um parceiro veterano.", "Autoridade Feudal, 10º nível de nobre, ter conquistado terras ou servido um nobre", { classLevel: 10, powers: ["nobre-autoridade-feudal"] }),
  cp(N, "Voz Poderosa", "+2 em Diplomacia e Intimidação; habilidades de nobre de alcance curto passam a médio."),
];

// ── Paladino ─────────────────────────────────────────────────────────────
const P = "paladino";
export const PALADINO_LEVELS: ClassLevelRow[] = rows([
  "Abençoado, código do herói, golpe divino (+1d8)", "Cura pelas mãos (1d8+1 PV), poder de paladino",
  "Aura sagrada, poder de paladino", "Poder de paladino", "Bênção da justiça, golpe divino (+2d8), poder de paladino",
  "Cura pelas mãos (2d8+2 PV), poder de paladino", "Poder de paladino", "Poder de paladino",
  "Golpe divino (+3d8), poder de paladino", "Cura pelas mãos (3d8+3 PV), poder de paladino", "Poder de paladino",
  "Poder de paladino", "Golpe divino (+4d8), poder de paladino", "Cura pelas mãos (4d8+4 PV), poder de paladino",
  "Poder de paladino", "Poder de paladino", "Golpe divino (+5d8), poder de paladino",
  "Cura pelas mãos (5d8+5 PV), poder de paladino", "Poder de paladino", "Poder de paladino, vingador sagrado",
]);

export const PALADINO_FEATURES: ClassFeature[] = [
  { level: 1, name: "Abençoado", description: "Soma Carisma aos PM no 1º nível e torna-se devoto de Azgher, Khalmyr, Lena, Lin-Wu, Marah, Tanna-Toh, Thyatis ou Valkaria, com DOIS poderes concedidos. Alternativa: paladino do bem (sem poder concedido nem Obrigações & Restrições além do Código do Herói)." },
  { level: 1, name: "Código do Herói", description: "Sempre cumpre a palavra, nunca recusa ajuda a inocente e nunca mente, trapaceia ou rouba. Se violar, perde todos os PM até o dia seguinte." },
  { level: 1, name: "Golpe Divino", description: "Ao atacar corpo a corpo, gasta 2 PM para somar Carisma ao ataque e +1d8 ao dano; a cada 4 níveis, +1 PM para +1d8." },
  { level: 2, name: "Cura pelas Mãos", description: "Ação de movimento + 1 PM: cura 1d8+1 PV de alvo adjacente (inclusive você); a cada 4 níveis, +1 PM para +1d8+1. Causa luz em mortos-vivos (exige ataque desarmado). Do 6º nível, +1 PM remove abalado, apavorado, atordoado, cego, doente, exausto, fatigado ou surdo." },
  { level: 2, name: "Poder de Paladino", description: "Do 2º nível em diante, escolha um poder da lista de paladino a cada nível." },
  { level: 3, name: "Aura Sagrada", description: "Gasta 1 PM: aura sustentada de 9m de raio; você e aliados nela somam seu Carisma em testes de resistência." },
  { level: 5, name: "Bênção da Justiça", description: "Escolha permanente entre Égide Sagrada (ação de movimento + 2 PM: bônus na Defesa igual ao Carisma para você e adjacentes; no 11º nível, 5 PM para refazer resistência contra magia e, se passar, revertê-la ao conjurador) e Montaria Sagrada (ação de movimento + 2 PM invoca montaria com benefícios de parceiro veterano; mestre a partir do 11º)." },
  { level: 20, name: "Vingador Sagrado", description: "Ação completa + 10 PM: até o fim da cena, voo 18m, RD 20 e Golpe Divino com custo pela metade e dois dados a mais." },
];

export const PALADINO_VIRTUE_RULES = "Virtudes Paladinescas dão PM bônus conforme a quantidade possuída (+1, +3, +6, +10, +15 para 1 a 5 virtudes), mas você deve agir segundo cada virtude; desobedecer conta como violar o Código do Herói.";
export const PALADINO_VIRTUE_PM = [0, 1, 3, 6, 10, 15];

export const PALADINO_POWERS: Power[] = [
  cp(P, "Arma Sagrada", "Ao usar Golpe Divino com a arma preferida do deus, o dado de dano do Golpe Divino vira d12.", "Devoto de uma divindade (exceto Lena e Marah)", { other: "Devoto (exceto Lena e Marah)" }),
  cp(P, "Aura Antimagia", "Com a aura ativa, você e aliados nela podem rerrolar testes de resistência contra magia.", "14º nível de paladino", { classLevel: 14 }),
  cp(P, "Aura Ardente", "Com a aura ativa, no início de seus turnos espíritos e mortos-vivos escolhidos nela sofrem dano de luz igual a 5 + Carisma.", "10º nível de paladino", { classLevel: 10 }),
  cp(P, "Aura de Cura", "Com a aura ativa, no início de seus turnos você e aliados escolhidos nela curam 5 + Carisma PV.", "6º nível de paladino", { classLevel: 6 }),
  cp(P, "Aura de Invencibilidade", "Com a aura ativa, você e aliados nela ignoram o primeiro dano que sofrerem na cena.", "18º nível de paladino", { classLevel: 18 }),
  cp(P, "Aura Poderosa", "O raio da aura sobe para 30m.", "6º nível de paladino", { classLevel: 6 }),
  cp(P, "Fulgor Divino", "Ao usar Golpe Divino, inimigos em alcance curto ficam ofuscados até seu próximo turno."),
  cp(P, "Julgamento Divino: Arrependimento", "Gasta 2 PM para marcar inimigo em alcance curto: na próxima vez que ele acertar você ou aliado, Vontade (CD Car) ou fica atordoado no turno seguinte (uma vez por cena)."),
  cp(P, "Julgamento Divino: Autoridade", "Gasta 1 PM: Diplomacia oposta à Vontade de criatura em alcance curto; se vencer, ela obedece a um comando simples (uma vez por cena). Mental."),
  cp(P, "Julgamento Divino: Coragem", "Gasta 2 PM: criatura em alcance curto (pode ser você) fica imune a medo e ganha +2 em ataques contra o inimigo de maior ND da cena."),
  cp(P, "Julgamento Divino: Iluminação", "Marca um inimigo em alcance curto: cada acerto corpo a corpo nele dá 2 PM temporários. Uma vez por cena."),
  cp(P, "Julgamento Divino: Justiça", "Gasta 2 PM para marcar inimigo em alcance curto: na próxima vez que ele ferir você ou aliado, Vontade (CD Car) ou sofre luz igual à metade do dano que causou."),
  cp(P, "Julgamento Divino: Libertação", "Gasta 5 PM para cancelar uma condição negativa de criatura em alcance curto."),
  cp(P, "Julgamento Divino: Salvação", "Gasta 2 PM para marcar inimigo em alcance curto: até o fim da cena, cada acerto corpo a corpo nele cura 5 PV."),
  cp(P, "Julgamento Divino: Vindicação", "Gasta 2 PM para marcar inimigo que feriu você ou aliados: +1 em ataque e +1d8 de dano contra ele, –5 contra outros alvos (aumenta a cada 5 níveis por +1 PM). Termina se o alvo ficar inconsciente."),
  cp(P, "Julgamento Divino: Zelo", "Gasta 1 PM para marcar alvo em alcance longo: ao se mover em direção a ele, move-se com o dobro do deslocamento."),
  cp(P, "Orar", "Aprende e lança uma magia divina de 1º círculo (atributo-chave Sab). Repetível.", "—", undefined, { magic: true }),
  cp(P, "Virtude Paladinesca: Caridade", "Habilidades de paladino com aliado como alvo custam –1 PM."),
  cp(P, "Virtude Paladinesca: Castidade", "Imune a encantamento e +5 em Intuição para perceber blefes."),
  cp(P, "Virtude Paladinesca: Compaixão", "Cura pelas Mãos em alcance curto e cura 2d6+1 por PM (em vez de 1d8+1)."),
  cp(P, "Virtude Paladinesca: Humildade", "Na 1ª rodada do combate, ação completa para rezar: ganha PM temporários iguais ao Carisma até o fim da cena."),
  cp(P, "Virtude Paladinesca: Temperança", "Ao ingerir alimento, item alquímico ou poção, consome só metade (cada um rende duas doses)."),
];
