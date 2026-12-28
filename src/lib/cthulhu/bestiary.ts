// Ameaças para a mesa do Guardião. Textos e boa parte das criaturas são do Ficha Forge.
// De propósito não há estatísticas: a Fan Material Policy da Chaosium não cobre
// copiar números dos livros. O Guardião usa os do livro dele ou inventa os seus.
export interface CthulhuCreature {
  name: string;
  type: string;
  origin: string;
  description: string;
  /** O que os investigadores notam antes de ver a criatura. */
  signs: string;
  /** Como usar na mesa. */
  use: string;
}

export const BESTIARY: CthulhuCreature[] = [
  {
    name: "Cultista", type: "Gente e cultos", origin: "Qualquer lugar",
    description: "Vizinho, colega, parente. Acredita que será poupado quando o fim chegar e trabalha para apressá-lo.",
    signs: "Símbolo escondido sob a roupa; a mesma frase repetida por pessoas que não se conhecem.",
    use: "Raramente age sozinho. Capturado, vale mais do que morto: sabe o próximo passo do plano.",
  },
  {
    name: "Líder de seita", type: "Gente e cultos", origin: "Salões, fazendas, igrejas vazias",
    description: "Fala bem, escuta melhor ainda e nunca levanta a voz. Alguns já nem lembram que começaram mentindo.",
    signs: "Doações grandes demais; fiéis que cortaram contato com a família.",
    use: "Dê a ele um motivo compreensível. O horror cresce quando os jogadores quase concordam.",
  },
  {
    name: "Colecionador obcecado", type: "Gente e cultos", origin: "Mansões, antiquários",
    description: "Compra o que ninguém deveria vender. Quer ler o livro até o fim, e cada página lhe tira alguma coisa.",
    signs: "Cartas insistentes; um quarto da casa que ninguém limpa.",
    use: "Começa como aliado generoso. Vira ameaça quando precisa escolher entre o livro e alguém.",
  },
  {
    name: "Testemunha quebrada", type: "Gente e cultos", origin: "Sanatórios, pensões",
    description: "Viu o que os investigadores ainda vão ver. Diz a verdade o tempo todo, do jeito errado.",
    signs: "Desenhos repetidos nas paredes; pânico diante de um cheiro comum.",
    use: "Uma pista com pernas. Ninguém acredita nela, e isso é parte do problema.",
  },
  {
    name: "Habitante das Profundezas", type: "Horror dos Mitos", origin: "Litoral, vilas de pescadores",
    description: "Meio gente, meio peixe, e muito mais antigo do que parece. Troca ouro por sangue novo.",
    signs: "Olhos que não piscam; casas com cheiro de maré mesmo no verão.",
    use: "Ameaça de comunidade: o perigo é a cidade inteira fingir que não há nada.",
  },
  {
    name: "Carniçal", type: "Horror dos Mitos", origin: "Cemitérios, túneis, porões",
    description: "Come os mortos e conversa sobre eles. Alguns já foram pessoas e ainda guardam boas maneiras.",
    signs: "Túmulos afundados por dentro; marcas de casco na terra úmida.",
    use: "Pode negociar. Conhece todos os caminhos sob a cidade e cobra em segredos.",
  },
  {
    name: "Massa sem forma", type: "Horror dos Mitos", origin: "Ruínas sob o gelo, esgotos antigos",
    description: "Uma maré de carne escura que abre olhos e bocas conforme precisa. Foi feita para servir e se cansou.",
    signs: "Paredes polidas como se algo tivesse passado raspando; vozes que repetem a última frase dita.",
    use: "Não é para ser enfrentada. Mostre o tamanho dela e ofereça uma porta que ainda fecha.",
  },
  {
    name: "Fungo das estrelas", type: "Horror dos Mitos", origin: "Montanhas, minas isoladas",
    description: "Tem asas, pinças e curiosidade de cirurgião. Veio buscar minério e acabou se interessando por cérebros.",
    signs: "Zumbido atrás da voz de alguém; fotografias em que ele não aparece.",
    use: "Prefere acordos. A proposta é sempre razoável, até você entender o preço.",
  },
  {
    name: "Ancião de cinco pontas", type: "Horror dos Mitos", origin: "Cidades soterradas, fundo do mar",
    description: "Estava aqui antes de existir alguém para dar nome às coisas. Dorme há eras e acorda confuso.",
    signs: "Pedras com marcas de cinco pontas; animais que se recusam a entrar.",
    use: "Mais cientista do que monstro. Estuda os investigadores como eles o estudam.",
  },
  {
    name: "Viajante das mentes", type: "Horror dos Mitos", origin: "Bibliotecas, sonhos",
    description: "Não vem em corpo: troca de lugar com alguém e passa meses lendo tudo o que encontra.",
    signs: "Uma pessoa muda de letra, de gosto e de sotaque de um dia para o outro.",
    use: "Use um conhecido do grupo. A pergunta é onde está o verdadeiro dono daquele corpo.",
  },
  {
    name: "Cor que veio do céu", type: "Horror dos Mitos", origin: "Fazendas, poços",
    description: "Não é criatura que se aponte: é um tom que ninguém sabe nomear e que bebe a vida do terreno.",
    signs: "Frutas lindas e amargas; bichos que se desfazem em cinza.",
    use: "Trabalhe com tempo. Cada visita à fazenda mostra menos cor em tudo o mais.",
  },
  {
    name: "Esfolado noturno", type: "Horror dos Mitos", origin: "Sonhos, telhados",
    description: "Liso, preto e sem rosto. Não faz som, não fere; só carrega a pessoa para longe.",
    signs: "Cócegas geladas no escuro; janelas abertas no último andar.",
    use: "Bom para separar o grupo e mudar de cenário sem matar ninguém.",
  },
  {
    name: "Mercador lunar", type: "Horror dos Mitos", origin: "Terras do sonho",
    description: "Sapo pálido, sem olhos, dono de navios escuros. Compra gente e paga em pedras bonitas.",
    signs: "Navio sem bandeira no porto; tripulação que nunca desce à luz.",
    use: "Serve a quem paga. Pode ser enganado, porque despreza todo mundo.",
  },
  {
    name: "Ave de escamas", type: "Horror dos Mitos", origin: "Montanhas altas, sonhos",
    description: "Maior que um cavalo e coberta de limo. Leva passageiros, mas nem sempre para onde eles pediram.",
    signs: "Penas que são escamas; um cheiro que gruda na roupa.",
    use: "Ótima fuga arriscada: aceitar a carona já é uma decisão ruim.",
  },
  {
    name: "Mensageiro de muitas faces", type: "Horror dos Mitos", origin: "Onde houver plateia",
    description: "O único deles que gosta de conversar. Sorri, faz favores e deixa que as pessoas se destruam sozinhas.",
    signs: "Um estranho elegante em fotos de décadas diferentes.",
    use: "Não entra em combate. Aparece uma vez por campanha e muda tudo com uma frase.",
  },
  {
    name: "Familiar de bruxa", type: "Horror dos Mitos", origin: "Sótãos, casas antigas",
    description: "Um rato com mãos pequenas e expressão de gente. Leva recados entre quem sonha e quem manda.",
    signs: "Arranhões dentro das paredes; pão mordido com marca de dentes humanos.",
    use: "Espião perfeito. Segui-lo revela a passagem que ninguém encontrou.",
  },
  {
    name: "Povo-serpente", type: "Horror dos Mitos", origin: "Subterrâneos, salas de diretoria",
    description: "Dominou o mundo antes de nós e não aceitou a troca. Usa rosto emprestado e paciência de séculos.",
    signs: "Pele descamada no lavabo; reuniões que só começam no calor.",
    use: "Inimigo de conspiração: influência, dinheiro e veneno antes das presas.",
  },
  {
    name: "Afogado do farol", type: "Ameaça original", origin: "Costa, faróis desativados",
    description: "O faroleiro morreu, mas a luz continua acendendo. Ele sobe a escada toda noite, molhado, para cumprir o turno.",
    signs: "Pegadas de água salgada que só sobem; luz vista por navios que não existem mais.",
    use: "Só descansa quando alguém assume o posto. Faça os jogadores perceberem isso tarde.",
  },
  {
    name: "Sombra emprestada", type: "Ameaça original", origin: "Cidades à noite",
    description: "Perdeu o dono e procura outro. Primeiro imita, depois corrige, depois decide.",
    signs: "A sombra de alguém termina um gesto que a pessoa não fez.",
    use: "Luz de vários lados a enfraquece. No escuro total, ela é dona de tudo.",
  },
  {
    name: "Coro do poço", type: "Ameaça original", origin: "Vilarejos, poços secos",
    description: "Muitas vozes num buraco só. Sabe o nome de quem se debruça e sempre pede mais um.",
    signs: "Baldes que voltam cheios de cabelo; crianças que aprendem canções que ninguém ensinou.",
    use: "Responde qualquer pergunta com a verdade. O preço aumenta a cada resposta.",
  },
  {
    name: "Inquilino do relógio", type: "Ameaça original", origin: "Casas de herança",
    description: "Vive no intervalo entre duas batidas. Mexe nos móveis, adianta doenças, atrasa despedidas.",
    signs: "Relógios que discordam entre si; um almoço que ninguém lembra de ter comido.",
    use: "Use para embaralhar a ordem das cenas. Parar o relógio o prende, com todos dentro.",
  },
  {
    name: "Fantasma", type: "Assombração clássica", origin: "Lugar da própria morte",
    description: "Alguém que não entendeu que acabou, ou entendeu e não aceitou.",
    signs: "Frio localizado; objetos que voltam sempre ao mesmo lugar.",
    use: "Descobrir a história resolve mais do que qualquer exorcismo.",
  },
  {
    name: "Morto que anda", type: "Assombração clássica", origin: "Cemitérios, hospitais de campanha",
    description: "Levantou porque alguém mandou. Não sente, não cansa e não para quando deveria.",
    signs: "Caixões arranhados por dentro; um parente visto na rua depois do enterro.",
    use: "O alvo certo é quem dá as ordens. O corpo, às vezes, é de alguém querido.",
  },
  {
    name: "Homem-lobo", type: "Assombração clássica", origin: "Vilas cercadas de mata",
    description: "De dia, pede ajuda. De noite, é o motivo de alguém precisar dela.",
    signs: "Gado morto em noites certas; roupas rasgadas escondidas no celeiro.",
    use: "Funciona melhor como tragédia: os jogadores devem gostar dele antes.",
  },
  {
    name: "Múmia", type: "Assombração clássica", origin: "Museus, coleções particulares",
    description: "Foi tirada do lugar e quer voltar. Anda devagar porque nunca precisou correr.",
    signs: "Areia em salas fechadas; funcionários que sonham com a mesma porta.",
    use: "Devolver o que foi levado pode encerrar a história. Convencer o dono é a parte difícil.",
  },
  {
    name: "Vampiro", type: "Assombração clássica", origin: "Casas antigas, alta sociedade",
    description: "Educado, entediado e com fome. Trata pessoas como se fossem móveis de valor.",
    signs: "Convites sempre para depois do pôr do sol; anemia em toda a criadagem.",
    use: "Dê regras claras e deixe o grupo descobri-las aos poucos. Ele também as conhece.",
  },
];
