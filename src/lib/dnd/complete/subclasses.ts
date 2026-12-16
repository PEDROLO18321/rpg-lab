// Subclasses da edição completa (dnd5), somadas às do SRD em ./index.ts.
// Só a mecânica, em texto próprio: nada aqui reproduz o texto dos livros.
import { f, sub, type Subclass } from "../classes";

const CLERIC_STRIKE = (kind: string) => [
  f(8, "Golpe Divino", `Uma vez em cada um dos seus turnos, ao acertar uma criatura com ataque de arma, cause 1d8 de dano ${kind} extra.`),
  f(14, "Golpe Divino (2d8)", "O dano extra do Golpe Divino passa a 2d8."),
];
const POTENT_CANTRIPS = f(8, "Conjuração Potente", "Some o mod. de Sabedoria ao dano dos seus truques de clérigo.");
const savant = (school: string) =>
  f(2, `Estudioso de ${school}`, `Copiar magias de ${school.toLowerCase()} para o grimório custa metade do ouro e metade do tempo.`);

export const EXTRA_SUBCLASSES: Record<string, Subclass[]> = {
  barbaro: [
    sub({
      id: "caminho-totemico",
      name: "Caminho do Guerreiro Totêmico",
      description: "O bárbaro se liga a um espírito animal, que guia seus passos e empresta força à sua fúria.",
      levelFeatures: [
        f(3, "Buscador dos Espíritos", "Você conjura sentido da besta e falar com animais, só como rituais."),
        f(3, "Totem Espiritual", "Escolha um animal; em fúria ele age sobre você. Urso: resistência a todo dano, menos psíquico. Águia: ataques de oportunidade contra você têm desvantagem e você pode Disparar com ação bônus, se não estiver de armadura pesada. Lobo: seus aliados têm vantagem em ataques corpo a corpo contra inimigos a até 1,5 m de você."),
        f(6, "Aspecto da Fera", "Escolha um animal, o mesmo ou outro. Urso: sua capacidade de carga dobra e você tem vantagem em testes de Força para empurrar, puxar, erguer ou quebrar. Águia: enxerga detalhes a até 1,5 km e penumbra não atrapalha sua Percepção. Lobo: rastreia em ritmo rápido e se move furtivo em ritmo normal."),
        f(10, "Andarilho dos Espíritos", "Você conjura comunhão com a natureza, só como ritual; a resposta vem por um espírito animal."),
        f(14, "Sintonia Totêmica", "Escolha um animal, o mesmo ou outro; vale em fúria. Urso: inimigos a até 1,5 m que vejam ou ouçam você têm desvantagem para atacar outros alvos, a menos que não possam ser amedrontados. Águia: você voa com seu deslocamento, mas cai se terminar o turno no ar. Lobo: ao acertar ataque corpo a corpo em criatura Grande ou menor, derrube-a com uma ação bônus."),
      ],
    }),
  ],
  bardo: [
    sub({
      id: "colegio-bravura",
      name: "Colégio da Bravura",
      description: "Bardos que cantam os feitos dos heróis no meio do combate, e não só depois dele.",
      levelFeatures: [
        f(3, "Proficiências Adicionais", "Você ganha proficiência com armaduras médias, escudos e armas marciais."),
        f(3, "Inspiração em Combate", "Quem tiver um dado da sua Inspiração de Bardo pode rolá-lo para somar ao dano de um ataque com arma, ou usar a reação para somar à CA contra um ataque, depois de ver a rolagem e antes de saber se acertou."),
        f(6, "Ataque Extra", "Quando você usa a ação de Ataque, faz dois ataques no lugar de um."),
        f(14, "Magia de Batalha", "Ao gastar a ação para conjurar uma magia de bardo, você pode fazer um ataque com arma como ação bônus."),
      ],
    }),
  ],
  bruxo: [
    sub({
      id: "arquifada",
      name: "A Arquifada",
      description: "Pacto com um senhor ou senhora do reino das fadas, de caprichos antigos e motivos que poucos entendem.",
      levelFeatures: [
        f(1, "Lista de Magias Expandida", "Ao aprender magias de bruxo, você também pode escolher estas: 1° fogo de fada e sono; 2° acalmar emoções e força fantasmagórica; 3° piscar e crescimento vegetal; 4° dominar besta e invisibilidade maior; 5° dominar pessoa e aparência."),
        f(1, "Presença Feérica", "Com uma ação, cada criatura num cubo de 3 m que parte de você faz um teste de resistência de Sabedoria; quem falha fica enfeitiçado ou amedrontado (você escolhe) até o fim do seu próximo turno. Uma vez por descanso curto ou longo."),
        f(6, "Fuga em Névoa", "Ao sofrer dano, use a reação para ficar invisível e se teletransportar até 18 m para um lugar que veja. A invisibilidade dura até o início do seu próximo turno ou até você atacar ou conjurar. Uma vez por descanso curto ou longo."),
        f(10, "Defesa Sedutora", "Você não pode ser enfeitiçado. Se alguém tentar, use a reação para virar o efeito contra ele: teste de resistência de Sabedoria ou fica enfeitiçado por você por 1 minuto ou até sofrer dano."),
        f(14, "Delírio Sombrio", "Com uma ação, escolha uma criatura que veja a até 18 m. Ela faz um teste de resistência de Sabedoria ou fica enfeitiçada ou amedrontada por 1 minuto, presa num reino de ilusão que só ela vê, enquanto você se concentrar. Acaba se ela sofrer dano. Uma vez por descanso curto ou longo."),
      ],
    }),
    sub({
      id: "grande-antigo",
      name: "O Grande Antigo",
      description: "Pacto com algo que existe além da realidade, velho demais para ser compreendido e que talvez nem saiba que você existe.",
      levelFeatures: [
        f(1, "Lista de Magias Expandida", "Ao aprender magias de bruxo, você também pode escolher estas: 1° sussurros dissonantes e riso horrendo; 2° detectar pensamentos e força fantasmagórica; 3° clarividência e enviar mensagem; 4° dominar besta e tentáculos negros; 5° dominar pessoa e telecinésia."),
        f(1, "Mente Desperta", "Você fala por telepatia com qualquer criatura que veja a até 9 m. Não precisam ter idioma em comum, mas ela precisa saber ao menos um."),
        f(6, "Proteção Entrópica", "Quando uma criatura atacar você, use a reação para impor desvantagem. Se ela errar, seu próximo ataque contra ela tem vantagem, até o fim do seu próximo turno. Uma vez por descanso curto ou longo."),
        f(10, "Escudo de Pensamentos", "Ninguém lê sua mente sem permissão. Você tem resistência a dano psíquico, e quem causar esse dano a você sofre a mesma quantidade."),
        f(14, "Criar Servo", "Com uma ação, toque um humanoide incapacitado: ele fica enfeitiçado por você até receber remover maldição, o efeito ser retirado ou você usar isto de novo. Vocês falam por telepatia enquanto estiverem no mesmo plano."),
      ],
    }),
  ],
  clerigo: [
    sub({
      id: "dominio-conhecimento",
      name: "Domínio do Conhecimento",
      description: "Serve a quem guarda o saber: estudo, segredos e a verdade acima de tudo.",
      levelFeatures: [
        f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° comando e identificar; 3° augúrio e sugestão; 5° indetectável e falar com os mortos; 7° olho arcano e confusão; 9° lendas e tradições e vidência."),
        f(1, "Bênçãos do Conhecimento", "Você aprende dois idiomas e fica proficiente em duas perícias entre Arcanismo, História, Natureza e Religião, com o bônus de proficiência dobrado nelas."),
        f(2, "Canalizar Divindade: Saber das Eras", "Com uma ação, escolha uma perícia ou ferramenta: você tem proficiência nela por 10 minutos."),
        f(6, "Canalizar Divindade: Ler Pensamentos", "Com uma ação, escolha uma criatura que veja a até 18 m. Se ela falhar num teste de resistência de Sabedoria, você lê os pensamentos superficiais dela por 1 minuto enquanto estiver a até 18 m, e pode encerrar o efeito para conjurar sugestão nela, sem gastar espaço e sem teste de resistência."),
        POTENT_CANTRIPS,
        f(17, "Visões do Passado", "Meditando por pelo menos 1 minuto, você vê cenas ligadas a um objeto que segura ou ao lugar onde está, ocorridas em até um número de dias igual ao seu valor de Sabedoria. Cada minuto de concentração revela mais um dono ou acontecimento. Uma vez por descanso curto ou longo."),
      ],
    }),
    sub({
      id: "dominio-enganacao",
      name: "Domínio da Enganação",
      description: "Serve a divindades trapaceiras, que riem do poder e preferem a astúcia ao confronto.",
      levelFeatures: [
        f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° enfeitiçar pessoas e disfarçar-se; 3° imagem espelhada e passos sem pegadas; 5° piscar e dissipar magia; 7° porta dimensional e polimorfia; 9° dominar pessoa e modificar memória."),
        f(1, "Bênção do Trapaceiro", "Com uma ação, toque outra criatura voluntária: ela tem vantagem em testes de Destreza (Furtividade) por 1 hora ou até você usar isto de novo."),
        f(2, "Canalizar Divindade: Invocar Duplicata", "Com uma ação, crie por 1 minuto (concentração) uma ilusão sua a até 9 m. Com uma ação bônus, mova-a 9 m, até o limite de 36 m de você. Você pode conjurar como se estivesse no lugar dela, e tem vantagem em ataques contra quem estiver a até 1,5 m de vocês dois."),
        f(6, "Canalizar Divindade: Manto de Sombras", "Com uma ação, fique invisível até o fim do seu próximo turno, ou até atacar ou conjurar."),
        ...CLERIC_STRIKE("de veneno"),
        f(17, "Duplicata Aprimorada", "Você cria até quatro duplicatas de uma vez, e move quantas quiser com a mesma ação bônus."),
      ],
    }),
    sub({
      id: "dominio-guerra",
      name: "Domínio da Guerra",
      description: "Serve a divindades da batalha, que premiam a coragem e a vitória.",
      levelFeatures: [
        f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° favor divino e escudo da fé; 3° arma mágica e arma espiritual; 5° manto do cruzado e espíritos guardiões; 7° movimentação livre e pele de pedra; 9° coluna de chamas e imobilizar monstro."),
        f(1, "Proficiências Adicionais", "Você ganha proficiência com armas marciais e armaduras pesadas."),
        f(1, "Sacerdote da Guerra", "Ao usar a ação de Ataque, faça um ataque com arma como ação bônus. Usos por descanso longo iguais ao mod. de Sabedoria (mínimo 1)."),
        f(2, "Canalizar Divindade: Golpe Guiado", "Some +10 a uma jogada de ataque sua, depois de ver a rolagem e antes de saber se acertou."),
        f(6, "Canalizar Divindade: Bênção da Guerra", "Use a reação para dar +10 à jogada de ataque de outra criatura a até 9 m, nas mesmas condições do Golpe Guiado."),
        ...CLERIC_STRIKE("do mesmo tipo da arma"),
        f(17, "Avatar da Batalha", "Você tem resistência a dano contundente, cortante e perfurante de armas não mágicas."),
      ],
    }),
    sub({
      id: "dominio-luz",
      name: "Domínio da Luz",
      description: "Serve a divindades do sol, da beleza e da renovação, inimigas de tudo que se esconde no escuro.",
      levelFeatures: [
        f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° mãos flamejantes e fogo de fada; 3° esfera flamejante e raio ardente; 5° luz do dia e bola de fogo; 7° guardião da fé e muralha de fogo; 9° coluna de chamas e vidência."),
        f(1, "Truque Adicional", "Você aprende o truque luz."),
        f(1, "Clarão Protetor", "Quando uma criatura que você veja a até 9 m atacar você, use a reação para impor desvantagem, a menos que ela não possa ficar cega. Usos por descanso longo iguais ao mod. de Sabedoria (mínimo 1)."),
        f(2, "Canalizar Divindade: Brilho do Amanhecer", "Com uma ação, dissipe a escuridão mágica a até 9 m. Criaturas hostis nessa área fazem um teste de resistência de Constituição: 2d10 + nível de clérigo de dano radiante, ou metade se passarem. Cobertura total protege."),
        f(6, "Clarão Aprimorado", "O Clarão Protetor também vale quando o atacado é outra criatura."),
        POTENT_CANTRIPS,
        f(17, "Coroa de Luz", "Com uma ação, irradie luz solar por 1 minuto: luz plena em 18 m e penumbra por mais 9 m. Inimigos na luz plena têm desvantagem em testes de resistência contra magias de dano de fogo ou radiante."),
      ],
    }),
    sub({
      id: "dominio-natureza",
      name: "Domínio da Natureza",
      description: "Serve a divindades das matas, das colheitas e dos bichos.",
      levelFeatures: [
        f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° amizade com animais e falar com animais; 3° pele de casca e crescer espinhos; 5° crescimento vegetal e muralha de vento; 7° dominar besta e vinha agarradora; 9° praga de insetos e passo das árvores."),
        f(1, "Acólito da Natureza", "Você aprende um truque de druida e fica proficiente em Adestrar Animais, Natureza ou Sobrevivência."),
        f(1, "Proficiência Adicional", "Você ganha proficiência com armaduras pesadas."),
        f(2, "Canalizar Divindade: Encantar Animais e Plantas", "Com uma ação, cada besta e planta a até 9 m que veja você faz um teste de resistência de Sabedoria; quem falha fica enfeitiçado e amistoso por 1 minuto ou até sofrer dano."),
        f(6, "Amortecer Elementos", "Quando você ou uma criatura a até 9 m sofrer dano de ácido, elétrico, fogo, frio ou trovão, use a reação para dar resistência a esse dano."),
        ...CLERIC_STRIKE("de frio, de fogo ou elétrico, à sua escolha,"),
        f(17, "Mestre da Natureza", "Com uma ação bônus, dê ordens às criaturas que encantou com Encantar Animais e Plantas."),
      ],
    }),
    sub({
      id: "dominio-tempestade",
      name: "Domínio da Tempestade",
      description: "Serve a divindades do mar, do céu e do trovão, temidas por quem navega.",
      levelFeatures: [
        f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° névoa e onda de trovão; 3° rajada de vento e quebrar; 5° chamar relâmpagos e tempestade de granizo; 7° controlar a água e tempestade de gelo; 9° onda destrutiva e praga de insetos."),
        f(1, "Proficiências Adicionais", "Você ganha proficiência com armas marciais e armaduras pesadas."),
        f(1, "Ira da Tempestade", "Quando uma criatura a até 1,5 m acertar você, use a reação: ela faz um teste de resistência de Destreza e sofre 2d8 de dano elétrico ou de trovão, ou metade se passar. Usos por descanso longo iguais ao mod. de Sabedoria (mínimo 1)."),
        f(2, "Canalizar Divindade: Ira Destruidora", "Ao rolar dano elétrico ou de trovão, use o valor máximo dos dados."),
        f(6, "Golpe do Relâmpago", "Ao causar dano elétrico a uma criatura Grande ou menor, empurre-a até 3 m."),
        ...CLERIC_STRIKE("de trovão"),
        f(17, "Filho da Tempestade", "Ao ar livre, você voa com o seu deslocamento de caminhada."),
      ],
    }),
  ],
  druida: [
    sub({
      id: "circulo-lua",
      name: "Círculo da Lua",
      description: "Druidas que mudam de pele como quem troca de roupa e lutam melhor em forma de fera.",
      levelFeatures: [
        f(2, "Forma Selvagem de Combate", "Você usa a Forma Selvagem com ação bônus. Transformado, gaste um espaço de magia com uma ação bônus para recuperar 1d8 PV por nível do espaço."),
        f(2, "Formas do Círculo", "Você vira feras de ND até 1. A partir do 6° nível, o limite é seu nível de druida ÷ 3 (para baixo). Os limites de natação e voo continuam valendo."),
        f(6, "Golpe Primordial", "Em forma de fera, seus ataques contam como mágicos."),
        f(10, "Forma Elemental", "Gaste dois usos de Forma Selvagem para virar um elemental do ar, da água, do fogo ou da terra."),
        f(14, "Mil Formas", "Você conjura alterar-se à vontade."),
      ],
    }),
  ],
  feiticeiro: [
    sub({
      id: "magia-selvagem",
      name: "Magia Selvagem",
      description: "Seu poder vem do caos: forte, instável e quase sempre surpreendente.",
      levelFeatures: [
        f(1, "Surto de Magia Selvagem", "Uma vez por turno, depois que você conjurar uma magia de feiticeiro de 1° nível ou maior, o Mestre pode pedir um d20. Em 1, role 1d10 na tabela de surtos do app: 1 chamas o cercam, 2d6 de fogo em todos a até 3 m; 2 você fica invisível por 1 minuto; 3 recupera 2d10 PV; 4 uma névoa densa de 6 m o cobre por 1 minuto; 5 você e a criatura mais próxima trocam de lugar; 6 recupera o espaço de magia gasto; 7 só consegue gritar por 1 minuto; 8 flutua a 3 m do chão por 1 minuto; 9 seu próximo ataque mágico tem vantagem; 10 fica lento, com deslocamento pela metade, por 1 minuto."),
        f(1, "Marés do Caos", "Tenha vantagem numa jogada de ataque, teste de atributo ou de resistência. Uma vez por descanso longo; antes disso, o Mestre pode provocar um surto ao você conjurar, e o uso volta."),
        f(6, "Dobrar a Sorte", "Quando outra criatura que você veja fizer ataque, teste de atributo ou de resistência, use a reação e 2 pontos de feitiçaria para rolar 1d4 e somar ou subtrair do resultado."),
        f(14, "Caos Controlado", "Ao rolar um surto, role duas vezes e escolha."),
        f(18, "Bombardeio de Magia", "Se um dado de dano de uma magia sua der o valor máximo, role mais um dado desses e some. Uma vez por turno."),
      ],
    }),
  ],
  guerreiro: [
    sub({
      id: "cavaleiro-arcano",
      name: "Cavaleiro Arcano",
      description: "Une o treino com armas ao estudo da magia, com foco em proteger e em destruir.",
      levelFeatures: [
        f(3, "Conjuração", "Você conjura magias de mago usando Inteligência. Começa com dois truques e três magias de 1° nível; a maioria precisa ser de abjuração ou evocação, e as aprendidas no 8°, 14° e 20° níveis podem ser de qualquer escola."),
        f(3, "Arma Vinculada", "Um ritual de 1 hora liga uma arma a você, até o máximo de duas. Você não pode ser desarmado dela, a menos que esteja incapacitado, e a chama para a mão com uma ação bônus, se estiver no mesmo plano."),
        f(7, "Magia de Guerra", "Ao gastar a ação num truque, faça um ataque com arma como ação bônus."),
        f(10, "Golpe Místico", "Quem você acertar com arma tem desvantagem no próximo teste de resistência contra uma magia sua, até o fim do seu próximo turno."),
        f(15, "Investida Arcana", "Ao usar Surto de Ação, teletransporte-se até 9 m para um espaço livre que veja, antes ou depois da ação extra."),
        f(18, "Magia de Guerra Aprimorada", "Ao gastar a ação para conjurar qualquer magia, faça um ataque com arma como ação bônus."),
      ],
    }),
    sub({
      id: "mestre-batalha",
      name: "Mestre de Batalha",
      description: "Trata o combate como ciência: estuda, planeja e vence pela técnica.",
      levelFeatures: [
        f(3, "Superioridade em Combate", "Você aprende três manobras e tem quatro dados de superioridade (d8), que voltam num descanso curto ou longo. Cada manobra gasta um dado, uma por ataque. CD das manobras: 8 + proficiência + mod. de Força ou Destreza. Aprende mais duas no 7°, no 10° e no 15° níveis, e ganha um dado no 7° e outro no 15°."),
        f(3, "Manobras", "Some o dado ao dano e: Ataque Ameaçador (amedronta, resistência de Sabedoria); Ataque Provocador (alvo ataca os outros com desvantagem, Sabedoria); Desarmar (solta um item, Força); Derrubar (cai, Força); Empurrão (4,5 m, Força); Golpe Distrativo (próximo ataque aliado tem vantagem); Manobra Tática (aliado se move metade sem ataque de oportunidade); Finta (ação bônus, vantagem no próximo ataque); Investida Longa (+1,5 m de alcance); Varredura (o dado vira dano em outro alvo ao lado). Outras: Ataque Preciso (soma ao ataque); Aparar (reação, reduz dano corpo a corpo por dado + Destreza); Contra-atacar (reação a um erro, ataca e soma ao dano); Golpe do Comandante (aliado ataca com a reação e soma o dado); Passo Evasivo (soma à CA ao se mover); Reanimar (aliado ganha PV temporários: dado + Carisma)."),
        f(3, "Estudioso da Guerra", "Você ganha proficiência com uma ferramenta de artesão."),
        f(7, "Conheça seu Inimigo", "Observando uma criatura por 1 minuto fora de combate, descubra se ela é melhor, igual ou pior que você em duas destas: Força, Destreza, Constituição, CA, PV atuais, nível total ou nível de guerreiro."),
        f(10, "Superioridade Aprimorada (d10)", "Seus dados de superioridade viram d10."),
        f(15, "Implacável", "Se rolar iniciativa sem nenhum dado de superioridade, recupere um."),
        f(18, "Superioridade Aprimorada (d12)", "Seus dados de superioridade viram d12."),
      ],
    }),
  ],
  ladino: [
    sub({
      id: "assassino",
      name: "Assassino",
      description: "Especialista em matar rápido e sumir: disfarce, veneno e paciência.",
      levelFeatures: [
        f(3, "Proficiências Adicionais", "Você ganha proficiência com kit de disfarce e kit de venenos."),
        f(3, "Assassinar", "Você tem vantagem em ataques contra quem ainda não agiu no combate, e todo acerto contra criatura surpresa é crítico."),
        f(9, "Mestre da Infiltração", "Com sete dias e 25 po, crie uma identidade falsa completa, com documentos e conhecidos. Ninguém desconfia dela sem um motivo claro."),
        f(13, "Impostor", "Depois de estudar uma pessoa por 3 horas, imite a fala, a letra e o jeito dela. Você tem vantagem em testes de Carisma (Enganação) para não ser descoberto."),
        f(17, "Golpe Mortal", "Ao acertar uma criatura surpresa, ela faz um teste de resistência de Constituição (CD 8 + proficiência + mod. de Destreza); se falhar, o dano do ataque dobra."),
      ],
    }),
    sub({
      id: "trapaceiro-arcano",
      name: "Trapaceiro Arcano",
      description: "Soma magia de encantamento e ilusão às artes do roubo e da travessura.",
      levelFeatures: [
        f(3, "Conjuração", "Você conjura magias de mago usando Inteligência. Sabe mão mágica, mais dois truques e três magias de 1° nível; a maioria precisa ser de encantamento ou ilusão, e as aprendidas no 8°, 14° e 20° níveis podem ser de qualquer escola."),
        f(3, "Mão Mágica Ligeira", "Sua mão mágica pode ser invisível e guarda ou tira objetos de outra criatura, abre fechaduras e desarma armadilhas à distância. Um teste de Prestidigitação contra a Percepção do alvo evita ser notado. A Ação Ardilosa também controla a mão."),
        f(9, "Emboscada Mágica", "Se você estiver escondido de uma criatura ao conjurar nela, ela tem desvantagem no teste de resistência daquele turno."),
        f(13, "Trapaceiro Versátil", "Com uma ação bônus, distraia uma criatura a até 1,5 m da sua mão mágica: você tem vantagem em ataques contra ela até o fim do turno."),
        f(17, "Ladrão de Magias", "Quando uma criatura conjurar em você, use a reação para pedir um teste de resistência com o atributo de conjuração dela. Se falhar, a magia não afeta você; se for de 1° nível ou maior e couber nos seus espaços, você a conhece por 8 horas e ela não pode conjurá-la nesse tempo. Uma vez por descanso longo."),
      ],
    }),
  ],
  mago: [
    sub({
      id: "escola-abjuracao",
      name: "Escola de Abjuração",
      description: "Estuda magias que bloqueiam, banem e protegem.",
      levelFeatures: [
        savant("Abjuração"),
        f(2, "Proteção Arcana", "Ao conjurar uma abjuração de 1° nível ou maior, crie uma barreira sobre você com PV iguais a 2 × nível de mago + mod. de Inteligência, que sofre o dano no seu lugar. Ela dura até um descanso longo e recupera 2 PV por nível de cada nova abjuração. Só se cria uma por descanso longo."),
        f(6, "Proteção Projetada", "Quando uma criatura que você veja a até 9 m sofrer dano, use a reação para a sua barreira absorvê-lo."),
        f(10, "Abjuração Aprimorada", "Some o bônus de proficiência aos testes de atributo pedidos por abjurações, como contramágica e dissipar magia."),
        f(14, "Resistência a Magia", "Você tem vantagem em testes de resistência contra magias e resistência ao dano delas."),
      ],
    }),
    sub({
      id: "escola-adivinhacao",
      name: "Escola de Adivinhação",
      description: "Busca enxergar longe no espaço, no tempo e na mente alheia.",
      levelFeatures: [
        savant("Adivinhação"),
        f(2, "Presságio", "Ao fim de um descanso longo, role dois d20 e anote. Troque por um deles qualquer ataque, teste de atributo ou de resistência seu ou de uma criatura que veja, antes de rolar. Um por turno."),
        f(6, "Adivinho Experiente", "Ao conjurar uma adivinhação de 2° nível ou maior, recupere um espaço gasto de nível menor que o dela, até o 5°."),
        f(10, "O Terceiro Olho", "Com uma ação, escolha até o próximo descanso: visão no escuro de 18 m, ver o plano etéreo a 18 m, ler qualquer idioma ou ver o invisível a 3 m. Uma vez por descanso curto ou longo."),
        f(14, "Presságio Maior", "Você rola três d20 no Presságio, em vez de dois."),
      ],
    }),
    sub({
      id: "escola-conjuracao",
      name: "Escola de Conjuração",
      description: "Traz criaturas e objetos do nada e trata a distância como detalhe.",
      levelFeatures: [
        savant("Conjuração"),
        f(2, "Conjuração Menor", "Com uma ação, crie na mão ou no chão a até 3 m um objeto não mágico que já viu, de até 90 cm e 5 kg. Ele brilha de leve e some em 1 hora, se sofrer dano ou se você criar outro."),
        f(6, "Transposição Benigna", "Com uma ação, teletransporte-se até 9 m, ou troque de lugar com uma criatura voluntária Pequena ou Média. Volta num descanso longo ou ao conjurar uma conjuração de 1° nível ou maior."),
        f(10, "Conjuração Focada", "Sofrer dano não quebra sua concentração em magias de conjuração."),
        f(14, "Invocações Resistentes", "Criaturas que você invoca ou cria com conjurações têm 30 PV temporários."),
      ],
    }),
    sub({
      id: "escola-encantamento",
      name: "Escola de Encantamento",
      description: "Domina a arte de enfeitiçar mentes, para o bem ou nem tanto.",
      levelFeatures: [
        savant("Encantamento"),
        f(2, "Olhar Hipnótico", "Com uma ação, escolha uma criatura a até 1,5 m que veja ou ouça você: teste de resistência de Sabedoria ou fica enfeitiçada, sem agir nem andar, até o fim do seu próximo turno. Mantenha gastando a ação. Acaba se ela se afastar ou sofrer dano. Uma vez por criatura a cada descanso longo."),
        f(6, "Charme Instintivo", "Quando uma criatura a até 9 m atacar você, use a reação: teste de resistência de Sabedoria ou ela ataca a criatura mais próxima que não seja você. Quem passar fica imune até o seu próximo descanso longo."),
        f(10, "Dividir Encantamento", "Encantamentos de 1° nível ou maior que tenham um só alvo podem ter dois."),
        f(14, "Alterar Memórias", "Uma criatura que você enfeitiçar não percebe. Antes de a magia acabar, use uma ação para ela fazer um teste de resistência de Inteligência: se falhar, esquece até 1 + mod. de Carisma horas do tempo enfeitiçada."),
      ],
    }),
    sub({
      id: "escola-ilusao",
      name: "Escola de Ilusão",
      description: "Engana os sentidos com tanto cuidado que até a verdade fica em dúvida.",
      levelFeatures: [
        savant("Ilusão"),
        f(2, "Ilusão Menor Aprimorada", "Você aprende ilusão menor (ou outro truque, se já souber) e cria som e imagem na mesma conjuração."),
        f(6, "Ilusões Moldáveis", "Com uma ação, mude a forma de uma ilusão sua que dure 1 minuto ou mais, dentro dos limites da magia e se puder vê-la."),
        f(10, "Eu Ilusório", "Quando uma criatura atacar você, use a reação para pôr uma cópia no caminho: o ataque erra. Uma vez por descanso curto ou longo."),
        f(14, "Realidade Ilusória", "Ao conjurar uma ilusão de 1° nível ou maior, torne real por 1 minuto, com uma ação bônus, um objeto inanimado e não mágico que faça parte dela. Ele não causa dano direto."),
      ],
    }),
    sub({
      id: "escola-necromancia",
      name: "Escola de Necromancia",
      description: "Investiga a força que separa os vivos dos mortos, e o que acontece quando alguém mexe nela.",
      levelFeatures: [
        savant("Necromancia"),
        f(2, "Colheita Sinistra", "Uma vez por turno, ao matar uma ou mais criaturas com magia de 1° nível ou maior, recupere PV iguais a 2 × nível da magia, ou 3 × se for necromancia. Não vale com constructos nem mortos-vivos."),
        f(6, "Servos Mortos-Vivos", "Você tem animar mortos no grimório e cria um morto-vivo a mais com ela. Os mortos-vivos que cria ganham PV máximos iguais ao seu nível de mago e somam sua proficiência ao dano com armas."),
        f(10, "Íntimo da Morte", "Você tem resistência a dano necrótico, e seu PV máximo não pode ser reduzido."),
        f(14, "Comandar Mortos-Vivos", "Com uma ação, escolha um morto-vivo que veja a até 18 m: teste de resistência de Carisma ou obedece a você até que use isto de novo. Com Inteligência 8 ou mais ele tem vantagem; com 12 ou mais, repete o teste a cada hora."),
      ],
    }),
    sub({
      id: "escola-transmutacao",
      name: "Escola de Transmutação",
      description: "Vê o mundo como matéria-prima, sempre a um gesto de virar outra coisa.",
      levelFeatures: [
        savant("Transmutação"),
        f(2, "Alquimia Menor", "Trabalhando 10 minutos para cada 30 cm cúbicos, transforme madeira, pedra, ferro, cobre ou prata em outro desses materiais. Volta ao normal em 1 hora ou se você perder a concentração."),
        f(6, "Pedra do Transmutador", "Em 8 horas, crie uma pedra que dá a quem a carrega um destes: visão no escuro de 18 m, +3 m de deslocamento, proficiência em resistências de Constituição, ou resistência a ácido, elétrico, fogo, frio ou trovão. Troque o efeito ao conjurar uma transmutação de 1° nível ou maior."),
        f(10, "Metamorfo", "Você tem polimorfia no grimório e pode conjurá-la sem gastar espaço, só em si mesmo, virando uma fera de ND até 1. Uma vez por descanso curto ou longo."),
        f(14, "Mestre Transmutador", "Com uma ação, destrua a pedra para um destes: transformar um objeto de até 1,5 m cúbico em outro de valor igual ou menor; curar por completo uma criatura, tirando maldições, doenças e venenos; conjurar reviver os mortos sem gastar espaço; ou rejuvenescer alguém 3d10 anos. A pedra só pode ser refeita após um descanso longo."),
      ],
    }),
  ],
  monge: [
    sub({
      id: "caminho-sombra",
      name: "Caminho da Sombra",
      description: "Monges espiões, que fazem da escuridão arma e esconderijo.",
      levelFeatures: [
        f(3, "Artes das Sombras", "Com uma ação e 2 pontos de chi, conjure escuridão, visão no escuro, passos sem pegadas ou silêncio, sem componentes materiais. Você também aprende ilusão menor."),
        f(6, "Passo das Sombras", "Em penumbra ou escuridão, teletransporte-se com uma ação bônus até 18 m para outro ponto de penumbra ou escuridão que veja. Seu primeiro ataque corpo a corpo depois disso, no mesmo turno, tem vantagem."),
        f(11, "Manto de Sombras", "Em penumbra ou escuridão, use uma ação para ficar invisível até atacar, conjurar ou entrar em luz plena."),
        f(17, "Oportunista", "Quando outra pessoa acertar uma criatura a até 1,5 m de você, use a reação para atacá-la corpo a corpo."),
      ],
    }),
    sub({
      id: "caminho-quatro-elementos",
      name: "Caminho dos Quatro Elementos",
      description: "Molda ar, água, fogo e terra como extensão do próprio corpo.",
      levelFeatures: [
        f(3, "Discípulo dos Elementos", "Você aprende Sintonia Elemental (pequenos efeitos com os elementos, a até 9 m) e mais uma disciplina; ganha outra no 6°, no 11° e no 17° níveis e pode trocar uma a cada vez. Disciplinas que são magias usam chi no lugar de espaço e podem ser reforçadas com 1 chi por nível, até o máximo de 3 chi (5° nível), 4 (9°), 5 (13°) e 6 (17°)."),
        f(3, "Disciplinas Elementais", "Chicote d'Água (2 chi: 3d10 contundente e puxa 7,5 m ou derruba, resistência de Destreza); Punho de Ar (2 chi: 3d10 contundente, empurra 6 m e derruba, Força); Presas da Serpente de Fogo (1 chi: alcance +3 m e dano de fogo; mais 1 chi por acerto, +1d10); Moldar o Rio (1 chi: molda gelo ou água em 9 m); Golpe Flamejante (2 chi: mãos flamejantes); Punho do Trovão (2 chi: onda de trovão); Rajada dos Espíritos (2 chi: rajada de vento)."),
        f(6, "Disciplinas do 6° nível", "Novas opções: Gongo do Cume (3 chi: quebrar) e Abraço do Vento Norte (3 chi: imobilizar pessoa)."),
        f(11, "Disciplinas do 11° nível", "Novas opções: Chamas da Fênix (4 chi: bola de fogo), Postura da Névoa (4 chi: forma gasosa, em si mesmo) e Cavalgar o Vento (4 chi: voo, em si mesmo)."),
        f(17, "Disciplinas do 17° nível", "Novas opções: Defesa da Montanha (5 chi: pele de pedra, em si mesmo), Rio de Chamas (5 chi: muralha de fogo), Onda de Terra (6 chi: muralha de pedra) e Sopro do Inverno (6 chi: cone de frio)."),
      ],
    }),
  ],
  paladino: [
    sub({
      id: "juramento-anciaos",
      name: "Juramento dos Anciões",
      description: "Juramento à luz, à vida e à alegria do mundo. Seus preceitos: acenda a esperança, proteja-a, viva-a e seja exemplo dela.",
      levelFeatures: [
        f(3, "Magias de Juramento", "Sempre preparadas e fora do limite: 3° golpe enredante e falar com animais; 5° raio da lua e passo nebuloso; 9° crescimento vegetal e proteção contra energia; 13° tempestade de gelo e pele de pedra; 17° comunhão com a natureza e passo das árvores."),
        f(3, "Canalizar Divindade: Ira da Natureza", "Com uma ação, vinhas espectrais tentam prender uma criatura que veja a até 3 m: teste de resistência de Força ou Destreza (ela escolhe) ou fica impedida. Repete no fim de cada turno dela."),
        f(3, "Canalizar Divindade: Expulsar os Infiéis", "Com uma ação, cada fada e corruptor a até 9 m que ouça você faz um teste de resistência de Sabedoria; quem falhar fica expulso por 1 minuto ou até sofrer dano, e mostra a verdadeira forma."),
        f(7, "Aura de Proteção Mágica", "Você e os aliados a até 3 m têm resistência a dano de magias. O alcance passa a 9 m no 18° nível."),
        f(15, "Sentinela Imortal", "Ao cair a 0 PV sem morrer na hora, fique com 1 PV. Uma vez por descanso longo. Você não sofre as fraquezas da velhice nem envelhece por magia."),
        f(20, "Campeão Ancestral", "Com uma ação, assuma por 1 minuto uma forma da natureza: recupera 10 PV no início de cada turno, conjura com ação bônus magias de paladino de 1 ação, e inimigos a até 3 m têm desvantagem contra suas magias e seu Canalizar Divindade. Uma vez por descanso longo."),
      ],
    }),
    sub({
      id: "juramento-vinganca",
      name: "Juramento de Vingança",
      description: "Juramento de punir quem cometeu um grande mal. Seus preceitos: enfrente o pior inimigo, não tenha pena dele, faça o que for preciso e repare os danos.",
      levelFeatures: [
        f(3, "Magias de Juramento", "Sempre preparadas e fora do limite: 3° perdição e marca do caçador; 5° imobilizar pessoa e passo nebuloso; 9° velocidade e proteção contra energia; 13° banimento e porta dimensional; 17° imobilizar monstro e vidência."),
        f(3, "Canalizar Divindade: Abjurar Inimigo", "Com uma ação, uma criatura que veja a até 18 m faz um teste de resistência de Sabedoria (corruptores e mortos-vivos com desvantagem). Se falhar, fica amedrontada e com deslocamento 0 por 1 minuto ou até sofrer dano; se passar, o deslocamento cai à metade."),
        f(3, "Canalizar Divindade: Voto de Inimizade", "Com uma ação bônus, escolha uma criatura que veja a até 3 m: você tem vantagem em ataques contra ela por 1 minuto ou até ela cair."),
        f(7, "Vingador Implacável", "Ao acertar um ataque de oportunidade, mova-se até metade do deslocamento na mesma reação, sem provocar outros."),
        f(15, "Alma da Vingança", "Quando o alvo do seu Voto de Inimizade atacar, use a reação para atacá-lo corpo a corpo, se estiver ao alcance."),
        f(20, "Anjo Vingador", "Com uma ação, transforme-se por 1 hora: asas com voo de 18 m e uma aura de 9 m. Inimigos que entrarem nela ou começarem o turno ali fazem um teste de resistência de Sabedoria ou ficam amedrontados por 1 minuto ou até sofrer dano, e ataques contra eles têm vantagem. Uma vez por descanso longo."),
      ],
    }),
  ],
  patrulheiro: [
    sub({
      id: "conclave-besta",
      name: "Mestre das Feras",
      legacyNames: ["Conclave da Besta"],
      description: "Patrulheiro e fera lutam como um só, ligados por confiança e treino.",
      levelFeatures: [
        f(3, "Companheiro Animal", "Você ganha a companhia de uma fera Média ou menor de ND até 1/4. Some sua proficiência à CA, aos ataques, ao dano, e às resistências e perícias em que ela é proficiente. PV máximo: o dela ou 4 × nível de patrulheiro, o maior. Ela age no seu turno: move-se sozinha, mas atacar, Ajudar, Desengajar, Disparar ou Esquivar exige a sua ação. A partir do 5° nível, você ainda faz um ataque ao mandá-la atacar. Se ela morrer, 8 horas criam o vínculo com outra."),
        f(7, "Treino Excepcional", "Nos turnos em que a fera não atacar, mande-a com ação bônus Ajudar, Desengajar, Disparar ou Esquivar."),
        f(11, "Fúria Bestial", "Quando você manda a fera Atacar, ela faz dois ataques, ou usa os Ataques Múltiplos que tiver."),
        f(15, "Dividir Magias", "Uma magia que você conjurar em si mesmo também afeta a fera, se ela estiver a até 9 m."),
      ],
    }),
    sub({
      id: "conclave-rastreador-subterraneo",
      name: "Rastreador Subterrâneo",
      legacyNames: ["Conclave do Rastreador Subterrâneo"],
      description: "Caçador das profundezas, que ataca primeiro e some na escuridão.",
      levelFeatures: [
        f(3, "Batedor do Subterrâneo", "No primeiro turno de cada combate, ande 3 m a mais e, se usar a ação de Ataque, faça um ataque a mais. Você tem vantagem para se esconder na escuridão de criaturas que dependem de visão no escuro."),
        f(3, "Magia do Rastreador", "Você tem visão no escuro de 27 m e aprende, fora do limite: 3° disfarçar-se; 5° truque da corda; 9° glifo de proteção; 13° invisibilidade maior; 17° aparência."),
        f(7, "Mente de Ferro", "Você ganha proficiência em testes de resistência de Sabedoria."),
        f(11, "Rajada do Rastreador", "Uma vez por turno, ao errar um ataque com arma, faça outro ataque."),
        f(15, "Esquiva do Rastreador", "Quando uma criatura atacar você sem vantagem, use a reação para impor desvantagem."),
      ],
    }),
  ],
};
