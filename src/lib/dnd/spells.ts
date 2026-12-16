// Catálogo de magias da 5ª edição: as 319 magias do SRD 5.1 (CC BY 4.0), em
// tradução própria. `srdName` guarda o nome oficial em inglês.

export interface Spell {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  level: number; // 0 = cantrip
  school: string;
  castingTime: string;
  range: string;
  duration: string;
  /** Ex.: "V, S, M (pitada de enxofre)". */
  components?: string;
  ritual?: boolean;
  concentration?: boolean;
  description: string;
  /** Efeito ao conjurar com espaço de nível maior (ou, nos truques, ao subir de nível). */
  higherLevels?: string;
  classes: string[];
}

export const SPELLS: Spell[] = [
  // ─────────────────────────────────────────────────────────────────────────
  // TRUQUES (nível 0)
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "resistencia", name: "Resistência", srdName: "Resistance", level: 0, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 minuto",
    components: "V, S, M (capa em miniatura)", ritual: false, concentration: true,
    description: "Toque numa criatura voluntária. Uma vez antes de a magia acabar, ela pode rolar 1d4 e somar a um teste de resistência à escolha dela, antes ou depois de rolar. Depois disso, a magia acaba.",
    classes: ["clerigo", "druida"],
  },

  // Adivinhação
  {
    id: "golpe-certeiro", name: "Golpe Certeiro", srdName: "True Strike", level: 0, school: "Adivinhação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 rodada",
    components: "S", ritual: false, concentration: true,
    description: "Você aponta para um alvo no alcance e lê suas defesas. No seu próximo turno, seu primeiro ataque contra ele tem vantagem, se a magia ainda estiver ativa.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "guia", name: "Guia", srdName: "Guidance", level: 0, school: "Adivinhação",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Toque numa criatura voluntária. Uma vez antes de a magia acabar, ela pode rolar 1d4 e somar a um teste de atributo à escolha dela, antes ou depois de rolar. Depois disso, a magia acaba.",
    classes: ["clerigo", "druida"],
  },

  // Conjuração
  {
    id: "esguicho-de-acido", name: "Esguicho de Ácido", srdName: "Acid Splash", level: 0, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma bolha de ácido atinge uma criatura, ou duas que estejam a até 1,5m uma da outra. TR de Destreza ou 1d6 de dano de ácido.",
    higherLevels: "Dano +1d6 no 5º nível (2d6), no 11º (3d6) e no 17º (4d6).",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "mao-magica", name: "Mão Mágica", srdName: "Mage Hand", level: 0, school: "Conjuração",
    castingTime: "1 ação", range: "9m", duration: "1 minuto",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma mão espectral surge no alcance. Com uma ação, você a controla para manipular objetos, abrir porta ou recipiente destrancado, guardar ou pegar item, ou esvaziar um frasco, movendo-a até 9m. Não ataca, não ativa itens mágicos nem carrega mais de 10 libras (5 kg). Some se ficar a mais de 9m de você.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "produzir-chamas", name: "Produzir Chamas", srdName: "Produce Flame", level: 0, school: "Conjuração",
    castingTime: "1 ação", range: "Próprio", duration: "10 minutos",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma chama na sua mão emite luz plena em 3m e penumbra por mais 3m, sem ferir você. Ao conjurar ou com uma ação depois, arremesse-a em criatura a até 9m: ataque mágico à distância, 1d8 de dano de fogo (isso encerra a magia).",
    higherLevels: "Dano +1d8 no 5º nível (2d8), no 11º (3d8) e no 17º (4d8).",
    classes: ["druida"],
  },
  {
    id: "sopro-de-veneno", name: "Sopro de Veneno", srdName: "Poison Spray", level: 0, school: "Conjuração",
    castingTime: "1 ação", range: "3m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma lufada de gás tóxico sai da sua mão contra uma criatura que você vê. TR de Constituição ou 1d12 de dano de veneno.",
    higherLevels: "Dano +1d12 no 5º nível (2d12), no 11º (3d12) e no 17º (4d12).",
    classes: ["druida", "feiticeiro", "bruxo", "mago"],
  },

  // Encantamento
  {
    id: "escarnio-vicioso", name: "Escárnio Vicioso", srdName: "Vicious Mockery", level: 0, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Insultos encantados contra uma criatura que você vê e que ouve você (não precisa entender). TR de Sabedoria ou sofre 1d4 de dano psíquico e tem desvantagem no próximo ataque antes do fim do próximo turno dela.",
    higherLevels: "Dano +1d4 no 5º nível (2d4), no 11º (3d4) e no 17º (4d4).",
    classes: ["bardo"],
  },

  // Evocação
  {
    id: "chama-sagrada", name: "Chama Sagrada", srdName: "Sacred Flame", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Brilho radiante desce sobre uma criatura que você vê. TR de Destreza, sem bônus de cobertura, ou sofre 1d8 de dano radiante.",
    higherLevels: "Dano +1d8 no 5º nível (2d8), no 11º (3d8) e no 17º (4d8).",
    classes: ["clerigo"],
  },
  {
    id: "choque", name: "Choque", srdName: "Shocking Grasp", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Ataque mágico corpo a corpo, com vantagem se o alvo usar armadura de metal. Acerto: 1d8 de dano elétrico e o alvo não pode usar reações até o início do próximo turno dele.",
    higherLevels: "Dano +1d8 no 5º nível (2d8), no 11º (3d8) e no 17º (4d8).",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "explosao-magica", name: "Explosão Mágica", srdName: "Eldritch Blast", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Um raio de energia crepitante: ataque mágico à distância. Acerto: 1d10 de dano de força.",
    higherLevels: "Mais raios: dois no 5º nível, três no 11º e quatro no 17º, no mesmo alvo ou em alvos diferentes, com uma jogada de ataque para cada.",
    classes: ["bruxo"],
  },
  {
    id: "luz", name: "Luz", srdName: "Light", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, M (vaga-lume ou musgo fosforescente)", ritual: false, concentration: false,
    description: "Toque num objeto de até 3m em qualquer dimensão: ele emite luz plena em 6m e penumbra por mais 6m, na cor que quiser. Cobrir o objeto bloqueia a luz. Se o objeto estiver com criatura hostil, ela faz TR de Destreza para evitar.",
    classes: ["bardo", "clerigo", "feiticeiro", "mago"],
  },
  {
    id: "luzes-dancantes", name: "Luzes Dançantes", srdName: "Dancing Lights", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pouco de fósforo ou de madeira de bruxa, ou vaga-lume)", ritual: false, concentration: true,
    description: "Cria até quatro luzes do tamanho de tochas (ou junta as quatro numa forma humanoide Média) que flutuam no ar. Cada luz emite penumbra em raio de 3m. Com uma ação bônus, move as luzes até 18m. Cada luz precisa ficar a até 6m de outra e se apaga se sair do alcance.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "raio-de-fogo", name: "Raio de Fogo", srdName: "Fire Bolt", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Ataque mágico à distância contra criatura ou objeto. Acerto: 1d10 de dano de fogo. Objeto inflamável que ninguém carrega pega fogo.",
    higherLevels: "Dano +1d10 no 5º nível (2d10), no 11º (3d10) e no 17º (4d10).",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "raio-de-gelo", name: "Raio de Gelo", srdName: "Ray of Frost", level: 0, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Ataque mágico à distância. Acerto: 1d8 de dano de frio e o deslocamento do alvo cai 3m até o início do seu próximo turno.",
    higherLevels: "Dano +1d8 no 5º nível (2d8), no 11º (3d8) e no 17º (4d8).",
    classes: ["feiticeiro", "mago"],
  },

  // Ilusão
  {
    id: "ilusao-menor", name: "Ilusão Menor", srdName: "Minor Illusion", level: 0, school: "Ilusão",
    castingTime: "1 ação", range: "9m", duration: "1 minuto",
    components: "S, M (pouco de lã)", ritual: false, concentration: false,
    description: "Cria um som (de sussurro a grito, contínuo ou em momentos escolhidos) ou a imagem de um objeto de até um cubo de 1,5m, sem som, luz ou cheiro. Interagir fisicamente revela a imagem. Com uma ação, uma criatura pode examinar e fazer Inteligência (Investigação) contra a CD da magia; ao perceber, a ilusão fica translúcida para ela.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },

  // Necromancia
  {
    id: "estabilizar", name: "Estabilizar", srdName: "Spare the Dying", level: 0, school: "Necromancia",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Toque numa criatura viva com 0 PV: ela fica estável. Não afeta mortos-vivos nem constructos.",
    classes: ["clerigo"],
  },
  {
    id: "toque-gelado", name: "Toque Gelado", srdName: "Chill Touch", level: 0, school: "Necromancia",
    castingTime: "1 ação", range: "36m", duration: "1 rodada",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma mão esquelética fantasmagórica agarra uma criatura no alcance: ataque mágico à distância. Acerto: 1d8 de dano necrótico e ela não recupera PV até o início do seu próximo turno. Morto-vivo atingido também tem desvantagem nos ataques contra você até o fim do seu próximo turno.",
    higherLevels: "Dano +1d8 no 5º nível (2d8), no 11º (3d8) e no 17º (4d8).",
    classes: ["feiticeiro", "bruxo", "mago"],
  },

  // Transmutação
  {
    id: "arte-druidica", name: "Arte Druídica", srdName: "Druidcraft", level: 0, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Um efeito natural no alcance: efeito sensorial que prevê o clima das próximas 24 horas; fazer flor, semente ou broto desabrochar; efeito sensorial inofensivo num cubo de 1,5m (folhas caindo, brisa, som de animal, cheiro); ou acender ou apagar vela, tocha ou fogueira pequena.",
    classes: ["druida"],
  },
  {
    id: "mensagem", name: "Mensagem", srdName: "Message", level: 0, school: "Transmutação",
    castingTime: "1 ação", range: "36m", duration: "1 rodada",
    components: "V, S, M (pedaço curto de fio de cobre)", ritual: false, concentration: false,
    description: "Você aponta para uma criatura no alcance e sussurra uma mensagem que só ela ouve; ela pode responder num sussurro que só você ouve. Atravessa objetos sólidos se você conhece o alvo e sabe que ele está do outro lado, e contorna cantos. Silêncio mágico, 30cm de pedra, 2,5cm de metal comum, uma folha fina de chumbo ou 90cm de madeira bloqueiam.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "prestidigitacao", name: "Prestidigitação", srdName: "Prestidigitation", level: 0, school: "Transmutação",
    castingTime: "1 ação", range: "3m", duration: "Até 1 hora",
    components: "V, S", ritual: false, concentration: false,
    description: "Truque mágico simples, um efeito por vez (até três ativos): efeito sensorial inofensivo (faíscas, brisa, notas, odor); acender ou apagar vela, tocha ou fogueira pequena; limpar ou sujar objeto de até 1 pé cúbico; esfriar, aquecer ou dar sabor a material não vivo por 1 hora; fazer cor, marca ou símbolo aparecer por 1 hora; criar bugiganga não mágica ou imagem ilusória que cabe na mão até o fim do seu próximo turno.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "reparar", name: "Reparar", srdName: "Mending", level: 0, school: "Transmutação",
    castingTime: "1 minuto", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (duas pedras-ímã)", ritual: false, concentration: false,
    description: "Conserta uma única quebra ou rasgo de até 30cm num objeto tocado (elo de corrente, chave partida, capa rasgada), sem deixar marca. Repara fisicamente item mágico ou constructo, mas não devolve a magia perdida.",
    classes: ["bardo", "clerigo", "druida", "feiticeiro", "mago"],
  },
  {
    id: "shillelagh", name: "Shillelagh", srdName: "Shillelagh", level: 0, school: "Transmutação",
    castingTime: "1 ação bônus", range: "Toque", duration: "1 minuto",
    components: "V, S, M (visco, folha de trevo e clava ou bordão)", ritual: false, concentration: false,
    description: "A clava ou o bordão que você segura fica mágico: usa seu atributo de conjuração em vez de Força no ataque e no dano corpo a corpo, e o dado de dano vira d8. Acaba se você soltar a arma ou lançar de novo.",
    classes: ["druida"],
  },
  {
    id: "taumaturgia", name: "Taumaturgia", srdName: "Thaumaturgy", level: 0, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Até 1 minuto",
    components: "V", ritual: false, concentration: false,
    description: "Um pequeno prodígio no alcance (até três ativos de 1 minuto): voz até três vezes mais alta; chamas tremulam, mudam de brilho ou de cor; tremores inofensivos no chão; um som instantâneo vindo de um ponto (trovão, corvo, sussurros); porta ou janela destrancada se abre ou bate; ou seus olhos mudam de aparência.",
    classes: ["clerigo"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 1º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "alarme", name: "Alarme", srdName: "Alarm", level: 1, school: "Abjuração",
    castingTime: "1 minuto", range: "9m", duration: "8 horas",
    components: "V, S, M (sininho e pedaço de fio fino de prata)", ritual: true, concentration: false,
    description: "Protege uma porta, janela ou área de até um cubo de 6m. Até o fim, você é avisado quando criatura Miúda ou maior toca ou entra na área (pode excluir criaturas ao conjurar). Alarme mental: um sinal na sua mente se estiver a até 1,5 km, que acorda você. Alarme sonoro: som de sineta por 10 segundos, audível a até 18m.",
    classes: ["ranger", "mago"],
  },
  {
    id: "armadura-magica", name: "Armadura Mágica", srdName: "Mage Armor", level: 1, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "8 horas",
    components: "V, S, M (pedaço de couro curtido)", ritual: false, concentration: false,
    description: "Toque numa criatura voluntária sem armadura: a CA base dela vira 13 + modificador de Destreza. Acaba se ela vestir armadura ou se você dispensar com uma ação.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "escudo", name: "Escudo", srdName: "Shield", level: 1, school: "Abjuração",
    castingTime: "1 reação, ao ser atingido por um ataque ou alvo de Mísseis Mágicos", range: "Próprio", duration: "1 rodada",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma barreira invisível de força: +5 na CA até o início do seu próximo turno, inclusive contra o ataque que provocou a reação, e nenhum dano de Mísseis Mágicos.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "escudo-da-fe", name: "Escudo da Fé", srdName: "Shield of Faith", level: 1, school: "Abjuração",
    castingTime: "1 ação bônus", range: "18m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pequeno pergaminho com trecho de texto sagrado)", ritual: false, concentration: true,
    description: "Um campo cintilante envolve uma criatura no alcance e dá +2 na CA.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "protecao-contra-o-mal", name: "Proteção contra o Mal e o Bem", srdName: "Protection from Evil and Good", level: 1, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 10 minutos",
    components: "V, S, M (água benta, ou prata e ferro em pó; consumidos ao conjurar)", ritual: false, concentration: true,
    description: "Uma criatura voluntária tocada fica protegida contra aberrações, celestiais, elementais, fadas, corruptores e mortos-vivos: eles têm desvantagem nos ataques contra ela, que não pode ser enfeitiçada, amedrontada nem possuída por eles. Se já estiver, tem vantagem em novos TR contra o efeito.",
    classes: ["clerigo", "paladino", "bruxo", "mago"],
  },
  {
    id: "santuario", name: "Santuário", srdName: "Sanctuary", level: 1, school: "Abjuração",
    castingTime: "1 ação bônus", range: "9m", duration: "1 minuto",
    components: "V, S, M (pequeno espelho de prata)", ritual: false, concentration: false,
    description: "Protege uma criatura no alcance. Quem quiser atacá-la ou atingi-la com magia nociva faz antes TR de Sabedoria; na falha, escolhe outro alvo ou perde o ataque ou a magia. Não protege de efeitos em área. Acaba se a criatura protegida atacar ou lançar magia que afete um inimigo.",
    classes: ["clerigo"],
  },

  // Adivinhação
  {
    id: "compreender-idiomas", name: "Compreender Idiomas", srdName: "Comprehend Languages", level: 1, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "1 hora",
    components: "V, S, M (pitada de fuligem e sal)", ritual: true, concentration: false,
    description: "Você entende o sentido literal de qualquer idioma falado que ouvir e de qualquer texto escrito que vir, desde que toque a superfície (cerca de 1 minuto por página). Não decifra códigos secretos nem símbolos que não façam parte de um idioma.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "detectar-magia", name: "Detectar Magia", srdName: "Detect Magic", level: 1, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: true, concentration: true,
    description: "Você sente magia a até 9m. Com uma ação, vê uma aura fraca em criaturas ou objetos mágicos visíveis na área e descobre a escola de magia. Bloqueada por 30cm de pedra, 2,5cm de metal comum, folha fina de chumbo ou 90cm de madeira ou terra.",
    classes: ["bardo", "clerigo", "druida", "paladino", "ranger", "feiticeiro", "mago"],
  },
  {
    id: "detectar-veneno-e-doenca", name: "Detectar Veneno e Doença", srdName: "Detect Poison and Disease", level: 1, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S, M (folha de teixo)", ritual: true, concentration: true,
    description: "Você sente a presença e a localização de venenos, criaturas venenosas e doenças a até 9m e identifica o tipo de cada um. Bloqueada por 30cm de pedra, 2,5cm de metal comum, folha fina de chumbo ou 90cm de madeira ou terra.",
    classes: ["clerigo", "druida", "paladino", "ranger"],
  },
  {
    id: "detectar-o-mal-e-o-bem", name: "Detectar o Mal e o Bem", srdName: "Detect Evil and Good", level: 1, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Você sabe se há aberração, celestial, elemental, fada, corruptor ou morto-vivo a até 9m e onde ele está, e percebe lugar ou objeto consagrado ou profanado no mesmo raio. Atravessa a maioria das barreiras, mas é bloqueada por 30cm de pedra, 2,5cm de metal comum, folha fina de chumbo ou 90cm de madeira ou terra.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "falar-com-animais", name: "Falar com Animais", srdName: "Speak with Animals", level: 1, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "10 minutos",
    components: "V, S", ritual: true, concentration: false,
    description: "Você entende bestas e conversa com elas. Elas podem contar sobre lugares e monstros próximos e o que perceberam no último dia; a critério do Mestre, podem até fazer um pequeno favor.",
    classes: ["bardo", "druida", "ranger"],
  },
  {
    id: "identificar", name: "Identificar", srdName: "Identify", level: 1, school: "Adivinhação",
    castingTime: "1 minuto", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (pérola de pelo menos 100 po e pena de coruja)", ritual: true, concentration: false,
    description: "Tocando um objeto durante toda a conjuração, você aprende suas propriedades mágicas e como usá-las, se exige sintonia, quantas cargas tem, que magias o afetam e qual magia o criou, se for o caso. Tocando uma criatura, descobre que magias a afetam.",
    classes: ["bardo", "mago"],
  },
  {
    id: "marca-do-cacador", name: "Marca do Caçador", srdName: "Hunter's Mark", level: 1, school: "Adivinhação",
    castingTime: "1 ação bônus", range: "27m", duration: "Concentração, até 1 hora",
    components: "V", ritual: false, concentration: true,
    description: "Marca uma criatura que você vê como sua presa: seus ataques de arma que a acertam causam +1d6 de dano, e você tem vantagem em Sabedoria (Percepção) e Sabedoria (Sobrevivência) para encontrá-la. Se ela cair a 0 PV, com uma ação bônus num turno seguinte você marca outra.",
    higherLevels: "Espaço de 3º ou 4º nível: concentração por até 8 horas. 5º ou maior: até 24 horas.",
    classes: ["ranger"],
  },

  // Conjuração
  {
    id: "disco-flutuante", name: "Disco Flutuante", srdName: "Floating Disk", level: 1, school: "Conjuração",
    castingTime: "1 ação", range: "9m", duration: "1 hora",
    components: "V, S, M (gota de mercúrio)", ritual: true, concentration: false,
    description: "Um disco de força de 90cm de diâmetro flutua a 90cm do chão e carrega até 500 libras (250 kg); mais peso encerra a magia. Fica parado enquanto você está a até 6m e, se você se afastar, segue você mantendo essa distância. Passa por escadas e rampas, mas não por desníveis de 3m ou mais. Some se ficar a mais de 30m de você.",
    classes: ["mago"],
  },
  {
    id: "encontrar-familiar", name: "Encontrar Familiar", srdName: "Find Familiar", level: 1, school: "Conjuração",
    castingTime: "1 hora", range: "3m", duration: "Instantâneo",
    components: "V, S, M (10 po de carvão, incenso e ervas, queimados num braseiro de latão)", ritual: true, concentration: false,
    description: "Você ganha um familiar, espírito em forma de animal (morcego, gato, caranguejo, sapo, falcão, lagarto, polvo, coruja, cobra venenosa, peixe, rato, corvo, cavalo-marinho, aranha ou doninha), do tipo celestial, fada ou corruptor. Age por conta própria, obedece você e não ataca. A até 30m, você fala com ele por telepatia e, com uma ação, usa os sentidos dele. Pode entregar magias de toque que você lançar. Some a 0 PV; você pode dispensá-lo ou chamá-lo de volta lançando a magia de novo.",
    classes: ["mago"],
  },
  {
    id: "enredar", name: "Enredar", srdName: "Entangle", level: 1, school: "Conjuração",
    castingTime: "1 ação", range: "27m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Ervas e cipós brotam num quadrado de 6m e viram terreno difícil. Quem estiver na área ao conjurar faz TR de Força ou fica Restringido. Com uma ação, a criatura presa faz teste de Força contra a CD da magia para se soltar.",
    classes: ["druida"],
  },
  {
    id: "gordura", name: "Gordura", srdName: "Grease", level: 1, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "1 minuto",
    components: "V, S, M (pedaço de toucinho ou manteiga)", ritual: false, concentration: false,
    description: "Gordura escorregadia cobre um quadrado de 3m e vira terreno difícil. Quem estiver na área ao surgir, entrar nela ou terminar o turno lá faz TR de Destreza ou fica Caído.",
    classes: ["mago"],
  },
  {
    id: "neblina", name: "Névoa", srdName: "Fog Cloud", level: 1, school: "Conjuração",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma esfera de neblina de 6m de raio contorna cantos e deixa a área muito obscurecida. Vento moderado (16 km/h ou mais) a dispersa.",
    higherLevels: "Raio +6m por nível de espaço acima do 1º.",
    classes: ["druida", "ranger", "feiticeiro", "mago"],
  },
  {
    id: "servo-invisivel", name: "Servo Invisível", srdName: "Unseen Servant", level: 1, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "1 hora",
    components: "V, S, M (pedaço de barbante e pedaço de madeira)", ritual: true, concentration: false,
    description: "Cria uma força invisível e sem mente (CA 10, 1 PV, Força 2, não ataca) que faz tarefas simples de criado: buscar, limpar, consertar, dobrar roupa, acender fogo, servir. Uma vez por turno, com ação bônus, você a manda mover até 4,5m e interagir com um objeto. Some a 0 PV ou se ficar a mais de 18m de você.",
    classes: ["bardo", "bruxo", "mago"],
  },

  // Encantamento
  {
    id: "aben-çoar", name: "Abençoar", srdName: "Bless", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pouco de água benta)", ritual: false, concentration: true,
    description: "Até três criaturas no alcance somam 1d4 a cada jogada de ataque e teste de resistência que fizerem até a magia acabar.",
    higherLevels: "+1 alvo por nível de espaço acima do 1º.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "amizade-animal", name: "Amizade com Animais", srdName: "Animal Friendship", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "24 horas",
    components: "V, S, M (pedaço de comida)", ritual: false, concentration: false,
    description: "Uma besta que você vê e que vê e ouve você faz TR de Sabedoria ou fica Enfeitiçada por você. Falha se a Inteligência dela for 4 ou mais. Acaba se você ou aliados a ferirem.",
    higherLevels: "+1 besta por nível de espaço acima do 1º.",
    classes: ["bardo", "druida", "ranger"],
  },
  {
    id: "comando", name: "Comando", srdName: "Command", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "1 rodada",
    components: "V", ritual: false, concentration: false,
    description: "Ordem de uma palavra a uma criatura que você vê: TR de Sabedoria ou obedece no próximo turno. Não afeta mortos-vivos, quem não entende seu idioma nem ordens diretamente nocivas. Exemplos: Aproxime-se (vem até 1,5m de você), Largue (solta o que segura), Fuja (afasta-se o máximo), Deite (fica Caído) e Pare (não se move nem age). Outras ordens ficam a critério do Mestre.",
    higherLevels: "+1 alvo por nível de espaço acima do 1º; os alvos devem estar a até 9m uns dos outros.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "enfeiticar-pessoas", name: "Enfeitiçar Pessoas", srdName: "Charm Person", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "1 hora",
    components: "V, S", ritual: false, concentration: false,
    description: "Um humanoide que você vê faz TR de Sabedoria (com vantagem se você ou aliados estiverem lutando com ele). Na falha, fica Enfeitiçado e trata você como um conhecido amigável até a magia acabar ou você ou aliados o prejudicarem. Ao fim, sabe que foi enfeitiçado.",
    higherLevels: "+1 alvo por nível de espaço acima do 1º; os alvos devem estar a até 9m uns dos outros.",
    classes: ["bardo", "druida", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "heroismo", name: "Heroísmo", srdName: "Heroism", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma criatura voluntária tocada fica imune a ser amedrontada e, no início de cada turno dela, ganha PV temporários iguais ao seu modificador de conjuração. Ao fim, perde os PV temporários que restarem.",
    higherLevels: "+1 alvo por nível de espaço acima do 1º.",
    classes: ["bardo", "paladino"],
  },
  {
    id: "perdicao", name: "Perdição", srdName: "Bane", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (gota de sangue)", ritual: false, concentration: true,
    description: "Até três criaturas que você vê no alcance fazem TR de Carisma. Quem falhar subtrai 1d4 de cada jogada de ataque e teste de resistência que fizer até a magia acabar.",
    higherLevels: "+1 alvo por nível de espaço acima do 1º.",
    classes: ["bardo", "clerigo"],
  },
  {
    id: "riso-horrendo", name: "Riso Horrendo", srdName: "Hideous Laughter", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pequenas tortas e pena agitada no ar)", ritual: false, concentration: true,
    description: "Uma criatura que você vê acha tudo hilário. TR de Sabedoria ou fica Caída e Incapacitada, sem conseguir se levantar. Inteligência 4 ou menos não é afetada. Repete o TR no fim de cada turno dela e sempre que sofrer dano (com vantagem nesse caso); sucesso encerra a magia.",
    classes: ["bardo", "mago"],
  },
  {
    id: "sono", name: "Sono", srdName: "Sleep", level: 1, school: "Encantamento",
    castingTime: "1 ação", range: "27m", duration: "1 minuto",
    components: "V, S, M (pitada de areia fina, pétalas de rosa ou grilo)", ritual: false, concentration: false,
    description: "Role 5d8: o total é quantos PV de criaturas a magia afeta a até 6m de um ponto no alcance, da com menos PV atuais para a com mais (ignora inconscientes). Cada afetada fica Inconsciente até a magia acabar, sofrer dano ou ser sacudida. Subtraia os PV de cada uma do total antes de passar à próxima. Mortos-vivos e quem não pode ser enfeitiçado não são afetados.",
    higherLevels: "+2d8 por nível de espaço acima do 1º.",
    classes: ["bardo", "feiticeiro", "mago"],
  },

  // Evocação
  {
    id: "curar-ferimentos", name: "Curar Ferimentos", srdName: "Cure Wounds", level: 1, school: "Evocação",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma criatura tocada recupera 1d8 + seu modificador de conjuração em PV. Não afeta mortos-vivos nem constructos.",
    higherLevels: "+1d8 por nível de espaço acima do 1º.",
    classes: ["bardo", "clerigo", "druida", "paladino", "ranger"],
  },
  {
    id: "favor-divino", name: "Favor Divino", srdName: "Divine Favor", level: 1, school: "Evocação",
    castingTime: "1 ação bônus", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Seus ataques com arma que acertam causam +1d4 de dano radiante enquanto durar.",
    classes: ["paladino"],
  },
  {
    id: "fogo-de-fada", name: "Fogo de Fada", srdName: "Faerie Fire", level: 1, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V", ritual: false, concentration: true,
    description: "Objetos num cubo de 6m ficam contornados de luz azul, verde ou violeta; criaturas na área também, se falharem num TR de Destreza. Afetados emitem penumbra em 3m, ataques contra eles têm vantagem se o atacante os vê, e não se beneficiam de invisibilidade.",
    classes: ["bardo", "druida"],
  },
  {
    id: "maos-flamejantes", name: "Mãos Flamejantes", srdName: "Burning Hands", level: 1, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (cone de 4,5m)", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Um leque de chamas sai das suas mãos num cone de 4,5m. TR de Destreza: 3d6 de dano de fogo na falha, metade no sucesso. Incendeia objetos inflamáveis que ninguém carrega.",
    higherLevels: "+1d6 por nível de espaço acima do 1º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "misseis-magicos", name: "Mísseis Mágicos", srdName: "Magic Missile", level: 1, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Três dardos de força acertam automaticamente criaturas que você vê no alcance, todos ao mesmo tempo, num alvo ou em vários. Cada dardo causa 1d4 + 1 de dano de força.",
    higherLevels: "+1 dardo por nível de espaço acima do 1º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "onda-de-trovao", name: "Onda de Trovão", srdName: "Thunderwave", level: 1, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (cubo de 4,5m)", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma onda de força trovejante num cubo de 4,5m a partir de você. TR de Constituição: na falha, 2d8 de dano trovejante e empurrado 3m; no sucesso, metade e não é empurrado. Objetos soltos na área são empurrados 3m, e o estrondo é ouvido a 90m.",
    higherLevels: "+1d8 por nível de espaço acima do 1º.",
    classes: ["bardo", "druida", "feiticeiro", "mago"],
  },
  {
    id: "palavra-de-cura", name: "Palavra de Cura", srdName: "Healing Word", level: 1, school: "Evocação",
    castingTime: "1 ação bônus", range: "18m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Uma criatura que você vê no alcance recupera 1d4 + seu modificador de conjuração em PV. Não afeta mortos-vivos nem constructos.",
    higherLevels: "+1d4 por nível de espaço acima do 1º.",
    classes: ["bardo", "clerigo", "druida"],
  },
  {
    id: "raio-guiado", name: "Raio Guiado", srdName: "Guiding Bolt", level: 1, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "1 rodada",
    components: "V, S", ritual: false, concentration: false,
    description: "Ataque mágico à distância. Acerto: 4d6 de dano radiante, e o próximo ataque contra o alvo antes do fim do seu próximo turno tem vantagem.",
    higherLevels: "+1d6 por nível de espaço acima do 1º.",
    classes: ["clerigo"],
  },
  {
    id: "repreensao-infernal", name: "Repreensão Infernal", srdName: "Hellish Rebuke", level: 1, school: "Evocação",
    castingTime: "1 reação, ao sofrer dano de uma criatura que você vê a até 18m", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Chamas infernais envolvem a criatura que causou dano a você. Ela faz TR de Destreza: 2d10 de dano de fogo na falha, metade no sucesso.",
    higherLevels: "+1d10 por nível de espaço acima do 1º.",
    classes: ["bruxo"],
  },

  // Ilusão
  {
    id: "disfarcar-se", name: "Disfarçar-se", srdName: "Disguise Self", level: 1, school: "Ilusão",
    castingTime: "1 ação", range: "Próprio", duration: "1 hora",
    components: "V, S", ritual: false, concentration: false,
    description: "Você muda a aparência, inclusive roupas, armadura e pertences: até 30cm mais alto ou mais baixo, mais magro ou mais gordo, mantendo o formato do corpo. Não resiste ao toque. Com uma ação, uma criatura pode fazer Inteligência (Investigação) contra a CD da magia para perceber o disfarce.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "escrita-ilusoria", name: "Escrita Ilusória", srdName: "Illusory Script", level: 1, school: "Ilusão",
    castingTime: "1 minuto", range: "Toque", duration: "10 dias",
    components: "S, M (tinta à base de chumbo de pelo menos 10 po, consumida pela magia)", ritual: true, concentration: false,
    description: "Você escreve num pergaminho ou papel e o imbui de ilusão. Para você e as criaturas que designar, o texto parece normal. Para os demais, parece escrita mágica ininteligível, ou outra mensagem em outra letra e num idioma que você conheça. Se a magia for dissipada, texto e ilusão somem. Visão verdadeira lê a mensagem oculta.",
    classes: ["bardo", "bruxo", "mago"],
  },
  {
    id: "imagem-silenciosa", name: "Imagem Silenciosa", srdName: "Silent Image", level: 1, school: "Ilusão",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pouco de lã)", ritual: false, concentration: true,
    description: "Cria a imagem de objeto, criatura ou fenômeno visível de até um cubo de 4,5m, só visual, sem som nem cheiro. Com uma ação, move a imagem no alcance com movimentos naturais. Interagir fisicamente revela a ilusão; com uma ação, Inteligência (Investigação) contra a CD também revela, e a imagem fica translúcida para quem percebeu.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "jato-de-cores", name: "Jato de Cores", srdName: "Color Spray", level: 1, school: "Ilusão",
    castingTime: "1 ação", range: "Próprio (cone de 4,5m)", duration: "1 rodada",
    components: "V, S, M (pitada de areia ou pó tingido de vermelho, amarelo e azul)", ritual: false, concentration: false,
    description: "Role 6d10: o total é quantos PV de criaturas a magia afeta num cone de 4,5m. Afeta da criatura com menos PV atuais para a com mais (ignora inconscientes e quem não enxerga); cada afetada fica cega até a magia acabar. Subtraia os PV de cada uma do total antes de passar à próxima; só é afetada quem tiver PV menores ou iguais ao que resta.",
    higherLevels: "+2d10 por nível de espaço acima do 1º.",
    classes: ["feiticeiro", "mago"],
  },

  // Necromancia
  {
    id: "infligir-ferimentos", name: "Infligir Ferimentos", srdName: "Inflict Wounds", level: 1, school: "Necromancia",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Ataque mágico corpo a corpo contra criatura ao alcance. Acerto: 3d10 de dano necrótico.",
    higherLevels: "+1d10 por nível de espaço acima do 1º.",
    classes: ["clerigo"],
  },
  {
    id: "vida-falsa", name: "Vida Falsa", srdName: "False Life", level: 1, school: "Necromancia",
    castingTime: "1 ação", range: "Próprio", duration: "1 hora",
    components: "V, S, M (pouco de álcool ou bebida destilada)", ritual: false, concentration: false,
    description: "Você ganha 1d4 + 4 PV temporários pela duração.",
    higherLevels: "+5 PV temporários por nível de espaço acima do 1º.",
    classes: ["feiticeiro", "mago"],
  },

  // Transmutação
  {
    id: "bagas-bondosas", name: "Bagas Bondosas", srdName: "Goodberry", level: 1, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (raminho de visco)", ritual: false, concentration: false,
    description: "Surgem até dez bagas mágicas. Com uma ação, uma criatura come uma: recupera 1 PV e fica alimentada por um dia. As bagas perdem o efeito 24 horas depois.",
    classes: ["druida", "ranger"],
  },
  {
    id: "criar-ou-destruir-agua", name: "Criar ou Destruir Água", srdName: "Create or Destroy Water", level: 1, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Instantâneo",
    components: "V, S, M (gota de água para criar ou alguns grãos de areia para destruir)", ritual: false, concentration: false,
    description: "Criar: até 10 galões (cerca de 38 litros) de água limpa num recipiente aberto, ou chuva num cubo de 9m que apaga chamas expostas. Destruir: até 10 galões de água num recipiente aberto, ou a neblina num cubo de 9m.",
    higherLevels: "+10 galões ou +1,5m no lado do cubo por nível de espaço acima do 1º.",
    classes: ["clerigo", "druida"],
  },
  {
    id: "passada-longa", name: "Passada Longa", srdName: "Longstrider", level: 1, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, S, M (pitada de terra)", ritual: false, concentration: false,
    description: "Toque numa criatura: o deslocamento dela aumenta 3m até a magia acabar.",
    higherLevels: "+1 alvo por nível de espaço acima do 1º.",
    classes: ["bardo", "druida", "ranger", "mago"],
  },
  {
    id: "purificar-comida-e-bebida", name: "Purificar Comida e Bebida", srdName: "Purify Food and Drink", level: 1, school: "Transmutação",
    castingTime: "1 ação", range: "3m", duration: "Instantâneo",
    components: "V, S", ritual: true, concentration: false,
    description: "Toda comida e bebida não mágica numa esfera de 1,5m de raio, centrada num ponto no alcance, fica livre de veneno e doença.",
    classes: ["clerigo", "druida", "paladino"],
  },
  {
    id: "queda-em-pluma", name: "Queda em Pluma", srdName: "Feather Fall", level: 1, school: "Transmutação",
    castingTime: "1 reação, quando você ou uma criatura a até 18m cai", range: "18m", duration: "1 minuto",
    components: "V, M (pequena pena ou penugem)", ritual: false, concentration: false,
    description: "Até cinco criaturas caindo no alcance descem a 18m por rodada. Quem pousar antes do fim não sofre dano de queda, cai de pé e sai da magia.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "recuo-expedito", name: "Recuo Expedito", srdName: "Expeditious Retreat", level: 1, school: "Transmutação",
    castingTime: "1 ação bônus", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Ao conjurar e com uma ação bônus em cada turno seguinte, você pode usar a ação Disparada.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "salto", name: "Salto", srdName: "Jump", level: 1, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "1 minuto",
    components: "V, S, M (a pata traseira de gafanhoto)", ritual: false, concentration: false,
    description: "Toque numa criatura: a distância de salto dela triplica até a magia acabar.",
    classes: ["druida", "ranger", "feiticeiro", "mago"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 2º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "auxilio", name: "Auxílio", srdName: "Aid", level: 2, school: "Abjuração",
    castingTime: "1 ação", range: "9m", duration: "8 horas",
    components: "V, S, M (tirinha de pano branco)", ritual: false, concentration: false,
    description: "Até três criaturas no alcance ganham +5 no máximo de PV e nos PV atuais pela duração.",
    higherLevels: "+5 PV por nível de espaço acima do 2º.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "laco-protetor", name: "Laço Protetor", srdName: "Warding Bond", level: 2, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, S, M (par de anéis de platina de pelo menos 50 po cada, usados por você e pelo alvo durante a magia)", ritual: false, concentration: false,
    description: "Cria um elo com uma criatura voluntária tocada. Enquanto ela estiver a até 18m de você, ganha +1 na CA e nos testes de resistência e resistência a todo dano, mas cada dano que sofrer você também sofre. Acaba se você cair a 0 PV, se vocês se separarem por mais de 18m ou se a magia for lançada de novo em um dos dois; você pode encerrá-la com uma ação.",
    classes: ["clerigo"],
  },
  {
    id: "passos-sem-pegadas", name: "Passos sem Pegadas", srdName: "Pass without Trace", level: 2, school: "Abjuração",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 hora",
    components: "V, S, M (cinzas de folha de visco queimada e raminho de abeto)", ritual: false, concentration: true,
    description: "Um véu de sombra e silêncio sai de você. Cada criatura escolhida a até 9m (incluindo você) ganha +10 em Destreza (Furtividade), não deixa rastros e só pode ser rastreada por meios mágicos.",
    classes: ["druida", "ranger"],
  },
  {
    id: "protecao-contra-veneno", name: "Proteção contra Veneno", srdName: "Protection from Poison", level: 2, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, S", ritual: false, concentration: false,
    description: "Toque numa criatura: se estiver envenenada, você neutraliza um veneno (um que você saiba que está presente ou um ao acaso). Pela duração, ela tem vantagem em TR contra ficar Envenenada e resistência a dano de veneno.",
    classes: ["clerigo", "druida", "paladino", "ranger"],
  },
  {
    id: "restauracao-menor", name: "Restauração Menor", srdName: "Lesser Restoration", level: 2, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Toque numa criatura e encerre uma doença ou uma condição: Cego, Surdo, Paralisado ou Envenenado.",
    classes: ["bardo", "clerigo", "druida", "paladino", "ranger"],
  },
  {
    id: "tranca-arcana", name: "Tranca Arcana", srdName: "Arcane Lock", level: 2, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Até ser dissipada",
    components: "V, S, M (pó de ouro de pelo menos 25 po, consumido pela magia)", ritual: false, concentration: false,
    description: "Uma porta, janela, portão, baú ou outra passagem fechada fica trancada. Você e as criaturas que designar abrem normalmente, e uma senha dita a até 1,5m suprime a magia por 1 minuto. Arrombar suprime a tranca por 10 minutos. A CD para quebrar o objeto ou abrir suas fechaduras aumenta em 10.",
    classes: ["mago"],
  },

  // Adivinhação
  {
    id: "augurio", name: "Augúrio", srdName: "Augury", level: 2, school: "Adivinhação",
    castingTime: "1 minuto", range: "Próprio", duration: "Instantâneo",
    components: "V, S, M (varetas, ossos ou peças marcadas de pelo menos 25 po)", ritual: true, concentration: false,
    description: "Você recebe de uma entidade de outro plano um presságio sobre uma ação que pretende fazer nos próximos 30 minutos: bom, ruim, bom e ruim, ou nada. Não leva em conta mudanças de circunstância. Cada conjuração extra antes de um descanso longo tem 25% cumulativos de dar uma resposta aleatória (o Mestre rola em segredo).",
    classes: ["clerigo"],
  },
  {
    id: "detectar-pensamentos", name: "Detectar Pensamentos", srdName: "Detect Thoughts", level: 2, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S, M (peça de cobre)", ritual: false, concentration: true,
    description: "Ao conjurar e com uma ação em cada turno, você foca numa criatura que vê a até 9m e lê seus pensamentos superficiais (Inteligência 3 ou menos, ou sem idioma, não é afetada). Com uma ação, troca de alvo ou sonda mais fundo: TR de Sabedoria; na falha, você vê raciocínio, emoções e o que pesa na mente dela; no sucesso, a magia acaba. Ela percebe a sondagem. Também pode procurar mentes a até 9m que não vê; a magia atravessa barreiras, exceto 60cm de rocha, 5cm de qualquer metal que não seja chumbo ou uma folha fina de chumbo.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "encontrar-armadilhas", name: "Encontrar Armadilhas", srdName: "Find Traps", level: 2, school: "Adivinhação",
    castingTime: "1 ação", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Você sente se há armadilha no alcance e na linha de visão: qualquer coisa feita de propósito para causar efeito súbito e nocivo, inclusive áreas de Alarme e glifos, mas não fraquezas naturais como piso podre. Não revela onde está cada uma, só a natureza geral do perigo.",
    classes: ["clerigo", "druida", "ranger"],
  },
  {
    id: "localizar-animais-ou-plantas", name: "Localizar Animais ou Plantas", srdName: "Locate Animals or Plants", level: 2, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Instantâneo",
    components: "V, S, M (pouco de pelo de cão de caça)", ritual: true, concentration: false,
    description: "Descreva ou nomeie um tipo específico de besta ou planta. Você descobre a direção e a distância até o exemplar mais próximo a até 7,5 km, se houver.",
    classes: ["bardo", "druida", "ranger"],
  },
  {
    id: "localizar-objeto", name: "Localizar Objeto", srdName: "Locate Object", level: 2, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S, M (galho bifurcado)", ritual: false, concentration: true,
    description: "Descreva ou nomeie um objeto que você conhece: sente a direção dele se estiver a até 300m, e para onde se move. Acha um objeto específico que já viu de perto (a até 9m) ou o mais próximo de um tipo (roupa, joia, móvel, ferramenta, arma). Qualquer camada de chumbo no caminho bloqueia.",
    classes: ["bardo", "clerigo", "druida", "paladino", "ranger", "mago"],
  },
  {
    id: "ver-o-invisivel", name: "Ver o Invisível", srdName: "See Invisibility", level: 2, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "1 hora",
    components: "V, S, M (pitada de talco e pouco de prata em pó)", ritual: false, concentration: false,
    description: "Você vê criaturas e objetos invisíveis como se fossem visíveis e enxerga o Plano Etéreo, onde criaturas e objetos parecem fantasmagóricos e translúcidos.",
    classes: ["bardo", "feiticeiro", "mago"],
  },

  // Conjuração
  {
    id: "encontrar-corcel", name: "Encontrar Corcel", srdName: "Find Steed", level: 2, school: "Conjuração",
    castingTime: "10 minutos", range: "9m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Invoca um espírito em forma de corcel inteligente e leal (cavalo de guerra, pônei, camelo, alce ou mastim; o Mestre pode permitir outros), do tipo celestial, fada ou corruptor, com Inteligência mínima 6 e um idioma que você fala. Serve de montaria dentro e fora de combate; montado nele, magias que miram só você podem mirá-lo também. Com uma ação, você o dispensa; a 0 PV ele some, e lançar a magia de novo traz o mesmo corcel com PV cheios. A até 1,5 km, você se comunica com ele por telepatia. Só um corcel por vez.",
    classes: ["paladino"],
  },
  {
    id: "esfera-flamejante", name: "Esfera Flamejante", srdName: "Flaming Sphere", level: 2, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pouco de sebo, pitada de enxofre e pitada de ferro em pó)", ritual: false, concentration: true,
    description: "Uma esfera de fogo de 1,5m de diâmetro surge num espaço vazio no alcance. Quem terminar o turno a até 1,5m dela faz TR de Destreza: 2d6 de dano de fogo na falha, metade no sucesso. Com uma ação bônus, você a move até 9m; se colidir com uma criatura, ela faz o TR e a esfera para. Passa por barreiras de até 1,5m de altura e salta fossos de até 3m. Incendeia objetos inflamáveis soltos e emite luz plena em 6m e penumbra por mais 6m.",
    higherLevels: "+1d6 por nível de espaço acima do 2º.",
    classes: ["druida", "mago"],
  },
  {
    id: "passo-nebuloso", name: "Passo Nebuloso", srdName: "Misty Step", level: 2, school: "Conjuração",
    castingTime: "1 ação bônus", range: "Próprio", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Envolto em névoa prateada, você se teletransporta até 9m para um espaço livre que veja.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "teia", name: "Teia", srdName: "Web", level: 2, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 hora",
    components: "V, S, M (pedaço de teia de aranha)", ritual: false, concentration: true,
    description: "Teias grossas enchem um cubo de 6m: terreno difícil e área levemente obscurecida. Precisam estar ancoradas entre duas superfícies ou forradas sobre chão, parede ou teto, senão desabam no início do seu próximo turno. Quem começar o turno nas teias ou entrar nelas faz TR de Destreza ou fica Restringido enquanto estiver lá; com uma ação, um teste de Força contra a CD liberta. Cada cubo de 1,5m de teia exposto ao fogo queima em 1 rodada e causa 2d4 de dano de fogo a quem começar o turno nele.",
    classes: ["feiticeiro", "mago"],
  },

  // Encantamento
  {
    id: "acalmar-emocoes", name: "Acalmar Emoções", srdName: "Calm Emotions", level: 2, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Cada humanoide numa esfera de 6m de raio faz TR de Carisma (pode falhar de propósito). Na falha, escolha: suprimir efeitos que o deixem Enfeitiçado ou Amedrontado (voltam quando a magia acaba, se ainda durarem) ou torná-lo indiferente a criaturas que ele hostiliza. A indiferença acaba se ele for atacado, ferido por magia ou vir um aliado ferido.",
    classes: ["bardo", "clerigo"],
  },
  {
    id: "fascinar", name: "Fascinar", srdName: "Enthrall", level: 2, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "1 minuto",
    components: "V, S", ritual: false, concentration: false,
    description: "Criaturas que você escolhe, vê e que ouvem você fazem TR de Sabedoria (quem não pode ser enfeitiçado passa; quem está lutando com você ou seus aliados tem vantagem). Na falha, têm desvantagem em Sabedoria (Percepção) para notar qualquer criatura além de você até a magia acabar ou deixarem de ouvir você. Termina se você ficar Incapacitado ou não puder falar.",
    classes: ["bardo", "bruxo"],
  },
  {
    id: "imobilizar-pessoa", name: "Imobilizar Pessoa", srdName: "Hold Person", level: 2, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pedacinho reto de ferro)", ritual: false, concentration: true,
    description: "Um humanoide que você vê faz TR de Sabedoria ou fica Paralisado. Repete o TR no fim de cada turno dele; sucesso encerra.",
    higherLevels: "+1 humanoide por nível de espaço acima do 2º; os alvos devem estar a até 9m uns dos outros.",
    classes: ["bardo", "clerigo", "druida", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "mensageiro-animal", name: "Mensageiro Animal", srdName: "Animal Messenger", level: 2, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "24 horas",
    components: "V, S, M (pedaço de comida)", ritual: true, concentration: false,
    description: "Uma besta Miúda que você vê leva uma mensagem de até 25 palavras a um lugar que você já visitou, para um destinatário descrito em termos gerais. Viaja cerca de 75 km por 24 horas voando ou 37,5 km por terra e repete a mensagem com a sua voz. Se não chegar antes do fim, a mensagem se perde e o animal volta.",
    higherLevels: "Duração +48 horas por nível de espaço acima do 2º.",
    classes: ["bardo", "druida", "ranger"],
  },
  {
    id: "sugestao", name: "Sugestão", srdName: "Suggestion", level: 2, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 8 horas",
    components: "V, M (língua de cobra e pedaço de favo de mel ou gota de óleo doce)", ritual: false, concentration: true,
    description: "Sugira um curso de ação razoável (uma ou duas frases) a uma criatura que você vê e que ouve e entende você; quem não pode ser enfeitiçado é imune, e pedir algo obviamente nocivo encerra a magia. TR de Sabedoria; na falha, ela segue a sugestão pela duração ou até concluí-la. Pode ser condicionada a um gatilho. Acaba se você ou aliados a ferirem.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "zona-da-verdade", name: "Zona da Verdade", srdName: "Zone of Truth", level: 2, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "10 minutos",
    components: "V, S", ritual: false, concentration: false,
    description: "Cria uma esfera de 4,5m de raio contra mentiras. Quem entrar nela pela primeira vez no turno ou começar o turno lá faz TR de Carisma; na falha, não consegue mentir de propósito enquanto estiver na área. Você sabe quem passou ou falhou. Afetados sabem da magia e podem evitar perguntas ou responder de forma evasiva sem mentir.",
    classes: ["bardo", "clerigo", "paladino"],
  },

  // Evocação
  {
    id: "arma-espiritual", name: "Arma Espiritual", srdName: "Spiritual Weapon", level: 2, school: "Evocação",
    castingTime: "1 ação bônus", range: "18m", duration: "1 minuto",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma arma espectral flutuante surge no alcance. Ao conjurar, faça ataque mágico corpo a corpo contra criatura a até 1,5m dela: 1d8 + seu modificador de conjuração de dano de força. Com uma ação bônus em cada turno, move a arma até 6m e repete o ataque.",
    higherLevels: "+1d8 a cada dois níveis de espaço acima do 2º.",
    classes: ["clerigo"],
  },
  {
    id: "chama-continua", name: "Chama Contínua", srdName: "Continual Flame", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "Toque", duration: "Até ser dissipada",
    components: "V, S, M (pó de rubi de 50 po, consumido pela magia)", ritual: false, concentration: false,
    description: "Uma chama com o brilho de uma tocha surge de um objeto tocado. Não esquenta nem consome oxigênio. Pode ser coberta ou escondida, mas não abafada nem apagada.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "escuridao", name: "Escuridão", srdName: "Darkness", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 10 minutos",
    components: "V, M (pelo de morcego e gota de piche ou pedaço de carvão)", ritual: false, concentration: true,
    description: "Escuridão mágica preenche uma esfera de 4,5m de raio e contorna cantos. Visão no escuro não a atravessa e luz não mágica não a ilumina. Lançada num objeto que você segura ou que ninguém carrega, emana dele e o acompanha; cobrir o objeto por inteiro bloqueia a escuridão. Dissipa luz de magia de 2º nível ou menor na área.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "flecha-acida", name: "Flecha Ácida", srdName: "Acid Arrow", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "27m", duration: "Instantâneo",
    components: "V, S, M (estômago de víbora e folha de ruibarbo moída)", ritual: false, concentration: false,
    description: "Ataque mágico à distância. Acerto: 4d4 de dano de ácido na hora e 2d4 de ácido no fim do próximo turno do alvo. Erro: metade do dano inicial e nada depois.",
    higherLevels: "Dano inicial e posterior +1d4 por nível de espaço acima do 2º.",
    classes: ["mago"],
  },
  {
    id: "golpe-marcante", name: "Golpe Marcante", srdName: "Branding Smite", level: 2, school: "Evocação",
    castingTime: "1 ação bônus", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V", ritual: false, concentration: true,
    description: "O próximo acerto com ataque de arma antes do fim causa +2d6 de dano radiante. Se o alvo estiver invisível, fica visível; ele emite penumbra em raio de 1,5m e não pode ficar invisível até a magia acabar.",
    higherLevels: "Dano extra +1d6 por nível de espaço acima do 2º.",
    classes: ["paladino"],
  },
  {
    id: "lamina-flamejante", name: "Lâmina Flamejante", srdName: "Flame Blade", level: 2, school: "Evocação",
    castingTime: "1 ação bônus", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S, M (folha de sumagre)", ritual: false, concentration: true,
    description: "Uma lâmina de fogo do tamanho de uma cimitarra surge na sua mão livre (se soltar, some; volta com ação bônus). Com uma ação, ataque mágico corpo a corpo: 3d6 de dano de fogo. Emite luz plena em 3m e penumbra por mais 3m.",
    higherLevels: "+1d6 a cada dois níveis de espaço acima do 2º.",
    classes: ["druida"],
  },
  {
    id: "prece-de-cura", name: "Prece de Cura", srdName: "Prayer of Healing", level: 2, school: "Evocação",
    castingTime: "10 minutos", range: "9m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Até seis criaturas que você vê no alcance recuperam 2d8 + seu modificador de conjuração em PV cada. Não afeta mortos-vivos nem constructos.",
    higherLevels: "+1d8 por nível de espaço acima do 2º.",
    classes: ["clerigo"],
  },
  {
    id: "quebrar", name: "Quebrar", srdName: "Shatter", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S, M (lasca de mica)", ritual: false, concentration: false,
    description: "Um estrondo doloroso explode numa esfera de 3m de raio. TR de Constituição: 3d8 de dano trovejante na falha, metade no sucesso; criaturas de pedra, cristal ou metal têm desvantagem. Objetos não mágicos soltos na área também sofrem o dano.",
    higherLevels: "+1d8 por nível de espaço acima do 2º.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "raio-ardente", name: "Raio Ardente", srdName: "Scorching Ray", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Três raios de fogo, num alvo ou em vários: um ataque mágico à distância para cada. Acerto: 2d6 de dano de fogo.",
    higherLevels: "+1 raio por nível de espaço acima do 2º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "raio-da-lua", name: "Raio da Lua", srdName: "Moonbeam", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (algumas sementes de qualquer planta lunar e pedaço de feldspato opalescente)", ritual: false, concentration: true,
    description: "Um feixe de luz pálida forma um cilindro de 1,5m de raio e 12m de altura com penumbra. Quem entrar nele pela primeira vez no turno ou começar o turno lá faz TR de Constituição: 2d10 de dano radiante na falha, metade no sucesso. Metamorfos têm desvantagem e, se falharem, voltam à forma original. Com uma ação, você move o feixe até 18m.",
    higherLevels: "+1d10 por nível de espaço acima do 2º.",
    classes: ["druida"],
  },
  {
    id: "rajada-de-vento", name: "Rajada de Vento", srdName: "Gust of Wind", level: 2, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (linha de 18m)", duration: "Concentração, até 1 minuto",
    components: "V, S, M (semente de leguminosa)", ritual: false, concentration: true,
    description: "Uma linha de vento forte de 18m por 3m sai de você. Quem começar o turno na linha faz TR de Força ou é empurrado 4,5m para longe de você ao longo da linha. Avançar contra o vento custa o dobro de movimento. Dispersa gases, apaga velas e tochas, e chamas protegidas (lanternas) têm 50% de chance de apagar. Com uma ação bônus, muda a direção da linha.",
    classes: ["druida", "feiticeiro", "mago"],
  },

  // Ilusão
  {
    id: "aura-magica-do-arcanista", name: "Aura Mágica do Arcanista", srdName: "Arcanist's Magic Aura", level: 2, school: "Ilusão",
    castingTime: "1 ação", range: "Toque", duration: "24 horas",
    components: "V, S, M (pequeno quadrado de seda)", ritual: false, concentration: false,
    description: "Uma ilusão numa criatura voluntária ou objeto que ninguém carrega engana magias de adivinhação. Aura falsa: o objeto parece mágico, não mágico ou de outra escola de magia. Máscara: o alvo é detectado como outro tipo de criatura ou outra tendência. Lançada no mesmo alvo todos os dias por 30 dias, passa a durar até ser dissipada.",
    classes: ["mago"],
  },
  {
    id: "boca-magica", name: "Boca Mágica", srdName: "Magic Mouth", level: 2, school: "Ilusão",
    castingTime: "1 minuto", range: "9m", duration: "Até ser dissipada",
    components: "V, S, M (pedacinho de favo de mel e pó de jade de pelo menos 10 po, consumidos pela magia)", ritual: true, concentration: false,
    description: "Você grava num objeto que ninguém carrega uma mensagem de até 25 palavras (falada em até 10 minutos) e define o gatilho, que deve ser visual ou sonoro e ocorrer a até 9m do objeto. Quando acontece, uma boca mágica surge no objeto e repete a mensagem com a sua voz. Pode acabar após falar uma vez ou repetir sempre que o gatilho ocorrer.",
    classes: ["bardo", "mago"],
  },
  {
    id: "borrao", name: "Borrão", srdName: "Blur", level: 2, school: "Ilusão",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V", ritual: false, concentration: true,
    description: "Seu corpo fica borrado e oscilante: ataques contra você têm desvantagem. Quem não depende da visão (percepção às cegas) ou enxerga através de ilusões (visão verdadeira) ignora o efeito.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "imagem-espelhada", name: "Imagem Espelhada", srdName: "Mirror Image", level: 2, school: "Ilusão",
    castingTime: "1 ação", range: "Próprio", duration: "1 minuto",
    components: "V, S", ritual: false, concentration: false,
    description: "Três duplicatas ilusórias suas imitam seus movimentos. Quando você é alvo de um ataque, role d20 para ver se ele mira uma duplicata: 6+ com três, 8+ com duas, 11+ com uma. A duplicata tem CA 10 + seu modificador de Destreza e some ao ser atingida. Quem não enxerga ou tem percepção às cegas ou visão verdadeira não é enganado.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "invisibilidade", name: "Invisibilidade", srdName: "Invisibility", level: 2, school: "Ilusão",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S, M (cílio envolto em goma-arábica)", ritual: false, concentration: true,
    description: "A criatura tocada fica Invisível, com tudo o que veste e carrega. Acaba para ela se atacar ou lançar uma magia.",
    higherLevels: "+1 alvo por nível de espaço acima do 2º.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "silencio", name: "Silêncio", srdName: "Silence", level: 2, school: "Ilusão",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: true, concentration: true,
    description: "Numa esfera de 6m de raio nenhum som é criado nem passa. Quem estiver todo dentro fica Surdo e imune a dano trovejante, e é impossível lançar magia com componente verbal ali.",
    classes: ["bardo", "clerigo", "ranger"],
  },

  // Necromancia
  {
    id: "cegueira-surdez", name: "Cegueira/Surdez", srdName: "Blindness/Deafness", level: 2, school: "Necromancia",
    castingTime: "1 ação", range: "9m", duration: "1 minuto",
    components: "V", ritual: false, concentration: false,
    description: "Uma criatura que você vê faz TR de Constituição ou fica Cega ou Surda (você escolhe). Repete o TR no fim de cada turno dela; sucesso encerra.",
    higherLevels: "+1 alvo por nível de espaço acima do 2º.",
    classes: ["bardo", "clerigo", "feiticeiro", "mago"],
  },
  {
    id: "descanso-tranquilo", name: "Descanso Tranquilo", srdName: "Gentle Repose", level: 2, school: "Necromancia",
    castingTime: "1 ação", range: "Toque", duration: "10 dias",
    components: "V, S, M (pitada de sal e peça de cobre sobre cada olho do cadáver, que devem ficar ali durante a magia)", ritual: true, concentration: false,
    description: "Toque num cadáver ou outros restos: ficam protegidos da decomposição e não podem virar mortos-vivos. Os dias sob esta magia não contam no prazo de magias que trazem os mortos de volta, como Reviver os Mortos.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "raio-enfraquecedor", name: "Raio Enfraquecedor", srdName: "Ray of Enfeeblement", level: 2, school: "Necromancia",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Ataque mágico à distância. Acerto: o alvo causa só metade do dano com ataques de arma que usam Força. No fim de cada turno dele, TR de Constituição; sucesso encerra.",
    classes: ["bruxo", "mago"],
  },

  // Transmutação
  {
    id: "alterar-se", name: "Alterar-se", srdName: "Alter Self", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Escolha uma forma (pode trocar por outra com uma ação). Adaptação aquática: respira debaixo d'água e ganha deslocamento de natação igual ao de caminhada. Mudar aparência: altura, peso, rosto, voz, cabelo e marcas, sem mudar de tamanho nem de formato básico. Armas naturais: garras, presas ou chifres; ataques desarmados causam 1d6 de dano (contundente, perfurante ou cortante), com proficiência, são mágicos e têm +1 no ataque e no dano.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "aprimorar-habilidade", name: "Aprimorar Habilidade", srdName: "Enhance Ability", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S, M (pelo ou pena de besta)", ritual: false, concentration: true,
    description: "Toque numa criatura e escolha: Vigor do urso (vantagem em testes de Constituição e 2d6 PV temporários); Força do touro (vantagem em testes de Força e capacidade de carga dobrada); Graça do gato (vantagem em testes de Destreza e nenhum dano de quedas de até 6m se não estiver Incapacitado); Esplendor da águia (vantagem em testes de Carisma); Astúcia da raposa (vantagem em testes de Inteligência); Sabedoria da coruja (vantagem em testes de Sabedoria).",
    higherLevels: "+1 alvo por nível de espaço acima do 2º.",
    classes: ["bardo", "clerigo", "druida", "feiticeiro"],
  },
  {
    id: "arma-magica", name: "Arma Mágica", srdName: "Magic Weapon", level: 2, school: "Transmutação",
    castingTime: "1 ação bônus", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Toque numa arma não mágica: até o fim, ela se torna mágica e dá +1 nas jogadas de ataque e de dano.",
    higherLevels: "Bônus +2 com espaço de 4º nível ou maior; +3 com espaço de 6º nível ou maior.",
    classes: ["paladino", "mago"],
  },
  {
    id: "arrombar", name: "Arrombar", srdName: "Knock", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Um objeto que você vê (porta, caixa, baú, algemas, cadeado) trancado por meio comum, emperrado ou barrado se abre; se tiver várias trancas, só uma se abre. Se estiver sob Tranca Arcana, ela fica suprimida por 10 minutos. Ao conjurar, uma batida alta é ouvida a até 90m.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "aumentar-reduzir", name: "Aumentar/Reduzir", srdName: "Enlarge/Reduce", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pitada de ferro em pó)", ritual: false, concentration: true,
    description: "Uma criatura ou objeto não carregado muda de tamanho; alvo relutante faz TR de Constituição e anula no sucesso. Aumentar: dobra as dimensões (peso ×8), sobe uma categoria de tamanho, vantagem em testes e TR de Força, armas causam +1d4 de dano. Reduzir: metade das dimensões (peso ÷8), desce uma categoria, desvantagem em testes e TR de Força, armas causam −1d4 (mínimo 1).",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "crescer-espinhos", name: "Crescer Espinhos", srdName: "Spike Growth", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "45m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (sete espinhos, ou sete gravetos de ponta afiada)", ritual: false, concentration: true,
    description: "O chão num raio de 6m em torno de um ponto no alcance se enche de espinhos duros e vira terreno difícil. Quem se mover para dentro ou dentro da área sofre 2d4 de dano perfurante a cada 1,5m percorrido. A área parece natural: quem não a viu ser criada precisa de um teste de Sabedoria (Percepção) contra a CD da magia para notar o perigo antes de entrar.",
    classes: ["druida", "ranger"],
  },
  {
    id: "esquentar-metal", name: "Esquentar Metal", srdName: "Heat Metal", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pedaço de ferro e chama)", ritual: false, concentration: true,
    description: "Um objeto de metal manufaturado que você vê (arma, armadura média ou pesada) fica em brasa. Quem estiver em contato sofre 2d8 de dano de fogo ao conjurar e, com ação bônus, nos turnos seguintes. Quem segura ou veste o objeto faz TR de Constituição ou o larga, se puder; se não largar, tem desvantagem em ataques e testes de atributo até o início do seu próximo turno.",
    higherLevels: "+1d8 por nível de espaço acima do 2º.",
    classes: ["bardo", "druida"],
  },
  {
    id: "levitar", name: "Levitar", srdName: "Levitate", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pequeno laço de couro ou fio de ouro dobrado em forma de taça com cabo longo)", ritual: false, concentration: true,
    description: "Uma criatura ou objeto de até 500 libras (250 kg) sobe até 6m e fica suspenso; criatura relutante que passar num TR de Constituição não é afetada. O alvo só se move puxando ou empurrando superfícies, como se escalasse. No seu turno, você muda a altitude até 6m. Ao fim, o alvo desce suavemente.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "patas-de-aranha", name: "Patas de Aranha", srdName: "Spider Climb", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S, M (gota de betume e aranha)", ritual: false, concentration: true,
    description: "Uma criatura voluntária tocada anda por paredes e de cabeça para baixo no teto com as mãos livres e ganha deslocamento de escalada igual ao de caminhada.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "pele-de-casca", name: "Pele de Casca", srdName: "Barkskin", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S, M (punhado de casca de carvalho)", ritual: false, concentration: true,
    description: "Toque numa criatura voluntária: a pele fica áspera como casca de árvore e a CA dela não pode ser menor que 16, seja qual for a armadura.",
    classes: ["druida", "ranger"],
  },
  {
    id: "truque-da-corda", name: "Truque da Corda", srdName: "Rope Trick", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, S, M (extrato de milho em pó e laço torcido de pergaminho)", ritual: false, concentration: false,
    description: "Toque numa corda de até 18m: ela se ergue na vertical e, no topo, abre uma entrada invisível para um espaço extradimensional que cabe até oito criaturas Médias ou menores. A corda pode ser puxada para dentro. Ataques e magias não atravessam a entrada, mas quem está dentro vê o exterior por uma janela de 90cm por 1,5m. Tudo cai para fora quando a magia acaba.",
    classes: ["mago"],
  },
  {
    id: "visao-no-escuro", name: "Visão no Escuro", srdName: "Darkvision", level: 2, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "8 horas",
    components: "V, S, M (pitada de cenoura seca ou ágata)", ritual: false, concentration: false,
    description: "Toque numa criatura voluntária: ela ganha visão no escuro de 18m.",
    classes: ["druida", "ranger", "feiticeiro", "mago"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 3º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "contramagica", name: "Contramágica", srdName: "Counterspell", level: 3, school: "Abjuração",
    castingTime: "1 reação, ao ver uma criatura a até 18m lançando uma magia", range: "18m", duration: "Instantâneo",
    components: "S", ritual: false, concentration: false,
    description: "Interrompe uma criatura que está lançando magia. Se for de 3º nível ou menor, falha. Se for de 4º ou maior, faça um teste com seu atributo de conjuração, CD 10 + nível da magia; no sucesso, ela falha.",
    higherLevels: "Anula sem teste magias de nível igual ou menor ao do espaço usado.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "circulo-magico", name: "Círculo Mágico", srdName: "Magic Circle", level: 3, school: "Abjuração",
    castingTime: "1 minuto", range: "3m", duration: "1 hora",
    components: "V, S, M (água benta, ou prata e ferro em pó, valendo ao menos 100 po; consumidos ao conjurar)", ritual: false, concentration: false,
    description: "Um cilindro de 3m de raio e 6m de altura contra celestiais, elementais, fadas, corruptores e/ou mortos-vivos (você escolhe). Eles não entram por meios não mágicos (teletransporte exige TR de Carisma), têm desvantagem nos ataques contra quem está dentro e não enfeitiçam, amedrontam nem possuem quem está dentro. Pode ser invertido para prender uma criatura desses tipos lá dentro.",
    higherLevels: "Duração +1 hora por nível de espaço acima do 3º.",
    classes: ["clerigo", "paladino", "bruxo", "mago"],
  },
  {
    id: "dissipar-magia", name: "Dissipar Magia", srdName: "Dispel Magic", level: 3, school: "Abjuração",
    castingTime: "1 ação", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Escolha uma criatura, objeto ou efeito mágico: toda magia de 3º nível ou menor nele acaba. Para cada magia de 4º ou maior, teste com seu atributo de conjuração, CD 10 + nível da magia; no sucesso, ela acaba.",
    higherLevels: "Encerra sem teste magias de nível igual ou menor ao do espaço usado.",
    classes: ["bardo", "clerigo", "druida", "paladino", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "farol-de-esperanca", name: "Farol de Esperança", srdName: "Beacon of Hope", level: 3, school: "Abjuração",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Qualquer número de criaturas no alcance tem vantagem em TR de Sabedoria e testes de resistência contra a morte, e recupera o máximo possível de PV em qualquer cura.",
    classes: ["clerigo"],
  },
  {
    id: "glifo-de-protecao", name: "Glifo de Proteção", srdName: "Glyph of Warding", level: 3, school: "Abjuração",
    castingTime: "1 hora", range: "Toque", duration: "Até ser dissipada ou ativada",
    components: "V, S, M (incenso e pó de diamante de pelo menos 200 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Inscreve um glifo quase invisível numa superfície (até 3m de diâmetro) ou dentro de um objeto que se fecha; achá-lo exige Inteligência (Investigação) contra a CD da magia. Se o objeto for movido mais de 3m, a magia acaba. Você define o gatilho e quem não o dispara. Runas explosivas: esfera de 6m de raio, TR de Destreza, 5d8 de dano de ácido, frio, fogo, elétrico ou trovejante (escolhido ao criar), metade no sucesso. Glifo de magia: guarda uma magia preparada de 3º nível ou menor, que é lançada contra quem disparou o glifo.",
    higherLevels: "Runas explosivas +1d8 por nível acima do 3º; o glifo de magia guarda magias até o nível do espaço usado.",
    classes: ["bardo", "clerigo", "mago"],
  },
  {
    id: "indetectavel", name: "Indetectável", srdName: "Nondetection", level: 3, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "8 horas",
    components: "V, S, M (pitada de pó de diamante de 25 po espalhada sobre o alvo, consumida pela magia)", ritual: false, concentration: false,
    description: "Esconde de magia de adivinhação uma criatura voluntária, um lugar ou um objeto de até 3m em qualquer dimensão. O alvo não pode ser alvo de adivinhação nem visto por sensores mágicos de vidência.",
    classes: ["bardo", "ranger", "mago"],
  },
  {
    id: "protecao-contra-energia", name: "Proteção contra Energia", srdName: "Protection from Energy", level: 3, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Toque numa criatura voluntária: ela resiste a um tipo de dano que você escolher entre ácido, elétrico, fogo, frio e trovejante.",
    classes: ["clerigo", "druida", "ranger", "feiticeiro", "mago"],
  },
  {
    id: "remover-maldicao", name: "Remover Maldição", srdName: "Remove Curse", level: 3, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Ao seu toque, terminam todas as maldições que afetam uma criatura ou objeto. Num item mágico amaldiçoado, a maldição continua, mas a sintonia do dono se rompe e ele pode se livrar do item.",
    classes: ["clerigo", "paladino", "bruxo", "mago"],
  },

  // Adivinhação
  {
    id: "clarividencia", name: "Clarividência", srdName: "Clairvoyance", level: 3, school: "Adivinhação",
    castingTime: "10 minutos", range: "1,5 km", duration: "Concentração, até 10 minutos",
    components: "V, S, M (foco de pelo menos 100 po: chifre cravejado para ouvir ou olho de vidro para ver)", ritual: false, concentration: true,
    description: "Cria um sensor invisível num lugar conhecido ou óbvio dentro de 1,5 km. Escolha ver ou ouvir através dele (troca com uma ação). Quem vê o invisível enxerga o sensor como um orbe do tamanho de um punho.",
    classes: ["bardo", "clerigo", "feiticeiro", "mago"],
  },
  {
    id: "idiomas", name: "Idiomas", srdName: "Tongues", level: 3, school: "Adivinhação",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, M (pequeno modelo de argila de zigurate)", ritual: false, concentration: false,
    description: "A criatura tocada entende qualquer idioma falado que ouvir, e quem conhece ao menos um idioma e a ouve entende o que ela diz.",
    classes: ["bardo", "clerigo", "feiticeiro", "bruxo", "mago"],
  },

  // Conjuração
  {
    id: "chamar-relampagos", name: "Chamar Relâmpagos", srdName: "Call Lightning", level: 3, school: "Conjuração",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma nuvem de tempestade (cilindro de 3m de altura e 18m de raio) surge 30m acima de você. Ao conjurar e com uma ação a cada turno, um raio cai num ponto que você vê: quem estiver a até 1,5m faz TR de Destreza, 3d10 de dano elétrico na falha, metade no sucesso. Sob tempestade natural, o dano aumenta 1d10.",
    higherLevels: "+1d10 por nível de espaço acima do 3º.",
    classes: ["druida"],
  },
  {
    id: "conjurar-animais", name: "Conjurar Animais", srdName: "Conjure Animals", level: 3, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Invoca espíritos feéricos em forma de bestas: uma de ND 2 ou menor, duas de ND 1 ou menor, quatro de ND 1/2 ou menor, ou oito de ND 1/4 ou menor. São amistosos, agem em grupo com iniciativa própria e obedecem comandos verbais (sem custar ação); sem ordens, só se defendem. Somem a 0 PV ou quando a magia acaba.",
    higherLevels: "O dobro de criaturas com espaço de 5º nível, o triplo com 7º e o quádruplo com 9º.",
    classes: ["druida", "ranger"],
  },
  {
    id: "criar-comida-e-agua", name: "Criar Comida e Água", srdName: "Create Food and Water", level: 3, school: "Conjuração",
    castingTime: "1 ação", range: "9m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Cria 45 libras (cerca de 22,5 kg) de comida e 30 galões (cerca de 114 litros) de água no chão ou em recipientes, o bastante para quinze humanoides ou cinco montarias por 24 horas. A comida é sem graça mas nutritiva e estraga após 24 horas; a água é limpa e não estraga.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "espiritos-guardioes", name: "Espíritos Guardiões", srdName: "Spirit Guardians", level: 3, school: "Conjuração",
    castingTime: "1 ação", range: "Próprio (raio de 4,5m)", duration: "Concentração, até 10 minutos",
    components: "V, S, M (símbolo sagrado)", ritual: false, concentration: true,
    description: "Espíritos rodeiam você a até 4,5m. Criaturas que você não designar têm o deslocamento reduzido à metade na área e, ao entrar nela pela primeira vez no turno ou começar o turno lá, fazem TR de Sabedoria: 3d8 de dano radiante (se você for bom ou neutro) ou necrótico (se for mau) na falha, metade no sucesso.",
    higherLevels: "+1d8 por nível de espaço acima do 3º.",
    classes: ["clerigo"],
  },
  {
    id: "nuvem-fetida", name: "Nuvem Fétida", srdName: "Stinking Cloud", level: 3, school: "Conjuração",
    castingTime: "1 ação", range: "27m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (ovo podre ou algumas folhas de repolho-gambá)", ritual: false, concentration: true,
    description: "Uma esfera de 6m de raio de gás amarelo e nauseante, que contorna cantos e deixa a área com escuridão densa de visão (muito obscurecida). Quem começar o turno totalmente dentro faz TR de Constituição; na falha, gasta a ação do turno com ânsia. Quem não respira ou é imune a veneno passa automaticamente. Vento moderado dispersa em 4 rodadas; vento forte, em 1.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "tempestade-de-granizo", name: "Tempestade de Granizo", srdName: "Sleet Storm", level: 3, school: "Conjuração",
    castingTime: "1 ação", range: "45m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pitada de poeira e algumas gotas de água)", ritual: false, concentration: true,
    description: "Chuva gelada e granizo num cilindro de 12m de raio e 6m de altura: área muito obscurecida, chamas expostas se apagam e o chão vira gelo escorregadio (terreno difícil). Quem entrar ou começar o turno lá faz TR de Destreza ou fica Caído. Quem estiver concentrado na área faz TR de Constituição contra a CD ou perde a concentração.",
    classes: ["druida", "feiticeiro", "mago"],
  },

  // Evocação
  {
    id: "bola-de-fogo", name: "Bola de Fogo", srdName: "Fireball", level: 3, school: "Evocação",
    castingTime: "1 ação", range: "45m", duration: "Instantâneo",
    components: "V, S, M (bolinha de guano de morcego e enxofre)", ritual: false, concentration: false,
    description: "Uma explosão de chamas numa esfera de 6m de raio em um ponto no alcance. TR de Destreza: 8d6 de dano de fogo na falha, metade no sucesso. O fogo contorna cantos e incendeia objetos inflamáveis que ninguém carrega.",
    higherLevels: "+1d6 por nível de espaço acima do 3º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "cabana", name: "Cabana", srdName: "Tiny Hut", level: 3, school: "Evocação",
    castingTime: "1 minuto", range: "Próprio (hemisfério de 3m de raio)", duration: "8 horas",
    components: "V, S, M (pequena conta de cristal)", ritual: true, concentration: false,
    description: "Um domo de força imóvel de 3m de raio surge em volta de você; a magia acaba se você sair dele. Cabem você e mais nove criaturas Médias ou menores (falha se houver criatura maior ou mais de nove). Quem estava dentro ao conjurar entra e sai livremente; os demais não passam, nem magias. Dentro o clima é seco e agradável, e você escolhe luz fraca ou escuro. É opaco por fora e transparente por dentro.",
    classes: ["bardo", "mago"],
  },
  {
    id: "enviar-mensagem", name: "Enviar Mensagem", srdName: "Sending", level: 3, school: "Evocação",
    castingTime: "1 ação", range: "Ilimitado", duration: "1 rodada",
    components: "V, S, M (pedaço curto de fio fino de cobre)", ritual: false, concentration: false,
    description: "Envia uma mensagem de até 25 palavras a uma criatura que você conhece, a qualquer distância. Ela ouve na mente, reconhece você e pode responder na hora. Em outro plano, há 5% de chance de a mensagem não chegar.",
    classes: ["bardo", "clerigo", "mago"],
  },
  {
    id: "luz-do-dia", name: "Luz do Dia", srdName: "Daylight", level: 3, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "1 hora",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma esfera de luz plena de 18m de raio, com penumbra por mais 18m. Num objeto que você segura ou que ninguém carrega, a luz o acompanha; cobri-lo bloqueia a luz. Dissipa escuridão de magia de 3º nível ou menor na área.",
    classes: ["clerigo", "druida", "paladino", "ranger", "feiticeiro"],
  },
  {
    id: "muralha-de-vento", name: "Muralha de Vento", srdName: "Wind Wall", level: 3, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (leque minúsculo e pena de origem exótica)", ritual: false, concentration: true,
    description: "Uma muralha de vento forte de até 15m de comprimento, 4,5m de altura e 30cm de espessura, em qualquer formato contínuo. Ao surgir, quem está na área faz TR de Força: 3d8 de dano contundente na falha, metade no sucesso. Afasta neblina e gases; criaturas e objetos voadores Pequenos ou menores não passam. Flechas, virotes e projéteis comuns contra alvos atrás dela erram automaticamente (pedras de gigantes e de máquinas de cerco não). Criaturas em forma gasosa não atravessam.",
    classes: ["druida", "ranger"],
  },
  {
    id: "palavra-de-cura-em-massa", name: "Palavra de Cura em Massa", srdName: "Mass Healing Word", level: 3, school: "Evocação",
    castingTime: "1 ação bônus", range: "18m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Até seis criaturas que você vê no alcance recuperam 1d4 + seu modificador de conjuração em PV cada. Não afeta mortos-vivos nem constructos.",
    higherLevels: "+1d4 por nível de espaço acima do 3º.",
    classes: ["clerigo"],
  },
  {
    id: "relampago", name: "Relâmpago", srdName: "Lightning Bolt", level: 3, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (linha de 30m)", duration: "Instantâneo",
    components: "V, S, M (pouco de pelo e vareta de âmbar, cristal ou vidro)", ritual: false, concentration: false,
    description: "Um relâmpago em linha de 30m por 1,5m sai de você. TR de Destreza: 8d6 de dano elétrico na falha, metade no sucesso. Incendeia objetos inflamáveis que ninguém carrega.",
    higherLevels: "+1d6 por nível de espaço acima do 3º.",
    classes: ["feiticeiro", "mago"],
  },

  // Ilusão
  {
    id: "corcel-fantasma", name: "Corcel Fantasma", srdName: "Phantom Steed", level: 3, school: "Ilusão",
    castingTime: "1 minuto", range: "9m", duration: "1 hora",
    components: "V, S", ritual: true, concentration: false,
    description: "Surge uma criatura Grande, semirreal e parecida com um cavalo, com sela, freio e rédea (que somem se levados a mais de 3m dela). Usa as estatísticas de cavalo de montaria, mas com deslocamento de 30m e viaja 15 km por hora, ou 19,5 km em ritmo rápido. Some se sofrer dano ou se você o dispensar com uma ação; ao fim, o cavaleiro tem 1 minuto para desmontar.",
    classes: ["mago"],
  },
  {
    id: "imagem-maior", name: "Imagem Maior", srdName: "Major Image", level: 3, school: "Ilusão",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pouco de lã)", ritual: false, concentration: true,
    description: "Cria a imagem de objeto, criatura ou fenômeno de até um cubo de 6m, com som, cheiro e temperatura convincentes (sem causar dano). Com uma ação, você a move e a faz agir de forma natural. Interagir fisicamente revela a ilusão; com uma ação, Inteligência (Investigação) contra a CD também revela.",
    higherLevels: "Com espaço de 6º nível ou maior, dura até ser dissipada, sem concentração.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "medo", name: "Medo", srdName: "Fear", level: 3, school: "Ilusão",
    castingTime: "1 ação", range: "Próprio (cone de 9m)", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pena branca ou o coração de galinha)", ritual: false, concentration: true,
    description: "Cada criatura num cone de 9m faz TR de Sabedoria ou larga o que segura e fica Amedrontada. Enquanto amedrontada, usa Disparada para fugir de você pelo caminho mais seguro. Se terminar o turno fora da sua linha de visão, repete o TR; sucesso encerra.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "padrao-hipnotico", name: "Padrão Hipnótico", srdName: "Hypnotic Pattern", level: 3, school: "Ilusão",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "S, M (bastão de incenso aceso ou frasco de cristal com material fosforescente)", ritual: false, concentration: true,
    description: "Um padrão de cores num cubo de 9m. Quem o vê faz TR de Sabedoria ou fica Enfeitiçado: Incapacitado e com deslocamento 0. Acaba para a criatura se sofrer dano ou for sacudida por outra com uma ação.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },

  // Necromancia
  {
    id: "animar-mortos", name: "Animar Mortos", srdName: "Animate Dead", level: 3, school: "Necromancia",
    castingTime: "1 minuto", range: "3m", duration: "Instantâneo",
    components: "V, S, M (gota de sangue, pedaço de carne e pitada de pó de osso)", ritual: false, concentration: false,
    description: "Ergue um esqueleto (de ossos) ou zumbi (de cadáver) de humanoide Médio ou Pequeno. Com uma ação bônus, você comanda os que estiverem a até 18m; sem ordens, só se defendem. O controle dura 24 horas; lançar a magia de novo sobre até quatro deles renova o controle em vez de criar novos.",
    higherLevels: "+2 mortos-vivos por nível de espaço acima do 3º, cada um de um corpo ou pilha de ossos diferente.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "falar-com-os-mortos", name: "Falar com os Mortos", srdName: "Speak with Dead", level: 3, school: "Necromancia",
    castingTime: "1 ação", range: "3m", duration: "10 minutos",
    components: "V, S, M (incenso aceso)", ritual: false, concentration: false,
    description: "Um cadáver no alcance, que ainda tenha boca e não seja morto-vivo, responde até cinco perguntas. Falha se o mesmo corpo foi alvo desta magia nos últimos 10 dias. Ele só sabe o que sabia em vida, responde de forma breve ou enigmática e não é obrigado a dizer a verdade se você for hostil. Não aprende nada novo nem fala do futuro.",
    classes: ["bardo", "clerigo"],
  },
  {
    id: "revivificar", name: "Revivificar", srdName: "Revivify", level: 3, school: "Necromancia",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (diamantes de 300 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Toque numa criatura morta há no máximo 1 minuto: ela volta com 1 PV. Não funciona em quem morreu de velhice nem recupera partes perdidas.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "rogar-maldicao", name: "Rogar Maldição", srdName: "Bestow Curse", level: 3, school: "Necromancia",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Toque numa criatura: TR de Sabedoria ou fica amaldiçoada. Escolha o efeito: desvantagem em testes de atributo e TR de um atributo; desvantagem nos ataques contra você; TR de Sabedoria no início de cada turno ou perde a ação; ou seus ataques e magias causam +1d8 de dano necrótico nela. Remover Maldição encerra. O Mestre pode aceitar outra maldição de força parecida.",
    higherLevels: "Espaço de 4º: concentração, até 10 minutos. 5º: 8 horas. 7º: 24 horas. 9º: até ser dissipada. Do 5º em diante não exige concentração.",
    classes: ["bardo", "clerigo", "mago"],
  },
  {
    id: "toque-vampirico", name: "Toque Vampírico", srdName: "Vampiric Touch", level: 3, school: "Necromancia",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Ataque mágico corpo a corpo. Acerto: 3d6 de dano necrótico e você recupera PV iguais à metade do dano. Com uma ação em cada turno, repete o ataque enquanto durar.",
    higherLevels: "+1d6 por nível de espaço acima do 3º.",
    classes: ["bruxo", "mago"],
  },

  // Transmutação
  {
    id: "caminhar-sobre-a-agua", name: "Caminhar sobre a Água", srdName: "Water Walk", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "1 hora",
    components: "V, S, M (pedaço de cortiça)", ritual: true, concentration: false,
    description: "Até dez criaturas voluntárias que você vê podem andar sobre qualquer líquido (água, ácido, lama, neve, areia movediça, lava) como se fosse chão firme; lava ainda causa dano pelo calor. Criatura submersa sobe à superfície a 18m por rodada.",
    classes: ["clerigo", "druida", "ranger", "feiticeiro"],
  },
  {
    id: "crescimento-vegetal", name: "Crescimento Vegetal", srdName: "Plant Growth", level: 3, school: "Transmutação",
    castingTime: "1 ação ou 8 horas", range: "45m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Com 1 ação: plantas normais num raio de 30m ficam densas; mover-se ali custa 4 vezes o movimento (você pode excluir áreas). Com 8 horas: enriquece a terra num raio de 750m por 1 ano, e as plantas rendem o dobro de comida na colheita.",
    classes: ["bardo", "druida", "ranger"],
  },
  {
    id: "falar-com-plantas", name: "Falar com Plantas", srdName: "Speak with Plants", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: "10 minutos",
    components: "V, S", ritual: false, concentration: false,
    description: "Plantas a até 9m ganham consciência limitada: conversam com você, obedecem comandos simples e contam o que aconteceu na área no último dia. Você pode transformar terreno difícil de vegetação em terreno normal, ou o contrário, enquanto durar. Plantas não saem do lugar, mas movem galhos e cipós; podem soltar uma criatura presa por Enredar. Criaturas planta entendem você, sem influência mágica.",
    classes: ["bardo", "druida", "ranger"],
  },
  {
    id: "forma-gasosa", name: "Forma Gasosa", srdName: "Gaseous Form", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S, M (pedaço de gaze e fiapo de fumaça)", ritual: false, concentration: true,
    description: "Uma criatura voluntária tocada vira uma nuvem de névoa, com o que veste e carrega. Só se move voando a 3m, pode entrar no espaço de outras criaturas e passar por frestas, tem resistência a dano não mágico e vantagem em TR de Força, Destreza e Constituição. Não fala, não ataca, não manipula objetos nem lança magias. Acaba se cair a 0 PV.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "fundir-se-a-pedra", name: "Fundir-se à Pedra", srdName: "Meld into Stone", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "8 horas",
    components: "V, S", ritual: true, concentration: false,
    description: "Você entra num objeto ou superfície de pedra grande o bastante para você e seu equipamento, sem deixar sinal. Dentro, não vê o exterior e tem desvantagem em Sabedoria (Percepção) para ouvir; pode lançar magias em si mesmo. Sai pelo mesmo ponto usando movimento, o que encerra a magia. Danificar a pedra a ponto de você não caber expulsa você com 6d6 de dano contundente; destruí-la por completo, com 50 de dano contundente. Ao ser expulso, cai Caído.",
    classes: ["clerigo", "druida"],
  },
  {
    id: "lentidao", name: "Lentidão", srdName: "Slow", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (gota de melaço)", ritual: false, concentration: true,
    description: "Até seis criaturas num cubo de 12m fazem TR de Sabedoria. Afetadas: deslocamento à metade, −2 na CA e nos TR de Destreza, sem reações, só ação ou ação bônus por turno e no máximo um ataque. Ao lançar magia de 1 ação, rolam d20: com 11+, ela só tem efeito no próximo turno. Repetem o TR no fim de cada turno.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "piscar", name: "Piscar", srdName: "Blink", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio", duration: "1 minuto",
    components: "V, S", ritual: false, concentration: false,
    description: "No fim de cada turno, role d20: com 11+, você vai para o Plano Etéreo e, no início do seu próximo turno, volta para um espaço livre que veja a até 3m de onde sumiu. No Etéreo, só afeta e é afetado por criaturas desse plano.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "respirar-na-agua", name: "Respirar na Água", srdName: "Water Breathing", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "24 horas",
    components: "V, S, M (caniço curto ou pedaço de palha)", ritual: true, concentration: false,
    description: "Até dez criaturas voluntárias que você vê respiram debaixo d'água, sem perder a respiração normal.",
    classes: ["druida", "ranger", "feiticeiro", "mago"],
  },
  {
    id: "velocidade", name: "Velocidade", srdName: "Haste", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (lasca de raiz de alcaçuz)", ritual: false, concentration: true,
    description: "Uma criatura voluntária que você vê tem deslocamento dobrado, +2 na CA, vantagem em TR de Destreza e uma ação extra por turno (só Atacar com um único ataque de arma, Disparada, Desengajar, Esconder ou Usar Objeto). Quando a magia acaba, ela não se move nem age até depois do próximo turno.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "voo", name: "Voo", srdName: "Fly", level: 3, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pena da asa de qualquer ave)", ritual: false, concentration: true,
    description: "Toque numa criatura voluntária: ela ganha deslocamento de voo de 18m. Ao fim, cai se ainda estiver no ar e não puder impedir.",
    higherLevels: "+1 alvo por nível de espaço acima do 3º.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 4º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "banimento", name: "Banimento", srdName: "Banishment", level: 4, school: "Abjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (objeto que o alvo detesta)", ritual: false, concentration: true,
    description: "Uma criatura que você vê faz TR de Carisma ou é banida. Nativa deste plano vai para um semiplano inofensivo, Incapacitada, e volta ao fim. Nativa de outro plano volta ao plano natal e, se a magia durar 1 minuto inteiro, não retorna.",
    higherLevels: "+1 alvo por nível de espaço acima do 4º.",
    classes: ["clerigo", "paladino", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "movimentacao-livre", name: "Movimentação Livre", srdName: "Freedom of Movement", level: 4, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, S, M (tira de couro amarrada no braço ou membro parecido)", ritual: false, concentration: false,
    description: "Uma criatura voluntária tocada ignora terreno difícil; magias e efeitos mágicos não reduzem o deslocamento dela nem a deixam Paralisada ou Restringida. Gasta 1,5m de movimento para escapar de amarras não mágicas ou de quem a agarra, e não sofre penalidade de movimento ou ataque debaixo d'água.",
    classes: ["bardo", "clerigo", "druida", "ranger"],
  },
  {
    id: "pele-de-pedra", name: "Pele de Pedra", srdName: "Stoneskin", level: 4, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora",
    components: "V, S, M (pó de diamante de 100 po, consumido pela magia)", ritual: false, concentration: true,
    description: "Uma criatura voluntária tocada ganha resistência a dano contundente, perfurante e cortante não mágico.",
    classes: ["druida", "ranger", "feiticeiro", "mago"],
  },
  {
    id: "protecao-contra-a-morte", name: "Proteção contra a Morte", srdName: "Death Ward", level: 4, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "8 horas",
    components: "V, S", ritual: false, concentration: false,
    description: "A primeira vez que a criatura tocada cairia a 0 PV por dano, fica com 1 PV e a magia acaba. Se, antes disso, sofrer um efeito que a mataria na hora sem causar dano, o efeito é anulado e a magia acaba.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "santuario-particular", name: "Santuário Particular", srdName: "Private Sanctum", level: 4, school: "Abjuração",
    castingTime: "10 minutos", range: "36m", duration: "24 horas",
    components: "V, S, M (folha fina de chumbo, pedaço de vidro opaco, chumaço de algodão ou pano e crisólita em pó)", ritual: false, concentration: false,
    description: "Protege uma área cúbica de 1,5m a 30m de lado. Escolha qualquer combinação: som não atravessa a borda; a borda fica escura e enevoada, bloqueando a visão (inclusive no escuro); sensores de adivinhação não entram; criaturas dentro não são alvo de adivinhação; ninguém se teletransporta para dentro ou para fora; viagem planar fica bloqueada. Lançada no mesmo lugar todo dia por um ano, fica permanente.",
    higherLevels: "Lado do cubo +30m por nível de espaço acima do 4º.",
    classes: ["mago"],
  },

  // Adivinhação
  {
    id: "adivinhacao", name: "Adivinhação", srdName: "Divination", level: 4, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Instantâneo",
    components: "V, S, M (incenso e oferenda adequada à sua religião, juntos de pelo menos 25 po, consumidos pela magia)", ritual: true, concentration: false,
    description: "Com uma oferenda, você contata um deus ou seus servos e faz uma única pergunta sobre um objetivo, evento ou atividade dos próximos 7 dias. O Mestre dá uma resposta verdadeira, que pode ser uma frase curta, uma rima enigmática ou um presságio. Não considera mudanças de circunstância. Cada conjuração extra antes de um descanso longo tem 25% cumulativos de resposta aleatória.",
    classes: ["clerigo"],
  },
  {
    id: "localizar-criatura", name: "Localizar Criatura", srdName: "Locate Creature", level: 4, school: "Adivinhação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 hora",
    components: "V, S, M (pouco de pelo de cão de caça)", ritual: false, concentration: true,
    description: "Descreva ou nomeie uma criatura que você conhece: sente a direção dela se estiver a até 300m, e para onde se move. Acha uma criatura específica ou a mais próxima de um tipo que você já viu de perto (a até 9m). Não acha criatura em outra forma e é bloqueada por água corrente de 3m de largura.",
    classes: ["bardo", "clerigo", "druida", "paladino", "ranger", "mago"],
  },
  {
    id: "olho-arcano", name: "Olho Arcano", srdName: "Arcane Eye", level: 4, school: "Adivinhação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 hora",
    components: "V, S, M (pouco de pelo de morcego)", ritual: false, concentration: true,
    description: "Um olho mágico invisível flutua e envia a você o que vê (visão normal e no escuro de 9m, em todas as direções). Com uma ação, move-o até 9m, sem limite de distância de você, mas não para outro plano. Barreiras sólidas o bloqueiam, mas passa por aberturas de 2,5cm.",
    classes: ["mago"],
  },

  // Conjuração
  {
    id: "bau-secreto", name: "Baú Secreto", srdName: "Secret Chest", level: 4, school: "Conjuração",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (baú requintado de 90cm × 60cm × 60cm, de materiais raros de pelo menos 5.000 po, e réplica Miúda dos mesmos materiais de pelo menos 50 po)", ritual: false, concentration: false,
    description: "Esconde no Plano Etéreo um baú e seu conteúdo (até 12 pés cúbicos de matéria não viva, 90cm × 60cm × 60cm); você toca o baú e a réplica. Com uma ação, tocando a réplica, chama o baú para um espaço a até 1,5m; com uma ação, tocando os dois, devolve-o. Após 60 dias, há 5% cumulativos por dia de a magia acabar. Acaba também se lançá-la de novo, se a réplica for destruída ou se você encerrar com uma ação. Se acabar com o baú no Plano Etéreo, ele se perde.",
    classes: ["mago"],
  },
  {
    id: "conjurar-elementais-menores", name: "Conjurar Elementais Menores", srdName: "Conjure Minor Elementals", level: 4, school: "Conjuração",
    castingTime: "1 minuto", range: "27m", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Invoca elementais em espaços vazios que você vê: um de ND 2 ou menor, dois de ND 1 ou menor, quatro de ND 1/2 ou menor, ou oito de ND 1/4 ou menor. São amistosos, agem em grupo com iniciativa própria e obedecem comandos verbais (sem custar ação); sem ordens, só se defendem. Somem a 0 PV ou quando a magia acaba. O Mestre tem as estatísticas.",
    higherLevels: "O dobro de criaturas com espaço de 6º nível; o triplo com espaço de 8º.",
    classes: ["druida", "mago"],
  },
  {
    id: "conjurar-seres-da-floresta", name: "Conjurar Seres da Floresta", srdName: "Conjure Woodland Beings", level: 4, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 hora",
    components: "V, S, M (baga de azevinho por criatura invocada)", ritual: false, concentration: true,
    description: "Invoca fadas em espaços vazios que você vê: uma de ND 2 ou menor, duas de ND 1 ou menor, quatro de ND 1/2 ou menor, ou oito de ND 1/4 ou menor. São amistosas, agem em grupo com iniciativa própria e obedecem comandos verbais (sem custar ação); sem ordens, só se defendem. Somem a 0 PV ou quando a magia acaba. O Mestre tem as estatísticas.",
    higherLevels: "O dobro de criaturas com espaço de 6º nível; o triplo com espaço de 8º.",
    classes: ["druida", "ranger"],
  },
  {
    id: "cao-fiel", name: "Cão Fiel", srdName: "Faithful Hound", level: 4, school: "Conjuração",
    castingTime: "1 ação", range: "9m", duration: "8 horas",
    components: "V, S, M (apito minúsculo de prata, pedaço de osso e fio)", ritual: false, concentration: false,
    description: "Um cão de guarda fantasma surge num espaço que você vê e fica lá até o fim, até você dispensá-lo com uma ação ou se afastar mais de 30m. Só você o vê, e ele não pode ser ferido. Late alto quando criatura Pequena ou maior chega a até 9m sem dizer a senha. Vê invisíveis e o Plano Etéreo e ignora ilusões. No início de cada turno seu, morde uma criatura hostil a até 1,5m: bônus de ataque igual ao seu modificador de conjuração + proficiência, 4d8 de dano perfurante.",
    classes: ["mago"],
  },
  {
    id: "guardiao-da-fe", name: "Guardião da Fé", srdName: "Guardian of Faith", level: 4, school: "Conjuração",
    castingTime: "1 ação", range: "9m", duration: "8 horas",
    components: "V", ritual: false, concentration: false,
    description: "Um guardião espectral Grande ocupa um espaço no alcance. Criatura hostil que se mover a até 3m dele pela primeira vez no turno faz TR de Destreza: 20 de dano radiante na falha, metade no sucesso. Some após causar 60 de dano no total.",
    classes: ["clerigo"],
  },
  {
    id: "porta-dimensional", name: "Porta Dimensional", srdName: "Dimension Door", level: 4, school: "Conjuração",
    castingTime: "1 ação", range: "150m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Você se teletransporta para qualquer ponto no alcance que veja, visualize ou descreva por distância e direção, levando o que puder carregar e uma criatura voluntária do seu tamanho ou menor a até 1,5m. Se o destino estiver ocupado, você e a criatura sofrem 4d6 de dano de força e a magia falha.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "tentaculos-negros", name: "Tentáculos Negros", srdName: "Black Tentacles", level: 4, school: "Conjuração",
    castingTime: "1 ação", range: "27m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pedaço de tentáculo de polvo ou lula gigante)", ritual: false, concentration: true,
    description: "Tentáculos enchem um quadrado de 6m e viram terreno difícil. Quem entrar pela primeira vez no turno ou começar o turno lá faz TR de Destreza ou sofre 3d6 de dano contundente e fica Restringido; quem já está preso sofre 3d6 no início do turno. Com uma ação, teste de Força ou Destreza contra a CD liberta.",
    classes: ["mago"],
  },

  // Encantamento
  {
    id: "compulsao", name: "Compulsão", srdName: "Compulsion", level: 4, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Criaturas escolhidas que você vê e que ouvem você fazem TR de Sabedoria (quem não pode ser enfeitiçado passa). Até o fim, com uma ação bônus em cada turno, você indica uma direção horizontal e cada afetado usa o máximo de movimento para ir nela no turno seguinte (pode agir antes de se mover). Depois de se mover, repete o TR para encerrar. Não entra em perigo mortal óbvio, mas provoca ataques de oportunidade.",
    classes: ["bardo"],
  },
  {
    id: "confusao", name: "Confusão", srdName: "Confusion", level: 4, school: "Encantamento",
    castingTime: "1 ação", range: "27m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (cascas de três nozes)", ritual: false, concentration: true,
    description: "Criaturas numa esfera de 3m de raio fazem TR de Sabedoria. Afetadas não usam reações e rolam d10 no início de cada turno: 1, move-se em direção aleatória sem agir; 2–6, não se move nem age; 7–8, ataca corpo a corpo uma criatura aleatória ao alcance (ou nada faz); 9–10, age normalmente. Repetem o TR no fim de cada turno; sucesso encerra.",
    higherLevels: "Raio +1,5m por nível de espaço acima do 4º.",
    classes: ["bardo", "druida", "feiticeiro", "mago"],
  },
  {
    id: "dominar-besta", name: "Dominar Besta", srdName: "Dominate Beast", level: 4, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma besta que você vê faz TR de Sabedoria (vantagem se estiver lutando com você ou aliados) ou fica Enfeitiçada. Por telepatia, você dá ordens simples sem gastar ação; com uma ação, assume controle total até o fim do próximo turno dela. Sempre que sofrer dano, ela repete o TR.",
    higherLevels: "Espaço de 5º nível: até 10 minutos. 6º: até 1 hora. 7º ou maior: até 8 horas.",
    classes: ["druida", "feiticeiro"],
  },

  // Evocação
  {
    id: "escudo-de-fogo", name: "Escudo de Fogo", srdName: "Fire Shield", level: 4, school: "Evocação",
    castingTime: "1 ação", range: "Próprio", duration: "10 minutos",
    components: "V, S, M (pouco de fósforo ou vaga-lume)", ritual: false, concentration: false,
    description: "Chamas finas envolvem você (luz plena em 3m e penumbra por mais 3m). Escudo quente: resistência a frio. Escudo frio: resistência a fogo. Quem o acertar corpo a corpo estando a até 1,5m sofre 2d8 de dano de fogo (quente) ou de frio (frio). Pode dispensar com uma ação.",
    classes: ["mago"],
  },
  {
    id: "esfera-resiliente", name: "Esfera Resiliente", srdName: "Resilient Sphere", level: 4, school: "Evocação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pedaço hemisférico de cristal transparente e outro igual de goma-arábica)", ritual: false, concentration: true,
    description: "Uma esfera de força envolve criatura ou objeto Grande ou menor; criatura relutante faz TR de Destreza e só é presa na falha. Nada entra nem sai, mas dá para respirar. A esfera é imune a dano e quem está dentro não fere nem é ferido por quem está fora. Quem está dentro pode rolar a esfera a metade do deslocamento; outros podem carregá-la. Desintegrar destrói a esfera sem ferir o conteúdo.",
    classes: ["mago"],
  },
  {
    id: "muralha-de-fogo", name: "Muralha de Fogo", srdName: "Wall of Fire", level: 4, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pequeno pedaço de fósforo)", ritual: false, concentration: true,
    description: "Uma muralha opaca de fogo de até 18m × 6m × 30cm, ou anel de até 6m de diâmetro. Ao surgir, quem está na área faz TR de Destreza: 5d8 de dano de fogo na falha, metade no sucesso. Um lado, escolhido por você, causa 5d8 de fogo a quem terminar o turno a até 3m dele ou dentro da muralha.",
    higherLevels: "+1d8 por nível de espaço acima do 4º.",
    classes: ["druida", "feiticeiro", "mago"],
  },
  {
    id: "tempestade-de-gelo", name: "Tempestade de Gelo", srdName: "Ice Storm", level: 4, school: "Evocação",
    castingTime: "1 ação", range: "90m", duration: "Instantâneo",
    components: "V, S, M (pitada de poeira e algumas gotas de água)", ritual: false, concentration: false,
    description: "Granizo cai num cilindro de 6m de raio e 12m de altura. TR de Destreza: 2d8 de dano contundente e 4d6 de frio na falha, metade no sucesso. A área vira terreno difícil até o fim do seu próximo turno.",
    higherLevels: "Dano contundente +1d8 por nível de espaço acima do 4º.",
    classes: ["druida", "feiticeiro", "mago"],
  },

  // Ilusão
  {
    id: "assassino-fantasmagorico", name: "Assassino Fantasmagórico", srdName: "Phantasmal Killer", level: 4, school: "Ilusão",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma criatura que você vê enxerga a manifestação de seus piores medos. TR de Sabedoria ou fica Amedrontada. No fim de cada turno dela, TR de Sabedoria: falha causa 4d10 de dano psíquico; sucesso encerra a magia.",
    higherLevels: "+1d10 por nível de espaço acima do 4º.",
    classes: ["mago"],
  },
  {
    id: "invisibilidade-maior", name: "Invisibilidade Maior", srdName: "Greater Invisibility", level: 4, school: "Ilusão",
    castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Você ou a criatura tocada fica Invisível, com tudo o que veste e carrega, mesmo atacando ou lançando magias.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "terreno-ilusorio", name: "Terreno Ilusório", srdName: "Hallucinatory Terrain", level: 4, school: "Ilusão",
    castingTime: "10 minutos", range: "90m", duration: "24 horas",
    components: "V, S, M (pedra, graveto e pedaço de planta verde)", ritual: false, concentration: false,
    description: "Um terreno natural num cubo de 45m passa a parecer, soar e cheirar como outro (campo vira pântano, lago vira prado, precipício vira encosta suave). Estruturas, equipamentos e criaturas não mudam. O tato não é enganado; se a diferença não for óbvia, quem examinar pode fazer Inteligência (Investigação) contra a CD para desacreditar e passa a ver só uma imagem vaga.",
    classes: ["bardo", "druida", "bruxo", "mago"],
  },

  // Necromancia
  {
    id: "praga", name: "Praga", srdName: "Blight", level: 4, school: "Necromancia",
    castingTime: "1 ação", range: "9m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Energia necrótica drena uma criatura que você vê. TR de Constituição: 8d8 de dano necrótico na falha, metade no sucesso. Não afeta mortos-vivos nem constructos. Criatura planta ou planta mágica tem desvantagem e sofre o dano máximo; planta comum murcha e morre.",
    higherLevels: "+1d8 por nível de espaço acima do 4º.",
    classes: ["druida", "feiticeiro", "bruxo", "mago"],
  },

  // Transmutação
  {
    id: "controlar-a-agua", name: "Controlar a Água", srdName: "Control Water", level: 4, school: "Transmutação",
    castingTime: "1 ação", range: "90m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (gota de água e pitada de poeira)", ritual: false, concentration: true,
    description: "Controla a água num cubo de até 30m de lado; com uma ação, repete ou troca o efeito. Inundar: o nível da água sobe até 6m, ou uma onda de 6m atravessa a área e veículos Enormes ou menores atingidos têm 25% de chance de virar. Abrir as águas: cria uma vala com paredes de água dos lados. Redirecionar fluxo: a água corre na direção que você escolher. Redemoinho (água de 15m por 15m e 7,5m de fundo): puxa 3m quem estiver a até 7,5m; quem entrar ou começar o turno nele faz TR de Força, sofre 2d8 de dano contundente e fica preso na falha, metade e solto no sucesso; escapar exige Força (Atletismo) contra a CD, com desvantagem se já estiver preso.",
    classes: ["clerigo", "druida", "mago"],
  },
  {
    id: "fabricar", name: "Fabricar", srdName: "Fabricate", level: 4, school: "Transmutação",
    castingTime: "10 minutos", range: "36m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Transforma matéria-prima que você vê em um produto do mesmo material (ponte de madeira a partir de árvores, corda de cânhamo, roupa de lã). O objeto pode ser Grande ou menor (cubo de 3m ou oito cubos de 1,5m ligados); de metal ou pedra, no máximo Médio (cubo de 1,5m). A qualidade depende do material. Não cria criaturas nem itens mágicos; joias, armas, vidro ou armaduras exigem proficiência com as ferramentas de artesão certas.",
    classes: ["mago"],
  },
  {
    id: "inseto-gigante", name: "Inseto Gigante", srdName: "Giant Insect", level: 4, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Transforma até dez centopeias, três aranhas, cinco vespas ou um escorpião no alcance em versões gigantes. Obedecem comandos verbais e agem no seu turno; o Mestre resolve as ações. Voltam ao normal no fim, a 0 PV ou quando você dispensa com uma ação. O Mestre pode permitir outros alvos parecidos.",
    classes: ["druida"],
  },
  {
    id: "moldar-pedra", name: "Moldar Pedra", srdName: "Stone Shape", level: 4, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (argila mole, trabalhada mais ou menos na forma desejada)", ritual: false, concentration: false,
    description: "Toque num objeto de pedra Médio ou menor, ou num trecho de pedra de até 1,5m em qualquer dimensão, e dê a ele a forma que quiser: arma, ídolo, cofre, passagem numa parede com menos de 1,5m de espessura, ou selar uma porta de pedra. Pode ter até duas dobradiças e um trinco, mas nada mecânico mais fino.",
    classes: ["clerigo", "druida", "mago"],
  },
  {
    id: "polimorfia", name: "Polimorfia", srdName: "Polymorph", level: 4, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 hora",
    components: "V, S, M (casulo de lagarta)", ritual: false, concentration: true,
    description: "Transforma uma criatura que você vê em uma besta de ND igual ou menor que o dela (ou que o nível); relutante faz TR de Sabedoria. Não afeta metamorfos nem quem tem 0 PV. Assume as estatísticas e os PV da besta, mantendo tendência e personalidade; ao cair a 0 PV, volta à forma original e o dano excedente passa adiante. Não fala nem lança magias.",
    classes: ["bardo", "druida", "feiticeiro", "mago"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 5º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "barreira-antivida", name: "Barreira Antivida", srdName: "Antilife Shell", level: 5, school: "Abjuração",
    castingTime: "1 ação", range: "Próprio (raio de 3m)", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma barreira de 3m de raio se move com você e impede a passagem de qualquer criatura que não seja morto-vivo ou constructo, inclusive alcançar através dela. Afetados ainda podem lançar magias e atacar à distância ou com armas de alcance através dela. Se você se mover de forma a forçar uma criatura afetada a atravessá-la, a magia acaba.",
    classes: ["druida"],
  },
  {
    id: "dissipar-o-mal-e-o-bem", name: "Dissipar o Mal e o Bem", srdName: "Dispel Evil and Good", level: 5, school: "Abjuração",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S, M (água benta, ou prata e ferro em pó)", ritual: false, concentration: true,
    description: "Energia protetora: celestiais, elementais, fadas, corruptores e mortos-vivos têm desvantagem nos ataques contra você. Pode encerrar a magia antes com uma ação para: Quebrar encantamento — toca uma criatura enfeitiçada, amedrontada ou possuída por um desses tipos e a liberta; Banir — ataque mágico corpo a corpo contra um desses tipos; no acerto, TR de Carisma ou ele volta ao plano natal.",
    classes: ["clerigo", "paladino"],
  },
  {
    id: "restauracao-maior", name: "Restauração Maior", srdName: "Greater Restoration", level: 5, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (pó de diamante de pelo menos 100 po, consumido pela magia)", ritual: false, concentration: false,
    description: "Toque numa criatura e reduza a exaustão em um nível ou encerre um destes: efeito que a enfeitiçou ou petrificou; uma maldição (inclusive sintonia com item amaldiçoado); redução de um valor de atributo; ou efeito que reduz o máximo de PV.",
    classes: ["bardo", "clerigo", "druida"],
  },
  {
    id: "vinculo-planar", name: "Vínculo Planar", srdName: "Planar Binding", level: 5, school: "Abjuração",
    castingTime: "1 hora", range: "18m", duration: "24 horas",
    components: "V, S, M (joia de pelo menos 1.000 po, consumida pela magia)", ritual: false, concentration: false,
    description: "Tenta prender a seu serviço um celestial, elemental, fada ou corruptor que fique no alcance durante toda a conjuração (normalmente preso num círculo mágico invertido). No fim, ele faz TR de Carisma; na falha, serve você pela duração (se foi invocado por outra magia, ela dura o mesmo tanto). Obedece ao pé da letra e, se for hostil, distorce suas palavras. Cumprida a tarefa, vem relatar se estiver no mesmo plano.",
    higherLevels: "Duração de 10 dias com espaço de 6º nível, 30 dias com 7º, 180 dias com 8º e um ano e um dia com 9º.",
    classes: ["bardo", "clerigo", "druida", "mago"],
  },

  // Adivinhação
  {
    id: "comunhao", name: "Comunhão", srdName: "Commune", level: 5, school: "Adivinhação",
    castingTime: "1 minuto", range: "Próprio", duration: "1 minuto",
    components: "V, S, M (incenso e frasco de água benta ou profana)", ritual: true, concentration: false,
    description: "Você contata sua divindade ou um representante e faz até três perguntas de sim ou não, recebendo respostas corretas (ou \"incerto\", se fugir ao conhecimento dela). Cada conjuração extra antes de um descanso longo tem 25% cumulativos de não ter resposta.",
    classes: ["clerigo"],
  },
  {
    id: "comunhao-com-a-natureza", name: "Comunhão com a Natureza", srdName: "Commune with Nature", level: 5, school: "Adivinhação",
    castingTime: "1 minuto", range: "Próprio", duration: "Instantâneo",
    components: "V, S", ritual: true, concentration: false,
    description: "Você se une à natureza e aprende até três fatos sobre a região num raio de 4,5 km ao ar livre (90m em cavernas naturais): terreno e água, plantas, minerais, animais ou povos predominantes, celestiais, fadas, corruptores, elementais ou mortos-vivos poderosos, influência de outros planos e construções. Não funciona onde a natureza foi substituída por construções, como masmorras e cidades.",
    classes: ["druida", "ranger"],
  },
  {
    id: "contatar-outro-plano", name: "Contatar Outro Plano", srdName: "Contact Other Plane", level: 5, school: "Adivinhação",
    castingTime: "1 minuto", range: "Próprio", duration: "1 minuto",
    components: "V", ritual: true, concentration: false,
    description: "Você contata mentalmente uma entidade de outro plano. Faça TR de Inteligência CD 15. Falha: 6d6 de dano psíquico e insanidade até um descanso longo (não age, não entende ninguém, não lê e só balbucia; Restauração Maior cura). Sucesso: faz até cinco perguntas, respondidas pelo Mestre com uma palavra (sim, não, talvez, nunca, irrelevante, incerto) ou uma frase curta se uma palavra enganaria.",
    classes: ["bruxo", "mago"],
  },
  {
    id: "lendas-e-tradicoes", name: "Lendas e Tradições", srdName: "Legend Lore", level: 5, school: "Adivinhação",
    castingTime: "10 minutos", range: "Próprio", duration: "Instantâneo",
    components: "V, S, M (incenso de pelo menos 250 po, consumido pela magia, e quatro tiras de marfim de pelo menos 50 po cada)", ritual: false, concentration: false,
    description: "Nomeie ou descreva uma pessoa, lugar ou objeto de importância lendária e receba na mente um breve resumo do que se sabe de relevante sobre ele, de histórias atuais a segredos esquecidos. Quanto mais você já souber, mais precisa a informação. É verdadeira, mas pode vir em linguagem figurada. Se não for lendário, você não aprende nada.",
    classes: ["bardo", "clerigo", "mago"],
  },
  {
    id: "videncia", name: "Vidência", srdName: "Scrying", level: 5, school: "Adivinhação",
    castingTime: "10 minutos", range: "Próprio", duration: "Concentração, até 10 minutos",
    components: "V, S, M (foco de pelo menos 1.000 po, como bola de cristal, espelho de prata ou fonte de água benta)", ritual: false, concentration: true,
    description: "Você vê e ouve uma criatura escolhida no mesmo plano. Ela faz TR de Sabedoria modificado por conhecimento (ouviu falar +5; já se encontraram +0; conhece bem −5) e conexão (retrato −2; pertence ou roupa −4; parte do corpo, mecha de cabelo ou unha −10). No sucesso, não pode ser alvo de novo por 24 horas. Na falha, um sensor invisível a acompanha a até 3m. Em vez de criatura, pode mirar um lugar que já viu.",
    classes: ["bardo", "clerigo", "druida", "bruxo", "mago"],
  },
  {
    id: "vinculo-telepatico", name: "Vínculo Telepático", srdName: "Telepathic Bond", level: 5, school: "Adivinhação",
    castingTime: "1 ação", range: "9m", duration: "1 hora",
    components: "V, S, M (pedaços de casca de ovo de dois tipos diferentes de criatura)", ritual: true, concentration: false,
    description: "Liga telepaticamente até oito criaturas voluntárias no alcance; Inteligência 2 ou menos não é afetada. Elas se comunicam pela ligação a qualquer distância, mesmo sem idioma em comum, mas não entre planos.",
    classes: ["mago"],
  },

  // Conjuração
  {
    id: "conjurar-elemental", name: "Conjurar Elemental", srdName: "Conjure Elemental", level: 5, school: "Conjuração",
    castingTime: "1 minuto", range: "27m", duration: "Concentração, até 1 hora",
    components: "V, S, M (ar: incenso queimando; terra: argila mole; fogo: enxofre e fósforo; água: água com areia)", ritual: false, concentration: true,
    description: "Escolha um cubo de 3m de ar, terra, fogo ou água no alcance: dele sai um elemental do tipo certo, de ND 5 ou menor. É amistoso, tem iniciativa própria e obedece comandos verbais (sem custar ação); sem ordens, só se defende. Some a 0 PV ou quando a magia acaba. Se sua concentração for quebrada, ele não some: fica hostil, pode atacar e só desaparece 1 hora após a invocação.",
    higherLevels: "ND +1 por nível de espaço acima do 5º.",
    classes: ["druida", "mago"],
  },
  {
    id: "circulo-de-teletransporte", name: "Círculo de Teletransporte", srdName: "Teleportation Circle", level: 5, school: "Conjuração",
    castingTime: "1 minuto", range: "3m", duration: "1 rodada",
    components: "V, M (giz e tintas raras com gemas preciosas de 50 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Você desenha um círculo de 3m de diâmetro ligado a um círculo de teletransporte permanente cuja sequência de símbolos conhece, no mesmo plano. Um portal fica aberto até o fim do seu próximo turno; quem entrar aparece a até 1,5m do círculo de destino. Você começa sabendo duas sequências e aprende outras estudando-as por 1 minuto. Lançada no mesmo lugar todo dia por um ano, cria um círculo permanente.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "nuvem-mortal", name: "Nuvem Mortal", srdName: "Cloudkill", level: 5, school: "Conjuração",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma esfera de 6m de raio de névoa venenosa amarelo-esverdeada contorna cantos e deixa a área muito obscurecida. Quem entrar nela pela primeira vez no turno ou começar o turno lá faz TR de Constituição: 5d8 de dano de veneno na falha, metade no sucesso, mesmo prendendo a respiração. No início de cada turno seu a névoa se afasta 3m de você, rente ao chão, e desce por buracos. Vento forte dispersa e encerra.",
    higherLevels: "+1d8 por nível de espaço acima do 5º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "passo-das-arvores", name: "Passo das Árvores", srdName: "Tree Stride", level: 5, school: "Conjuração",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Gastando 1,5m de movimento, você entra numa árvore viva e pode sair de outra do mesmo tipo a até 150m (ambas pelo menos do seu tamanho), aparecendo a até 1,5m dela com mais 1,5m de movimento. Uma vez por rodada.",
    classes: ["druida", "ranger"],
  },
  {
    id: "praga-de-insetos", name: "Praga de Insetos", srdName: "Insect Plague", level: 5, school: "Conjuração",
    castingTime: "1 ação", range: "90m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (alguns grãos de açúcar, alguns grãos de cereal e pouco de gordura)", ritual: false, concentration: true,
    description: "Gafanhotos enchem uma esfera de 6m de raio que contorna cantos, com área levemente obscurecida e terreno difícil. Ao surgir, e quando alguém entra pela primeira vez no turno ou termina o turno nela, TR de Constituição: 4d10 de dano perfurante na falha, metade no sucesso.",
    higherLevels: "+1d10 por nível de espaço acima do 5º.",
    classes: ["clerigo", "druida", "feiticeiro"],
  },

  // Encantamento
  {
    id: "dominar-pessoa", name: "Dominar Pessoa", srdName: "Dominate Person", level: 5, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Um humanoide que você vê faz TR de Sabedoria (vantagem se estiver lutando com você ou aliados) ou fica Enfeitiçado. Por telepatia, você dá ordens simples sem gastar ação; com uma ação, assume controle total até o fim do próximo turno dele. Sempre que sofrer dano, ele repete o TR.",
    higherLevels: "Espaço de 6º nível: até 10 minutos. 7º: até 1 hora. 8º ou maior: até 8 horas.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "imobilizar-monstro", name: "Imobilizar Monstro", srdName: "Hold Monster", level: 5, school: "Encantamento",
    castingTime: "1 ação", range: "27m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pedacinho reto de ferro)", ritual: false, concentration: true,
    description: "Uma criatura que você vê faz TR de Sabedoria ou fica Paralisada. Não afeta mortos-vivos. Repete o TR no fim de cada turno dela; sucesso encerra.",
    higherLevels: "+1 alvo por nível de espaço acima do 5º; os alvos devem estar a até 9m uns dos outros.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "missao", name: "Missão", srdName: "Geas", level: 5, school: "Encantamento",
    castingTime: "1 minuto", range: "18m", duration: "30 dias",
    components: "V", ritual: false, concentration: false,
    description: "Dá uma ordem mágica a uma criatura que você vê: cumprir um serviço ou evitar uma ação. Se ela entende você, faz TR de Sabedoria ou fica Enfeitiçada pela duração; sempre que agir contra a ordem, sofre 5d10 de dano psíquico (no máximo uma vez por dia). Ordem suicida encerra a magia. Remover Maldição, Restauração Maior ou Desejo também encerram; você pode dispensá-la com uma ação.",
    higherLevels: "Espaço de 7º ou 8º: dura 1 ano. 9º: dura até ser encerrada por uma das magias citadas.",
    classes: ["bardo", "clerigo", "druida", "paladino", "mago"],
  },
  {
    id: "modificar-memoria", name: "Modificar Memória", srdName: "Modify Memory", level: 5, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma criatura que você vê faz TR de Sabedoria (vantagem se estiver lutando com você); na falha, fica Enfeitiçada, Incapacitada e alheia ao entorno, mas ouvindo você. Dano ou outra magia encerra sem efeito. Enquanto durar, você altera a lembrança de um evento das últimas 24 horas que durou até 10 minutos: apagar, deixar nítida, mudar detalhes ou criar outra. É preciso descrever em voz alta num idioma que ela entenda; a mudança vale quando a magia acaba. Memórias absurdas são descartadas. Remover Maldição ou Restauração Maior devolve a memória real.",
    higherLevels: "Eventos de até 7 dias (6º nível), 30 dias (7º), 1 ano (8º) ou qualquer momento do passado (9º).",
    classes: ["bardo", "mago"],
  },

  // Evocação
  {
    id: "coluna-de-chamas", name: "Coluna de Chamas", srdName: "Flame Strike", level: 5, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S, M (pitada de enxofre)", ritual: false, concentration: false,
    description: "Uma coluna de fogo divino num cilindro de 3m de raio e 12m de altura. TR de Destreza: 4d6 de dano de fogo e 4d6 radiante na falha, metade no sucesso.",
    higherLevels: "Dano de fogo ou radiante (você escolhe) +1d6 por nível de espaço acima do 5º.",
    classes: ["clerigo"],
  },
  {
    id: "cone-de-frio", name: "Cone de Frio", srdName: "Cone of Cold", level: 5, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (cone de 18m)", duration: "Instantâneo",
    components: "V, S, M (pequeno cone de cristal ou vidro)", ritual: false, concentration: false,
    description: "Ar gelado num cone de 18m. TR de Constituição: 8d8 de dano de frio na falha, metade no sucesso. Quem morre vira estátua congelada até descongelar.",
    higherLevels: "+1d8 por nível de espaço acima do 5º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "consagrar", name: "Consagrar", srdName: "Hallow", level: 5, school: "Evocação",
    castingTime: "24 horas", range: "Toque", duration: "Até ser dissipada",
    components: "V, S, M (ervas, óleos e incenso de pelo menos 1.000 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Toque num ponto e consagre (ou profane) uma área de até 18m de raio. Celestiais, elementais, fadas, corruptores e mortos-vivos não entram nela nem enfeitiçam, amedrontam ou possuem quem está dentro (pode excluir tipos). Ligue também um efeito extra; criaturas afetadas fazem TR de Carisma ao entrar ou começar o turno e o ignoram até sair se passarem: Coragem (não ficam amedrontadas), Escuridão, Luz do dia, Proteção contra energia (resistência a um tipo de dano, exceto contundente, cortante e perfurante), Vulnerabilidade a energia, Descanso eterno (corpos não viram mortos-vivos), Interferência extradimensional (sem teletransporte nem viagem planar), Medo, Silêncio ou Idiomas.",
    classes: ["clerigo"],
  },
  {
    id: "curar-ferimentos-em-massa", name: "Curar Ferimentos em Massa", srdName: "Mass Cure Wounds", level: 5, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Até seis criaturas numa esfera de 9m de raio recuperam 3d8 + seu modificador de conjuração em PV cada. Não afeta mortos-vivos nem constructos.",
    higherLevels: "+1d8 por nível de espaço acima do 5º.",
    classes: ["bardo", "clerigo", "druida"],
  },
  {
    id: "muralha-de-forca", name: "Muralha de Força", srdName: "Wall of Force", level: 5, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pitada de pó de gema transparente esmagada)", ritual: false, concentration: true,
    description: "Uma muralha invisível de força surge em qualquer orientação, flutuando ou apoiada: domo ou esfera de até 3m de raio, ou superfície de até dez painéis de 3m × 3m ligados, sempre com 0,6cm de espessura. Quem estiver no espaço dela é empurrado para um lado (você escolhe). Nada a atravessa fisicamente; é imune a dano e a Dissipar Magia, mas Desintegrar a destrói. Também bloqueia o Plano Etéreo.",
    classes: ["mago"],
  },
  {
    id: "muralha-de-pedra", name: "Muralha de Pedra", srdName: "Wall of Stone", level: 5, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pequeno bloco de granito)", ritual: false, concentration: true,
    description: "Uma muralha de pedra não mágica com dez painéis de 3m × 3m e 15cm de espessura (ou 3m × 6m e 7,5cm), ligados entre si e apoiados em pedra existente; serve de ponte ou rampa (vãos acima de 6m exigem painéis pela metade). Quem ficaria cercado faz TR de Destreza e, no sucesso, usa a reação para sair. Cada painel tem CA 15 e 30 PV por 2,5cm de espessura. Mantida a concentração pela duração inteira, fica permanente.",
    classes: ["druida", "feiticeiro", "mago"],
  },
  {
    id: "mao-arcana", name: "Mão Arcana", srdName: "Arcane Hand", level: 5, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (casca de ovo e luva de pele de cobra)", ritual: false, concentration: true,
    description: "Cria uma mão Grande de força translúcida (objeto, CA 20, PV iguais ao seu máximo, For 26, Des 10) que não ocupa espaço. Ao conjurar e com ação bônus nos turnos seguintes, move-a até 18m e escolhe: Punho cerrado — ataque mágico corpo a corpo, 4d8 de dano de força; Mão poderosa — empurra uma criatura (For da mão contra Força (Atletismo), vantagem contra Média ou menor) 1,5m + 5 × seu modificador de conjuração em pés; Mão agarradora — agarra criatura Enorme ou menor e, com ação bônus, esmaga por 2d6 + seu modificador de conjuração de dano contundente; Mão interposta — fica entre você e uma criatura, dando meia cobertura.",
    higherLevels: "Punho cerrado +2d8 e mão agarradora +2d6 por nível de espaço acima do 5º.",
    classes: ["mago"],
  },

  // Ilusão
  {
    id: "aparencia", name: "Aparência", srdName: "Seeming", level: 5, school: "Ilusão",
    castingTime: "1 ação", range: "9m", duration: "8 horas",
    components: "V, S", ritual: false, concentration: false,
    description: "Dá uma aparência ilusória nova a qualquer número de criaturas que você vê, incluindo roupas, armadura e equipamento; alvo relutante faz TR de Carisma e anula no sucesso. Cada uma pode parecer até 30cm mais alta ou mais baixa e mais magra ou mais gorda, mas mantém o formato básico do corpo. Não resiste ao toque. Uma criatura pode usar a ação para inspecionar e fazer Inteligência (Investigação) contra a CD para perceber o disfarce. Você pode encerrar com uma ação.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "criacao", name: "Criação", srdName: "Creation", level: 5, school: "Ilusão",
    castingTime: "1 minuto", range: "9m", duration: "Especial",
    components: "V, S, M (pedacinho de matéria do mesmo tipo do objeto que pretende criar)", ritual: false, concentration: false,
    description: "Com matéria de sombra, cria um objeto não vivo de até um cubo de 1,5m, de forma e material que você já viu. A duração depende do material (vale o menor): vegetal 1 dia; pedra ou cristal 12 horas; metais preciosos 1 hora; gemas 10 minutos; adamante ou mithral 1 minuto. Usar o objeto como componente de outra magia faz essa magia falhar.",
    higherLevels: "Lado do cubo +1,5m por nível de espaço acima do 5º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "enganar", name: "Enganar", srdName: "Mislead", level: 5, school: "Ilusão",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 hora",
    components: "S", ritual: false, concentration: true,
    description: "Você fica invisível e um duplo ilusório surge no seu lugar. A invisibilidade acaba se você atacar ou lançar magia. Com uma ação, move o duplo até o dobro do seu deslocamento e o faz gesticular e falar. Com ação bônus, passa a ver e ouvir pelos sentidos dele (ficando cego e surdo para o seu próprio entorno) ou volta aos seus.",
    classes: ["bardo", "mago"],
  },
  {
    id: "sonho", name: "Sonho", srdName: "Dream", level: 5, school: "Ilusão",
    castingTime: "1 minuto", range: "Especial", duration: "8 horas",
    components: "V, S, M (punhado de areia, pingo de tinta e pena de escrever tirada de ave adormecida)", ritual: false, concentration: false,
    description: "Você, ou uma criatura voluntária tocada, entra em transe como mensageiro e visita os sonhos de uma criatura conhecida no mesmo plano (quem não dorme é imune). Se ela estiver dormindo, conversam e o mensageiro molda o cenário; ela lembra ao acordar. Em forma monstruosa, o mensageiro passa até dez palavras e o alvo faz TR de Sabedoria (desvantagem se você tiver parte do corpo dele): na falha, pesadelo que anula o descanso e 3d6 de dano psíquico ao acordar.",
    classes: ["bardo", "bruxo", "mago"],
  },

  // Necromancia
  {
    id: "contagio", name: "Contágio", srdName: "Contagion", level: 5, school: "Necromancia",
    castingTime: "1 ação", range: "Toque", duration: "7 dias",
    components: "V, S", ritual: false, concentration: false,
    description: "Ataque mágico corpo a corpo: no acerto, o alvo pega uma doença à sua escolha. No fim de cada turno ele faz TR de Constituição; com três falhas a doença dura os 7 dias, com três sucessos ele se cura. Cegueira febril: Cego e desvantagem em testes e TR de Sabedoria. Febre imunda: desvantagem em testes, TR e ataques de Força. Carne podre: desvantagem em testes de Carisma e vulnerabilidade a todo dano. Fogo mental: desvantagem em testes e TR de Inteligência e age como sob Confusão em combate. Convulsão: desvantagem em testes, TR e ataques de Destreza. Perdição viscosa: desvantagem em testes e TR de Constituição e fica Atordoado até o fim do próximo turno sempre que sofrer dano.",
    classes: ["clerigo", "druida"],
  },
  {
    id: "reviver-os-mortos", name: "Reviver os Mortos", srdName: "Raise Dead", level: 5, school: "Necromancia",
    castingTime: "1 hora", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (diamante de pelo menos 500 po, consumido pela magia)", ritual: false, concentration: false,
    description: "Toque numa criatura morta há até 10 dias: se a alma quiser e puder voltar, ela revive com 1 PV, sem venenos nem doenças comuns. Doenças mágicas e maldições continuam. Fecha ferimentos mortais, mas não repõe partes perdidas; sem cabeça ou órgão vital, falha. Não funciona em mortos-vivos. O revivido tem −4 em ataques, TR e testes de atributo, reduzido em 1 a cada descanso longo.",
    classes: ["bardo", "clerigo", "paladino"],
  },

  // Transmutação
  {
    id: "animar-objetos", name: "Animar Objetos", srdName: "Animate Objects", level: 5, school: "Transmutação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Até dez objetos não mágicos que ninguém carrega viram constructos sob seu controle (Médio conta como dois, Grande como quatro, Enorme como oito; nada maior). Com uma ação bônus você comanda os que estiverem a até 150m. Estatísticas (PV, CA, ataque, For, Des): Miúdo 20, 18, +8 e 1d4+4, 4, 18; Pequeno 25, 16, +6 e 1d8+2, 6, 14; Médio 40, 13, +5 e 2d6+1, 10, 12; Grande 50, 10, +6 e 2d10+2, 14, 10; Enorme 80, 10, +8 e 2d12+4, 18, 6. Con 10, Int e Sab 3, Car 1, deslocamento 9m (ou voo 9m e pairar, se não tiver pernas), percepção às cegas 9m. O ataque é uma pancada contundente. A 0 PV, volta a ser objeto e o dano excedente passa para ele.",
    higherLevels: "+2 objetos por nível de espaço acima do 5º.",
    classes: ["bardo", "feiticeiro", "mago"],
  },
  {
    id: "atravessar-paredes", name: "Atravessar Paredes", srdName: "Passwall", level: 5, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "1 hora",
    components: "V, S, M (pitada de sementes de gergelim)", ritual: false, concentration: false,
    description: "Abre uma passagem numa superfície de madeira, gesso ou pedra que você vê (parede, teto ou piso), de até 1,5m de largura, 2,4m de altura e 6m de profundidade, sem abalar a estrutura. Quando some, quem estiver dentro é expelido em segurança para o espaço livre mais próximo da superfície.",
    classes: ["mago"],
  },
  {
    id: "despertar", name: "Despertar", srdName: "Awaken", level: 5, school: "Transmutação",
    castingTime: "8 horas", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (ágata de pelo menos 1.000 po, consumida pela magia)", ritual: false, concentration: false,
    description: "Toque numa besta ou planta Enorme ou menor com Inteligência 3 ou menos (ou nenhuma): ela ganha Inteligência 10 e fala um idioma que você conhece; planta também ganha movimento e sentidos. Fica Enfeitiçada por você por 30 dias ou até ser prejudicada; depois, decide se continua amigável.",
    classes: ["bardo", "druida"],
  },
  {
    id: "reencarnacao", name: "Reencarnação", srdName: "Reincarnate", level: 5, school: "Transmutação",
    castingTime: "1 hora", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (óleos e unguentos raros de pelo menos 1.000 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Toque num humanoide morto há no máximo 10 dias (ou parte dele): a magia forma um novo corpo adulto e chama a alma, se ela estiver livre e quiser. O Mestre rola d100 para a nova raça (ou escolhe): 01–04 draconato; 05–13 anão da colina; 14–21 anão da montanha; 22–25 elfo negro; 26–34 alto elfo; 35–42 elfo da floresta; 43–46 gnomo da floresta; 47–52 gnomo das rochas; 53–56 meio-elfo; 57–60 meio-orc; 61–68 halfling pés leves; 69–76 halfling robusto; 77–96 humano; 97–00 tiefling. A criatura lembra a vida anterior e mantém suas capacidades, trocando só os traços raciais.",
    classes: ["druida"],
  },
  {
    id: "telecinesia", name: "Telecinésia", srdName: "Telekinesis", level: 5, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Ao conjurar e com uma ação a cada turno, você atua sobre uma criatura ou objeto que vê no alcance. Criatura Enorme ou menor: teste do seu atributo de conjuração contra Força dela; vencendo, move até 9m em qualquer direção e ela fica Restringida até o fim do seu próximo turno. Objeto de até 1.000 libras (500 kg): move até 9m; se estiver com alguém, é preciso vencer a disputa de Força. Permite controle fino, como abrir portas e mexer em ferramentas.",
    classes: ["feiticeiro", "mago"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 6º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "globo-de-invulnerabilidade", name: "Globo de Invulnerabilidade", srdName: "Globe of Invulnerability", level: 6, school: "Abjuração",
    castingTime: "1 ação", range: "Próprio (raio de 3m)", duration: "Concentração, até 1 minuto",
    components: "V, S, M (conta de vidro ou cristal que se quebra quando a magia acaba)", ritual: false, concentration: true,
    description: "Uma barreira imóvel de 3m de raio em volta de você. Magias de 5º nível ou menor lançadas de fora não afetam nada dentro dela, mesmo com espaço maior, e a área fica fora de efeitos em área dessas magias.",
    higherLevels: "Bloqueia magias de um nível a mais por nível de espaço acima do 6º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "guardas-e-protecoes", name: "Guardas e Proteções", srdName: "Guards and Wards", level: 6, school: "Abjuração",
    castingTime: "10 minutos", range: "Toque", duration: "24 horas",
    components: "V, S, M (incenso aceso, pouco de enxofre e óleo, cordão com nós, pouco de sangue de umber hulk e pequena vara de prata de pelo menos 10 po)", ritual: false, concentration: false,
    description: "Protege até 2.500 pés quadrados (uma área de 15m × 15m), até 6m de altura, divididos à vontade, inclusive em andares. Corredores: neblina (muito obscurecido) e, em cada bifurcação, 50% de chance de quem não é você achar que vai na direção oposta. Portas: trancadas como por Tranca Arcana, e até dez disfarçadas de parede. Escadas: cheias de teia como Teia, que volta em 10 minutos. Mais um efeito à escolha: Luzes Dançantes em quatro corredores, Boca Mágica em dois lugares, Nuvem Fétida em dois lugares, Rajada de Vento constante num corredor ou sala, ou Sugestão numa área de 1,5m. Você define quem não é afetado e uma senha. Lançada no mesmo lugar por um ano, fica permanente.",
    classes: ["bardo", "mago"],
  },
  {
    id: "proibicao", name: "Proibição", srdName: "Forbiddance", level: 6, school: "Abjuração",
    castingTime: "10 minutos", range: "Toque", duration: "1 dia",
    components: "V, S, M (pouco de água benta, incenso raro e pó de rubi de pelo menos 1.000 po)", ritual: true, concentration: false,
    description: "Protege até 40.000 pés quadrados (cerca de 3.700 m²) de piso, até 9m de altura, contra viagem mágica: ninguém entra por teletransporte, portais ou viagem planar (Astral, Etéreo, plano das fadas, plano das sombras, Mudança de Plano). Escolha celestiais, elementais, fadas, corruptores e/ou mortos-vivos: quando entram pela primeira vez no turno ou começam o turno na área, sofrem 5d10 de dano radiante ou necrótico (escolhido ao conjurar). Quem diz a senha não sofre dano. Lançada no mesmo lugar por 30 dias, dura até ser dissipada.",
    classes: ["clerigo"],
  },

  // Adivinhação
  {
    id: "encontrar-o-caminho", name: "Encontrar o Caminho", srdName: "Find the Path", level: 6, school: "Adivinhação",
    castingTime: "1 minuto", range: "Próprio", duration: "Concentração, até 1 dia",
    components: "V, S, M (ferramentas de adivinhação (ossos, varetas de marfim, cartas, dentes ou runas) de 100 po e objeto do lugar que deseja achar)", ritual: false, concentration: true,
    description: "Mostra a rota física mais curta e direta até um local fixo e específico que você conhece, no mesmo plano. Falha se o destino estiver em outro plano, se mover ou for vago. Você sabe a distância e a direção e, em cada bifurcação, qual caminho é o mais curto (não necessariamente o mais seguro).",
    classes: ["bardo", "clerigo", "druida"],
  },
  {
    id: "visao-da-verdade", name: "Visão da Verdade", srdName: "True Seeing", level: 6, school: "Adivinhação",
    castingTime: "1 ação", range: "Toque", duration: "1 hora",
    components: "V, S, M (unguento para os olhos de 25 po, feito de pó de cogumelo, açafrão e gordura, consumido pela magia)", ritual: false, concentration: false,
    description: "A criatura voluntária tocada ganha visão verdadeira, nota portas secretas escondidas por magia e enxerga o Plano Etéreo, tudo até 36m.",
    classes: ["bardo", "clerigo", "feiticeiro", "bruxo", "mago"],
  },

  // Conjuração
  {
    id: "aliado-planar", name: "Aliado Planar", srdName: "Planar Ally", level: 6, school: "Conjuração",
    castingTime: "10 minutos", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Você pede ajuda a uma entidade poderosa que conhece, que envia um celestial, elemental ou corruptor leal a ela (você pode pedir um pelo nome). Ele não é obrigado a nada: negocie um serviço em troca de pagamento. Referência: 100 po por minuto, 1.000 po por hora ou 10.000 po por dia (até 10 dias), ajustado pelo Mestre. Sem acordo, ele volta ao plano natal.",
    classes: ["clerigo"],
  },
  {
    id: "banquete-dos-herois", name: "Banquete dos Heróis", srdName: "Heroes' Feast", level: 6, school: "Conjuração",
    castingTime: "10 minutos", range: "9m", duration: "Instantâneo",
    components: "V, S, M (tigela incrustada de gemas de pelo menos 1.000 po, consumida pela magia)", ritual: false, concentration: false,
    description: "Surge um grande banquete para você e até doze outras criaturas. Leva 1 hora para comer e os benefícios começam ao fim dela, por 24 horas: cura de todas as doenças e venenos, imunidade a veneno e a ficar Amedrontado, vantagem em TR de Sabedoria e +2d10 no máximo de PV (ganhando os mesmos PV).",
    classes: ["clerigo", "druida"],
  },
  {
    id: "conjurar-fada", name: "Conjurar Fada", srdName: "Conjure Fey", level: 6, school: "Conjuração",
    castingTime: "1 minuto", range: "27m", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Invoca uma fada de ND 6 ou menor (ou um espírito feérico em forma de besta de ND 6 ou menor) num espaço que você vê. É amistosa, tem iniciativa própria e obedece comandos verbais (sem custar ação) que não contrariem sua tendência; sem ordens, só se defende. Some a 0 PV ou quando a magia acaba. Se sua concentração for quebrada, ela fica hostil, pode atacar e só desaparece 1 hora após a invocação.",
    higherLevels: "ND +1 por nível de espaço acima do 6º.",
    classes: ["druida", "bruxo"],
  },
  {
    id: "convocacao-instantanea", name: "Convocação Instantânea", srdName: "Instant Summons", level: 6, school: "Conjuração",
    castingTime: "1 minuto", range: "Toque", duration: "Até ser dissipada",
    components: "V, S, M (safira de 1.000 po)", ritual: true, concentration: false,
    description: "Toque num objeto de até 10 libras (5 kg) e até 1,8m de comprimento: ele recebe uma marca invisível e o nome dele fica gravado na safira (use uma safira diferente a cada vez). Depois, com uma ação, diga o nome e esmague a safira: o objeto surge na sua mão, a qualquer distância ou plano. Se alguém o estiver segurando ou carregando, você descobre quem é e onde está, mais ou menos. Dissipar Magia na safira encerra.",
    classes: ["mago"],
  },
  {
    id: "muralha-de-espinhos", name: "Muralha de Espinhos", srdName: "Wall of Thorns", level: 6, school: "Conjuração",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (punhado de espinhos)", ritual: false, concentration: true,
    description: "Uma muralha de mato espinhoso de até 18m × 3m × 1,5m, ou círculo de 6m de diâmetro e até 6m de altura, que bloqueia a visão. Ao surgir, quem estiver na área faz TR de Destreza: 7d8 de dano perfurante na falha, metade no sucesso. Atravessá-la custa 4 vezes o movimento, e quem entrar pela primeira vez no turno ou terminar o turno nela faz TR de Destreza: 7d8 de dano cortante, metade no sucesso.",
    higherLevels: "Os dois danos +1d8 por nível de espaço acima do 6º.",
    classes: ["druida"],
  },
  {
    id: "palavra-de-retorno", name: "Palavra de Retorno", srdName: "Word of Recall", level: 6, school: "Conjuração",
    castingTime: "1 ação", range: "1,5m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Você e até cinco criaturas voluntárias a até 1,5m se teletransportam na hora para um santuário já designado, aparecendo no espaço livre mais próximo do ponto marcado. Para designá-lo, lance a magia num local dedicado à sua divindade, como um templo. Sem santuário preparado, não tem efeito.",
    classes: ["clerigo"],
  },
  {
    id: "transporte-pelas-plantas", name: "Transporte pelas Plantas", srdName: "Transport via Plants", level: 6, school: "Conjuração",
    castingTime: "1 ação", range: "3m", duration: "1 rodada",
    components: "V, S", ritual: false, concentration: false,
    description: "Liga uma planta inanimada Grande ou maior no alcance a outra planta a qualquer distância no mesmo plano, que você já tenha visto ou tocado. Até o fim, qualquer criatura pode entrar numa e sair pela outra gastando 1,5m de movimento.",
    classes: ["druida"],
  },

  // Encantamento
  {
    id: "danca-irresistivel", name: "Dança Irresistível", srdName: "Irresistible Dance", level: 6, school: "Encantamento",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 minuto",
    components: "V", ritual: false, concentration: true,
    description: "Uma criatura que você vê começa a dançar no lugar (quem não pode ser enfeitiçado é imune): usa todo o movimento dançando sem sair do espaço, tem desvantagem em TR de Destreza e jogadas de ataque, e outros têm vantagem nos ataques contra ela. Com uma ação, ela faz TR de Sabedoria; sucesso encerra.",
    classes: ["bardo", "mago"],
  },
  {
    id: "sugestao-em-massa", name: "Sugestão em Massa", srdName: "Mass Suggestion", level: 6, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "24 horas",
    components: "V, M (língua de cobra e pedaço de favo de mel ou gota de óleo doce)", ritual: false, concentration: false,
    description: "Sugira um curso de ação razoável (uma ou duas frases) a até doze criaturas que você vê e que ouvem e entendem você; quem não pode ser enfeitiçado é imune, e pedir algo obviamente nocivo anula a magia. Cada uma faz TR de Sabedoria e, na falha, segue a sugestão pela duração ou até concluí-la. Pode ser condicionada a um gatilho. Termina para quem você ou seus aliados ferirem.",
    higherLevels: "Espaço de 7º nível: 10 dias. 8º: 30 dias. 9º: um ano e um dia.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },

  // Evocação
  {
    id: "barreira-de-laminas", name: "Barreira de Lâminas", srdName: "Blade Barrier", level: 6, school: "Evocação",
    castingTime: "1 ação", range: "27m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma muralha vertical de lâminas giratórias de até 30m × 6m × 1,5m, ou anel de até 18m de diâmetro. Dá três quartos de cobertura e seu espaço é terreno difícil. Quem entrar pela primeira vez no turno ou começar o turno nela faz TR de Destreza: 6d10 de dano cortante na falha, metade no sucesso.",
    classes: ["clerigo"],
  },
  {
    id: "contingencia", name: "Contingência", srdName: "Contingency", level: 6, school: "Evocação",
    castingTime: "10 minutos", range: "Próprio", duration: "10 dias",
    components: "V, S, M (estatueta sua de marfim decorada com gemas de pelo menos 1.500 po)", ritual: false, concentration: false,
    description: "Escolha uma magia de 5º nível ou menor, de 1 ação, que possa mirar você, e lance-a junto (gastando os dois espaços). Ela só tem efeito quando ocorrer a condição que você descrever, e só em você. Só uma contingência por vez; acaba se o componente material sair de você.",
    classes: ["mago"],
  },
  {
    id: "cura-completa", name: "Cura Completa", srdName: "Heal", level: 6, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma criatura que você vê recupera 70 PV e fica livre de cegueira, surdez e doenças. Não afeta constructos nem mortos-vivos.",
    higherLevels: "+10 PV de cura por nível de espaço acima do 6º.",
    classes: ["clerigo", "druida"],
  },
  {
    id: "esfera-congelante", name: "Esfera Congelante", srdName: "Freezing Sphere", level: 6, school: "Evocação",
    castingTime: "1 ação", range: "90m", duration: "Instantâneo",
    components: "V, S, M (pequena esfera de cristal)", ritual: false, concentration: false,
    description: "Um globo de frio explode numa esfera de 18m de raio. TR de Constituição: 10d6 de dano de frio na falha, metade no sucesso. Em água, congela 15cm de profundidade num quadrado de 9m por 1 minuto, prendendo quem nada na superfície (teste de Força contra a CD para se soltar). Você pode guardar o globo: ele pode ser arremessado a 12m ou com funda e explode sozinho após 1 minuto.",
    higherLevels: "+1d6 por nível de espaço acima do 6º.",
    classes: ["mago"],
  },
  {
    id: "muralha-de-gelo", name: "Muralha de Gelo", srdName: "Wall of Ice", level: 6, school: "Evocação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 10 minutos",
    components: "V, S, M (pequeno pedaço de quartzo)", ritual: false, concentration: true,
    description: "Cria sobre uma superfície sólida uma muralha de gelo de 30cm de espessura: domo ou esfera de até 3m de raio, ou até dez painéis de 3m × 3m ligados. Quem estiver no espaço dela é empurrado para um lado e faz TR de Destreza: 10d6 de dano de frio na falha, metade no sucesso. Cada trecho de 3m tem CA 12, 30 PV e vulnerabilidade a fogo. Um trecho destruído deixa ar gelado: quem o atravessar pela primeira vez no turno faz TR de Constituição, 5d6 de dano de frio na falha, metade no sucesso.",
    higherLevels: "+2d6 no dano ao surgir e +1d6 no ar gelado por nível de espaço acima do 6º.",
    classes: ["mago"],
  },
  {
    id: "raio-solar", name: "Raio Solar", srdName: "Sunbeam", level: 6, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (linha de 18m)", duration: "Concentração, até 1 minuto",
    components: "V, S, M (lupa)", ritual: false, concentration: true,
    description: "Uma linha de luz de 18m por 1,5m. TR de Constituição: na falha, 6d8 de dano radiante e Cego até o seu próximo turno; no sucesso, metade e sem cegueira. Mortos-vivos e limos têm desvantagem. Com uma ação, cria nova linha a cada turno. Um ponto de luz solar na sua mão ilumina 9m com luz plena e mais 9m com penumbra.",
    classes: ["druida", "feiticeiro", "mago"],
  },
  {
    id: "relampago-em-cadeia", name: "Relâmpago em Cadeia", srdName: "Chain Lightning", level: 6, school: "Evocação",
    castingTime: "1 ação", range: "45m", duration: "Instantâneo",
    components: "V, S, M (pouco de pelo; pedaço de âmbar, vidro ou vareta de cristal; e três alfinetes de prata)", ritual: false, concentration: false,
    description: "Um raio atinge um alvo que você vê e salta para até três outros a até 9m do primeiro (cada alvo só leva um raio). TR de Destreza: 10d8 de dano elétrico na falha, metade no sucesso.",
    higherLevels: "+1 raio adicional por nível de espaço acima do 6º.",
    classes: ["feiticeiro", "mago"],
  },

  // Ilusão
  {
    id: "ilusao-programada", name: "Ilusão Programada", srdName: "Programmed Illusion", level: 6, school: "Ilusão",
    castingTime: "1 ação", range: "36m", duration: "Até ser dissipada",
    components: "V, S, M (pouco de lã e pó de jade de pelo menos 25 po)", ritual: false, concentration: false,
    description: "Cria a ilusão de um objeto, criatura ou fenômeno visível, de até um cubo de 9m, que fica imperceptível até um gatilho visual ou sonoro ocorrer a até 9m da área. Então ela executa uma cena programada de até 5 minutos, com sons, e fica inativa por 10 minutos antes de poder disparar de novo. Coisas a atravessam. Com uma ação, quem examinar pode fazer Inteligência (Investigação) contra a CD; ao perceber, vê através da imagem.",
    classes: ["bardo", "mago"],
  },

  // Necromancia
  {
    id: "criar-mortos-vivos", name: "Criar Mortos-Vivos", srdName: "Create Undead", level: 6, school: "Necromancia",
    castingTime: "1 minuto", range: "3m", duration: "Instantâneo",
    components: "V, S, M (para cada cadáver, pote de barro com terra de cova, pote de barro com água salobra e pedra de ônix negro de 150 po)", ritual: false, concentration: false,
    description: "Só à noite. Até três cadáveres de humanoides Médios ou Pequenos no alcance viram carniçais sob seu controle. Com uma ação bônus, você comanda os que estiverem a até 36m (ordem específica ou geral, como guardar um corredor); sem ordens, só se defendem. O controle dura 24 horas; lançar a magia de novo sobre até três deles antes disso renova o controle.",
    higherLevels: "Com espaço de 7º nível, até quatro carniçais; de 8º, até cinco carniçais ou dois lívidos/aparições; de 9º, até seis carniçais, três lívidos/aparições ou duas múmias.",
    classes: ["clerigo", "bruxo", "mago"],
  },
  {
    id: "circulo-da-morte", name: "Círculo da Morte", srdName: "Circle of Death", level: 6, school: "Necromancia",
    castingTime: "1 ação", range: "45m", duration: "Instantâneo",
    components: "V, S, M (pó de pérola negra esmagada de pelo menos 500 po)", ritual: false, concentration: false,
    description: "Uma esfera de energia negativa de 18m de raio parte de um ponto no alcance. Cada criatura na área faz TR de Constituição: 8d6 de dano necrótico na falha, metade no sucesso.",
    higherLevels: "+2d6 por nível de espaço acima do 6º.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "ferir", name: "Ferir", srdName: "Harm", level: 6, school: "Necromancia",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma doença virulenta atinge uma criatura que você vê. TR de Constituição: 14d6 de dano necrótico na falha, metade no sucesso; o dano não reduz os PV abaixo de 1. Na falha, o máximo de PV dela também cai, por 1 hora, no valor do dano necrótico sofrido; efeitos que curam doença restauram o máximo antes disso.",
    classes: ["clerigo"],
  },
  {
    id: "olhar-nefasto", name: "Olhar Nefasto", srdName: "Eyebite", level: 6, school: "Necromancia",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Seus olhos viram um vazio sombrio. Uma criatura que você vê a até 18m faz TR de Sabedoria ou sofre um efeito à sua escolha; a cada turno, com sua ação, você pode mirar outra (não quem já passou no TR). Adormecido: fica Inconsciente até sofrer dano ou ser sacudido. Em pânico: Amedrontado, usa Disparada para fugir de você pelo caminho mais seguro; termina se ficar a 18m sem ver você. Nauseado: desvantagem em ataques e testes de atributo, repetindo o TR no fim de cada turno.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "recipiente-arcano", name: "Recipiente Arcano", srdName: "Magic Jar", level: 6, school: "Necromancia",
    castingTime: "1 minuto", range: "Próprio", duration: "Até ser dissipada",
    components: "V, S, M (gema, cristal, relicário ou outro recipiente ornamental de pelo menos 500 po)", ritual: false, concentration: false,
    description: "Seu corpo fica catatônico e a alma entra no recipiente. Dali você percebe o entorno, mas só pode projetar a alma até 30m: voltar ao corpo (encerra) ou tentar possuir um humanoide que você vê (protegidos por Proteção contra o Mal e o Bem ou Círculo Mágico são imunes). O alvo faz TR de Carisma; na falha, você toma o corpo e a alma dele vai para o recipiente; no sucesso, não pode tentar de novo por 24 horas. Possuindo, usa as estatísticas do corpo, mas mantém tendência, Inteligência, Sabedoria, Carisma e suas características de classe. Se o hospedeiro morrer, TR de Carisma contra sua própria CD para voltar ao recipiente (a até 30m) ou você morre. Se o recipiente for destruído ou a magia acabar, sua alma volta ao corpo; se ele estiver a mais de 30m ou morto, você morre.",
    classes: ["mago"],
  },

  // Transmutação
  {
    id: "caminhar-no-vento", name: "Caminhar no Vento", srdName: "Wind Walk", level: 6, school: "Transmutação",
    castingTime: "1 minuto", range: "9m", duration: "8 horas",
    components: "V, S, M (chama e água benta)", ritual: false, concentration: false,
    description: "Você e até dez criaturas voluntárias que você vê viram nuvens: voo de 90m e resistência a dano de armas não mágicas. Nessa forma, só podem usar Disparada ou voltar ao normal, o que leva 1 minuto (Incapacitado e sem se mover); podem voltar a ser nuvem da mesma forma. Se a magia acabar em pleno voo, a criatura desce 18m por rodada por 1 minuto em segurança; depois disso, cai o resto.",
    classes: ["druida"],
  },
  {
    id: "carne-em-pedra", name: "Carne em Pedra", srdName: "Flesh to Stone", level: 6, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pitada de cal, água e terra)", ritual: false, concentration: true,
    description: "Uma criatura de carne que você vê faz TR de Constituição; na falha, fica Restringida enquanto endurece. No fim de cada turno ela repete o TR: três sucessos encerram a magia, três falhas a deixam Petrificada pela duração (não precisam ser seguidos). Se mantiver a concentração pela duração inteira, a petrificação fica até ser removida. Partes quebradas enquanto pedra ficam deformadas ao voltar.",
    classes: ["bruxo", "mago"],
  },
  {
    id: "desintegrar", name: "Desintegrar", srdName: "Disintegrate", level: 6, school: "Transmutação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S, M (pedra-ímã e pitada de poeira)", ritual: false, concentration: false,
    description: "Um raio verde contra criatura, objeto ou criação de força que você vê. Criatura faz TR de Destreza: na falha, 10d6 + 40 de dano de força; se cair a 0 PV, vira pó com o que carrega (exceto itens mágicos) e só volta com Ressurreição Verdadeira ou Desejo. Desintegra automaticamente objeto não mágico ou criação de força Grande ou menor; se for maior, um cubo de 3m dela. Itens mágicos não são afetados.",
    higherLevels: "+3d6 por nível de espaço acima do 6º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "mover-terra", name: "Mover Terra", srdName: "Move Earth", level: 6, school: "Transmutação",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 2 horas",
    components: "V, S, M (lâmina de ferro e saquinho com mistura de solos (argila, terra e areia))", ritual: false, concentration: true,
    description: "Remodela terra, areia ou argila numa área de até 12m de lado: elevar ou baixar o terreno, abrir ou fechar valas, erguer ou derrubar muros, formar pilares, tudo até metade da maior dimensão da área (6m num quadrado de 12m). Cada mudança leva 10 minutos, e a cada 10 minutos de concentração você pode escolher nova área. Lento demais para prender ou ferir criaturas. Não afeta pedra natural nem construções de pedra; estruturas podem desabar se ficarem instáveis. As plantas vão junto com a terra.",
    classes: ["druida", "feiticeiro", "mago"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 7º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "simbolo", name: "Símbolo", srdName: "Symbol", level: 7, school: "Abjuração",
    castingTime: "1 minuto", range: "Toque", duration: "Até ser dissipada ou ativada",
    components: "V, S, M (mercúrio, fósforo, e diamante e opala em pó valendo juntos 1.000 po ou mais; consumidos ao conjurar)", ritual: false, concentration: false,
    description: "Inscreve um glifo quase invisível numa superfície (até 3m de diâmetro) ou num objeto que se fecha; achá-lo exige Inteligência (Investigação) contra a CD, e mover o objeto mais de 3m desfaz a magia. Você define gatilho e exceções. Ao disparar, ilumina com penumbra uma esfera de 18m de raio por 10 minutos e afeta quem está nela, entra pela primeira vez no turno ou termina o turno lá. Escolha: Morte (TR de Constituição, 10d10 necrótico, metade no sucesso); Discórdia (Con, discute por 1 minuto, desvantagem em ataques e testes); Medo (Sab, Amedrontado por 1 minuto, larga o que segura e se afasta 9m por turno); Desespero (Car, 1 minuto sem atacar nem afetar ninguém de forma nociva); Insanidade (Int, 1 minuto sem agir, entender, ler ou falar com sentido, o Mestre move); Dor (Con, Incapacitado por 1 minuto); Sono (Sab, Inconsciente por 10 minutos, acorda com dano ou sacudido); Atordoamento (Sab, Atordoado por 1 minuto).",
    classes: ["bardo", "clerigo", "mago"],
  },

  // Conjuração
  {
    id: "conjurar-celestial", name: "Conjurar Celestial", srdName: "Conjure Celestial", level: 7, school: "Conjuração",
    castingTime: "1 minuto", range: "27m", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Invoca um celestial de ND 4 ou menor num espaço que você vê. É amistoso, tem iniciativa própria e obedece comandos verbais (sem custar ação) que não contrariem sua tendência; sem ordens, só se defende. Some a 0 PV ou quando a magia acaba. O Mestre tem as estatísticas.",
    higherLevels: "Com espaço de 9º nível, ND 5 ou menor.",
    classes: ["clerigo"],
  },
  {
    id: "mansao-magnifica", name: "Mansão Magnífica", srdName: "Magnificent Mansion", level: 7, school: "Conjuração",
    castingTime: "1 minuto", range: "90m", duration: "24 horas",
    components: "V, S, M (portal em miniatura de marfim, pedaço de mármore polido e colherzinha de prata, cada de pelo menos 5 po)", ritual: false, concentration: false,
    description: "Conjura uma moradia extradimensional com uma entrada de 1,5m × 3m, que você abre ou fecha a até 9m (fechada, fica invisível). Só você e as criaturas designadas entram. Dentro, até 50 cubos de 3m na planta que quiser, mobiliados a seu gosto, com comida para um banquete de nove pratos para 100 pessoas e 100 criados quase transparentes que obedecem a qualquer tarefa doméstica, mas não atacam nem ferem ninguém. Objetos retirados viram fumaça. Ao fim, quem estiver dentro é expelido perto da entrada.",
    classes: ["bardo", "mago"],
  },
  {
    id: "mudanca-de-plano", name: "Mudança de Plano", srdName: "Plane Shift", level: 7, school: "Conjuração",
    castingTime: "1 ação", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (vara de metal bifurcada de pelo menos 250 po, sintonizada com plano)", ritual: false, concentration: false,
    description: "Você e até oito criaturas voluntárias de mãos dadas vão para outro plano, num destino descrito em termos gerais, ou para um círculo de teletransporte cuja sequência de símbolos você conheça. Também serve para banir: ataque mágico corpo a corpo contra uma criatura ao alcance; no acerto, TR de Carisma ou ela vai para um local aleatório do plano escolhido e precisa voltar por conta própria.",
    classes: ["clerigo", "druida", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "teletransporte", name: "Teletransporte", srdName: "Teleport", level: 7, school: "Conjuração",
    castingTime: "1 ação", range: "3m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Leva você e até oito criaturas voluntárias que você vê, ou um objeto que caiba num cubo de 3m, a um destino conhecido no mesmo plano. O Mestre rola d100 conforme a familiaridade (contratempo / área parecida / fora do alvo / no alvo): círculo permanente ou objeto associado, sempre no alvo; muito familiar 01–05 / 06–13 / 14–24 / 25–100; visto casualmente 01–33 / 34–43 / 44–53 / 54–100; visto uma vez ou descrição 01–43 / 44–53 / 54–73 / 74–100; destino falso 01–50 contratempo, 51–100 área parecida. Fora do alvo: longe 1d10 × 1d10 % da distância, em direção aleatória. Contratempo: 3d10 de dano de força e nova rolagem.",
    classes: ["bardo", "feiticeiro", "mago"],
  },

  // Evocação
  {
    id: "bola-de-fogo-de-explosao-retardada", name: "Bola de Fogo de Explosão Retardada", srdName: "Delayed Blast Fireball", level: 7, school: "Evocação",
    castingTime: "1 ação", range: "45m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (bolinha de guano de morcego e enxofre)", ritual: false, concentration: true,
    description: "Uma conta brilhante fica num ponto no alcance. Quando a magia acaba (você encerra ou perde a concentração), explode numa esfera de 6m de raio que contorna cantos: TR de Destreza, dano de fogo igual ao acumulado na falha, metade no sucesso. Base de 12d6, +1d6 a cada fim de turno seu sem explodir. Quem tocar a conta faz TR de Destreza: na falha ela explode; no sucesso, pode arremessá-la até 12m e ela explode ao bater.",
    higherLevels: "Dano base +1d6 por nível de espaço acima do 7º.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "espada-arcana", name: "Espada Arcana", srdName: "Arcane Sword", level: 7, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (espada em miniatura de platina com cabo e pomo de cobre e zinco, de 250 po)", ritual: false, concentration: true,
    description: "Uma espada de força flutua no alcance. Ao surgir, ataque mágico corpo a corpo contra alvo a até 1,5m dela: 3d10 de dano de força. Com uma ação bônus em cada turno, move a espada até 6m e repete o ataque.",
    classes: ["bardo", "mago"],
  },
  {
    id: "jato-prismatico", name: "Jato Prismático", srdName: "Prismatic Spray", level: 7, school: "Evocação",
    castingTime: "1 ação", range: "Próprio (cone de 18m)", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Oito raios coloridos num cone de 18m. Cada criatura faz TR de Destreza e rola d8 para a cor: 1 vermelho, 10d6 de fogo; 2 laranja, 10d6 de ácido; 3 amarelo, 10d6 elétrico; 4 verde, 10d6 de veneno; 5 azul, 10d6 de frio (metade no sucesso nesses cinco); 6 anil, na falha fica Restringida e faz TR de Constituição no fim de cada turno, três sucessos encerram e três falhas a deixam Petrificada para sempre; 7 violeta, na falha fica Cega e faz TR de Sabedoria no início do seu próximo turno, falhando vai para outro plano escolhido pelo Mestre; 8 dois raios (role mais duas vezes, ignorando 8).",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "jaula-de-forca", name: "Jaula de Força", srdName: "Forcecage", level: 7, school: "Evocação",
    castingTime: "1 ação", range: "30m", duration: "1 hora",
    components: "V, S, M (pó de rubi de 1.500 po)", ritual: false, concentration: false,
    description: "Uma prisão cúbica invisível e imóvel: jaula de até 6m de lado (barras de 1,25cm com vãos de 1,25cm) ou caixa sólida de até 3m, que bloqueia matéria e magias. Quem estiver todo dentro fica preso; quem estiver em parte é empurrado para fora. Sair por teletransporte ou viagem planar exige TR de Carisma; na falha, o efeito é desperdiçado. Também bloqueia o Plano Etéreo e não pode ser dissipada por Dissipar Magia.",
    classes: ["bardo", "bruxo", "mago"],
  },
  {
    id: "palavra-divina", name: "Palavra Divina", srdName: "Divine Word", level: 7, school: "Evocação",
    castingTime: "1 ação bônus", range: "9m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Qualquer número de criaturas que você vê e que ouvem você faz TR de Carisma. Na falha, conforme os PV atuais: 50 ou menos, Surdo por 1 minuto; 40 ou menos, Surdo e Cego por 10 minutos; 30 ou menos, Cego, Surdo e Atordoado por 1 hora; 20 ou menos, morre na hora. Celestial, elemental, fada ou corruptor que falhar volta ao plano de origem e não retorna por 24 horas, salvo por Desejo.",
    classes: ["clerigo"],
  },
  {
    id: "tempestade-de-fogo", name: "Tempestade de Fogo", srdName: "Fire Storm", level: 7, school: "Evocação",
    castingTime: "1 ação", range: "45m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Chamas enchem até dez cubos de 3m ligados, arrumados como quiser. TR de Destreza: 7d10 de dano de fogo na falha, metade no sucesso. Incendeia objetos inflamáveis soltos; você pode poupar as plantas.",
    classes: ["clerigo", "druida", "feiticeiro"],
  },

  // Ilusão
  {
    id: "miragem-arcana", name: "Miragem Arcana", srdName: "Mirage Arcane", level: 7, school: "Ilusão",
    castingTime: "10 minutos", range: "Visão", duration: "10 dias",
    components: "V, S", ritual: false, concentration: false,
    description: "Uma área de até 1,5 km × 1,5 km passa a parecer, soar, cheirar e até ter textura de outro terreno, mantendo o formato geral; pode alterar ou adicionar estruturas, mas não criaturas. Como engana o tato, pode criar ou remover terreno difícil. Pedaços levados para fora da área somem. Visão verdadeira revela a forma real, mas a criatura ainda interage fisicamente com a ilusão.",
    classes: ["bardo", "druida", "mago"],
  },
  {
    id: "projetar-imagem", name: "Projetar Imagem", srdName: "Project Image", level: 7, school: "Ilusão",
    castingTime: "1 ação", range: "750 km", duration: "Concentração, até 1 dia",
    components: "V, S, M (pequena réplica de você feita com materiais de pelo menos 5 po)", ritual: false, concentration: true,
    description: "Cria uma cópia ilusória e intangível de você em qualquer lugar no alcance que você já viu, mesmo com obstáculos no caminho. Some se sofrer dano. Com uma ação, move-a até o dobro do seu deslocamento e a faz falar e gesticular; com ação bônus, passa a ver e ouvir por ela (cego e surdo para o seu entorno) ou volta aos seus sentidos. Coisas a atravessam; com uma ação, Inteligência (Investigação) contra a CD revela a ilusão.",
    classes: ["bardo", "mago"],
  },
  {
    id: "simulacro", name: "Simulacro", srdName: "Simulacrum", level: 7, school: "Ilusão",
    castingTime: "12 horas", range: "Toque", duration: "Até ser dissipada",
    components: "V, S, M (neve ou gelo suficiente para cópia em tamanho real; cabelo, unhas ou outra parte do corpo da criatura dentro da neve; e pó de rubi de 1.500 po espalhado sobre a cópia, consumido pela magia)", ritual: false, concentration: false,
    description: "Cria, de gelo ou neve, uma cópia parcialmente real de uma besta ou humanoide que fique no alcance durante a conjuração. Tem as estatísticas do original, mas metade do máximo de PV e nenhum equipamento. Obedece você e age no seu turno. Não aprende, não sobe de nível e não recupera espaços de magia. Reparar custa 100 po em ervas e minerais por PV. Derrete a 0 PV; lançar a magia de novo destrói a cópia anterior.",
    classes: ["mago"],
  },

  // Necromancia
  {
    id: "dedo-da-morte", name: "Dedo da Morte", srdName: "Finger of Death", level: 7, school: "Necromancia",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Energia negativa atravessa uma criatura que você vê. TR de Constituição: 7d8 + 30 de dano necrótico na falha, metade no sucesso. Humanoide morto por esta magia se ergue no início do seu próximo turno como zumbi permanentemente sob seu comando.",
    classes: ["feiticeiro", "bruxo", "mago"],
  },
  {
    id: "ressurreicao", name: "Ressurreição", srdName: "Resurrection", level: 7, school: "Necromancia",
    castingTime: "1 hora", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (diamante de pelo menos 1.000 po, consumido pela magia)", ritual: false, concentration: false,
    description: "Toque numa criatura morta há no máximo um século, que não morreu de velhice e não é morta-viva: se a alma quiser, volta com todos os PV, sem venenos e doenças comuns, com ferimentos fechados e partes repostas. Doenças mágicas e maldições continuam. Tem −4 em ataques, TR e testes, reduzido em 1 por descanso longo. Se morta há um ano ou mais, você não lança magias e tem desvantagem em tudo até um descanso longo.",
    classes: ["bardo", "clerigo"],
  },

  // Transmutação
  {
    id: "forma-eterea", name: "Forma Etérea", srdName: "Etherealness", level: 7, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio", duration: "Até 8 horas",
    components: "V, S", ritual: false, concentration: false,
    description: "Você entra na Fronteira Etérea. Move-se em qualquer direção (subir ou descer custa o dobro), vê o plano de origem em cinza até 18m e só afeta ou é afetado por criaturas no Plano Etéreo; atravessa objetos do plano de origem. Ao fim, volta ao ponto em que está; se estiver dentro de algo sólido, é empurrado ao espaço livre mais próximo e sofre dano de força igual ao dobro dos pés deslocados.",
    higherLevels: "Afeta até três criaturas voluntárias (incluindo você) a até 3m por nível de espaço acima do 7º.",
    classes: ["bardo", "clerigo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "inverter-gravidade", name: "Inverter Gravidade", srdName: "Reverse Gravity", level: 7, school: "Transmutação",
    castingTime: "1 ação", range: "30m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pedra-ímã e limalha de ferro)", ritual: false, concentration: true,
    description: "A gravidade se inverte num cilindro de 15m de raio e 30m de altura. Criaturas e objetos soltos caem para cima até o topo; uma criatura pode fazer TR de Destreza para se agarrar a algo fixo ao alcance. Quem bate num teto sofre dano de queda normal. Ao fim, tudo cai de volta.",
    classes: ["druida", "feiticeiro", "mago"],
  },
  {
    id: "isolamento", name: "Isolamento", srdName: "Sequester", level: 7, school: "Transmutação",
    castingTime: "1 ação", range: "Toque", duration: "Até ser dissipada",
    components: "V, S, M (pó de diamante, esmeralda, rubi e safira de pelo menos 5.000 po, consumido pela magia)", ritual: false, concentration: false,
    description: "Uma criatura voluntária ou objeto tocado fica invisível e não pode ser alvo de adivinhação nem visto por sensores de vidência. Criatura entra em animação suspensa e não envelhece. Você pode definir uma condição para encerrar, que precisa ocorrer ou ser visível a até 1,5 km do alvo. Também acaba se o alvo sofrer dano.",
    classes: ["mago"],
  },
  {
    id: "regenerar", name: "Regenerar", srdName: "Regenerate", level: 7, school: "Transmutação",
    castingTime: "1 minuto", range: "Toque", duration: "1 hora",
    components: "V, S, M (moinho de orações e água benta)", ritual: false, concentration: false,
    description: "A criatura tocada recupera 4d8 + 15 PV e, pela duração, mais 1 PV no início de cada turno (10 PV por minuto). Membros decepados voltam a crescer em 2 minutos; se você segurar a parte cortada junto ao coto, ela se une na hora.",
    classes: ["bardo", "clerigo", "druida"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 8º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "aura-sagrada", name: "Aura Sagrada", srdName: "Holy Aura", level: 8, school: "Abjuração",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 minuto",
    components: "V, S, M (relicário minúsculo de pelo menos 1.000 po com relíquia sagrada)", ritual: false, concentration: true,
    description: "Criaturas escolhidas a até 9m de você emitem penumbra em 1,5m, têm vantagem em todos os TR, e outros têm desvantagem nos ataques contra elas. Corruptor ou morto-vivo que acertar uma delas corpo a corpo faz TR de Constituição ou fica Cego até a magia acabar.",
    classes: ["clerigo"],
  },
  {
    id: "campo-antimagia", name: "Campo Antimagia", srdName: "Antimagic Field", level: 8, school: "Abjuração",
    castingTime: "1 ação", range: "Próprio (esfera de 3m de raio)", duration: "Concentração, até 1 hora",
    components: "V, S, M (pitada de ferro em pó ou limalha de ferro)", ritual: false, concentration: true,
    description: "Uma esfera invisível de 3m de raio se move com você. Dentro, magias não podem ser lançadas, magias ativas e propriedades de itens mágicos ficam suprimidas, criaturas invocadas somem temporariamente e teletransporte e viagem planar não funcionam. Magias com alvo dentro não têm efeito e áreas de magia não entram. Só artefatos e divindades escapam. Dissipar Magia não afeta a esfera.",
    classes: ["clerigo", "mago"],
  },
  {
    id: "mente-em-branco", name: "Mente em Branco", srdName: "Mind Blank", level: 8, school: "Abjuração",
    castingTime: "1 ação", range: "Toque", duration: "24 horas",
    components: "V, S", ritual: false, concentration: false,
    description: "A criatura voluntária tocada fica imune a dano psíquico, a qualquer efeito que perceba emoções ou leia pensamentos, a magias de adivinhação e à condição Enfeitiçado. Protege até contra Desejo e efeitos de poder parecido sobre a mente ou para obter informação sobre ela.",
    classes: ["bardo", "mago"],
  },

  // Conjuração
  {
    id: "labirinto", name: "Labirinto", srdName: "Maze", level: 8, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 10 minutos",
    components: "V, S", ritual: false, concentration: true,
    description: "Bane uma criatura que você vê para um semiplano labiríntico. Com uma ação, ela faz teste de Inteligência CD 20 para escapar (minotauros escapam automaticamente). Ao fim, volta ao espaço de onde saiu ou ao mais próximo livre.",
    classes: ["mago"],
  },
  {
    id: "nuvem-incendiaria", name: "Nuvem Incendiária", srdName: "Incendiary Cloud", level: 8, school: "Conjuração",
    castingTime: "1 ação", range: "45m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma nuvem de fumaça e brasas de 6m de raio, que contorna cantos e deixa a área muito obscurecida, até um vento moderado (16 km/h ou mais) dispersá-la. Ao surgir, e quando alguém entra pela primeira vez no turno ou termina o turno nela, TR de Destreza: 10d8 de dano de fogo na falha, metade no sucesso. No início de cada turno seu, ela se move 3m para longe de você, na direção que escolher.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "semiplano", name: "Semiplano", srdName: "Demiplane", level: 8, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "1 hora",
    components: "S", ritual: false, concentration: false,
    description: "Cria uma porta sombria numa superfície plana que você vê, que leva a um semiplano: sala vazia de 9m em cada dimensão, de madeira ou pedra. Ao fim, a porta some e quem estiver lá dentro fica preso. A cada conjuração, cria um novo semiplano ou liga a porta a um já criado, ou a um de outra criatura que você conheça.",
    classes: ["bruxo", "mago"],
  },

  // Encantamento
  {
    id: "antipatia-simpatia", name: "Antipatia/Simpatia", srdName: "Antipathy/Sympathy", level: 8, school: "Encantamento",
    castingTime: "1 hora", range: "18m", duration: "10 dias",
    components: "V, S, M (pedaço de alúmen embebido em vinagre para antipatia, ou gota de mel para simpatia)", ritual: false, concentration: false,
    description: "Dá a um objeto ou criatura Enorme ou menor, ou a uma área de até um cubo de 60m, uma aura contra ou a favor de um tipo de criatura inteligente que você nomear. Antipatia: quem é desse tipo e vê o alvo ou chega a até 18m faz TR de Sabedoria ou fica Amedrontado e foge até não vê-lo. Simpatia: TR de Sabedoria ou usa o movimento para chegar perto e não se afasta por vontade própria; se o alvo o ferir, repete o TR. Quem terminar o turno longe (mais de 18m e sem ver o alvo) repete o TR, e há outro a cada 24 horas; quem passa fica imune por 1 minuto.",
    classes: ["druida", "mago"],
  },
  {
    id: "debilidade-mental", name: "Debilidade Mental", srdName: "Feeblemind", level: 8, school: "Encantamento",
    castingTime: "1 ação", range: "45m", duration: "Instantâneo",
    components: "V, S, M (punhado de esferas de argila, cristal, vidro ou mineral)", ritual: false, concentration: false,
    description: "Uma criatura que você vê sofre 4d6 de dano psíquico e faz TR de Inteligência. Na falha, Inteligência e Carisma viram 1: não lança magias, não ativa itens mágicos, não entende idiomas nem se comunica, mas reconhece, segue e protege os amigos. Repete o TR a cada 30 dias. Restauração Maior, Cura Completa ou Desejo encerram.",
    classes: ["bardo", "druida", "bruxo", "mago"],
  },
  {
    id: "dominar-monstro", name: "Dominar Monstro", srdName: "Dominate Monster", level: 8, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 hora",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma criatura que você vê faz TR de Sabedoria (vantagem se estiver lutando com você ou aliados) ou fica Enfeitiçada. Por telepatia, você dá ordens simples sem gastar ação; com uma ação, assume controle total até o fim do próximo turno dela. Sempre que sofrer dano, ela repete o TR.",
    higherLevels: "Com espaço de 9º nível, até 8 horas.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },
  {
    id: "palavra-de-poder-atordoar", name: "Palavra de Poder: Atordoar", srdName: "Power Word Stun", level: 8, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Uma criatura que você vê com 150 PV ou menos fica Atordoada; com mais, nada acontece. No fim de cada turno dela, TR de Constituição; sucesso encerra.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },

  // Evocação
  {
    id: "explosao-solar", name: "Explosão Solar", srdName: "Sunburst", level: 8, school: "Evocação",
    castingTime: "1 ação", range: "45m", duration: "Instantâneo",
    components: "V, S, M (fogo e pedaço de pedra-do-sol)", ritual: false, concentration: false,
    description: "Luz solar num raio de 18m. TR de Constituição: na falha, 12d6 de dano radiante e Cego por 1 minuto; no sucesso, metade e sem cegueira. Mortos-vivos e limos têm desvantagem. O cego repete o TR no fim de cada turno. Dissipa escuridão mágica na área.",
    classes: ["druida", "feiticeiro", "mago"],
  },
  {
    id: "terremoto", name: "Terremoto", srdName: "Earthquake", level: 8, school: "Evocação",
    castingTime: "1 ação", range: "150m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (pitada de terra, pedaço de rocha e torrão de argila)", ritual: false, concentration: true,
    description: "Um tremor num círculo de 30m de raio: terreno difícil; quem está concentrado no chão faz TR de Constituição ou perde a concentração; ao conjurar e no fim de cada turno, quem está no chão faz TR de Destreza ou fica Caído. Fendas: 1d6 fendas de 1d10 × 3m de profundidade e 3m de largura se abrem; TR de Destreza para não cair. Estruturas: 50 de dano contundente por turno; se desabarem, quem estiver perto faz TR de Destreza, 5d6 de dano contundente, Caído e soterrado (Força (Atletismo) CD 20 para sair), ou metade no sucesso.",
    classes: ["clerigo", "druida", "feiticeiro"],
  },

  // Necromancia
  {
    id: "clone", name: "Clone", srdName: "Clone", level: 8, school: "Necromancia",
    castingTime: "1 hora", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (diamante de pelo menos 1.000 po e pelo menos 1 polegada cúbica (cerca de 16 cm³) de carne da criatura, consumidos pela magia, e recipiente lacrável de pelo menos 2.000 po que caiba criatura Média)", ritual: false, concentration: false,
    description: "Cria uma cópia inerte de uma criatura viva, que cresce num recipiente lacrado e amadurece em 120 dias (pode ser mais jovem). Se o original morrer depois disso, a alma vai para o clone, se quiser, com a mesma personalidade, memórias e capacidades, mas sem o equipamento. O corpo antigo não pode mais ser revivido.",
    classes: ["mago"],
  },

  // Transmutação
  {
    id: "controlar-o-clima", name: "Controlar o Clima", srdName: "Control Weather", level: 8, school: "Transmutação",
    castingTime: "10 minutos", range: "Próprio (raio de 7,5 km)", duration: "Concentração, até 8 horas",
    components: "V, S, M (incenso queimando e água com pedacinhos de terra e madeira)", ritual: false, concentration: true,
    description: "Ao ar livre, você controla o clima num raio de 7,5 km. Muda precipitação, temperatura e vento um estágio por vez, levando 1d4 × 10 minutos para cada mudança. Precipitação: limpo, poucas nuvens, nublado ou neblina, chuva/granizo/neve, temporal. Temperatura: calor insuportável, quente, morno, fresco, frio, frio ártico. Vento: calmo, moderado, forte, ventania, tempestade (pode mudar a direção). Ao fim, volta ao normal aos poucos.",
    classes: ["clerigo", "druida", "mago"],
  },
  {
    id: "forma-animal", name: "Forma Animal", srdName: "Animal Shapes", level: 8, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 24 horas",
    components: "V, S", ritual: false, concentration: true,
    description: "Qualquer número de criaturas voluntárias que você vê vira uma besta Grande ou menor de ND 4 ou menor (cada uma a sua); com uma ação, você troca as formas nos turnos seguintes. Assumem estatísticas e PV da besta, mantendo tendência, Inteligência, Sabedoria e Carisma; a 0 PV voltam e o dano excedente passa adiante. Não falam nem lançam magias; o equipamento se funde à forma.",
    classes: ["druida"],
  },
  {
    id: "labia", name: "Lábia", srdName: "Glibness", level: 8, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio", duration: "1 hora",
    components: "V", ritual: false, concentration: false,
    description: "Até o fim, ao fazer um teste de Carisma você pode trocar o resultado do dado por 15. Magias que detectam mentira sempre indicam que você diz a verdade.",
    classes: ["bardo", "bruxo"],
  },
  // ─────────────────────────────────────────────────────────────────────────
  // MAGIAS DE 9º NÍVEL
  // ─────────────────────────────────────────────────────────────────────────

  // Abjuração
  {
    id: "aprisionamento", name: "Aprisionamento", srdName: "Imprisonment", level: 9, school: "Abjuração",
    castingTime: "1 minuto", range: "9m", duration: "Até ser dissipada",
    components: "V, S, M (imagem em velino ou estatueta do alvo e componente especial conforme a forma, de pelo menos 500 po por Dado de Vida do alvo)", ritual: false, concentration: false,
    description: "Uma criatura que você vê faz TR de Sabedoria ou fica presa (no sucesso, fica imune a novas conjurações suas). Presa, não respira, come nem envelhece, e adivinhação não a localiza. Formas: Sepultamento (esfera de força no fundo da terra); Correntes (Restringida e imóvel); Prisão protegida (semiplano minúsculo); Contenção mínima (encolhe a 2,5cm dentro de uma gema); Sono (adormece e não acorda). Você define uma condição razoável para libertá-la. Só Dissipar Magia de 9º nível no prisioneiro ou no componente encerra.",
    classes: ["bruxo", "mago"],
  },
  {
    id: "muralha-prismatica", name: "Muralha Prismática", srdName: "Prismatic Wall", level: 9, school: "Abjuração",
    castingTime: "1 ação", range: "18m", duration: "10 minutos",
    components: "V, S", ritual: false, concentration: false,
    description: "Muralha vertical opaca de até 27m × 9m e 2,5cm de espessura, ou esfera de até 9m de diâmetro; falha se passar pelo espaço de uma criatura. Emite luz plena a 30m e penumbra por mais 30m. Você e os designados passam sem dano. Quem a vê e chega a até 6m ou começa o turno ali faz TR de Constituição ou fica Cego por 1 minuto. Atravessar exige TR de Destreza em cada uma das sete camadas, destruídas em ordem: 1 vermelha, 10d6 de fogo, bloqueia ataques à distância não mágicos, cai com 25 de frio; 2 laranja, 10d6 de ácido, bloqueia ataques à distância mágicos, cai com vento forte; 3 amarela, 10d6 elétrico, cai com 60 de força; 4 verde, 10d6 de veneno, cai com Atravessar Paredes ou magia igual; 5 azul, 10d6 de frio, cai com 25 de fogo; 6 anil, Restringido e TR de Constituição por turno (três falhas, Petrificado para sempre), bloqueia magias, cai com Luz do Dia; 7 violeta, Cego e TR de Sabedoria ou vai para outro plano, cai com Dissipar Magia. Dano das camadas: metade no sucesso. Campo antimagia não a afeta.",
    classes: ["mago"],
  },

  // Adivinhação
  {
    id: "premonicao", name: "Premonição", srdName: "Foresight", level: 9, school: "Adivinhação",
    castingTime: "1 minuto", range: "Toque", duration: "8 horas",
    components: "V, S, M (pena de beija-flor)", ritual: false, concentration: false,
    description: "A criatura voluntária tocada não pode ser surpreendida, tem vantagem em ataques, testes de atributo e TR, e outros têm desvantagem nos ataques contra ela. Acaba se você lançar a magia de novo.",
    classes: ["bardo", "druida", "bruxo", "mago"],
  },

  // Conjuração
  {
    id: "desejo", name: "Desejo", srdName: "Wish", level: 9, school: "Conjuração",
    castingTime: "1 ação", range: "Próprio", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "A magia mais poderosa. Uso básico: reproduz qualquer magia de 8º nível ou menor sem exigências nem componentes caros. Ou: cria um objeto não mágico de até 25.000 po e até 90m; até vinte criaturas recuperam todos os PV com os efeitos de Restauração Maior; até dez criaturas ganham resistência a um tipo de dano; até dez ganham imunidade a uma magia ou efeito por 8 horas; ou força uma nova rolagem de algo da última rodada. Pedidos maiores ficam a critério do Mestre e podem dar errado. Qualquer uso além de reproduzir magia causa estresse: até um descanso longo, 1d10 de dano necrótico por nível de cada magia lançada; Força cai para 3 por 2d4 dias; e 33% de nunca mais lançar Desejo.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "portal", name: "Portal", srdName: "Gate", level: 9, school: "Conjuração",
    castingTime: "1 ação", range: "18m", duration: "Concentração, até 1 minuto",
    components: "V, S, M (diamante de pelo menos 5.000 po)", ritual: false, concentration: true,
    description: "Abre um portal circular de 1,5m a 6m de diâmetro ligando um espaço que você vê a um local preciso de outro plano; só se atravessa pela frente. Deuses e senhores planares podem impedir. Dizendo o nome verdadeiro de uma criatura em outro plano, o portal se abre ao lado dela e a puxa para cá, sem dar poder sobre ela.",
    classes: ["clerigo", "feiticeiro", "mago"],
  },
  {
    id: "tempestade-da-vinganca", name: "Tempestade da Vingança", srdName: "Storm of Vengeance", level: 9, school: "Conjuração",
    castingTime: "1 ação", range: "Visão", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Uma nuvem de tempestade de 108m de raio. Ao surgir, quem estiver embaixo (até 1.500m abaixo) faz TR de Constituição: 2d6 de dano trovejante e Surdo por 5 minutos na falha. A cada rodada de concentração: 2ª, chuva ácida, 1d6 de ácido; 3ª, seis raios em alvos escolhidos, TR de Destreza, 10d6 elétrico, metade no sucesso; 4ª, granizo, 2d6 contundente; 5ª a 10ª, rajadas e chuva gelada, terreno difícil, área muito obscurecida, 1d6 de frio por rodada e sem ataques à distância com arma.",
    classes: ["druida"],
  },

  // Encantamento
  {
    id: "palavra-de-poder-matar", name: "Palavra de Poder: Matar", srdName: "Power Word Kill", level: 9, school: "Encantamento",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "Uma criatura que você vê com 100 PV ou menos morre na hora; com mais, nada acontece.",
    classes: ["bardo", "feiticeiro", "bruxo", "mago"],
  },

  // Evocação
  {
    id: "chuva-de-meteoros", name: "Chuva de Meteoros", srdName: "Meteor Swarm", level: 9, school: "Evocação",
    castingTime: "1 ação", range: "1,5 km", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Quatro esferas de fogo caem em pontos que você vê. Cada criatura numa esfera de 12m de raio em torno de cada ponto faz TR de Destreza: 20d6 de dano de fogo e 20d6 contundente na falha, metade no sucesso. Quem estiver em mais de uma é afetado uma vez só. Incendeia objetos inflamáveis soltos.",
    classes: ["feiticeiro", "mago"],
  },
  {
    id: "cura-completa-em-massa", name: "Cura Completa em Massa", srdName: "Mass Heal", level: 9, school: "Evocação",
    castingTime: "1 ação", range: "18m", duration: "Instantâneo",
    components: "V, S", ritual: false, concentration: false,
    description: "Você distribui até 700 PV de cura entre quantas criaturas quiser que você vê no alcance. As curadas também ficam livres de doenças e de efeitos que as cegam ou ensurdecem. Não afeta mortos-vivos nem constructos.",
    classes: ["clerigo"],
  },

  // Ilusão
  {
    id: "pesadelo", name: "Pesadelo", srdName: "Weird", level: 9, school: "Ilusão",
    castingTime: "1 ação", range: "36m", duration: "Concentração, até 1 minuto",
    components: "V, S", ritual: false, concentration: true,
    description: "Cada criatura numa esfera de 6m de raio faz TR de Sabedoria; na falha, fica Amedrontada vendo seus piores medos. No fim de cada turno dela, TR de Sabedoria: falha causa 4d10 de dano psíquico; sucesso encerra a magia para ela.",
    classes: ["mago"],
  },

  // Necromancia
  {
    id: "projecao-astral", name: "Projeção Astral", srdName: "Astral Projection", level: 9, school: "Necromancia",
    castingTime: "1 hora", range: "3m", duration: "Especial",
    components: "V, S, M (para cada criatura afetada, jacinto de pelo menos 1.000 po e barra de prata ornamentada de pelo menos 100 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Você e até oito criaturas voluntárias projetam o corpo astral no Plano Astral; o corpo físico fica inconsciente, em animação suspensa. A forma astral copia estatísticas e pertences e se liga ao corpo por um cordão prateado; se for cortado, você morre. Ao entrar em outro plano, o corpo é levado junto. Acaba quando você dispensa com uma ação, por Dissipar Magia bem-sucedida ou se o corpo ou a forma astral cair a 0 PV.",
    classes: ["clerigo", "bruxo", "mago"],
  },
  {
    id: "ressurreicao-verdadeira", name: "Ressurreição Verdadeira", srdName: "True Resurrection", level: 9, school: "Necromancia",
    castingTime: "1 hora", range: "Toque", duration: "Instantâneo",
    components: "V, S, M (pouco de água benta e diamantes de pelo menos 25.000 po, consumidos pela magia)", ritual: false, concentration: false,
    description: "Toque numa criatura morta há até 200 anos, por qualquer causa exceto velhice: se a alma quiser, volta com todos os PV, sem ferimentos, venenos, doenças ou maldições, com órgãos e membros repostos. Pode até criar um corpo novo se o original não existir; basta dizer o nome, e ela aparece a até 3m de você.",
    classes: ["clerigo", "druida"],
  },

  // Transmutação
  {
    id: "metamorfose", name: "Metamorfose", srdName: "Shapechange", level: 9, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio", duration: "Concentração, até 1 hora",
    components: "V, S, M (diadema de jade de pelo menos 1.500 po, posto na cabeça antes de conjurar)", ritual: false, concentration: true,
    description: "Assume a forma de uma criatura de ND igual ou menor que seu nível, que você já viu, exceto constructo ou morto-vivo. Usa as estatísticas dela, mas mantém tendência, Inteligência, Sabedoria, Carisma e suas proficiências (usa o bônus maior). Não usa ações lendárias nem de covil. Assume os PV e Dados de Vida da forma; ao voltar, retoma os PV anteriores e o dano excedente passa adiante. Mantém características de classe e raça se a forma permitir, mas não sentidos especiais que ela não tenha. Escolhe se o equipamento cai, se funde ou é vestido. Com uma ação, troca de forma (sem ganhar PV se a nova tiver mais).",
    classes: ["druida", "mago"],
  },
  {
    id: "metamorfose-verdadeira", name: "Metamorfose Verdadeira", srdName: "True Polymorph", level: 9, school: "Transmutação",
    castingTime: "1 ação", range: "9m", duration: "Concentração, até 1 hora",
    components: "V, S, M (gota de mercúrio, pouco de goma-arábica e fiapo de fumaça)", ritual: false, concentration: true,
    description: "Transforma uma criatura ou objeto não mágico que você vê; relutante faz TR de Sabedoria. Não afeta metamorfos nem quem tem 0 PV. Se mantiver a concentração pela duração inteira, fica até ser dissipada. Criatura em criatura: qualquer tipo de ND igual ou menor (assume estatísticas e PV da nova forma). Objeto em criatura: até o tamanho do objeto e ND 9 ou menor, amistosa e controlada por você. Criatura em objeto: vira o objeto junto com o que carrega, sem memória do período.",
    classes: ["bardo", "bruxo", "mago"],
  },
  {
    id: "parar-o-tempo", name: "Parar o Tempo", srdName: "Time Stop", level: 9, school: "Transmutação",
    castingTime: "1 ação", range: "Próprio", duration: "Instantâneo",
    components: "V", ritual: false, concentration: false,
    description: "O tempo para para todos menos você: você tem 1d4 + 1 turnos seguidos para agir e se mover. Acaba se uma ação ou efeito seu afetar outra criatura ou um objeto que alguém carrega, ou se você se afastar mais de 300m do ponto de conjuração.",
    classes: ["feiticeiro", "mago"],
  },
];

/** classes.ts usa "patrulheiro"; o catálogo de magias usa "ranger". */
const CLASS_SPELL_ALIAS: Record<string, string> = {
  patrulheiro: "ranger",
  // Conjuradores de 1/3 (ver casterId em leveling.ts) usam a lista do mago.
  "cavaleiro-arcano": "mago",
  "trapaceiro-arcano": "mago",
};

export function spellClassKey(classId: string): string {
  return CLASS_SPELL_ALIAS[classId] ?? classId;
}

/** `extra`: magias da edição completa, somadas às do SRD. */
export function getSpellsForClass(classId: string, level: number, extra: Spell[] = []): Spell[] {
  const key = spellClassKey(classId);
  return [...SPELLS, ...extra].filter((s) => s.level === level && s.classes.includes(key));
}

export const SCHOOL_COLORS: Record<string, string> = {
  "Abjuração":    "#4a90d9",
  "Adivinhação":  "#9b59b6",
  "Conjuração":   "#2ecc71",
  "Encantamento": "#e91e8c",
  "Evocação":     "#e74c3c",
  "Ilusão":       "#1abc9c",
  "Necromancia":  "#8e44ad",
  "Transmutação": "#f39c12",
};
