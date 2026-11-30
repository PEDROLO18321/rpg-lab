// ─── TORMENTA 20 (JdA) — Poderes de Destino, Magia e da Tormenta (cap. 2, pág. 129–137) ──
// Descrições parafraseadas. Poderes da Tormenta: cada um custa Carisma (1 pelo
// primeiro e +1 a cada dois outros) — ver TORMENTA_CHA_LOSS abaixo.
import { gp } from "./build";
import type { Power } from "./types";

const d = (name: string, description: string, prerequisite?: string, req?: Power["req"]) =>
  gp("destino", name, description, prerequisite, req);
const m = (name: string, description: string, prerequisite = "Lançar magias", req: Power["req"] = { other: "Lançar magias" }) =>
  gp("magia", name, description, prerequisite, req);
const t = (name: string, description: string, prerequisite?: string, req?: Power["req"]) =>
  gp("tormenta", name, description, prerequisite, req);

export const DESTINY_POWERS: Power[] = [
  d("Acrobático", "Pode usar Destreza no lugar de Força em Atletismo; terreno difícil não reduz seu deslocamento nem impede investidas.", "Des 2", { attrs: { des: 2 } }),
  d("Ao Sabor do Destino", "Abrindo mão de itens mágicos, ganha benefícios crescentes por nível (a partir do 6º, nos níveis 6–9, 11–14 e 16–19): +2 em uma perícia, +1/+2/+3 na Defesa e no dano, +1 em um atributo — não cumulativos e aplicados a perícia/atributo diferente a cada vez. Usar item mágico voluntariamente (exceto poção) suspende o benefício até o fim da aventura.", "6º nível de personagem", { level: 6 }),
  d("Aparência Inofensiva", "A primeira criatura inteligente que o atacar na cena faz Vontade (CD Car) ou perde a ação; só uma vez por cena.", "Car 1", { attrs: { car: 1 } }),
  d("Atlético", "+2 em Atletismo e +3m de deslocamento.", "For 2", { attrs: { for: 2 } }),
  d("Atraente", "+2 em perícias de Carisma contra criaturas que possam se sentir atraídas fisicamente por você.", "Car 1", { attrs: { car: 1 } }),
  d("Comandar", "Ação de movimento + 1 PM: aliados em alcance médio ganham +1 em testes de perícia até o fim da cena.", "Car 1", { attrs: { car: 1 } }),
  d("Costas Largas", "+5 espaços no limite de carga e um item vestido adicional.", "Con 1, For 1", { attrs: { con: 1, for: 1 } }),
  d("Foco em Perícia", "Escolha uma perícia: ao testá-la, gasta 1 PM para rolar dois dados e usar o melhor (não vale para Luta e Pontaria). Repetível.", "Treinado na perícia escolhida", { other: "Treinado na perícia escolhida" }),
  d("Inventário Organizado", "Soma Inteligência no limite de espaços; itens que ocupam meio espaço passam a ocupar 1/4.", "Int 1", { attrs: { int: 1 } }),
  d("Investigador", "+2 em Investigação e soma Inteligência em Intuição.", "Int 1", { attrs: { int: 1 } }),
  d("Lobo Solitário", "+1 em testes de perícia e Defesa sem aliados em alcance curto; sem penalidade por usar Cura em si mesmo."),
  d("Medicina", "Ação completa e Cura (CD 15): a criatura recupera 1d6 PV, +1d6 a cada 5 pontos acima da CD; uma vez por dia por criatura.", "Sab 1, treinado em Cura", { attrs: { sab: 1 }, skills: ["cura"] }),
  d("Parceiro", "Você ganha um parceiro (animal ou humanoide) iniciante de um tipo à sua escolha; se o perder, recebe outro na próxima aventura.", "Treinado em Adestramento (animal) ou Diplomacia (humanoide), 5º nível de personagem", { level: 5, other: "Treinado em Adestramento ou Diplomacia" }),
  d("Sentidos Aguçados", "+2 em Percepção, não fica desprevenido contra inimigos que não vê e rerrola a chance de falha por camuflagem.", "Sab 1, treinado em Percepção", { attrs: { sab: 1 }, skills: ["percepcao"] }),
  d("Sortudo", "Gasta 3 PM para rerrolar um teste recém feito (uma vez por teste)."),
  d("Surto Heroico", "Uma vez por rodada, gasta 5 PM para uma ação padrão ou de movimento adicional."),
  d("Torcida", "+2 em perícias e Defesa quando há criaturas inteligentes em alcance médio só torcendo por você.", "Car 1", { attrs: { car: 1 } }),
  d("Treinamento em Perícia", "Fica treinado em uma perícia à escolha. Repetível para perícias diferentes."),
  d("Venefício", "Não se envenena acidentalmente ao usar veneno e +2 na CD dos seus venenos.", "Treinado em Ofício (alquimista)", { skills: ["oficio"] }),
  d("Vontade de Ferro", "+1 PM a cada dois níveis de personagem e +2 em Vontade.", "Sab 1", { attrs: { sab: 1 } }),
];

export const MAGIC_POWERS: Power[] = [
  m("Celebrar Ritual", "Lança magias como rituais: dobra o limite de PM, mas a execução vira 1 hora (ou o dobro) e custa T$ 10 por PM gasto. Não podem ser armazenadas em itens.", "Lançar magias, treinado em Misticismo ou Religião, 8º nível de personagem", { level: 8, other: "Lançar magias; treinado em Misticismo ou Religião" }),
  m("Escrever Pergaminho", "Fabrica pergaminhos de magias que conheça com Ofício (escriba).", "Habilidade de classe Magias, treinado em Ofício (escriba)", { skills: ["oficio"], other: "Habilidade de classe Magias" }),
  m("Foco em Magia", "Escolha uma magia: seu custo cai –1 PM (cumulativo). Repetível para magias diferentes."),
  m("Magia Acelerada", "Aprimoramento (+4 PM): muda a execução para ação livre; só magias de movimento, padrão ou completa e uma por rodada.", "Lançar magias de 2º círculo", { other: "Lançar magias de 2º círculo" }),
  m("Magia Ampliada", "Aprimoramento (+2 PM): alcance sobe um passo ou a área dobra."),
  m("Magia Discreta", "Aprimoramento (+2 PM): lança sem gesticular nem falar (também em armadura sem teste de Misticismo); só percebem com Misticismo CD 20."),
  m("Magia Ilimitada", "Soma o atributo-chave ao limite de PM por magia."),
  m("Preparar Poção", "Fabrica poções de magias de 1º e 2º círculos que conheça com Ofício (alquimista).", "Habilidade de classe Magias, treinado em Ofício (alquimista)", { skills: ["oficio"], other: "Habilidade de classe Magias" }),
];

// Perda de Carisma ao possuir N poderes da Tormenta: 1 pelo primeiro e +1 a cada
// dois outros (ou seja, 1 + floor((N-1)/2) para N >= 1). Abaixo de Car –5 o
// personagem vira NPC.
export function tormentaCharismaLoss(powerCount: number): number {
  if (powerCount <= 0) return 0;
  return 1 + Math.floor((powerCount - 1) / 2);
}

export const TORMENTA_POWERS: Power[] = [
  t("Anatomia Insana", "25% de chance (1 em 1d4) de ignorar o dano adicional de crítico ou ataque furtivo; +25% a cada dois outros poderes da Tormenta."),
  t("Antenas", "+1 em Iniciativa, Percepção e Vontade; +1 a cada dois outros poderes da Tormenta."),
  t("Armamento Aberrante", "Ação de movimento + 1 PM: cria uma arma corpo a corpo ou de arremesso orgânica (proficiente) por uma cena; dano sobe um passo a cada dois outros poderes da Tormenta.", "Outro poder da Tormenta", { other: "1 poder da Tormenta" }),
  t("Articulações Flexíveis", "+1 em Acrobacia, Furtividade e Reflexos; +1 a cada dois outros poderes da Tormenta."),
  t("Asas Insetoides", "Gasta 1 PM para voo 9m até o fim do turno (+1,5m por outro poder da Tormenta).", "Quatro outros poderes da Tormenta", { other: "4 poderes da Tormenta" }),
  t("Carapaça", "+1 na Defesa; +1 a cada dois outros poderes da Tormenta."),
  t("Corpo Aberrante", "Dano desarmado sobe um passo, mais um passo a cada quatro outros poderes da Tormenta.", "Outro poder da Tormenta", { other: "1 poder da Tormenta" }),
  t("Cuspir Enxame", "Ação completa + 2 PM: enxame de insetos Médio (sustentado, alcance curto, move 9m) que causa 2d6 de ácido por turno; +1 PM por +1d6 a cada dois outros poderes da Tormenta."),
  t("Dentes Afiados", "Arma natural de mordida (1d4, crítico x2, corte); uma vez por rodada, gasta 1 PM para um ataque extra de mordida ao agredir com outra arma."),
  t("Desprezar a Realidade", "Gasta 2 PM: até seu próximo turno ignora terreno difícil e há 20% de falha em efeitos usados contra você (+5% a cada dois outros poderes, máx. 50%).", "Quatro outros poderes da Tormenta", { other: "4 poderes da Tormenta" }),
  t("Empunhadura Rubra", "Gasta 1 PM: até o fim da cena +1 em Luta (+1 a cada dois outros poderes da Tormenta)."),
  t("Fome de Mana", "Ao passar em resistência contra habilidade mágica, ganha 1 PM temporário cumulativo (máx. por cena = nº de poderes da Tormenta)."),
  t("Larva Explosiva", "Criatura ferida por sua mordida nesta cena que chegue a 0 PV explode: 4d4 de ácido nos adjacentes (+2d4 a cada dois outros poderes); você é imune.", "Dentes Afiados", { powers: ["dentes-afiados"] }),
  t("Legião Aberrante", "Corpo de insetos: atravessa espaços onde passe uma moeda (terreno difícil) e +1 contra manobras e resistências a efeitos que o escolham como alvo (+1 a cada dois outros poderes).", "Anatomia Insana, três outros poderes da Tormenta", { powers: ["anatomia-insana"], other: "3 outros poderes da Tormenta" }),
  t("Mãos Membranosas", "+1 em Atletismo, Fortitude e agarrar; +1 a cada dois outros poderes da Tormenta."),
  t("Membros Estendidos", "+1,5m de alcance natural corpo a corpo, +1,5m a cada quatro outros poderes da Tormenta."),
  t("Membros Extras", "Duas armas naturais de patas insetoides: uma vez por rodada, gasta 2 PM para um ataque extra com cada (1d4, crítico x2, corte).", "Quatro outros poderes da Tormenta", { other: "4 poderes da Tormenta" }),
  t("Mente Aberrante", "Resistência a efeitos mentais +1; ao resistir a uma habilidade com Vontade, o usuário sofre 1d6 psíquico (bônus e dano sobem a cada dois outros poderes)."),
  t("Olhos Vermelhos", "Visão no escuro e +1 em Intimidação; +1 a cada dois outros poderes da Tormenta."),
  t("Pele Corrompida", "RD 2 a ácido, eletricidade, fogo, frio, luz e trevas; +2 a cada dois outros poderes da Tormenta."),
  t("Sangue Ácido", "Quando sofre dano corpo a corpo, o atacante sofre 1 de ácido por poder da Tormenta que você possui."),
  t("Visco Rubro", "Gasta 1 PM: +1 no dano corpo a corpo até o fim da cena (+1 a cada dois outros poderes da Tormenta)."),
];
