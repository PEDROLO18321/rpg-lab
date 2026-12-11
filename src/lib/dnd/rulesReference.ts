// ─── Sistema 5E — Referência de regras para o Mestre ─────────────────────────
// Conteúdo do SRD 5.1 (CC BY 4.0): "Using Ability Scores", "Adventuring",
// "Combat", "Spellcasting", "Equipment", "Gamemastering" e apêndices PH-A e PH-C.
// Tradução e resumo próprios; todo número igual ao SRD (pés convertidos: 5 pés = 1,5 m).

import { DND_CONDITIONS, EXHAUSTION_LEVELS } from "./conditions";
import { FOOD_DRINK_LODGING, LIFESTYLE_EXPENSES, SERVICES, type ExpenseEntry } from "./items";

export interface RuleRow { term: string; text: string }
export interface RuleBlock { heading?: string; intro?: string; rows: RuleRow[] }
export interface RuleSection { id: string; title: string; note?: string; blocks: RuleBlock[] }

const expenseRows = (list: ExpenseEntry[]): RuleRow[] =>
  list.map((e) => ({ term: e.name, text: e.desc ? `${e.cost} — ${e.desc}` : e.cost }));

export const RULES_REFERENCE: RuleSection[] = [
  // ── Testes ────────────────────────────────────────────────────────────────
  {
    id: "testes",
    title: "Testes e dados",
    note: "Atributos, testes de habilidade, resistência, vantagem e inspiração.",
    blocks: [
      {
        heading: "Base",
        rows: [
          { term: "Modificador", text: "(valor do atributo − 10) ÷ 2, arredondado para baixo. Ex.: 10–11 = +0, 14–15 = +2, 20–21 = +5, 30 = +10." },
          { term: "Vantagem", text: "Role 2d20 e fique com o maior. Várias fontes não somam: nunca passa de um dado extra." },
          { term: "Desvantagem", text: "Role 2d20 e fique com o menor. Tendo vantagem e desvantagem ao mesmo tempo (em qualquer quantidade), elas se anulam e se rola um só d20." },
          { term: "Rerrolar com vantagem", text: "Se algo permite rolar de novo o d20 numa jogada com vantagem ou desvantagem, só um dos dados é rolado de novo, à escolha do jogador." },
          { term: "Bônus de proficiência", text: "Vem do nível (monstros já o trazem embutido). Entra no máximo uma vez por jogada; se dobrado ou dividido, isso também acontece só uma vez. Sem proficiência, dobrar o bônus continua dando 0." },
        ],
      },
      {
        heading: "Testes de habilidade",
        intro: "O Mestre escolhe o atributo e a Classe de Dificuldade (CD). d20 + modificador ≥ CD é sucesso.",
        rows: [
          { term: "CDs típicas", text: "5 (muito fácil), 10 (fácil), 15 (média), 20 (difícil), 25 (muito difícil), 30 (quase impossível)." },
          { term: "Disputa", text: "Os dois lados fazem testes e vence o maior total. Empate deixa tudo como estava (quem defendia a situação leva)." },
          { term: "Perícias", text: "Atletismo (FOR) · Acrobacia, Furtividade, Prestidigitação (DES) · Arcanismo, História, Investigação, Natureza, Religião (INT) · Adestrar Animais, Intuição, Medicina, Percepção, Sobrevivência (SAB) · Atuação, Enganação, Intimidação, Persuasão (CAR). Nenhuma usa CON." },
          { term: "Perícia com outro atributo", text: "Variante: o Mestre pode pedir, por exemplo, Constituição (Atletismo) para uma travessia longa a nado." },
          { term: "Teste passivo", text: "Sem rolar: 10 + todos os modificadores do teste. Vantagem soma 5; desvantagem subtrai 5. Ex.: Sabedoria (Percepção) passiva." },
          { term: "Trabalho em equipe", text: "Quem lidera faz o teste com vantagem, se o ajudante puder fazer a tarefa sozinho e se a ajuda fizer sentido. Em combate, isso exige a ação Ajudar." },
          { term: "Teste em grupo", text: "Todos rolam; se pelo menos metade passar, o grupo inteiro passa." },
          { term: "Esconder-se", text: "Destreza (Furtividade) contra a Sabedoria (Percepção) de quem procura, ou contra a Percepção passiva de quem não procura. Não dá para se esconder de quem o vê claramente; fazer barulho revela a posição." },
        ],
      },
      {
        heading: "Força e carga",
        rows: [
          { term: "Capacidade de carga", text: "Valor de Força × 15 libras (× 7,5 kg)." },
          { term: "Empurrar, arrastar, erguer", text: "Até o dobro da capacidade (Força × 30 libras, ou × 15 kg). Acima da capacidade, o deslocamento cai para 1,5 m." },
          { term: "Tamanho", text: "Cada categoria acima de Médio dobra esses valores; criatura Miúda os divide pela metade." },
          { term: "Variante: sobrecarga", text: "Acima de Força × 5 libras (× 2,5 kg): −3 m de deslocamento. Acima de Força × 10 libras (× 5 kg): −6 m e desvantagem em testes de habilidade, ataques e testes de resistência de Força, Destreza ou Constituição. Com esta variante, ignore a coluna de Força da tabela de armaduras." },
        ],
      },
      {
        heading: "Testes de resistência",
        rows: [
          { term: "Como rolar", text: "d20 + modificador do atributo pedido (+ proficiência, se tiver). A CD vem do efeito: para magia, 8 + modificador de conjuração + proficiência." },
          { term: "Resultado", text: "O próprio efeito diz o que acontece no sucesso e na falha; em geral, sucesso evita o dano ou o reduz." },
        ],
      },
      {
        heading: "Inspiração",
        rows: [
          { term: "Ganhar", text: "O Mestre concede quando o jogador interpreta bem traços, ideal, vínculo ou defeito do personagem. Ou se tem, ou não se tem: não acumula." },
          { term: "Usar", text: "Gaste antes de um ataque, teste de resistência ou teste de habilidade para ter vantagem nele." },
          { term: "Passar adiante", text: "Quem tem inspiração pode abrir mão dela para dar a outro jogador que fez algo marcante na história." },
        ],
      },
    ],
  },

  // ── Combate ───────────────────────────────────────────────────────────────
  {
    id: "combate",
    title: "Combate",
    note: "Ordem, turno, ações, ataques, cobertura, agarrar e empurrar.",
    blocks: [
      {
        heading: "Ordem do combate",
        intro: "Rodada ≈ 6 segundos. Passos: surpresa → posições → iniciativa → turnos → nova rodada.",
        rows: [
          { term: "Surpresa", text: "Se alguém tenta ser furtivo, compare a Destreza (Furtividade) dele com a Percepção passiva de cada inimigo. Quem não percebe a ameaça fica surpreso: no primeiro turno não se move nem age, e não tem reação até esse turno acabar." },
          { term: "Iniciativa", text: "Teste de Destreza de cada participante; grupos de criaturas iguais rolam uma vez só. A ordem se mantém em todas as rodadas. Empates: o Mestre decide entre os monstros, os jogadores entre seus personagens (ou cada um rola um d20)." },
        ],
      },
      {
        heading: "Seu turno",
        rows: [
          { term: "Movimento e ação", text: "Mova-se até seu deslocamento e realize uma ação, na ordem que quiser. Pode abrir mão de qualquer parte." },
          { term: "Ação bônus", text: "Só quando uma habilidade, magia ou característica diz que algo é ação bônus. No máximo uma por turno, quando você quiser dentro dele." },
          { term: "Interação livre", text: "Falar brevemente e mexer em um objeto (abrir porta, sacar arma) junto do movimento ou da ação. Um segundo objeto exige a ação Usar um Objeto." },
          { term: "Reação", text: "Resposta instantânea a um gatilho, no seu turno ou no de outro. Depois de usar, só volta no início do seu próximo turno." },
        ],
      },
      {
        heading: "Ações em combate",
        rows: [
          { term: "Atacar", text: "Um ataque corpo a corpo ou à distância (Ataque Extra e afins aumentam o número)." },
          { term: "Conjurar uma Magia", text: "Use o tempo de conjuração da magia; a maioria leva 1 ação." },
          { term: "Disparada", text: "Ganha movimento extra igual ao seu deslocamento atual neste turno." },
          { term: "Desengajar", text: "Seu movimento não provoca ataques de oportunidade até o fim do turno." },
          { term: "Esquivar", text: "Até seu próximo turno, ataques contra você têm desvantagem (se você vê o atacante) e você tem vantagem em testes de resistência de Destreza. Perde o efeito se ficar incapacitado ou com deslocamento 0." },
          { term: "Ajudar", text: "O aliado tem vantagem no próximo teste da tarefa, ou no primeiro ataque contra um alvo a até 1,5 m de você, antes do seu próximo turno." },
          { term: "Esconder", text: "Faz um teste de Destreza (Furtividade) seguindo as regras de esconder-se." },
          { term: "Preparar", text: "Escolha um gatilho perceptível e a ação (ou movimento) de resposta; ela acontece com sua reação antes do seu próximo turno. Magia preparada precisa ter tempo de 1 ação e exige concentração até ser liberada." },
          { term: "Procurar", text: "Sabedoria (Percepção) ou Inteligência (Investigação), conforme o que se procura." },
          { term: "Usar um Objeto", text: "Para objetos que exigem uma ação ou para interagir com um segundo objeto no turno." },
        ],
      },
      {
        heading: "Fazer um ataque",
        rows: [
          { term: "Jogada de ataque", text: "d20 + modificador + proficiência (se proficiente) ≥ CA do alvo acerta. Corpo a corpo usa Força; à distância, Destreza (acuidade e arremesso mudam isso)." },
          { term: "1 e 20 natural", text: "20 no dado sempre acerta e é crítico; 1 sempre erra." },
          { term: "Alvo que você não vê", text: "Desvantagem no ataque. Se errar o lugar, erra — o Mestre só diz que errou." },
          { term: "Atacante que não é visto", text: "Vantagem no ataque. Escondido, você revela a posição ao atacar, acertando ou não." },
          { term: "Alcance à distância", text: "Dois números: além do primeiro, desvantagem; além do segundo, impossível." },
          { term: "À distância de perto", text: "Desvantagem em ataque à distância se houver inimigo a até 1,5 m que o veja e não esteja incapacitado." },
          { term: "Ataque desarmado", text: "Soco, chute ou cabeçada: 1 + modificador de Força de dano contundente. Todos são proficientes." },
          { term: "Duas armas", text: "Ao Atacar com uma arma leve corpo a corpo numa mão, a ação bônus permite atacar com outra arma leve na outra mão, sem somar o modificador ao dano (exceto se for negativo)." },
        ],
      },
      {
        heading: "Ataque de oportunidade",
        rows: [
          { term: "Quando", text: "Uma criatura hostil que você vê sai do seu alcance: use a reação para um ataque corpo a corpo logo antes de ela sair." },
          { term: "Não provoca", text: "Desengajar, teletransporte ou ser movido sem usar movimento, ação ou reação (empurrão, explosão, queda)." },
        ],
      },
      {
        heading: "Agarrar e empurrar",
        intro: "Substituem um dos ataques da ação Atacar. O alvo pode ser no máximo um tamanho maior que você e precisa estar ao alcance.",
        rows: [
          { term: "Agarrar", text: "Com uma mão livre: sua Força (Atletismo) contra Força (Atletismo) ou Destreza (Acrobacia) do alvo, à escolha dele. Vencendo, o alvo fica agarrado. Soltar não custa ação." },
          { term: "Escapar", text: "O agarrado usa a ação: Força (Atletismo) ou Destreza (Acrobacia) contra sua Força (Atletismo)." },
          { term: "Levar o agarrado", text: "Você pode arrastá-lo, com o deslocamento pela metade, a menos que ele seja dois ou mais tamanhos menor que você." },
          { term: "Empurrar", text: "Mesma disputa do agarrar. Vencendo, derruba o alvo (caído) ou o afasta 1,5 m." },
        ],
      },
      {
        heading: "Cobertura",
        intro: "Só vale contra efeitos vindos do outro lado. Não soma: vale a mais forte.",
        rows: [
          { term: "Meia cobertura", text: "+2 na CA e em testes de resistência de Destreza. Obstáculo tapa pelo menos metade do corpo (mureta, móvel, tronco fino, outra criatura)." },
          { term: "Três quartos", text: "+5 na CA e em testes de resistência de Destreza. Cerca de três quartos tapados (grade levadiça, seteira, tronco grosso)." },
          { term: "Total", text: "Não pode ser alvo direto de ataque nem de magia; só pode ser pego por área de efeito que o alcance." },
        ],
      },
      {
        heading: "Combate montado",
        intro: "A montaria precisa aceitar o cavaleiro, ser pelo menos um tamanho maior e ter anatomia adequada.",
        rows: [
          { term: "Montar e desmontar", text: "Uma vez por movimento, com a montaria a até 1,5 m; custa metade do seu deslocamento." },
          { term: "Cair da montaria", text: "Se a montaria for movida contra a vontade ou você for derrubado, teste de resistência de Destreza CD 10 ou cai caído a até 1,5 m dela. Se a montaria cair, use a reação para descer de pé; senão, cai caído." },
          { term: "Montaria controlada", text: "Só se for treinada. Passa a agir na sua iniciativa e só pode Disparada, Desengajar ou Esquivar; age no mesmo turno em que você monta." },
          { term: "Montaria independente", text: "Mantém a própria iniciativa e age como quiser (criaturas inteligentes agem sempre assim)." },
          { term: "Oportunidade", text: "Se a montaria provocar ataque de oportunidade, o atacante escolhe mirar nela ou em você." },
        ],
      },
      {
        heading: "Combate subaquático",
        rows: [
          { term: "Corpo a corpo", text: "Sem deslocamento de natação, desvantagem — exceto com adaga, azagaia, espada curta, lança ou tridente." },
          { term: "À distância", text: "Erra sempre além do alcance normal. Dentro dele, desvantagem — exceto besta, rede ou arma de arremesso como azagaia, lança, tridente ou dardo." },
          { term: "Fogo", text: "Criaturas e objetos totalmente submersos têm resistência a dano de fogo." },
        ],
      },
    ],
  },

  // ── Dano e cura ───────────────────────────────────────────────────────────
  {
    id: "dano",
    title: "Dano, cura e morte",
    note: "Críticos, tipos de dano, 0 PV, testes contra a morte e PV temporários.",
    blocks: [
      {
        heading: "Dano",
        rows: [
          { term: "Rolagem de dano", text: "Dados da arma, magia ou habilidade + modificadores. Com arma, some o mesmo modificador do ataque. Penalidade pode zerar o dano, nunca torná-lo negativo." },
          { term: "Vários alvos", text: "Um efeito que atinge vários alvos ao mesmo tempo rola o dano uma vez para todos." },
          { term: "Crítico", text: "Role duas vezes todos os dados de dano do ataque (inclusive extras como Ataque Furtivo) e some os modificadores uma vez só." },
          { term: "Tipos de dano", text: "Ácido, contundente, cortante, elétrico, fogo, força, frio, necrótico, perfurante, psíquico, radiante, trovejante e veneno. Não têm regra própria; servem para resistências e afins." },
          { term: "Resistência", text: "Dano daquele tipo cai pela metade. Vulnerabilidade: dobra. Aplique depois de todos os outros modificadores. Várias resistências ao mesmo tipo contam como uma." },
        ],
      },
      {
        heading: "Cura",
        rows: [
          { term: "Recuperar PV", text: "Some aos PV atuais, sem passar do máximo; o excesso se perde." },
          { term: "Morto", text: "Não recupera PV até que magia (como revivificar) o traga de volta." },
        ],
      },
      {
        heading: "Caindo a 0 PV",
        rows: [
          { term: "Morte instantânea", text: "Se o dano que sobrar depois de zerar os PV for igual ou maior que o máximo de PV, a criatura morre." },
          { term: "Inconsciente", text: "Do contrário, cai inconsciente. Acaba ao recuperar qualquer PV." },
          { term: "Teste contra a morte", text: "No início de cada turno com 0 PV, role d20 sem modificador de atributo: 10 ou mais é sucesso. Três sucessos estabilizam; três falhas matam. Não precisam ser seguidos; a contagem zera ao recuperar PV ou estabilizar." },
          { term: "1 e 20", text: "1 natural vale duas falhas. 20 natural: recupera 1 PV." },
          { term: "Dano a 0 PV", text: "Qualquer dano é uma falha; crítico, duas. Dano igual ou maior que o máximo de PV mata na hora." },
          { term: "Estabilizar", text: "Ação e teste de Sabedoria (Medicina) CD 10 numa criatura inconsciente. Estável não faz testes contra a morte, mas continua inconsciente; volta a testar se sofrer dano. Sem cura, recupera 1 PV após 1d4 horas." },
          { term: "Monstros", text: "Normalmente morrem ao chegar a 0 PV. Vilões e PdMs importantes podem seguir as regras dos personagens." },
          { term: "Nocautear", text: "Quem reduz o alvo a 0 PV com ataque corpo a corpo pode escolher, na hora, deixá-lo inconsciente e estável." },
        ],
      },
      {
        heading: "PV temporários",
        rows: [
          { term: "Funcionamento", text: "Uma camada que absorve dano antes dos PV normais; pode passar do máximo." },
          { term: "Não somam", text: "Recebendo novos, escolha ficar com os atuais ou com os novos. Cura não os repõe." },
          { term: "A 0 PV", text: "Não devolvem a consciência nem estabilizam, mas absorvem dano." },
          { term: "Duração", text: "Até acabarem ou até um descanso longo, salvo duração própria do efeito." },
        ],
      },
    ],
  },

  // ── Movimento ─────────────────────────────────────────────────────────────
  {
    id: "movimento",
    title: "Movimento e terreno",
    note: "Terreno difícil, caído, tamanho, escalar, nadar e saltar.",
    blocks: [
      {
        heading: "No combate",
        rows: [
          { term: "Dividir o movimento", text: "Pode mover parte antes e parte depois da ação, e até entre ataques de uma mesma ação." },
          { term: "Vários deslocamentos", text: "Ao trocar (ex.: andar e voar), subtraia o que já andou do novo deslocamento; o resto é o que sobra." },
          { term: "Terreno difícil", text: "Cada 1,5 m custa 3 m. Não acumula. Ex.: móveis baixos, entulho, mato, escada íngreme, neve, lamaçal raso e o espaço de outra criatura." },
          { term: "Caído", text: "Deitar-se é grátis. Levantar custa metade do deslocamento (impossível com deslocamento 0). Rastejar: cada 1,5 m custa 3 m." },
          { term: "Passar por criaturas", text: "Pelo espaço de um aliado, sempre; pelo de um inimigo, só se ele for dois tamanhos maior ou menor. Não pode terminar o movimento no espaço de outra criatura." },
          { term: "Voo", text: "Criatura voadora que cai, fica com deslocamento 0 ou não pode se mover despenca, salvo se pairar ou for sustentada por magia." },
          { term: "Espremer-se", text: "Passa por espaço de uma categoria menor; cada 1,5 m custa 3 m, desvantagem em ataques e testes de resistência de Destreza, e ataques contra ela têm vantagem." },
        ],
      },
      {
        heading: "Espaço por tamanho",
        rows: [
          { term: "Miúdo", text: "0,75 × 0,75 m" },
          { term: "Pequeno e Médio", text: "1,5 × 1,5 m" },
          { term: "Grande", text: "3 × 3 m" },
          { term: "Enorme", text: "4,5 × 4,5 m" },
          { term: "Imenso", text: "6 × 6 m ou mais" },
        ],
      },
      {
        heading: "Escalar, nadar e saltar",
        rows: [
          { term: "Escalar e nadar", text: "Cada 1,5 m custa 3 m (4,5 m em terreno difícil), sem deslocamento próprio. Superfície lisa ou água agitada podem pedir Força (Atletismo)." },
          { term: "Salto em distância", text: "Com corrida de 3 m: até o valor de Força em pés (Força × 0,3 m). Parado: metade. Obstáculo baixo pode pedir Força (Atletismo) CD 10; pousar em terreno difícil pede Destreza (Acrobacia) CD 10 ou cai." },
          { term: "Salto em altura", text: "Com corrida de 3 m: 3 + modificador de Força, em pés (× 0,3 m). Parado: metade. Alcança acima de si a altura do salto + 1,5 × sua altura." },
          { term: "Custo", text: "Cada metro saltado gasta um metro de movimento." },
        ],
      },
    ],
  },

  // ── Exploração ────────────────────────────────────────────────────────────
  {
    id: "exploracao",
    title: "Viagem e ambiente",
    note: "Ritmo de viagem, queda, asfixia, visão e luz, comida e água.",
    blocks: [
      {
        heading: "Ritmo de viagem",
        intro: "Por minuto · por hora · por dia (8 horas de marcha).",
        rows: [
          { term: "Rápido", text: "120 m · 6 km · 45 km. −5 na Sabedoria (Percepção) passiva." },
          { term: "Normal", text: "90 m · 4,5 km · 36 km." },
          { term: "Lento", text: "60 m · 3 km · 27 km. Permite usar furtividade." },
          { term: "Marcha forçada", text: "Cada hora além de 8 cobre a distância de uma hora do ritmo, e cada viajante faz teste de resistência de Constituição CD 10 + 1 por hora extra; falha dá um nível de exaustão." },
          { term: "Montarias e veículos", text: "A cavalo dá para galopar por cerca de uma hora, cobrindo o dobro do ritmo rápido. Veículo terrestre escolhe ritmo normalmente; embarcação segue a própria velocidade, sem penalidade nem benefício de ritmo, e pode navegar até 24 horas por dia." },
          { term: "Terreno difícil", text: "Floresta densa, pântano, ruínas, montanha ou gelo: metade da distância." },
        ],
      },
      {
        heading: "Perigos do ambiente",
        rows: [
          { term: "Queda", text: "1d6 de dano contundente a cada 3 m, até 20d6. Termina caído, a menos que não sofra dano." },
          { term: "Prender o fôlego", text: "1 + modificador de Constituição minutos (mínimo 30 segundos)." },
          { term: "Asfixia", text: "Sem ar, sobrevive rodadas iguais ao modificador de Constituição (mínimo 1). No início do turno seguinte cai a 0 PV, morrendo, e não recupera PV nem estabiliza até respirar." },
          { term: "Comida", text: "0,5 kg por dia (meia ração conta meio dia). Aguenta 3 + modificador de Constituição dias (mínimo 1); depois, um nível de exaustão automático ao fim de cada dia. Um dia de comida normal zera a contagem." },
          { term: "Água", text: "Cerca de 4 litros por dia, o dobro no calor. Com metade: teste de resistência de Constituição CD 15 ou um nível de exaustão ao fim do dia. Com menos: exaustão automática. Quem já está exausto ganha dois níveis." },
          { term: "Exaustão por fome e sede", text: "Só sai depois de comer e beber a quantidade completa." },
        ],
      },
      {
        heading: "Visão e luz",
        rows: [
          { term: "Escuridão leve", text: "Penumbra, névoa rala, folhagem moderada: desvantagem em Sabedoria (Percepção) baseada em visão." },
          { term: "Escuridão densa", text: "Escuridão, névoa espessa, mata fechada: bloqueia a visão; na prática, a criatura fica cega para o que está ali." },
          { term: "Luz plena", text: "Visão normal: dia, mesmo nublado, e o raio de tochas, lanternas e fogueiras." },
          { term: "Penumbra", text: "Área de escuridão leve: borda de uma fonte de luz, crepúsculo, aurora, lua cheia muito clara." },
          { term: "Escuridão", text: "Área de escuridão densa: noite (quase sempre, mesmo com lua), masmorra sem luz, escuridão mágica." },
          { term: "Percepção às cegas", text: "Percebe o entorno num raio sem depender de visão." },
          { term: "Visão no escuro", text: "No alcance, enxerga escuridão como penumbra e penumbra como luz plena (na escuridão, só tons de cinza)." },
          { term: "Visão verdadeira", text: "No alcance, vê na escuridão comum e mágica, vê o invisível, percebe ilusões visuais (e passa nos testes contra elas), vê a forma original de metamorfos e enxerga o Plano Etéreo." },
        ],
      },
      {
        heading: "Interação com objetos",
        rows: [
          { term: "Mexer no cenário", text: "O jogador descreve; o Mestre diz o resultado. Algo emperrado pode pedir teste de Força com CD definida pelo Mestre." },
          { term: "Atacar objetos", text: "Dano psíquico e de veneno não afeta objetos. Em resistência de FOR ou DES eles sempre falham; efeitos que pedem outro atributo não os atingem. Com 0 PV, o objeto quebra." },
        ],
      },
    ],
  },

  // ── Descanso ──────────────────────────────────────────────────────────────
  {
    id: "descanso",
    title: "Descanso e entre aventuras",
    note: "Descanso curto, descanso longo e atividades de folga.",
    blocks: [
      {
        heading: "Descanso",
        rows: [
          { term: "Descanso curto", text: "Pelo menos 1 hora sem nada mais puxado que comer, ler ou tratar feridas. Ao final, gaste Dados de Vida (até o total, igual ao nível): cada um rola + modificador de Constituição e devolve esse total em PV. Decida um dado de cada vez." },
          { term: "Descanso longo", text: "Pelo menos 8 horas de sono ou atividade leve (até 2 horas de vigia, leitura, conversa). Ao final, recupera todos os PV e metade do total de Dados de Vida gastos (mínimo 1)." },
          { term: "Interrupção", text: "1 hora ou mais de esforço (caminhar, lutar, conjurar) obriga a recomeçar o descanso longo." },
          { term: "Limites", text: "No máximo um descanso longo a cada 24 horas, e é preciso ter pelo menos 1 PV ao começar." },
        ],
      },
      {
        heading: "Atividades de folga",
        intro: "Cada dia de folga conta com pelo menos 8 horas dedicadas; os dias não precisam ser seguidos.",
        rows: [
          { term: "Criar itens", text: "Exige proficiência com a ferramenta certa. Cada dia rende 5 po de valor de mercado e consome matéria-prima de metade do valor. Ex.: armadura de placas (1.500 po) leva 300 dias sozinho. Vários artesãos somam 5 po por dia cada. Enquanto cria, vive com estilo modesto sem pagar 1 po por dia, ou confortável pela metade." },
          { term: "Exercer uma profissão", text: "Sustenta estilo de vida modesto sem custo; com uma organização (templo, guilda), confortável; com proficiência em Atuação, rico." },
          { term: "Recuperação", text: "Após 3 dias, teste de resistência de Constituição CD 15. Sucesso: encerra um efeito que impede recuperar PV, ou dá vantagem por 24 horas nos testes contra uma doença ou veneno que esteja afetando você." },
          { term: "Pesquisa", text: "O Mestre define se a informação existe, quantos dias leva e que testes pede (Investigação, Persuasão...). Custa 1 po por dia, além do estilo de vida." },
          { term: "Treinamento", text: "Com um instrutor: 250 dias a 1 po por dia para aprender um idioma ou ganhar proficiência com uma ferramenta." },
        ],
      },
    ],
  },

  // ── Condições ─────────────────────────────────────────────────────────────
  {
    id: "condicoes",
    title: "Condições e exaustão",
    note: "As 14 condições do apêndice e os 6 níveis de exaustão.",
    blocks: [
      {
        heading: "Condições",
        intro: "Duram até serem anuladas (levantar encerra caído) ou pelo tempo do efeito. A mesma condição de várias fontes não piora: cada uma só tem a própria duração.",
        rows: DND_CONDITIONS.map((c) => ({ term: c.name, text: c.desc })),
      },
      {
        heading: "Exaustão",
        intro: "Cumulativa: cada nível inclui os efeitos dos anteriores.",
        rows: [
          ...EXHAUSTION_LEVELS.map((l) => {
            const [lvl, efeito] = l.split(" — ");
            return { term: `Nível ${lvl}`, text: efeito };
          }),
          { term: "Acumular", text: "Novo efeito de exaustão sobe o nível atual na quantidade indicada." },
          { term: "Remover", text: "Um descanso longo reduz 1 nível, se a criatura tiver comido e bebido. Abaixo do nível 1, todos os efeitos acabam." },
        ],
      },
    ],
  },

  // ── Venenos ───────────────────────────────────────────────────────────────
  {
    id: "venenos",
    title: "Venenos",
    note: "Tipos de aplicação e a lista de venenos com preço por dose.",
    blocks: [
      {
        heading: "Tipos",
        rows: [
          { term: "Contato", text: "Espalhado num objeto; age em quem tocar com a pele, até ser tocado ou lavado." },
          { term: "Ingerido", text: "Precisa ser engolida a dose inteira (comida ou bebida). Dose parcial pode dar vantagem no teste ou metade do dano." },
          { term: "Inalado", text: "Pó ou gás que afeta um cubo de 1,5 m e se dissipa em seguida. Prender a respiração não adianta." },
          { term: "Ferimento", text: "Aplicado em arma, munição ou peça de armadilha que cause dano cortante ou perfurante; age em quem sofrer esse dano." },
        ],
      },
      {
        heading: "Lista (preço por dose)",
        rows: [
          { term: "Sangue de Assassino", text: "Ingerido, 150 po. Teste de resistência de Constituição CD 10: falha, 6 (1d12) de veneno e envenenado por 24 horas; sucesso, metade do dano e sem condição." },
          { term: "Fumaça de Othur Queimado", text: "Inalado, 500 po. Constituição CD 13 ou 10 (3d6) de veneno; repete o teste no início de cada turno, sofrendo 3 (1d6) a cada nova falha. Três sucessos encerram." },
          { term: "Muco de Rastejador", text: "Contato, 200 po. Tirado de um verme da carniça morto ou incapacitado. Constituição CD 13 ou envenenado por 1 minuto e paralisado enquanto isso; repete o teste ao fim de cada turno." },
          { term: "Veneno de Drow", text: "Ferimento, 200 po. Constituição CD 13 ou envenenado por 1 hora; falhando por 5 ou mais, também fica inconsciente (acorda ao sofrer dano ou ser sacudido com uma ação)." },
          { term: "Essência de Éter", text: "Inalado, 300 po. Constituição CD 15 ou envenenado e inconsciente por 8 horas (acorda ao sofrer dano ou ser sacudido)." },
          { term: "Malícia", text: "Inalado, 250 po. Constituição CD 15 ou envenenado e cego por 1 hora." },
          { term: "Lágrimas da Meia-Noite", text: "Ingerido, 1.500 po. Nada acontece até a meia-noite; se não for neutralizado, Constituição CD 17: 31 (9d6) de veneno na falha, metade no sucesso." },
          { term: "Óleo de Taggit", text: "Contato, 400 po. Constituição CD 13 ou envenenado e inconsciente por 24 horas (acorda ao sofrer dano)." },
          { term: "Tintura Pálida", text: "Ingerido, 250 po. Constituição CD 16 ou 3 (1d6) de veneno e envenenado; repete a cada 24 horas, sofrendo 3 (1d6) a cada falha. Esse dano não pode ser curado até o veneno acabar, após sete sucessos." },
          { term: "Veneno de Verme Púrpura", text: "Ferimento, 2.000 po. Constituição CD 19: 42 (12d6) de veneno na falha, metade no sucesso." },
          { term: "Peçonha de Serpente", text: "Ferimento, 200 po. Tirada de uma serpente venenosa gigante. Constituição CD 11: 10 (3d6) de veneno na falha, metade no sucesso." },
          { term: "Torpor", text: "Ingerido, 600 po. Constituição CD 15 ou envenenado e incapacitado por 4d6 horas." },
          { term: "Soro da Verdade", text: "Ingerido, 150 po. Constituição CD 11 ou envenenado por 1 hora, sem conseguir mentir de propósito." },
          { term: "Veneno de Wyvern", text: "Ferimento, 1.200 po. Constituição CD 15: 24 (7d6) de veneno na falha, metade no sucesso." },
        ],
      },
    ],
  },

  // ── Doenças ───────────────────────────────────────────────────────────────
  {
    id: "doencas",
    title: "Doenças",
    note: "Três exemplos para adaptar à campanha.",
    blocks: [
      {
        intro: "Doença que vai além de alguns personagens é recurso de história; ajuste CD, incubação e sintomas à vontade. Restauração menor costuma curar um surto simples.",
        rows: [
          { term: "Febre do Riso", text: "Ataca humanoides (gnomos são imunes). Sintomas em 1d4 horas: um nível de exaustão que só sai com a cura. Estresse (combate, dano, medo, pesadelo) pede Constituição CD 13; falha, 5 (1d10) psíquico e incapacitado de tanto rir por 1 minuto (repete ao fim de cada turno). Humanoide que começa o turno a até 3 m de alguém em crise faz Constituição CD 10 ou pega a doença (sucesso dá 24 horas de imunidade àquele doente). Ao fim de cada descanso longo, Constituição CD 13: sucesso reduz essa CD e a da crise em 1d6; em 0, cura. Três falhas: loucura indefinida aleatória." },
          { term: "Peste do Esgoto", text: "Mordida de portador (ratos, otyughs) ou contato com sujeira contaminada: Constituição CD 11 ou infecta. Sintomas em 1d4 dias: um nível de exaustão; recupera só metade dos PV com Dados de Vida e nada com descanso longo. Ao fim de cada descanso longo, Constituição CD 11: falha soma um nível de exaustão, sucesso tira um. Abaixo do nível 1, cura." },
          { term: "Podridão dos Olhos", text: "Água contaminada, para bestas e humanoides: Constituição CD 15 ou infecta. Após 1 dia, −1 em ataques e testes que dependam de visão, piorando 1 a cada descanso longo; em −5, fica cego até magia (restauração menor, cura completa) restaurar a visão. A flor eufrásia, preparada em 1 hora por quem tem kit de herbalismo, dá uma dose de pomada: aplicada antes do descanso, impede a piora; três doses curam." },
        ],
      },
    ],
  },

  // ── Loucura ───────────────────────────────────────────────────────────────
  {
    id: "loucura",
    title: "Loucura",
    note: "Para campanhas de horror: tabelas de curta, longa e indefinida duração.",
    blocks: [
      {
        heading: "Regras",
        rows: [
          { term: "Origem", text: "Magias (contatar outro plano, símbolo), doenças, venenos, efeitos planares e artefatos. Resistir costuma pedir teste de resistência de Sabedoria ou Carisma." },
          { term: "Curta", text: "Efeito da tabela curta por 1d10 minutos." },
          { term: "Longa", text: "Efeito da tabela longa por 1d10 × 10 horas." },
          { term: "Indefinida", text: "Novo defeito da tabela indefinida, até ser curado." },
          { term: "Cura", text: "Acalmar emoções suprime; restauração menor cura curta ou longa; remover maldição ou dissipar o mal podem servir, conforme a origem. Indefinida exige restauração maior ou magia mais forte." },
        ],
      },
      {
        heading: "Loucura curta (d100, 1d10 minutos)",
        rows: [
          { term: "01–20", text: "Fecha-se na própria mente e fica paralisado; acaba se sofrer dano." },
          { term: "21–30", text: "Incapacitado, passa o tempo gritando, rindo ou chorando." },
          { term: "31–40", text: "Fica amedrontado e gasta ação e movimento de toda rodada fugindo do que o assusta." },
          { term: "41–50", text: "Fala sem parar coisas sem sentido; não consegue falar normalmente nem conjurar." },
          { term: "51–60", text: "Toda rodada, gasta a ação atacando quem estiver mais perto." },
          { term: "61–70", text: "Alucinações vívidas: desvantagem em testes de habilidade." },
          { term: "71–75", text: "Obedece a qualquer ordem que não seja claramente suicida." },
          { term: "76–80", text: "Vontade irresistível de comer algo estranho (terra, gosma, restos)." },
          { term: "81–90", text: "Atordoado." },
          { term: "91–100", text: "Inconsciente." },
        ],
      },
      {
        heading: "Loucura longa (d100, 1d10 × 10 horas)",
        rows: [
          { term: "01–10", text: "Compulsão por repetir algo: lavar as mãos, tocar coisas, rezar, contar moedas." },
          { term: "11–20", text: "Alucinações vívidas: desvantagem em testes de habilidade." },
          { term: "21–30", text: "Paranoia severa; testes de SAB e CAR com desvantagem." },
          { term: "31–40", text: "Repulsa intensa por algo (em geral, a origem da loucura), como o efeito de antipatia da magia antipatia/simpatia." },
          { term: "41–45", text: "Delírio: escolha uma poção; o personagem acredita estar sob o efeito dela." },
          { term: "46–55", text: "Apego a um amuleto da sorte (pessoa ou objeto): a mais de 9 m dele, desvantagem em ataques, testes de habilidade e testes de resistência." },
          { term: "56–65", text: "Cego (25%) ou surdo (75%)." },
          { term: "66–75", text: "Tremores ou tiques: desvantagem em ataques, testes de habilidade e testes de resistência de Força ou Destreza." },
          { term: "76–85", text: "Amnésia parcial: sabe quem é e mantém traços e características, mas não reconhece ninguém nem lembra o que houve antes." },
          { term: "86–90", text: "Sempre que sofre dano, Sabedoria CD 15 ou fica como se tivesse falhado contra a magia confusão, por 1 minuto." },
          { term: "91–95", text: "Perde a fala." },
          { term: "96–100", text: "Inconsciente; nada o acorda, nem sacudidas nem dano." },
        ],
      },
      {
        heading: "Loucura indefinida (d100, até ser curada)",
        rows: [
          { term: "01–15", text: "\"Só fico são quando bebo.\"" },
          { term: "16–25", text: "\"Guardo tudo o que encontro.\"" },
          { term: "26–30", text: "\"Quero ser como alguém que conheço: copio roupas, jeito e até o nome.\"" },
          { term: "31–35", text: "\"Preciso exagerar ou mentir para parecer interessante.\"" },
          { term: "36–45", text: "\"Só meu objetivo importa; ignoro todo o resto.\"" },
          { term: "46–50", text: "\"Nada do que acontece ao meu redor me importa.\"" },
          { term: "51–55", text: "\"Detesto que me julguem o tempo todo.\"" },
          { term: "56–70", text: "\"Sou a pessoa mais esperta, sábia, forte, rápida e bonita que existe.\"" },
          { term: "71–80", text: "\"Inimigos poderosos me caçam e seus agentes estão em toda parte, me vigiando.\"" },
          { term: "81–85", text: "\"Confio numa só pessoa — um amigo que só eu consigo ver.\"" },
          { term: "86–95", text: "\"Não levo nada a sério; quanto mais grave, mais engraçado.\"" },
          { term: "96–100", text: "\"Descobri que gosto de matar.\"" },
        ],
      },
    ],
  },

  // ── Armadilhas ────────────────────────────────────────────────────────────
  {
    id: "armadilhas",
    title: "Armadilhas",
    note: "Como usar, CDs sugeridas, dano por nível e exemplos prontos.",
    blocks: [
      {
        heading: "Regras",
        rows: [
          { term: "Tipos", text: "Mecânicas (fosso, flechas, blocos, sala que enche de água, lâminas) ou mágicas: dispositivos que disparam efeitos mágicos ou magias que funcionam como armadilha (glifo de proteção, símbolo)." },
          { term: "Acionamento", text: "Placa de pressão, piso falso, fio de tropeço, maçaneta, chave errada. As mágicas costumam disparar ao entrar numa área ou tocar algo; algumas têm senha." },
          { term: "Detectar", text: "Sabedoria (Percepção) contra a CD da armadilha, ou compare com a Percepção passiva de quem passa. Ação que obviamente revela a armadilha dispensa teste." },
          { term: "Desarmar", text: "Em geral, Inteligência (Investigação) para entender e Destreza com ferramentas de ladrão para sabotar. Qualquer um pode usar Inteligência (Arcanismo) contra armadilha mágica, com as mesmas CDs; dissipar magia costuma funcionar (CD na descrição)." },
          { term: "Bom senso", text: "Plano esperto deve valer mais que o dado: um escudo na frente do baú ainda dispara as agulhas, mas elas não ferem ninguém." },
          { term: "Armadilha complexa", text: "Age como um encontro: rola iniciativa (bônus na descrição) e repete efeitos a cada rodada até ser detida." },
        ],
      },
      {
        heading: "CD e ataque por perigo",
        rows: [
          { term: "Contratempo", text: "CD 10–11 · ataque +3 a +5." },
          { term: "Perigosa", text: "CD 12–15 · ataque +6 a +8." },
          { term: "Mortal", text: "CD 16–20 · ataque +9 a +12." },
        ],
      },
      {
        heading: "Dano por nível (contratempo / perigosa / mortal)",
        rows: [
          { term: "1º–4º", text: "1d10 / 2d10 / 4d10" },
          { term: "5º–10º", text: "2d10 / 4d10 / 10d10" },
          { term: "11º–16º", text: "4d10 / 10d10 / 18d10" },
          { term: "17º–20º", text: "10d10 / 18d10 / 24d10" },
        ],
      },
      {
        heading: "Exemplos",
        rows: [
          { term: "Teto desabando", text: "Mecânica. Fio a 7,5 cm do chão, CD 10 para notar; Destreza CD 15 com ferramentas de ladrão desarma (sem elas, desvantagem com lâmina; falha dispara). O teto visivelmente frágil cai: teste de resistência de Destreza CD 15, 22 (4d10) contundente na falha, metade no sucesso. O chão vira terreno difícil." },
          { term: "Rede que cai", text: "Mecânica. Fio e rede escondidos, CD 10 para notar; Destreza CD 15 com ferramentas de ladrão rompe o fio. Cobre um quadrado de 3 m: todos ficam restringidos, e quem falhar em Força CD 10 também cai. Soltar-se: ação e Força CD 10. A rede tem CA 10 e 20 PV; 5 de dano cortante abre um trecho de 1,5 m." },
          { term: "Estátua que cospe fogo", text: "Mágica. Placa de pressão e marcas de queimado, CD 15 para notar; detectar magia revela evocação. Mais de 10 kg na placa solta um cone de 9 m: Destreza CD 13, 22 (4d10) de fogo na falha, metade no sucesso. Um cravo sob a placa impede; dissipar magia (CD 13) destrói." },
          { term: "Fosso simples", text: "Mecânica. Buraco coberto por pano e terra, CD 10 para notar; dano de queda conforme a profundidade (em geral 3 m)." },
          { term: "Fosso oculto", text: "Tampa igual ao piso. Sabedoria (Percepção) CD 15 nota a falta de pegadas; Inteligência (Investigação) CD 15 confirma. Abre como alçapão (3 ou 6 m). Um cravo na fresta ou tranca arcana mantém fechado." },
          { term: "Fosso que se fecha", text: "Como o oculto, mas a tampa volta com mola. Força CD 20 para abrir, ou quebrá-la; de dentro, Destreza CD 15 com ferramentas de ladrão desarma a mola, se alcançar e enxergar." },
          { term: "Fosso com estacas", text: "Qualquer fosso acima com estacas: 11 (2d10) perfurante além da queda. Com veneno, Constituição CD 13: 22 (4d10) de veneno na falha, metade no sucesso." },
          { term: "Dardos envenenados", text: "Mecânica. Furos nas paredes, CD 15 para notar; Investigação CD 15 deduz a placa. Mais de 10 kg disparam 4 dardos (+8, alvo aleatório a até 3 m da placa): 2 (1d4) perfurante e Constituição CD 15, 11 (2d10) de veneno na falha, metade no sucesso. Cravo na placa ou cera nos furos impedem." },
          { term: "Agulha envenenada", text: "Mecânica, em fechadura. Abrir sem a chave: 1 perfurante + 11 (2d10) de veneno e Constituição CD 15 ou envenenado por 1 hora. Investigação CD 20 percebe; Destreza CD 15 com ferramentas de ladrão remove. Falhar ao arrombar dispara." },
          { term: "Esfera rolante", text: "Mecânica. 10 kg ou mais na placa liberam uma esfera de pedra de 3 m. Percepção CD 15 nota alçapão e placa; Investigação CD 15 confirma. Todos rolam iniciativa; a esfera (+8) anda 18 m em linha reta por turno, e quem estiver no caminho faz Destreza CD 15 ou sofre 55 (10d10) contundente e cai. Ação com Força CD 20 a até 1,5 m reduz 4,5 m da velocidade dela." },
          { term: "Esfera de aniquilação", text: "Mágica. Boca de pedra com escuridão impenetrável (60 cm) que destrói tudo o que entra. Arcanismo CD 20 identifica uma esfera de aniquilação fixa. Versões encantadas atraem certas criaturas, como a simpatia de antipatia/simpatia; dissipar magia (CD 18) remove o encanto." },
        ],
      },
    ],
  },

  // ── Objetos ───────────────────────────────────────────────────────────────
  {
    id: "objetos",
    title: "Objetos",
    note: "CA por material, PV por tamanho e limiar de dano.",
    blocks: [
      {
        intro: "Com tempo e ferramenta certa, qualquer objeto destrutível cede. Vale para itens isolados (porta, janela, baú), não para prédios ou veículos inteiros.",
        rows: [
          { term: "Pano, papel, corda", text: "CA 11" },
          { term: "Cristal, vidro, gelo", text: "CA 13" },
          { term: "Madeira, osso", text: "CA 15" },
          { term: "Pedra", text: "CA 17" },
          { term: "Ferro, aço", text: "CA 19" },
          { term: "Mitral", text: "CA 21" },
          { term: "Adamante", text: "CA 23" },
        ],
      },
      {
        heading: "PV (frágil / resistente)",
        rows: [
          { term: "Miúdo (garrafa, fechadura)", text: "2 (1d4) / 5 (2d4)" },
          { term: "Pequeno (baú, alaúde)", text: "3 (1d6) / 10 (3d6)" },
          { term: "Médio (barril, lustre)", text: "4 (1d8) / 18 (4d8)" },
          { term: "Grande (carroça, janela de 3 × 3 m)", text: "5 (1d10) / 27 (5d10)" },
        ],
      },
      {
        heading: "Regras",
        rows: [
          { term: "Enormes e Imensos", text: "Armas comuns pouco adiantam. Divida em partes Grandes ou menores e conte os PV de cada uma; destruir uma parte pode arruinar o todo." },
          { term: "Tipos de dano", text: "Imunes a psíquico e veneno. O Mestre pode decidir que um tipo funciona melhor ou pior (contundente quebra, mas não corta corda; papel e pano podem ser vulneráveis a fogo e elétrico)." },
          { term: "Limiar de dano", text: "Objeto com limiar ignora qualquer golpe ou efeito que cause menos dano que ele; a partir do limiar, sofre o dano todo." },
        ],
      },
    ],
  },

  // ── Magia ─────────────────────────────────────────────────────────────────
  {
    id: "magia",
    title: "Conjuração",
    note: "Espaços, tempo, componentes, concentração e áreas de efeito.",
    blocks: [
      {
        heading: "Básico",
        rows: [
          { term: "Nível da magia", text: "De 0 (truque) a 9. Não corresponde ao nível do personagem: magia de 9º nível pede personagem de 17º." },
          { term: "Espaços de magia", text: "Conjurar gasta um espaço do nível da magia ou maior. Descanso longo recupera todos." },
          { term: "Nível superior", text: "Usando espaço maior, a magia assume aquele nível; algumas ficam mais fortes." },
          { term: "Truques", text: "Conjurados à vontade, sem espaço nem preparação." },
          { term: "Rituais", text: "Magias com o marcador ritual podem levar 10 minutos a mais e não gastar espaço (logo, não sobem de nível). Exige característica que permita." },
          { term: "Com armadura", text: "Só conjura quem tem proficiência na armadura que veste." },
          { term: "CD e ataque", text: "CD = 8 + modificador de conjuração + proficiência. Ataque mágico = modificador de conjuração + proficiência." },
          { term: "Combinar efeitos", text: "Magias diferentes se somam; a mesma magia várias vezes no mesmo alvo não: vale só o efeito mais forte enquanto as durações coincidirem." },
        ],
      },
      {
        heading: "Tempo de conjuração",
        rows: [
          { term: "Ação bônus", text: "No mesmo turno, a única outra magia permitida é um truque de 1 ação." },
          { term: "Reação", text: "A descrição diz o gatilho exato." },
          { term: "Mais longo", text: "Gasta a ação de cada turno e mantém concentração; se ela quebrar, a magia falha sem gastar o espaço e é preciso recomeçar." },
        ],
      },
      {
        heading: "Alcance, alvos e componentes",
        rows: [
          { term: "Alcance", text: "O alvo (ou o ponto de origem) precisa estar no alcance. Toque e pessoal são casos especiais; cone e linha de alcance pessoal partem de você. Depois de conjurada, o efeito não fica preso ao alcance." },
          { term: "Caminho livre", text: "Não dá para mirar o que está atrás de cobertura total. Área num ponto escondido por obstáculo nasce do lado de cá do obstáculo." },
          { term: "Você como alvo", text: "Se a magia pede criatura à sua escolha, pode ser você, salvo exigência de alvo hostil ou outro." },
          { term: "Verbal (V)", text: "Palavras com som e entonação certos. Amordaçado ou numa área de silêncio, não conjura." },
          { term: "Somático (S)", text: "Gestos; exige ao menos uma mão livre." },
          { term: "Material (M)", text: "Objetos indicados; bolsa de componentes ou foco substituem os que não têm preço. Os com custo precisam existir de fato; os consumidos, um por conjuração. A mão livre para o material pode ser a mesma dos gestos." },
          { term: "Duração", text: "Rodadas, minutos, horas ou até ser dissipada. Instantânea: o efeito acontece e não pode ser dissipado." },
        ],
      },
      {
        heading: "Concentração",
        rows: [
          { term: "Regra", text: "Aparece na duração. Encerrar é livre; mover-se e atacar não atrapalham." },
          { term: "Outra magia de concentração", text: "Encerra a anterior: só uma por vez." },
          { term: "Sofrer dano", text: "Teste de resistência de Constituição com CD 10 ou metade do dano, o que for maior; um teste por fonte de dano." },
          { term: "Incapacitado ou morto", text: "Perde a concentração." },
          { term: "Ambiente", text: "Uma onda ou tranco pode pedir Constituição CD 10 para manter." },
        ],
      },
      {
        heading: "Áreas de efeito",
        intro: "Partem de um ponto de origem; um local só é afetado se houver linha reta sem cobertura total até ele.",
        rows: [
          { term: "Cone", text: "A largura em cada ponto é igual à distância até a origem; o tamanho dado é o comprimento. Origem não incluída, salvo escolha." },
          { term: "Cubo", text: "Origem em qualquer ponto de uma das faces; o tamanho é a aresta. Origem não incluída, salvo escolha." },
          { term: "Cilindro", text: "Origem no centro do círculo da base (no chão ou na altura do efeito); sobe ou desce até a altura dada. Origem incluída." },
          { term: "Linha", text: "Reta a partir da origem com comprimento e largura dados. Origem não incluída, salvo escolha." },
          { term: "Esfera", text: "Raio a partir da origem. Origem incluída." },
        ],
      },
      {
        heading: "Escolas de magia",
        rows: [
          { term: "Abjuração", text: "Proteção, barreiras, anular efeitos, banir." },
          { term: "Adivinhação", text: "Informação: segredos, futuro, coisas ocultas, lugares distantes." },
          { term: "Conjuração", text: "Transportar ou convocar criaturas e objetos; teletransporte; criar do nada." },
          { term: "Encantamento", text: "Influenciar ou controlar mentes." },
          { term: "Evocação", text: "Energia bruta: fogo, raio, energia que cura." },
          { term: "Ilusão", text: "Enganar sentidos e mentes." },
          { term: "Necromancia", text: "Vida e morte: drenar, criar mortos-vivos, trazer de volta." },
          { term: "Transmutação", text: "Mudar propriedades de criaturas, objetos ou ambiente." },
        ],
      },
    ],
  },

  // ── Equipamento ───────────────────────────────────────────────────────────
  {
    id: "equipamento",
    title: "Armas e armaduras",
    note: "Proficiência, vestir armadura, propriedades e armas especiais.",
    blocks: [
      {
        heading: "Armaduras",
        rows: [
          { term: "Sem proficiência", text: "Qualquer teste, resistência ou ataque que use FOR ou DES fica com desvantagem; também impede conjurar." },
          { term: "Leve / média / pesada", text: "Leve soma toda a Destreza; média, até +2; pesada não soma (nem penaliza Destreza negativa)." },
          { term: "Força mínima", text: "Armadura com Força 13 ou 15 na tabela tira 3 m de deslocamento de quem não tem esse valor." },
          { term: "Furtividade", text: "Armadura marcada com desvantagem impõe desvantagem em Destreza (Furtividade)." },
          { term: "Escudo", text: "+2 na CA, ocupa uma mão; só um por vez." },
          { term: "Vestir / tirar", text: "Leve 1 min / 1 min · Média 5 min / 1 min · Pesada 10 min / 5 min · Escudo 1 ação / 1 ação. Ajuda corta pela metade o tempo de tirar; a CA só vale com a armadura vestida por completo." },
        ],
      },
      {
        heading: "Propriedades de armas",
        rows: [
          { term: "Proficiência", text: "Soma o bônus de proficiência no ataque. Armas são simples ou marciais." },
          { term: "Munição", text: "Cada ataque gasta uma munição; puxá-la faz parte do ataque (arma de uma mão pede mão livre para carregar). Após a luta, 1 minuto recupera metade do que foi gasto. Usada corpo a corpo, conta como arma improvisada." },
          { term: "Acuidade", text: "Escolha Força ou Destreza, e use o mesmo para ataque e dano." },
          { term: "Pesada", text: "Criaturas Pequenas têm desvantagem ao atacar com ela." },
          { term: "Leve", text: "Pequena e fácil de manejar; ideal para lutar com duas armas." },
          { term: "Recarga", text: "Dispara só uma munição por ação, ação bônus ou reação, não importa quantos ataques você tenha." },
          { term: "Distância", text: "Dois números: alcance normal e máximo. Além do normal, desvantagem; além do máximo, impossível." },
          { term: "Alcance", text: "Soma 1,5 m ao seu alcance para atacar e para ataques de oportunidade." },
          { term: "Arremesso", text: "Pode ser arremessada; se for corpo a corpo, usa o mesmo atributo do ataque corpo a corpo (adaga permite Destreza, machadinha usa Força)." },
          { term: "Duas mãos", text: "Exige as duas mãos para atacar." },
          { term: "Versátil", text: "Uma ou duas mãos; o dado entre parênteses vale com as duas." },
        ],
      },
      {
        heading: "Casos especiais",
        rows: [
          { term: "Arma improvisada", text: "Objeto parecido com uma arma pode ser tratado como ela (perna de mesa = porrete). O resto causa 1d4 (tipo à escolha do Mestre); idem arma à distância usada corpo a corpo ou arma corpo a corpo sem arremesso atirada. Arremesso improvisado: 6/18 m." },
          { term: "Arma prateada", text: "Banhar uma arma ou 10 munições em prata custa 100 po; útil contra criaturas resistentes a armas não mágicas." },
          { term: "Lança de montaria", text: "Desvantagem contra alvo a até 1,5 m. Sem estar montado, exige as duas mãos." },
          { term: "Rede", text: "Criatura Grande ou menor atingida fica restringida até se soltar (sem efeito em criaturas sem forma ou Enormes ou maiores). Ação e Força CD 10 liberta a si ou alguém ao alcance; 5 de dano cortante na rede (CA 10) liberta e a destrói. Atacar com rede permite um único ataque na ação, ação bônus ou reação." },
        ],
      },
      {
        heading: "Montarias e veículos",
        rows: [
          { term: "Tração", text: "Animal puxando carroça, carroção, biga, trenó ou carruagem move até cinco vezes a carga base, contando o veículo. Vários animais somam as cargas." },
          { term: "Barda", text: "Qualquer armadura serve como barda: quatro vezes o preço e o dobro do peso." },
          { term: "Selas", text: "Militar dá vantagem para continuar montado; exótica é obrigatória para montaria aquática ou voadora." },
          { term: "Proficiência em veículo", text: "Soma o bônus ao controlar aquele tipo de veículo (terrestre ou aquático) em situação difícil." },
          { term: "Barcos a remo", text: "Barco de quilha e bote: rio abaixo, some a correnteza (em geral 4,5 km/h). Não sobem correnteza forte, mas podem ser puxados por animais na margem." },
        ],
      },
    ],
  },

  // ── Dinheiro ──────────────────────────────────────────────────────────────
  {
    id: "dinheiro",
    title: "Dinheiro e despesas",
    note: "Câmbio, venda de tesouro, estilo de vida, comida, hospedagem e serviços.",
    blocks: [
      {
        heading: "Moedas",
        rows: [
          { term: "Câmbio", text: "1 pl = 10 po · 1 po = 2 pe = 10 pp · 1 pe = 5 pp · 1 pp = 10 pc." },
          { term: "Peso", text: "50 moedas pesam 1 libra (0,5 kg)." },
          { term: "Referência", text: "1 po: um saco de dormir, 15 m de corda ou uma cabra; diária de um artesão. 1 pp: meio dia de trabalho braçal, um frasco de óleo, uma noite em estalagem pobre. 1 pc: uma vela, uma tocha ou um giz." },
        ],
      },
      {
        heading: "Vender tesouro",
        rows: [
          { term: "Armas, armaduras, equipamento", text: "Intactos valem metade do preço. Os usados por monstros raramente estão em condição de venda." },
          { term: "Itens mágicos", text: "Difíceis de vender ou comprar; poções e pergaminhos acham comprador, o resto só entre os mais ricos." },
          { term: "Gemas, joias, arte e bens de troca", text: "Mantêm o valor cheio e servem de moeda." },
        ],
      },
      {
        heading: "Estilo de vida (por dia)",
        intro: "Pague no começo de cada semana ou mês. Cobre moradia, comida e manutenção do equipamento. Viver na natureza não custa nada: exercendo uma profissão equivale a pobre; com proficiência em Sobrevivência, a confortável.",
        rows: expenseRows(LIFESTYLE_EXPENSES),
      },
      {
        heading: "Comida, bebida e hospedagem",
        rows: expenseRows(FOOD_DRINK_LODGING),
      },
      {
        heading: "Serviços",
        rows: [
          ...expenseRows(SERVICES),
          { term: "Conjuração paga", text: "Não há tabela. Magia comum de 1º ou 2º nível (curar ferimentos, identificar) custa de 10 a 50 po em cidade, mais componentes caros. Níveis maiores exigem procurar longe e o preço pode ser um serviço em vez de ouro." },
        ],
      },
    ],
  },

  // ── Planos ────────────────────────────────────────────────────────────────
  {
    id: "planos",
    title: "Planos de existência",
    note: "Resumo do apêndice de cosmologia.",
    blocks: [
      {
        rows: [
          { term: "Plano Material", text: "Onde ficam os mundos de campanha e onde as forças dos outros planos se encontram. O resto do multiverso se define em relação a ele." },
          { term: "Viagem por magia", text: "Algumas magias levam direto a outro plano; forma etérea leva ao Etéreo, e projeção astral ao Astral, de onde se alcançam outros planos." },
          { term: "Portais", text: "Ligações fixas entre dois lugares: uma porta, uma névoa, um círculo de pedras, uma cidade que existe em dois planos, ou vórtices entre um Plano Elemental e um lugar parecido (vulcão, fundo do mar)." },
          { term: "Plano Etéreo", text: "Plano de transição feito de névoa. A Fronteira Etérea se sobrepõe ao Material e aos Planos Interiores; ver o invisível e visão da verdade enxergam ali, e efeitos de força chegam até ela. Mais fundo fica o Etéreo Profundo." },
          { term: "Plano Astral", text: "Plano de transição do pensamento e do sonho: um mar prateado sem cima nem baixo, por onde se viaja como alma até os planos divinos." },
          { term: "Planos Interiores", text: "Ar, Terra, Fogo e Água formam um anel em volta do Material. Perto dele, lembram um mundo comum; longe, são hostis e puros, até se misturarem no Caos Elemental." },
          { term: "Planos Exteriores", text: "Lar das divindades, moldados por pensamento e propósito; distância pouco significa. Os mais conhecidos são dezesseis, ligados aos alinhamentos. Planos Superiores (bem) abrigam celestiais; Inferiores (mal), corruptores. Quem tem alinhamento diferente do plano se sente deslocado ali." },
          { term: "Semiplanos", text: "Pequenos espaços extradimensionais com regras próprias, criados por magia (semiplano) ou surgidos naturalmente. Entra-se por um ponto de contato; portal é a forma mais segura de chegar." },
        ],
      },
    ],
  },
];
