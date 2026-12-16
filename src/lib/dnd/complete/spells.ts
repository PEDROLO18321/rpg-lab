// Magias da edição completa (dnd5) que não estão no SRD. Texto próprio.
import type { Spell } from "../spells";

const CONC_MIN = "Concentração, até 1 minuto";
const CONC_10 = "Concentração, até 10 minutos";
type Row = Omit<Spell, "concentration">;
/** A concentração já está escrita na duração. */
const s = (x: Row): Spell => ({ ritual: false, ...x, concentration: x.duration.startsWith("Concentração") });
/** Golpes do paladino e do patrulheiro: preparados com ação bônus, valem no próximo acerto. */
const strike = (x: Omit<Row, "castingTime" | "range" | "duration" | "components"> & { duration?: string }): Spell =>
  s({ castingTime: "1 ação bônus", range: "Próprio", duration: CONC_MIN, components: "V", ...x });

export const EXTRA_SPELLS: Spell[] = [
  // ── Truques ──
  s({ id: "protecao-contra-laminas", name: "Proteção contra Lâminas", level: 0, school: "Abjuração", castingTime: "1 ação", range: "Próprio", duration: "1 rodada", components: "V, S",
    description: "Até o fim do seu próximo turno, você tem resistência a dano contundente, cortante e perfurante de ataques com arma.", classes: ["bardo", "feiticeiro", "bruxo", "mago"] }),
  s({ id: "amizade", name: "Amizade", level: 0, school: "Encantamento", castingTime: "1 ação", range: "Próprio", duration: CONC_MIN, components: "S, M (um pouco de maquiagem)",
    description: "Vantagem em testes de Carisma contra uma criatura que não seja hostil a você. Quando a magia acaba, ela percebe que foi influenciada e fica hostil.", classes: ["bardo", "feiticeiro", "bruxo", "mago"] }),
  s({ id: "chicote-de-espinhos", name: "Chicote de Espinhos", level: 0, school: "Transmutação", castingTime: "1 ação", range: "9m", duration: "Instantâneo", components: "V, S, M (caule de planta com espinhos)",
    description: "Ataque mágico corpo a corpo com uma vinha espinhosa: 1d6 de dano perfurante e, se o alvo for Grande ou menor, você o puxa até 3m.", higherLevels: "Dano +1d6 no 5º nível (2d6), no 11º (3d6) e no 17º (4d6).", classes: ["druida"] }),
  s({ id: "palavra-de-radiancia", name: "Palavra de Radiância", level: 0, school: "Evocação", castingTime: "1 ação", range: "1,5m", duration: "Instantâneo", components: "V, M (símbolo sagrado)",
    description: "Cada criatura que você escolher e vir no alcance faz TR de Constituição ou sofre 1d6 de dano radiante.", higherLevels: "Dano +1d6 no 5º nível (2d6), no 11º (3d6) e no 17º (4d6).", classes: ["clerigo"] }),
  s({ id: "toque-da-morte", name: "Toque da Morte", level: 0, school: "Necromancia", castingTime: "1 ação", range: "18m", duration: "Instantâneo", components: "V, S",
    description: "Um sino fúnebre soa perto de uma criatura que você veja: TR de Sabedoria ou 1d8 de dano necrótico, 1d12 se ela já estiver ferida.", higherLevels: "Um dado a mais no 5º nível, no 11º e no 17º.", classes: ["clerigo", "bruxo", "mago"] }),

  // ── 1º nível ──
  s({ id: "absorver-elementos", name: "Absorver Elementos", level: 1, school: "Abjuração", castingTime: "1 reação, ao sofrer dano de ácido, elétrico, fogo, frio ou trovão", range: "Próprio", duration: "1 rodada", components: "S",
    description: "Você tem resistência ao dano que disparou a magia até o início do seu próximo turno. Seu primeiro acerto corpo a corpo no turno seguinte causa 1d6 a mais desse tipo.", higherLevels: "Dano extra +1d6 por nível acima do 1º.", classes: ["druida", "ranger", "feiticeiro", "mago"] }),
  s({ id: "armadura-de-agathys", name: "Armadura de Agathys", level: 1, school: "Abjuração", castingTime: "1 ação", range: "Próprio", duration: "1 hora", components: "V, S, M (copo d'água)",
    description: "Um gelo espectral cobre você: 5 PV temporários. Enquanto os tiver, quem acertar você corpo a corpo sofre 5 de dano de frio.", higherLevels: "PV temporários e dano +5 por nível acima do 1º.", classes: ["bruxo"] }),
  s({ id: "bracos-de-hadar", name: "Braços de Hadar", level: 1, school: "Conjuração", castingTime: "1 ação", range: "Próprio (raio de 3m)", duration: "Instantâneo", components: "V, S",
    description: "Tentáculos escuros atingem cada criatura a até 3m: TR de Força ou 2d6 de dano necrótico e não pode usar reações até o próximo turno dela. Se passar, só metade do dano.", higherLevels: "Dano +1d6 por nível acima do 1º.", classes: ["bruxo"] }),
  strike({ id: "chuva-de-espinhos", name: "Chuva de Espinhos", level: 1, school: "Conjuração",
    description: "Seu próximo acerto com arma à distância solta uma nuvem de espinhos: o alvo e quem estiver a até 1,5m dele fazem TR de Destreza, 1d10 de dano perfurante ou metade se passarem.", higherLevels: "Dano +1d10 por nível acima do 1º (máximo 6d10).", classes: ["ranger"] }),
  s({ id: "duelo-compelido", name: "Duelo Compelido", level: 1, school: "Encantamento", castingTime: "1 ação bônus", range: "9m", duration: CONC_MIN, components: "V",
    description: "Uma criatura que você veja faz TR de Sabedoria. Se falhar, tem desvantagem para atacar outros alvos e precisa de um TR de Sabedoria para se afastar mais de 9m de você. Acaba se você atacar outra criatura, se um aliado seu a ferir ou se você terminar o turno a mais de 9m dela.", classes: ["paladino"] }),
  strike({ id: "golpe-ardente", name: "Golpe Ardente", level: 1, school: "Evocação",
    description: "Seu próximo acerto corpo a corpo com arma causa 1d6 de dano de fogo extra e põe fogo no alvo: no início de cada turno dele, TR de Constituição ou mais 1d6 de fogo. Passar no teste, ou alguém apagar as chamas com uma ação, encerra a magia.", higherLevels: "Dano inicial +1d6 por nível acima do 1º.", classes: ["paladino", "ranger"] }),
  strike({ id: "golpe-da-ira", name: "Golpe da Ira", level: 1, school: "Evocação",
    description: "Seu próximo acerto corpo a corpo com arma causa 1d6 de dano psíquico extra, e o alvo faz TR de Sabedoria ou fica amedrontado enquanto a magia durar. Com uma ação, ele tenta um teste de Sabedoria contra a sua CD para se recuperar.", classes: ["paladino"] }),
  strike({ id: "golpe-enredante", name: "Golpe Enredante", level: 1, school: "Conjuração",
    description: "Seu próximo acerto com arma faz brotar vinhas: TR de Força (criaturas Grandes ou maiores com vantagem) ou o alvo fica impedido e sofre 1d6 de dano perfurante no início de cada turno. Ele ou alguém ao lado se solta com uma ação e um teste de Força contra a sua CD.", higherLevels: "Dano +1d6 por nível acima do 1º.", classes: ["ranger"] }),
  strike({ id: "golpe-trovejante", name: "Golpe Trovejante", level: 1, school: "Evocação",
    description: "Seu próximo acerto corpo a corpo com arma ressoa a até 90m e causa 2d6 de dano de trovão extra. O alvo faz TR de Força ou é empurrado 3m e cai.", classes: ["paladino"] }),
  s({ id: "maldicao", name: "Maldição", level: 1, school: "Encantamento", castingTime: "1 ação bônus", range: "27m", duration: "Concentração, até 1 hora", components: "V, S, M (olho de tritão seco)",
    description: "Marque uma criatura que veja: cada ataque seu que a acertar causa 1d6 de dano necrótico extra, e ela tem desvantagem nos testes de um atributo à sua escolha. Se ela cair a 0 PV, passe a maldição para outra com uma ação bônus.", higherLevels: "Dura até 8 horas com espaço de 3º ou 4º nível e até 24 horas com 5º ou maior.", classes: ["bruxo"] }),
  s({ id: "orbe-cromatico", name: "Orbe Cromático", level: 1, school: "Evocação", castingTime: "1 ação", range: "27m", duration: "Instantâneo", components: "V, S, M (diamante de pelo menos 50 po)",
    description: "Ataque mágico à distância: 3d8 de dano de ácido, elétrico, fogo, frio, trovão ou veneno, à sua escolha.", higherLevels: "Dano +1d8 por nível acima do 1º.", classes: ["feiticeiro", "mago"] }),
  s({ id: "raio-adoecente", name: "Raio Adoecente", level: 1, school: "Necromancia", castingTime: "1 ação", range: "18m", duration: "Instantâneo", components: "V, S",
    description: "Ataque mágico à distância: 2d8 de dano de veneno, e o alvo faz TR de Constituição ou fica envenenado até o fim do seu próximo turno.", higherLevels: "Dano +1d8 por nível acima do 1º.", classes: ["feiticeiro", "mago"] }),
  s({ id: "raio-da-bruxa", name: "Raio da Bruxa", level: 1, school: "Evocação", castingTime: "1 ação", range: "9m", duration: CONC_MIN, components: "V, S, M (galho de árvore atingida por raio)",
    description: "Ataque mágico à distância: 1d12 de dano elétrico. Nos seus próximos turnos, gaste a ação para causar mais 1d12 sem rolar ataque. Acaba se você usar a ação para outra coisa ou se o alvo sair do alcance ou tiver cobertura total.", higherLevels: "Dano inicial +1d12 por nível acima do 1º.", classes: ["feiticeiro", "bruxo", "mago"] }),
  s({ id: "sussurros-dissonantes", name: "Sussurros Dissonantes", level: 1, school: "Encantamento", castingTime: "1 ação", range: "18m", duration: "Instantâneo", components: "V",
    description: "Uma criatura ouve uma melodia que só ela escuta: TR de Sabedoria ou 3d6 de dano psíquico e gasta a reação para fugir de você o mais longe que puder. Se passar, metade do dano e não foge. Criaturas surdas passam sozinhas.", higherLevels: "Dano +1d6 por nível acima do 1º.", classes: ["bardo"] }),

  // ── 2º nível ──
  s({ id: "cordao-de-flechas", name: "Cordão de Flechas", level: 2, school: "Transmutação", castingTime: "1 ação", range: "1,5m", duration: "8 horas", components: "V, S, M (quatro ou mais flechas ou virotes)",
    description: "Finque quatro munições no chão. Quando uma criatura que você não isentou chegar a até 9m delas, uma voa: TR de Destreza ou 1d6 de dano perfurante. Cada munição é destruída ao disparar.", higherLevels: "Mais duas munições por nível acima do 2º.", classes: ["ranger"] }),
  s({ id: "coroa-da-loucura", name: "Coroa da Loucura", level: 2, school: "Encantamento", castingTime: "1 ação", range: "36m", duration: CONC_MIN, components: "V, S",
    description: "Um humanoide que você veja faz TR de Sabedoria ou fica enfeitiçado, com uma coroa de ferro retorcido na cabeça. Antes de se mover em cada turno, ele ataca corpo a corpo uma criatura que você escolher. Você gasta a ação a cada turno para manter o controle, e ele repete o teste no fim dos turnos dele.", classes: ["bardo", "feiticeiro", "bruxo", "mago"] }),
  s({ id: "forca-fantasmagorica", name: "Força Fantasmagórica", level: 2, school: "Ilusão", castingTime: "1 ação", range: "18m", duration: CONC_MIN, components: "V, S, M (um pouco de lã)",
    description: "Uma criatura faz TR de Inteligência ou passa a ver, ouvir e sentir algo que não existe, de até um cubo de 3m, e o trata como real. Se for algo perigoso, pode causar 1d6 de dano psíquico por rodada. Com uma ação, ela examina a ilusão com Inteligência (Investigação) contra a sua CD e, se passar, se liberta.", classes: ["bardo", "feiticeiro", "mago"] }),
  s({ id: "nuvem-de-adagas", name: "Nuvem de Adagas", level: 2, school: "Conjuração", castingTime: "1 ação", range: "18m", duration: CONC_MIN, components: "V, S, M (caco de vidro)",
    description: "Lâminas giram num cubo de 1,5m. Quem entrar ali pela primeira vez no turno, ou começar o turno ali, sofre 4d4 de dano cortante.", higherLevels: "Dano +2d4 por nível acima do 2º.", classes: ["bardo", "feiticeiro", "bruxo", "mago"] }),
  s({ id: "sentido-da-besta", name: "Sentido da Besta", level: 2, school: "Adivinhação", castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora", components: "S", ritual: true,
    description: "Toque uma fera voluntária: com uma ação, você vê pelos olhos e ouve pelos ouvidos dela, com os sentidos especiais que ela tiver, mas fica cego e surdo para o que está à sua volta.", classes: ["druida", "ranger"] }),

  // ── 3º nível ──
  s({ id: "arma-elemental", name: "Arma Elemental", level: 3, school: "Transmutação", castingTime: "1 ação", range: "Toque", duration: "Concentração, até 1 hora", components: "V, S",
    description: "Uma arma não mágica vira mágica: +1 no ataque e 1d4 de dano extra de ácido, elétrico, fogo, frio ou trovão.", higherLevels: "Com espaço de 5º ou 6º nível, +2 e 2d4; com 7º ou maior, +3 e 3d4.", classes: ["paladino"] }),
  s({ id: "aura-de-vitalidade", name: "Aura de Vitalidade", level: 3, school: "Evocação", castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: CONC_MIN, components: "V",
    description: "Uma aura de cura acompanha você. Com uma ação bônus, uma criatura nela, inclusive você, recupera 2d6 PV.", classes: ["paladino"] }),
  s({ id: "conjurar-barragem", name: "Conjurar Barragem", level: 3, school: "Conjuração", castingTime: "1 ação", range: "Próprio (cone de 18m)", duration: "Instantâneo", components: "V, S, M (uma munição ou arma de arremesso)",
    description: "Multiplique no ar uma arma ou munição não mágica: cada criatura no cone faz TR de Destreza, 3d8 de dano do tipo da arma ou metade se passar.", classes: ["ranger"] }),
  s({ id: "flecha-relampejante", name: "Flecha Relampejante", level: 3, school: "Transmutação", castingTime: "1 ação bônus", range: "Próprio", duration: CONC_MIN, components: "V, S",
    description: "Seu próximo ataque com arma à distância vira um raio: 4d8 de dano elétrico no lugar do normal, ou metade se errar. Cada criatura a até 3m do alvo faz TR de Destreza, 2d8 de dano elétrico ou metade.", higherLevels: "Os dois danos +1d8 por nível acima do 3º.", classes: ["ranger"] }),
  s({ id: "fome-de-hadar", name: "Fome de Hadar", level: 3, school: "Conjuração", castingTime: "1 ação", range: "45m", duration: CONC_MIN, components: "V, S, M (tentáculo de polvo em conserva)",
    description: "Abre-se uma esfera de vazio de 6m de raio, escura e gelada. Dentro dela todos ficam cegos e o terreno é difícil. Quem começa o turno ali sofre 2d6 de dano de frio; quem termina faz TR de Destreza ou sofre 2d6 de dano de ácido.", classes: ["bruxo"] }),
  strike({ id: "golpe-cegante", name: "Golpe Cegante", level: 3, school: "Evocação",
    description: "Seu próximo acerto corpo a corpo com arma causa 3d8 de dano radiante extra, e o alvo faz TR de Constituição ou fica cego enquanto a magia durar. Repete o teste no fim de cada turno dele.", classes: ["paladino"] }),
  s({ id: "manto-do-cruzado", name: "Manto do Cruzado", level: 3, school: "Evocação", castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: CONC_MIN, components: "V",
    description: "Você e os aliados na aura causam 1d4 de dano radiante extra ao acertar com arma.", classes: ["paladino"] }),
  s({ id: "simular-morte", name: "Simular Morte", level: 3, school: "Necromancia", castingTime: "1 ação", range: "Toque", duration: "1 hora", components: "V, S, M (punhado de terra de cemitério)", ritual: true,
    description: "Uma criatura voluntária parece morta a qualquer exame. Fica cega, incapacitada e sem se mover, com resistência a todo dano menos psíquico, e doenças e venenos ficam suspensos.", classes: ["bardo", "clerigo", "druida", "mago"] }),

  // ── 4º nível ──
  s({ id: "aura-de-pureza", name: "Aura de Pureza", level: 4, school: "Abjuração", castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: CONC_10, components: "V",
    description: "Você e os aliados na aura não ficam doentes, têm resistência a dano de veneno e vantagem em TR contra ficar amedrontado, atordoado, cego, enfeitiçado, envenenado, paralisado ou surdo.", classes: ["paladino"] }),
  s({ id: "aura-de-vida", name: "Aura de Vida", level: 4, school: "Abjuração", castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: CONC_10, components: "V",
    description: "Você e os aliados na aura têm resistência a dano necrótico e o PV máximo não pode ser reduzido. Um aliado com 0 PV que começar o turno ali recupera 1 PV.", classes: ["paladino"] }),
  strike({ id: "golpe-estarrecedor", name: "Golpe Estarrecedor", level: 4, school: "Evocação",
    description: "Seu próximo acerto corpo a corpo com arma causa 4d6 de dano psíquico extra. O alvo faz TR de Sabedoria ou, até o fim do próximo turno dele, tem desvantagem em ataques e testes de atributo e não usa reações.", classes: ["paladino"] }),
  s({ id: "vinha-agarradora", name: "Vinha Agarradora", level: 4, school: "Conjuração", castingTime: "1 ação bônus", range: "9m", duration: CONC_MIN, components: "V, S",
    description: "Uma vinha brota do chão. Ao conjurar e com ação bônus nos turnos seguintes, ela puxa 6m na direção dela uma criatura a até 9m, se falhar num TR de Destreza.", classes: ["druida", "ranger"] }),

  // ── 5º nível ──
  s({ id: "aljava-veloz", name: "Aljava Veloz", level: 5, school: "Transmutação", castingTime: "1 ação bônus", range: "Toque", duration: CONC_MIN, components: "V, S, M (aljava com ao menos uma munição)",
    description: "A aljava não se esgota enquanto a magia durar. A cada turno, com uma ação bônus, faça dois ataques com uma arma que use a munição dela.", classes: ["ranger"] }),
  s({ id: "circulo-de-poder", name: "Círculo de Poder", level: 5, school: "Abjuração", castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: CONC_10, components: "V",
    description: "Você e os aliados na aura têm vantagem em TR contra magias. Quem passar num teste que reduziria o dano à metade não sofre nada.", classes: ["paladino"] }),
  s({ id: "conjurar-saraivada", name: "Conjurar Saraivada", level: 5, school: "Conjuração", castingTime: "1 ação", range: "45m", duration: "Instantâneo", components: "V, S, M (uma munição ou arma de arremesso)",
    description: "Centenas de cópias de uma arma ou munição não mágica caem num cilindro de 12m de raio e 6m de altura: TR de Destreza, 8d8 de dano do tipo da arma ou metade.", classes: ["ranger"] }),
  strike({ id: "golpe-do-banimento", name: "Golpe do Banimento", level: 5, school: "Abjuração",
    description: "Seu próximo acerto com arma causa 5d10 de dano de energia extra. Se o alvo ficar com 50 PV ou menos, é banido enquanto a magia durar: para o plano de origem, se não for deste, ou para um semiplano, onde fica incapacitado.", classes: ["paladino"] }),
  s({ id: "onda-destrutiva", name: "Onda Destrutiva", level: 5, school: "Evocação", castingTime: "1 ação", range: "Próprio (raio de 9m)", duration: "Instantâneo", components: "V",
    description: "Bata no chão e escolha quem será atingido a até 9m: TR de Constituição ou 5d6 de dano de trovão, 5d6 radiante ou necrótico (você escolhe) e cai. Se passar, metade do dano e fica de pé.", classes: ["paladino"] }),

  // ── 6º a 9º nível ──
  s({ id: "portal-arcano", name: "Portal Arcano", level: 6, school: "Conjuração", castingTime: "1 ação", range: "150m", duration: CONC_10, components: "V, S",
    description: "Ligue dois pontos: um a até 150m, outro a até 3m de você. Quem entra num círculo sai pelo outro. Só um lado de cada portal funciona, e você vira os lados com uma ação bônus.", classes: ["feiticeiro", "bruxo", "mago"] }),
  s({ id: "telepatia", name: "Telepatia", level: 8, school: "Evocação", castingTime: "1 ação", range: "Ilimitado", duration: "24 horas", components: "V, S, M (dois anéis de prata ligados)",
    description: "Una sua mente à de uma criatura voluntária que conheça, no mesmo plano: troquem palavras, imagens, sons e sensações na hora, a qualquer distância.", classes: ["mago"] }),
  s({ id: "palavra-de-poder-curar", name: "Palavra de Poder: Curar", level: 9, school: "Evocação", castingTime: "1 ação", range: "Toque", duration: "Instantâneo", components: "V, S",
    description: "A criatura tocada recupera todos os PV, e deixa de estar amedrontada, atordoada, enfeitiçada ou paralisada. Se estiver caída, levanta com a reação. Não funciona em constructos nem mortos-vivos.", classes: ["bardo"] }),
];
