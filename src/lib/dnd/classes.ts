/**
 * Classes da 5ª edição conforme o SRD 5.1 (CC BY 4.0), em tradução própria.
 * Cada classe traz só a subclasse que o SRD publica. A progressão do 1° ao 20°
 * nível fica em `progression`; o resumo exibido nas telas (`keyFeatures`) e a
 * tabela de subida de nível (`CLASS_FEATURES`, em leveling.ts) saem dela.
 */

export interface ClassFeature {
  level: number;
  name: string;
  description: string;
  /**
   * "choice": nível em que se escolhe a subclasse; "feature": nível em que a
   * subclasse concede algo. Na subida de nível, as duas são trocadas pelas
   * características reais da subclasse do personagem.
   */
  subclass?: "choice" | "feature";
  /** Só muda um número da tabela (dado, usos): fica fora do resumo. */
  scaling?: boolean;
}

export interface Subclass {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  description: string;
  /** Resumo "Nome (n°) — efeito", exibido no assistente. */
  features: string[];
  /** Características por nível, aplicadas na criação e na subida de nível. */
  levelFeatures?: ClassFeature[];
  /** Nomes antigos já gravados em fichas (o banco guarda o nome da subclasse). */
  legacyNames?: string[];
}

export interface DndClass {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1. */
  srdName?: string;
  icon: string;
  description: string;
  flavor: string;
  hitDie: number;
  primaryAbilities: string[];
  savingThrows: string[];
  armorProficiencies: string[];
  weaponProficiencies: string[];
  toolProficiencies: string[];
  skillChoices: string[];
  skillCount: number;
  startingEquipment: string[];
  startingGold: string;
  keyFeatures: string[];
  /** Características do 1° ao 20° nível (sem a Melhoria de Valor de Atributo). */
  progression?: ClassFeature[];
  /** Nível em que a subclasse é escolhida. */
  subclassLevel?: number;
  subclasses: Subclass[];
  spellcasting: boolean;
  spellcastingAbility: string | null;
}

export const f = (level: number, name: string, description: string, extra?: Pick<ClassFeature, "subclass" | "scaling">): ClassFeature =>
  ({ level, name, description, ...extra });

const ALL_SKILL_NAMES = [
  "Acrobacia", "Adestrar Animais", "Arcanismo", "Atletismo", "Atuação",
  "Enganação", "Furtividade", "História", "Intimidação", "Intuição",
  "Investigação", "Medicina", "Natureza", "Percepção", "Persuasão",
  "Prestidigitação", "Religião", "Sobrevivência",
];

const EXTRA_ATTACK = "Quando você usa a ação de Ataque, faz dois ataques no lugar de um.";
const EVASION = "Quando um efeito permite um teste de resistência de Destreza para receber só metade do dano, passar no teste anula todo o dano e falhar reduz o dano à metade.";
const LANDS_STRIDE = "Terreno difícil não mágico não custa movimento extra, e plantas não mágicas não atrasam nem ferem você. Você tem vantagem em testes de resistência contra plantas criadas ou controladas por magia para prender, como as da magia enredar.";

export function sub(s: Omit<Subclass, "features"> & { levelFeatures: ClassFeature[] }): Subclass {
  return { ...s, features: s.levelFeatures.map((x) => `${x.name} (${x.level}°) — ${x.description}`) };
}

function cls(c: Omit<DndClass, "keyFeatures"> & { progression: ClassFeature[] }): DndClass {
  const keyFeatures = c.progression
    .filter((x) => !x.scaling && x.subclass !== "feature")
    .map((x) => `${x.name}${x.level > 1 ? ` (${x.level}°)` : ""} — ${x.description}`);
  return { ...c, keyFeatures };
}

export const CLASSES: DndClass[] = [
  // ── Bárbaro ────────────────────────────────────────────────────────────────
  cls({
    id: "barbaro",
    name: "Bárbaro",
    srdName: "Barbarian",
    icon: "",
    description: "Combatente movido por uma ira primitiva que, quando desperta, o deixa mais forte e quase impossível de derrubar.",
    flavor: "Na batalha o bárbaro troca a técnica pelo instinto: entra em fúria, ignora as feridas e avança sobre o inimigo.",
    hitDie: 12,
    primaryAbilities: ["Força"],
    savingThrows: ["Força", "Constituição"],
    armorProficiencies: ["Armaduras leves", "Armaduras médias", "Escudos"],
    weaponProficiencies: ["Armas simples", "Armas marciais"],
    toolProficiencies: [],
    skillChoices: ["Adestrar Animais", "Atletismo", "Intimidação", "Natureza", "Percepção", "Sobrevivência"],
    skillCount: 2,
    startingEquipment: [
      "(a) machado grande ou (b) qualquer arma corpo-a-corpo marcial",
      "(a) qualquer arma simples ou (b) duas machadinhas",
      "Pacote de explorador e 4 azagaias",
    ],
    startingGold: "2d4 × 10 po",
    subclassLevel: 3,
    progression: [
      f(1, "Fúria", "Com uma ação bônus, entre em fúria por 1 minuto, se não estiver de armadura pesada: vantagem em testes e testes de resistência de Força, +2 no dano de ataques corpo a corpo com Força e resistência a dano contundente, cortante e perfurante. Em fúria você não conjura nem mantém concentração. Ela acaba antes se você cair inconsciente ou se passar um turno sem atacar nem sofrer dano. 2 usos por descanso longo."),
      f(1, "Defesa sem Armadura", "Sem armadura, sua CA é 10 + mod. de Destreza + mod. de Constituição. Usar escudo não tira o benefício."),
      f(2, "Ataque Descuidado", "No primeiro ataque do turno, você pode largar a guarda: vantagem nas jogadas de ataque corpo a corpo com Força neste turno, mas ataques contra você ganham vantagem até o seu próximo turno."),
      f(2, "Sentido de Perigo", "Seus testes de resistência de Destreza contra efeitos que você enxerga, como armadilhas e magias, têm vantagem. Não vale se estiver cego, surdo ou incapacitado."),
      f(3, "Caminho Primitivo", "Você escolhe o caminho que molda a sua fúria. Ele concede características no 3°, 6°, 10° e 14° níveis.", { subclass: "choice" }),
      f(3, "Fúrias: 3", "Agora você pode entrar em fúria 3 vezes por descanso longo.", { scaling: true }),
      f(5, "Ataque Extra", EXTRA_ATTACK),
      f(5, "Movimento Rápido", "Seu deslocamento aumenta 3 m enquanto não estiver de armadura pesada."),
      f(6, "Característica do Caminho Primitivo", "Você ganha a característica de 6° nível do seu caminho.", { subclass: "feature" }),
      f(6, "Fúrias: 4", "Agora você pode entrar em fúria 4 vezes por descanso longo.", { scaling: true }),
      f(7, "Instinto Feral", "Vantagem nas jogadas de iniciativa. Se for surpreendido e não estiver incapacitado, você age normalmente no primeiro turno, desde que entre em fúria antes de fazer qualquer outra coisa."),
      f(9, "Crítico Brutal (1 dado)", "Ao causar acerto crítico com ataque corpo a corpo, role um dado de dano da arma a mais no dano extra do crítico."),
      f(9, "Dano da fúria +3", "O bônus de dano da fúria passa a +3.", { scaling: true }),
      f(10, "Característica do Caminho Primitivo", "Você ganha a característica de 10° nível do seu caminho.", { subclass: "feature" }),
      f(11, "Fúria Implacável", "Se cair a 0 PV em fúria sem morrer na hora, faça um teste de resistência de Constituição CD 10: se passar, fica com 1 PV. A CD sobe 5 a cada uso e volta a 10 depois de um descanso curto ou longo."),
      f(12, "Fúrias: 5", "Agora você pode entrar em fúria 5 vezes por descanso longo.", { scaling: true }),
      f(13, "Crítico Brutal (2 dados)", "O crítico corpo a corpo passa a somar dois dados de dano da arma a mais.", { scaling: true }),
      f(14, "Característica do Caminho Primitivo", "Você ganha a característica de 14° nível do seu caminho.", { subclass: "feature" }),
      f(15, "Fúria Persistente", "Sua fúria só termina antes do tempo se você ficar inconsciente ou decidir encerrá-la."),
      f(16, "Dano da fúria +4", "O bônus de dano da fúria passa a +4.", { scaling: true }),
      f(17, "Crítico Brutal (3 dados)", "O crítico corpo a corpo passa a somar três dados de dano da arma a mais.", { scaling: true }),
      f(17, "Fúrias: 6", "Agora você pode entrar em fúria 6 vezes por descanso longo.", { scaling: true }),
      f(18, "Força Indomável", "Quando o total de um teste de Força ficar abaixo do seu valor de Força, use o valor no lugar do total."),
      f(20, "Campeão Primitivo", "Seus valores de Força e Constituição sobem 4, e o máximo deles passa a ser 24. Suas fúrias ficam ilimitadas."),
    ],
    subclasses: [
      sub({
        id: "caminho-furioso",
        name: "Caminho do Berserker",
        srdName: "Path of the Berserker",
        legacyNames: ["Caminho do Furioso"],
        description: "Para estes bárbaros a fúria serve a um único fim: a violência. Lutam num transe sangrento, sem pensar na própria pele.",
        levelFeatures: [
          f(3, "Frenesi", "Ao entrar em fúria, você pode entrar em frenesi: enquanto a fúria durar, em cada turno depois deste você faz um ataque corpo a corpo com arma como ação bônus. Quando a fúria acaba, você sofre um nível de exaustão."),
          f(6, "Fúria Cega", "Em fúria você não pode ficar enfeitiçado nem amedrontado. Se já estiver sob um desses efeitos ao entrar em fúria, ele fica suspenso até a fúria acabar."),
          f(10, "Presença Intimidante", "Com uma ação, escolha uma criatura que você veja a até 9 m e que possa ver ou ouvir você: ela faz um teste de resistência de Sabedoria (CD 8 + bônus de proficiência + mod. de Carisma) ou fica amedrontada até o fim do seu próximo turno. Nos turnos seguintes, gaste a ação para estender o efeito; ele acaba se a criatura terminar o turno fora da sua linha de visão ou a mais de 18 m. Quem passar no teste fica imune por 24 horas."),
          f(14, "Retaliação", "Quando uma criatura a até 1,5 m de você causar dano a você, use a reação para fazer um ataque corpo a corpo com arma contra ela."),
        ],
      }),
    ],
    spellcasting: false,
    spellcastingAbility: null,
  }),

  // ── Bardo ──────────────────────────────────────────────────────────────────
  cls({
    id: "bardo",
    name: "Bardo",
    srdName: "Bard",
    icon: "",
    description: "Artista cuja música e cujas palavras carregam magia de verdade: inspira aliados, confunde inimigos e fecha feridas.",
    flavor: "Para o bardo, uma canção na hora certa vale tanto quanto uma espada. Ele aprende um pouco de tudo e transforma cada história em poder.",
    hitDie: 8,
    primaryAbilities: ["Carisma"],
    savingThrows: ["Destreza", "Carisma"],
    armorProficiencies: ["Armaduras leves"],
    weaponProficiencies: ["Armas simples", "Bestas de mão", "Espadas longas", "Rapieiras", "Espadas curtas"],
    toolProficiencies: ["Três instrumentos musicais à escolha"],
    skillChoices: ALL_SKILL_NAMES,
    skillCount: 3,
    startingEquipment: [
      "(a) qualquer arma simples, (b) rapieira ou (c) espada longa",
      "(a) pacote de artista ou (b) pacote de diplomata",
      "(a) qualquer instrumento musical ou (b) alaúde",
      "Couro",
      "Adaga",
    ],
    startingGold: "5d4 × 10 po",
    subclassLevel: 3,
    progression: [
      f(1, "Conjuração", "Você conjura magias de bardo usando Carisma (CD = 8 + bônus de proficiência + mod. de Carisma). Conhece 2 truques e 4 magias de 1° nível, aprende mais conforme o nível e pode trocar uma magia conhecida a cada nível de bardo. Conjura como ritual as magias conhecidas que tenham esse descritor e usa um instrumento musical como foco."),
      f(1, "Inspiração de Bardo (d6)", "Com uma ação bônus, uma criatura que não seja você, a até 18 m e que ouça você, recebe um dado de inspiração d6. Nos 10 minutos seguintes ela pode somá-lo a um teste de atributo, jogada de ataque ou teste de resistência, decidindo depois de rolar o d20 e antes de saber o resultado. Usos iguais ao mod. de Carisma (mínimo 1), recuperados num descanso longo."),
      f(2, "Pau para Toda Obra", "Some metade do bônus de proficiência, arredondada para baixo, a qualquer teste de atributo que ainda não use esse bônus."),
      f(2, "Canção de Descanso (d6)", "Num descanso curto, você e as criaturas aliadas que ouvirem sua música e gastarem Dados de Vida recuperam 1d6 PV a mais."),
      f(3, "Colégio de Bardo", "Você entra para um colégio de bardos, que concede características no 3°, 6° e 14° níveis.", { subclass: "choice" }),
      f(3, "Especialização", "Escolha duas perícias em que tem proficiência: seu bônus de proficiência dobra nos testes com elas."),
      f(5, "Inspiração de Bardo (d8)", "O dado de Inspiração de Bardo vira d8.", { scaling: true }),
      f(5, "Fonte de Inspiração", "Você recupera todos os usos de Inspiração de Bardo ao terminar um descanso curto ou longo."),
      f(6, "Contraencanto", "Com uma ação, comece uma apresentação que dura até o fim do seu próximo turno: nesse tempo, você e as criaturas aliadas a até 9 m que ouvirem têm vantagem em testes de resistência contra ficar amedrontadas ou enfeitiçadas. Termina antes se você ficar incapacitado ou silenciado, ou se quiser."),
      f(6, "Característica do Colégio de Bardo", "Você ganha a característica de 6° nível do seu colégio.", { subclass: "feature" }),
      f(9, "Canção de Descanso (d8)", "A cura extra da Canção de Descanso passa a 1d8.", { scaling: true }),
      f(10, "Inspiração de Bardo (d10)", "O dado de Inspiração de Bardo vira d10.", { scaling: true }),
      f(10, "Especialização (+2 perícias)", "Escolha mais duas perícias em que tem proficiência para dobrar o bônus."),
      f(10, "Segredos Mágicos", "Aprenda duas magias de qualquer classe, de nível que você consiga conjurar ou truques. Elas passam a ser magias de bardo para você e entram no total de magias conhecidas. Você aprende mais duas no 14° e no 18° nível."),
      f(13, "Canção de Descanso (d10)", "A cura extra da Canção de Descanso passa a 1d10.", { scaling: true }),
      f(14, "Segredos Mágicos (+2)", "Aprenda mais duas magias de qualquer classe.", { scaling: true }),
      f(14, "Característica do Colégio de Bardo", "Você ganha a característica de 14° nível do seu colégio.", { subclass: "feature" }),
      f(15, "Inspiração de Bardo (d12)", "O dado de Inspiração de Bardo vira d12.", { scaling: true }),
      f(17, "Canção de Descanso (d12)", "A cura extra da Canção de Descanso passa a 1d12.", { scaling: true }),
      f(18, "Segredos Mágicos (+2)", "Aprenda mais duas magias de qualquer classe.", { scaling: true }),
      f(20, "Inspiração Superior", "Ao rolar iniciativa com zero usos de Inspiração de Bardo, um deles volta na hora."),
    ],
    subclasses: [
      sub({
        id: "colegio-conhecimento",
        name: "Colégio do Conhecimento",
        srdName: "College of Lore",
        description: "Bardos que juntam saber de toda parte, de tratados antigos a histórias de taverna, e usam a palavra para expor mentiras e cutucar autoridades.",
        levelFeatures: [
          f(3, "Proficiências Adicionais", "Escolha três perícias quaisquer: agora você é proficiente nelas."),
          f(3, "Palavras Cortantes", "Quando uma criatura que você veja a até 18 m fizer jogada de ataque, teste de atributo ou rolagem de dano, use a reação e gaste um uso de Inspiração de Bardo: role o dado e subtraia o resultado da rolagem dela. Decida depois que ela rolar e antes do resultado. Não funciona em quem não ouve você ou é imune a ser enfeitiçado."),
          f(6, "Segredos Mágicos Adicionais", "Aprenda duas magias de qualquer classe, de nível que você consiga conjurar ou truques. Elas contam como magias de bardo, mas ficam fora do total de magias conhecidas."),
          f(14, "Perícia sem Igual", "Ao fazer um teste de atributo, gaste um uso de Inspiração de Bardo e some o dado ao resultado. Pode decidir depois de rolar o d20 e antes de saber se passou."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Carisma",
  }),

  // ── Bruxo ──────────────────────────────────────────────────────────────────
  cls({
    id: "bruxo",
    name: "Bruxo",
    srdName: "Warlock",
    icon: "",
    description: "Conjurador que ganhou magia ao fechar um acordo com um ser poderoso de outro plano de existência.",
    flavor: "Ninguém dá poder de graça. O bruxo sabe disso e paga o preço: em troca de favores ao patrono, carrega segredos que mortais não deveriam conhecer.",
    hitDie: 8,
    primaryAbilities: ["Carisma"],
    savingThrows: ["Sabedoria", "Carisma"],
    armorProficiencies: ["Armaduras leves"],
    weaponProficiencies: ["Armas simples"],
    toolProficiencies: [],
    skillChoices: ["Arcanismo", "Enganação", "História", "Intimidação", "Investigação", "Natureza", "Religião"],
    skillCount: 2,
    startingEquipment: [
      "(a) qualquer arma simples ou (b) besta leve e 20 virotes",
      "(a) foco arcano ou (b) bolsa de componentes",
      "(a) pacote de aventureiro ou (b) pacote de estudioso",
      "Couro",
      "2 adagas",
      "(a) qualquer arma simples (além das adagas)",
    ],
    startingGold: "4d4 × 10 po",
    subclassLevel: 1,
    progression: [
      f(1, "Patrono Transcendental", "Você fechou um pacto com um ser de outro plano. O patrono concede características no 1°, 6°, 10° e 14° níveis.", { subclass: "choice" }),
      f(1, "Magia de Pacto", "Você conjura magias de bruxo usando Carisma. Conhece 2 truques e 2 magias de 1° nível e aprende mais conforme o nível, podendo trocar uma a cada nível de bruxo. Todos os seus espaços de magia têm o mesmo nível (começa com 1 espaço de 1° nível) e voltam num descanso curto ou longo. Usa um foco arcano."),
      f(2, "Invocações Sobrenaturais", "Aprenda duas invocações sobrenaturais. A cada nível de bruxo você pode trocar uma conhecida por outra cujos pré-requisitos atenda. O total sobe para 3 no 5° nível, 4 no 7°, 5 no 9°, 6 no 12°, 7 no 15° e 8 no 18°."),
      f(3, "Dádiva do Pacto", "O patrono concede um dom à sua escolha. Pacto da Corrente: você aprende encontrar familiar e o conjura como ritual, fora do total de magias; o familiar pode ter forma de diabrete, pseudodragão, quasit ou sprite, e ao usar a ação de Ataque você pode abrir mão de um ataque para ele atacar com a reação. Pacto da Lâmina: com uma ação, cria na mão vazia uma arma corpo a corpo da forma que quiser, com proficiência; ela conta como mágica e some se ficar a mais de 1,5 m de você por 1 minuto, e um ritual de 1 hora transforma uma arma mágica na sua arma do pacto. Pacto do Tomo: você recebe um Livro das Sombras com três truques de quaisquer listas, que conjura à vontade com o livro consigo e que ficam fora do total de truques."),
      f(5, "Invocações conhecidas: 3", "Você passa a conhecer 3 invocações.", { scaling: true }),
      f(6, "Característica do Patrono", "Você ganha a característica de 6° nível do seu patrono.", { subclass: "feature" }),
      f(7, "Invocações conhecidas: 4", "Você passa a conhecer 4 invocações.", { scaling: true }),
      f(9, "Invocações conhecidas: 5", "Você passa a conhecer 5 invocações.", { scaling: true }),
      f(10, "Característica do Patrono", "Você ganha a característica de 10° nível do seu patrono.", { subclass: "feature" }),
      f(11, "Arcana Mística (6° nível)", "Escolha uma magia de bruxo de 6° nível: você a conjura uma vez sem gastar espaço e recupera o uso num descanso longo. Ganha uma de 7° nível no 13°, uma de 8° no 15° e uma de 9° no 17°."),
      f(12, "Invocações conhecidas: 6", "Você passa a conhecer 6 invocações.", { scaling: true }),
      f(13, "Arcana Mística (7° nível)", "Escolha uma magia de bruxo de 7° nível para conjurar uma vez por descanso longo sem gastar espaço.", { scaling: true }),
      f(14, "Característica do Patrono", "Você ganha a característica de 14° nível do seu patrono.", { subclass: "feature" }),
      f(15, "Arcana Mística (8° nível)", "Escolha uma magia de bruxo de 8° nível para conjurar uma vez por descanso longo sem gastar espaço.", { scaling: true }),
      f(15, "Invocações conhecidas: 7", "Você passa a conhecer 7 invocações.", { scaling: true }),
      f(17, "Arcana Mística (9° nível)", "Escolha uma magia de bruxo de 9° nível para conjurar uma vez por descanso longo sem gastar espaço.", { scaling: true }),
      f(18, "Invocações conhecidas: 8", "Você passa a conhecer 8 invocações.", { scaling: true }),
      f(20, "Mestre Sobrenatural", "Passe 1 minuto suplicando ao patrono para recuperar todos os espaços da Magia de Pacto. Depois disso, só de novo após um descanso longo."),
    ],
    subclasses: [
      sub({
        id: "corruptor",
        name: "O Corruptor",
        srdName: "The Fiend",
        description: "Pacto com um ser maligno dos planos inferiores, que quer corromper ou destruir tudo, inclusive você.",
        levelFeatures: [
          f(1, "Lista de Magias Expandida", "Ao aprender magias de bruxo, você também pode escolher estas: 1° mãos flamejantes e comando; 2° cegueira/surdez e raio ardente; 3° bola de fogo e nuvem fétida; 4° escudo de fogo e muralha de fogo; 5° coluna de chamas e consagrar."),
          f(1, "Bênção do Sombrio", "Quando reduz uma criatura hostil a 0 PV, você ganha PV temporários iguais a mod. de Carisma + nível de bruxo (mínimo 1)."),
          f(6, "Sorte do Sombrio", "Ao fazer um teste de atributo ou de resistência, some 1d10 ao resultado. Pode decidir depois de ver a rolagem e antes de o efeito acontecer. Uma vez por descanso curto ou longo."),
          f(10, "Resiliência Infernal", "Ao terminar um descanso curto ou longo, escolha um tipo de dano: você tem resistência a ele até escolher outro. Dano de armas mágicas ou de prata ignora essa resistência."),
          f(14, "Lançar pelo Inferno", "Ao acertar um ataque, mande o alvo atravessar os planos inferiores: ele some e volta, no fim do seu próximo turno, ao espaço de onde saiu ou ao mais próximo livre. Se não for um corruptor, sofre 10d10 de dano psíquico. Uma vez por descanso longo."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Carisma",
  }),

  // ── Clérigo ────────────────────────────────────────────────────────────────
  cls({
    id: "clerigo",
    name: "Clérigo",
    srdName: "Cleric",
    icon: "",
    description: "Servo de uma divindade que canaliza poder divino para curar, proteger e castigar.",
    flavor: "O clérigo é a ponte entre o mundo e os deuses. Sua fé vira magia: fecha feridas, afasta os mortos-vivos e derruba quem ameaça os fiéis.",
    hitDie: 8,
    primaryAbilities: ["Sabedoria"],
    savingThrows: ["Sabedoria", "Carisma"],
    armorProficiencies: ["Armaduras leves", "Armaduras médias", "Escudos"],
    weaponProficiencies: ["Armas simples"],
    toolProficiencies: [],
    skillChoices: ["História", "Intuição", "Medicina", "Persuasão", "Religião"],
    skillCount: 2,
    startingEquipment: [
      "(a) maça ou (b) martelo de guerra (se tiver proficiência)",
      "(a) Brunea, (b) Couro ou (c) Cota de Malha",
      "(a) qualquer arma simples ou (b) besta leve e 20 virotes",
      "(a) pacote de explorador ou (b) pacote de sacerdote",
      "Escudo",
      "Símbolo sagrado",
    ],
    startingGold: "5d4 × 10 po",
    subclassLevel: 1,
    progression: [
      f(1, "Conjuração", "Você prepara magias de clérigo usando Sabedoria: escolhe da lista inteira um número igual a mod. de Sabedoria + nível de clérigo (mínimo 1) e pode mudar a seleção após um descanso longo. Conhece 3 truques, conjura como ritual as magias preparadas com esse descritor e usa um símbolo sagrado como foco."),
      f(1, "Domínio Divino", "Escolha um domínio ligado à sua divindade. Ele dá magias de domínio, sempre preparadas, e características no 1°, 2°, 6°, 8° e 17° níveis.", { subclass: "choice" }),
      f(2, "Canalizar Divindade (1 por descanso)", "Canalize energia divina para criar um efeito: Expulsar Mortos-Vivos ou o efeito do seu domínio. O uso volta num descanso curto ou longo, e a CD é a das suas magias. Expulsar Mortos-Vivos: com uma ação, cada morto-vivo a até 9 m que veja ou ouça você faz um teste de resistência de Sabedoria; quem falhar fica expulso por 1 minuto ou até sofrer dano, fugindo de você sem poder usar reações."),
      f(2, "Característica do Domínio Divino", "Você ganha a opção de Canalizar Divindade do seu domínio.", { subclass: "feature" }),
      f(5, "Destruir Mortos-Vivos (ND 1/2)", "Um morto-vivo de ND 1/2 ou menor que falhe no teste contra o seu Expulsar Mortos-Vivos é destruído na hora."),
      f(6, "Canalizar Divindade (2 por descanso)", "Canalizar Divindade passa a ter 2 usos por descanso curto ou longo.", { scaling: true }),
      f(6, "Característica do Domínio Divino", "Você ganha a característica de 6° nível do seu domínio.", { subclass: "feature" }),
      f(8, "Destruir Mortos-Vivos (ND 1)", "Passa a destruir mortos-vivos de ND 1 ou menor.", { scaling: true }),
      f(8, "Característica do Domínio Divino", "Você ganha a característica de 8° nível do seu domínio.", { subclass: "feature" }),
      f(10, "Intervenção Divina", "Com uma ação, descreva a ajuda que busca e role d100: se tirar seu nível de clérigo ou menos, a divindade intervém e o Mestre decide como. Se ela atender, você só tenta de novo após 7 dias; se não, após um descanso longo."),
      f(11, "Destruir Mortos-Vivos (ND 2)", "Passa a destruir mortos-vivos de ND 2 ou menor.", { scaling: true }),
      f(14, "Destruir Mortos-Vivos (ND 3)", "Passa a destruir mortos-vivos de ND 3 ou menor.", { scaling: true }),
      f(17, "Destruir Mortos-Vivos (ND 4)", "Passa a destruir mortos-vivos de ND 4 ou menor.", { scaling: true }),
      f(17, "Característica do Domínio Divino", "Você ganha a característica de 17° nível do seu domínio.", { subclass: "feature" }),
      f(18, "Canalizar Divindade (3 por descanso)", "Você pode usar Canalizar Divindade três vezes entre descansos.", { scaling: true }),
      f(20, "Intervenção Divina Aprimorada", "Seu pedido de intervenção divina funciona sempre, sem rolagem."),
    ],
    subclasses: [
      sub({
        id: "dominio-vida",
        name: "Domínio da Vida",
        srdName: "Life Domain",
        description: "Dedicado à energia positiva que sustenta tudo o que vive: cura os doentes, ampara os necessitados e combate a morte e os mortos-vivos.",
        levelFeatures: [
          f(1, "Magias de Domínio", "Sempre preparadas e fora do limite: 1° abençoar e curar ferimentos; 3° restauração menor e arma espiritual; 5° farol de esperança e revivificar; 7° proteção contra a morte e guardião da fé; 9° curar ferimentos em massa e reviver os mortos."),
          f(1, "Proficiência Adicional", "Você ganha proficiência com armaduras pesadas."),
          f(1, "Discípulo da Vida", "Quando uma magia de 1° nível ou maior restaura PV de uma criatura, ela recupera 2 + nível da magia a mais."),
          f(2, "Canalizar Divindade: Preservar a Vida", "Com uma ação, distribua entre criaturas a até 9 m um total de PV igual a 5 × seu nível de clérigo. Ninguém passa de metade do próprio PV máximo dessa forma, e o efeito não funciona em mortos-vivos nem constructos."),
          f(6, "Curandeiro Abençoado", "Quando uma magia sua de 1° nível ou maior cura outra criatura, você também recupera 2 + nível da magia em PV."),
          f(8, "Golpe Divino", "Uma vez em cada um dos seus turnos, ao acertar uma criatura com ataque de arma, cause 1d8 de dano radiante extra."),
          f(14, "Golpe Divino (2d8)", "O dano extra do Golpe Divino passa a 2d8."),
          f(17, "Cura Suprema", "Quando uma magia sua rolaria dados para restaurar PV, use o valor máximo de cada dado: em vez de 2d6, cure 12."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Sabedoria",
  }),

  // ── Druida ─────────────────────────────────────────────────────────────────
  cls({
    id: "druida",
    name: "Druida",
    srdName: "Druid",
    icon: "",
    description: "Sacerdote da natureza que conjura magias primais e assume a forma de animais.",
    flavor: "O druida não vê a natureza como algo a dominar, e sim a proteger. Fala com as feras, chama tempestades e, quando precisa, vira uma delas.",
    hitDie: 8,
    primaryAbilities: ["Sabedoria"],
    savingThrows: ["Inteligência", "Sabedoria"],
    armorProficiencies: ["Armaduras leves", "Armaduras médias", "Escudos (nada de metal)"],
    weaponProficiencies: ["Clavas", "Adagas", "Dardos", "Azagaias", "Maças", "Bordões", "Cimitarras", "Foices", "Fundas", "Lanças"],
    toolProficiencies: ["Kit de herbalismo"],
    skillChoices: ["Arcanismo", "Adestrar Animais", "Intuição", "Medicina", "Natureza", "Percepção", "Religião", "Sobrevivência"],
    skillCount: 2,
    startingEquipment: [
      "(a) qualquer arma simples ou (b) Escudo",
      "(a) qualquer arma corpo-a-corpo simples ou (b) cimitarra",
      "Couro",
      "Pacote de explorador",
      "Foco druídico",
    ],
    startingGold: "2d4 × 10 po",
    subclassLevel: 2,
    progression: [
      f(1, "Druídico", "Você fala o idioma secreto dos druidas e deixa mensagens escondidas nele. Quem conhece o idioma as nota; os outros precisam de um teste de Sabedoria (Percepção) CD 15 para notar e de magia para entender."),
      f(1, "Conjuração", "Você prepara magias de druida usando Sabedoria: um número igual a mod. de Sabedoria + nível de druida (mínimo 1), trocado após descanso longo. Conhece 2 truques, conjura como ritual as preparadas com esse descritor e usa um foco druídico."),
      f(2, "Forma Selvagem", "Com uma ação, assuma a forma de uma besta que já viu: até ND 1/4 e sem deslocamento de voo ou natação. 2 usos por descanso curto ou longo; dura horas iguais à metade do nível de druida. Você mantém Inteligência, Sabedoria, Carisma e proficiências, assume os PV e Dados de Vida da besta e volta à forma normal ao chegar a 0 PV, levando o dano que sobrar. Nessa forma não conjura magias; sair dela custa uma ação bônus."),
      f(2, "Círculo Druídico", "Você se une a um círculo de druidas, que concede características no 2°, 6°, 10° e 14° níveis.", { subclass: "choice" }),
      f(4, "Forma Selvagem aprimorada", "Pode virar bestas de até ND 1/2, ainda sem deslocamento de voo."),
      f(6, "Característica do Círculo Druídico", "Você ganha a característica de 6° nível do seu círculo.", { subclass: "feature" }),
      f(8, "Forma Selvagem aprimorada", "Pode virar bestas de até ND 1, sem limite de deslocamento.", { scaling: true }),
      f(10, "Característica do Círculo Druídico", "Você ganha a característica de 10° nível do seu círculo.", { subclass: "feature" }),
      f(14, "Característica do Círculo Druídico", "Você ganha a característica de 14° nível do seu círculo.", { subclass: "feature" }),
      f(18, "Corpo Atemporal", "A magia primal desacelera seu envelhecimento: a cada 10 anos, seu corpo envelhece só 1."),
      f(18, "Magias de Besta", "Na Forma Selvagem você pode conjurar muitas das suas magias de druida, fazendo os componentes verbais e somáticos, mas sem fornecer os materiais."),
      f(20, "Arquidruida", "Forma Selvagem ilimitada. Além disso, você ignora os componentes verbais e somáticos das magias de druida e os materiais que não tenham custo nem sejam consumidos, em qualquer forma."),
    ],
    subclasses: [
      sub({
        id: "circulo-terra",
        name: "Círculo da Terra",
        srdName: "Circle of the Land",
        description: "Guardiões de ritos antigos passados de boca em boca. A magia deles vem da terra onde foram iniciados.",
        levelFeatures: [
          f(2, "Truque Adicional", "Aprenda um truque de druida a mais."),
          f(2, "Recuperação Natural", "Durante um descanso curto, recupere espaços de magia gastos cuja soma de níveis seja até metade do seu nível de druida, arredondada para cima, nenhum de 6° nível ou maior. Uma vez por descanso longo."),
          f(3, "Magias de Círculo", "Escolha o terreno da sua iniciação. No 3°, 5°, 7° e 9° níveis você ganha duas magias dele, sempre preparadas e fora do limite. Ártico: imobilizar pessoa e crescer espinhos; tempestade de granizo e lentidão; movimentação livre e tempestade de gelo; comunhão com a natureza e cone de frio. Litoral: imagem espelhada e passo nebuloso; respirar na água e caminhar sobre a água; controlar a água e movimentação livre; conjurar elemental e vidência. Deserto: borrão e silêncio; criar comida e água e proteção contra energia; praga e terreno ilusório; praga de insetos e muralha de pedra. Floresta: pele de casca e patas de aranha; chamar relâmpagos e crescimento vegetal; adivinhação e movimentação livre; comunhão com a natureza e passo das árvores. Campo: invisibilidade e passos sem pegadas; luz do dia e velocidade; adivinhação e movimentação livre; sonho e praga de insetos. Montanha: patas de aranha e crescer espinhos; relâmpago e fundir-se à pedra; moldar pedra e pele de pedra; atravessar paredes e muralha de pedra. Pântano: flecha ácida e escuridão; caminhar sobre a água e nuvem fétida; movimentação livre e localizar criatura; praga de insetos e vidência."),
          f(6, "Passo da Terra", LANDS_STRIDE),
          f(10, "Proteção da Natureza", "Elementais e fadas não conseguem enfeitiçar nem amedrontar você, e você fica imune a veneno e a doenças."),
          f(14, "Santuário da Natureza", "Quando uma besta ou planta ataca você, ela faz um teste de resistência de Sabedoria contra a CD das suas magias de druida: se falhar, escolhe outro alvo ou erra automaticamente; se passar, fica imune por 24 horas. Ela sabe desse efeito antes de atacar."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Sabedoria",
  }),

  // ── Feiticeiro ─────────────────────────────────────────────────────────────
  cls({
    id: "feiticeiro",
    name: "Feiticeiro",
    srdName: "Sorcerer",
    icon: "",
    description: "Conjurador que nasceu com magia no sangue e a molda pela força da própria vontade.",
    flavor: "O feiticeiro não estudou nem pediu poder algum: ele simplesmente veio. Por isso conhece poucas magias, mas sabe torcê-las como ninguém.",
    hitDie: 6,
    primaryAbilities: ["Carisma"],
    savingThrows: ["Constituição", "Carisma"],
    armorProficiencies: [],
    weaponProficiencies: ["Adagas", "Dardos", "Fundas", "Bordões", "Bestas leves"],
    toolProficiencies: [],
    skillChoices: ["Arcanismo", "Enganação", "Intuição", "Intimidação", "Persuasão", "Religião"],
    skillCount: 2,
    startingEquipment: [
      "(a) qualquer arma simples ou (b) besta leve e 20 virotes",
      "(a) foco arcano ou (b) bolsa de componentes",
      "(a) pacote de explorador ou (b) pacote de aventureiro",
      "2 adagas",
    ],
    startingGold: "3d4 × 10 po",
    subclassLevel: 1,
    progression: [
      f(1, "Conjuração", "Você conjura magias de feiticeiro usando Carisma. Conhece 4 truques e 2 magias de 1° nível, aprende mais conforme o nível e pode trocar uma a cada nível de feiticeiro. Usa um foco arcano."),
      f(1, "Origem de Feitiçaria", "A fonte do seu poder inato. Ela concede características no 1°, 6°, 14° e 18° níveis.", { subclass: "choice" }),
      f(2, "Fonte de Magia", "Você tem pontos de feitiçaria iguais ao seu nível de feiticeiro, recuperados num descanso longo. Com uma ação bônus, transforme pontos em um espaço de magia (1° nível: 2 pontos; 2°: 3; 3°: 5; 4°: 6; 5°: 7; o espaço criado some no descanso longo) ou gaste um espaço para ganhar pontos iguais ao nível dele."),
      f(3, "Metamagia (2 opções)", "Escolha duas opções; só dá para usar uma por magia, salvo indicação. Cuidadosa (1 ponto): até mod. de Carisma criaturas passam automaticamente no teste contra a magia. Distante (1 ponto): dobra o alcance, ou toque vira 9 m. Potencializada (1 ponto): role de novo até mod. de Carisma dados de dano, e pode somar a outra opção. Estendida (1 ponto): dobra a duração de 1 minuto ou mais, até 24 horas. Elevada (3 pontos): um alvo tem desvantagem no primeiro teste de resistência contra a magia. Acelerada (2 pontos): magia de 1 ação passa a 1 ação bônus. Sutil (1 ponto): conjure sem componentes verbais nem somáticos. Duplicada (pontos iguais ao nível da magia, 1 se truque): magia que só pode mirar uma criatura e não tem alcance pessoal atinge uma segunda criatura."),
      f(6, "Característica da Origem", "Você ganha a característica de 6° nível da sua origem.", { subclass: "feature" }),
      f(10, "Metamagia (3ª opção)", "Escolha mais uma opção de Metamagia."),
      f(14, "Característica da Origem", "Você ganha a característica de 14° nível da sua origem.", { subclass: "feature" }),
      f(17, "Metamagia (4ª opção)", "Escolha mais uma opção de Metamagia.", { scaling: true }),
      f(18, "Característica da Origem", "Você ganha a característica de 18° nível da sua origem.", { subclass: "feature" }),
      f(20, "Restauração Mágica", "Sempre que terminar um descanso curto, recupere 4 pontos de feitiçaria gastos."),
    ],
    subclasses: [
      sub({
        id: "linhagem-draconica",
        name: "Linhagem Dracônica",
        srdName: "Draconic Bloodline",
        description: "Magia que corre no sangue desde que um antepassado se misturou à magia dos dragões.",
        levelFeatures: [
          f(1, "Ancestral Dracônico", "Escolha um dragão ancestral, que define o tipo de dano usado depois: negro ou cobre (ácido), azul ou bronze (elétrico), latão, ouro ou vermelho (fogo), verde (veneno), prata ou branco (frio). Você fala, lê e escreve Dracônico, e o bônus de proficiência dobra nos testes de Carisma para lidar com dragões, se ele se aplicar."),
          f(1, "Resiliência Dracônica", "Seu PV máximo sobe 1 agora e mais 1 a cada nível de feiticeiro. Escamas finas cobrem partes da sua pele: sem armadura, sua CA é 13 + mod. de Destreza."),
          f(6, "Afinidade Elemental", "Ao conjurar uma magia que cause o dano do seu ancestral, some o mod. de Carisma a uma rolagem de dano dela. Na mesma hora, pode gastar 1 ponto de feitiçaria para ter resistência a esse tipo de dano por 1 hora."),
          f(14, "Asas de Dragão", "Com uma ação bônus, faça brotar asas de dragão nas costas: você ganha deslocamento de voo igual ao seu deslocamento atual até recolhê-las com outra ação bônus. Não funciona com armadura que não tenha espaço para elas."),
          f(18, "Presença Dracônica", "Com uma ação e 5 pontos de feitiçaria, emane uma aura de assombro ou de medo de 18 m por 1 minuto (como concentração). Cada criatura hostil que começar o turno na aura faz um teste de resistência de Sabedoria ou fica enfeitiçada (assombro) ou amedrontada (medo) até a aura acabar; quem passar fica imune por 24 horas."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Carisma",
  }),

  // ── Guerreiro ──────────────────────────────────────────────────────────────
  cls({
    id: "guerreiro",
    name: "Guerreiro",
    srdName: "Fighter",
    icon: "",
    description: "Especialista em combate que domina todo tipo de arma e de armadura.",
    flavor: "Soldado, mercenário, guarda-costas ou campeão de arena: o guerreiro vence pela técnica, pelo fôlego e por saber exatamente onde golpear.",
    hitDie: 10,
    primaryAbilities: ["Força", "Destreza"],
    savingThrows: ["Força", "Constituição"],
    armorProficiencies: ["Todas as armaduras", "Escudos"],
    weaponProficiencies: ["Armas simples", "Armas marciais"],
    toolProficiencies: [],
    skillChoices: ["Acrobacia", "Adestrar Animais", "Atletismo", "História", "Intuição", "Intimidação", "Percepção", "Sobrevivência"],
    skillCount: 2,
    startingEquipment: [
      "(a) Cota de Malha ou (b) Couro, arco longo e 20 flechas",
      "(a) qualquer arma marcial e escudo ou (b) duas armas marciais à escolha",
      "(a) duas machadinhas ou (b) besta leve e 20 virotes",
      "(a) pacote de explorador ou (b) pacote de aventureiro",
    ],
    startingGold: "5d4 × 10 po",
    subclassLevel: 3,
    progression: [
      f(1, "Estilo de Luta", "Escolha um estilo, sem repetir em escolhas futuras. Arquearia: +2 nas jogadas de ataque com armas à distância. Defesa: +1 na CA usando armadura. Duelo: +2 no dano com arma corpo a corpo em uma mão e nenhuma outra arma. Combate com Armas Grandes: ao tirar 1 ou 2 num dado de dano de arma corpo a corpo de duas mãos ou versátil empunhada com as duas mãos, role de novo e fique com o novo resultado. Proteção: com escudo, use a reação para impor desvantagem a um ataque contra outro alvo a até 1,5 m de você. Combate com Duas Armas: some o mod. de atributo ao dano do segundo ataque."),
      f(1, "Retomar o Fôlego", "Com uma ação bônus, recupere 1d10 + nível de guerreiro em PV. Uma vez por descanso curto ou longo."),
      f(2, "Surto de Ação (1 uso)", "No seu turno, faça uma ação a mais, além da normal e da possível ação bônus. Uma vez por descanso curto ou longo."),
      f(3, "Arquétipo Marcial", "Escolha o arquétipo que guia sua forma de lutar. Ele concede características no 3°, 7°, 10°, 15° e 18° níveis.", { subclass: "choice" }),
      f(5, "Ataque Extra", EXTRA_ATTACK),
      f(7, "Característica do Arquétipo Marcial", "Você ganha a característica de 7° nível do seu arquétipo.", { subclass: "feature" }),
      f(9, "Indomável (1 uso)", "Role de novo um teste de resistência em que falhou e fique com o novo resultado. Uma vez por descanso longo."),
      f(10, "Característica do Arquétipo Marcial", "Você ganha a característica de 10° nível do seu arquétipo.", { subclass: "feature" }),
      f(11, "Ataque Extra (2)", "Ao usar a ação de Ataque, você ataca três vezes."),
      f(13, "Indomável (2 usos)", "Indomável passa a ter dois usos por descanso longo.", { scaling: true }),
      f(15, "Característica do Arquétipo Marcial", "Você ganha a característica de 15° nível do seu arquétipo.", { subclass: "feature" }),
      f(17, "Surto de Ação (2 usos)", "Dois usos entre descansos, mas só um por turno.", { scaling: true }),
      f(17, "Indomável (3 usos)", "Indomável passa a ter três usos por descanso longo.", { scaling: true }),
      f(18, "Característica do Arquétipo Marcial", "Você ganha a característica de 18° nível do seu arquétipo.", { subclass: "feature" }),
      f(20, "Ataque Extra (3)", "Ao usar a ação de Ataque, você ataca quatro vezes."),
    ],
    subclasses: [
      sub({
        id: "campeao",
        name: "Campeão",
        srdName: "Champion",
        description: "Busca a perfeição física pura: treino puxado, força bruta e golpes que derrubam qualquer um.",
        levelFeatures: [
          f(3, "Crítico Aprimorado", "Seus ataques com arma causam acerto crítico com 19 ou 20 no d20."),
          f(7, "Atleta Notável", "Some metade do bônus de proficiência, arredondada para cima, aos testes de Força, Destreza e Constituição que não usem esse bônus. No salto em distância com corrida, você vai 0,3 m mais longe por ponto de mod. de Força."),
          f(10, "Estilo de Luta Adicional", "Escolha uma segunda opção de Estilo de Luta."),
          f(15, "Crítico Superior", "Seus ataques com arma causam acerto crítico com 18 a 20 no d20."),
          f(18, "Sobrevivente", "No início de cada turno, se estiver com metade dos PV ou menos (e mais de 0), recupere 5 + mod. de Constituição em PV."),
        ],
      }),
    ],
    spellcasting: false,
    spellcastingAbility: null,
  }),

  // ── Ladino ─────────────────────────────────────────────────────────────────
  cls({
    id: "ladino",
    name: "Ladino",
    srdName: "Rogue",
    icon: "",
    description: "Especialista em furtividade e precisão que vence pela astúcia, não pela força.",
    flavor: "O ladino estuda o alvo, espera a brecha e ataca onde dói. Abre fechaduras, desarma armadilhas e some antes que alguém perceba.",
    hitDie: 8,
    primaryAbilities: ["Destreza"],
    savingThrows: ["Destreza", "Inteligência"],
    armorProficiencies: ["Armaduras leves"],
    weaponProficiencies: ["Armas simples", "Bestas de mão", "Espadas longas", "Rapieiras", "Espadas curtas"],
    toolProficiencies: ["Ferramentas de ladrão"],
    skillChoices: ["Acrobacia", "Atletismo", "Atuação", "Enganação", "Furtividade", "Intimidação", "Intuição", "Investigação", "Percepção", "Persuasão", "Prestidigitação"],
    skillCount: 4,
    startingEquipment: [
      "(a) espada curta ou (b) rapieira",
      "(a) espada curta ou (b) arco curto e aljava com 20 flechas",
      "(a) pacote de explorador, (b) pacote de assaltante ou (c) pacote de aventureiro",
      "Couro",
      "2 adagas",
      "Ferramentas de ladrão",
    ],
    startingGold: "4d4 × 10 po",
    subclassLevel: 3,
    progression: [
      f(1, "Especialização", "Escolha duas perícias em que tem proficiência, ou uma perícia e as ferramentas de ladrão: o bônus de proficiência dobra nelas."),
      f(1, "Ataque Furtivo (1d6)", "Uma vez por turno, cause 1d6 de dano extra a uma criatura que acertar com arma de acuidade ou à distância, se tiver vantagem no ataque. Não precisa de vantagem se outro inimigo do alvo, não incapacitado, estiver a até 1,5 m dele e você não tiver desvantagem. O dano cresce a cada dois níveis, até 10d6 no 19°."),
      f(1, "Gíria de Ladrão", "Você conhece a mistura secreta de dialeto, jargão e código dos ladrões: esconde recados dentro de conversas comuns (leva quatro vezes mais tempo) e entende sinais que indicam perigo, butim, vítimas fáceis ou abrigo."),
      f(2, "Ação Ardilosa", "Em cada turno de combate, você pode usar uma ação bônus para Disparada, Desengajar ou Esconder."),
      f(3, "Arquétipo de Ladino", "Escolha o arquétipo que define suas técnicas. Ele concede características no 3°, 9°, 13° e 17° níveis.", { subclass: "choice" }),
      f(3, "Ataque Furtivo (2d6)", "O dano do Ataque Furtivo passa a 2d6.", { scaling: true }),
      f(5, "Esquiva Sobrenatural", "Quando um atacante que você vê acerta você, use a reação para cortar pela metade o dano desse ataque."),
      f(5, "Ataque Furtivo (3d6)", "O dano do Ataque Furtivo passa a 3d6.", { scaling: true }),
      f(6, "Especialização (+2)", "Escolha mais duas proficiências, em perícias ou com ferramentas de ladrão, para dobrar o bônus."),
      f(7, "Evasão", EVASION),
      f(7, "Ataque Furtivo (4d6)", "O dano do Ataque Furtivo passa a 4d6.", { scaling: true }),
      f(9, "Característica do Arquétipo de Ladino", "Você ganha a característica de 9° nível do seu arquétipo.", { subclass: "feature" }),
      f(9, "Ataque Furtivo (5d6)", "O dano do Ataque Furtivo passa a 5d6.", { scaling: true }),
      f(11, "Talento Confiável", "Em testes de atributo que somam seu bônus de proficiência, trate um 9 ou menos no d20 como 10."),
      f(11, "Ataque Furtivo (6d6)", "O dano do Ataque Furtivo passa a 6d6.", { scaling: true }),
      f(13, "Característica do Arquétipo de Ladino", "Você ganha a característica de 13° nível do seu arquétipo.", { subclass: "feature" }),
      f(13, "Ataque Furtivo (7d6)", "O dano do Ataque Furtivo passa a 7d6.", { scaling: true }),
      f(14, "Sentido Cego", "Se puder ouvir, você sabe onde está qualquer criatura escondida ou invisível a até 3 m."),
      f(15, "Mente Escorregadia", "Seus testes de resistência de Sabedoria passam a somar o bônus de proficiência."),
      f(15, "Ataque Furtivo (8d6)", "O dano do Ataque Furtivo passa a 8d6.", { scaling: true }),
      f(17, "Característica do Arquétipo de Ladino", "Você ganha a característica de 17° nível do seu arquétipo.", { subclass: "feature" }),
      f(17, "Ataque Furtivo (9d6)", "O dano do Ataque Furtivo passa a 9d6.", { scaling: true }),
      f(18, "Elusivo", "Atacantes nunca têm vantagem contra você, a menos que esteja incapacitado."),
      f(19, "Ataque Furtivo (10d6)", "O dano do Ataque Furtivo passa a 10d6.", { scaling: true }),
      f(20, "Golpe de Sorte", "Transforme em acerto um ataque que errou um alvo ao alcance, ou trate como 20 o d20 de um teste de atributo que falhou. Uma vez por descanso curto ou longo."),
    ],
    subclasses: [
      sub({
        id: "ladrao",
        name: "Ladrão",
        srdName: "Thief",
        description: "Arrombadores, batedores de carteira e caçadores de tesouro que afiam a agilidade, a furtividade e o jeito de usar o que não foi feito para eles.",
        levelFeatures: [
          f(3, "Mãos Rápidas", "A ação bônus da Ação Ardilosa também serve para um teste de Destreza (Prestidigitação), para usar ferramentas de ladrão em armadilha ou fechadura, ou para a ação Usar Objeto."),
          f(3, "Escalador Nato", "Escalar não custa movimento extra, e no salto com corrida você vai 0,3 m mais longe por ponto de mod. de Destreza."),
          f(9, "Furtividade Suprema", "Vantagem em testes de Destreza (Furtividade) se, no mesmo turno, você se mover no máximo metade do seu deslocamento."),
          f(13, "Usar Instrumento Mágico", "Você ignora qualquer exigência de classe, raça e nível para usar itens mágicos."),
          f(17, "Reflexos de Ladrão", "Na primeira rodada de cada combate você joga dois turnos: um na sua iniciativa e outro na iniciativa menos 10. Não funciona se estiver surpreso."),
        ],
      }),
    ],
    spellcasting: false,
    spellcastingAbility: null,
  }),

  // ── Mago ───────────────────────────────────────────────────────────────────
  cls({
    id: "mago",
    name: "Mago",
    srdName: "Wizard",
    icon: "",
    description: "Estudioso da magia arcana que aprende feitiços nos livros e os guarda no próprio grimório.",
    flavor: "Para o mago, magia é conhecimento: anos de estudo, fórmulas anotadas à mão e a paciência de dominar cada gesto e cada palavra.",
    hitDie: 6,
    primaryAbilities: ["Inteligência"],
    savingThrows: ["Inteligência", "Sabedoria"],
    armorProficiencies: [],
    weaponProficiencies: ["Adagas", "Dardos", "Fundas", "Bordões", "Bestas leves"],
    toolProficiencies: [],
    skillChoices: ["Arcanismo", "História", "Intuição", "Investigação", "Medicina", "Religião"],
    skillCount: 2,
    startingEquipment: [
      "(a) adaga ou (b) bordão",
      "(a) foco arcano ou (b) bolsa de componentes",
      "(a) pacote de explorador ou (b) pacote de estudioso",
      "Grimório",
    ],
    startingGold: "4d4 × 10 po",
    subclassLevel: 2,
    progression: [
      f(1, "Conjuração", "Você conjura magias de mago usando Inteligência. Conhece 3 truques e tem um grimório com seis magias de 1° nível; prepara dele mod. de Inteligência + nível de mago magias (mínimo 1). Conjura como ritual qualquer magia ritual do grimório, mesmo sem prepará-la, e usa foco arcano. A cada nível ganha duas magias no grimório e pode copiar outras que encontrar (2 horas e 50 po por nível da magia)."),
      f(1, "Recuperação Arcana", "Uma vez por dia, ao terminar um descanso curto, recupere espaços de magia gastos cuja soma de níveis seja até metade do seu nível de mago, arredondada para cima, nenhum de 6° nível ou maior."),
      f(2, "Tradição Arcana", "Você se especializa numa escola de magia, que concede características no 2°, 6°, 10° e 14° níveis.", { subclass: "choice" }),
      f(6, "Característica da Tradição Arcana", "Você ganha a característica de 6° nível da sua tradição.", { subclass: "feature" }),
      f(10, "Característica da Tradição Arcana", "Você ganha a característica de 10° nível da sua tradição.", { subclass: "feature" }),
      f(14, "Característica da Tradição Arcana", "Você ganha a característica de 14° nível da sua tradição.", { subclass: "feature" }),
      f(18, "Maestria em Magia", "Escolha uma magia de 1° e uma de 2° nível do grimório: preparadas, você as conjura no nível mínimo sem gastar espaço. Trocar as escolhidas exige 8 horas de estudo."),
      f(20, "Magias Assinatura", "Escolha duas magias de 3° nível do grimório: ficam sempre preparadas, fora do limite, e cada uma pode ser conjurada uma vez no 3° nível sem gastar espaço, com o uso voltando num descanso curto ou longo."),
    ],
    subclasses: [
      sub({
        id: "escola-evocacao",
        name: "Escola de Evocação",
        srdName: "School of Evocation",
        description: "Estuda a magia que gera efeitos elementais violentos: frio cortante, chamas, trovão, relâmpago e ácido.",
        levelFeatures: [
          f(2, "Evocador Erudito", "Copiar uma magia de evocação para o grimório custa metade do ouro e do tempo."),
          f(2, "Esculpir Magias", "Ao conjurar uma evocação que afete criaturas que você vê, escolha até 1 + nível da magia delas: passam automaticamente no teste de resistência e não sofrem dano quando sofreriam metade."),
          f(6, "Truque Potente", "Quando uma criatura passa no teste de resistência contra um truque seu, ainda sofre metade do dano (se houver), mas nenhum outro efeito."),
          f(10, "Evocação Fortalecida", "Suas magias de evocação de mago recebem o mod. de Inteligência como bônus numa das rolagens de dano."),
          f(14, "Sobrecarga", "Ao conjurar uma magia de mago de 1° a 5° nível que cause dano, cause o dano máximo. Na primeira vez não há custo; se repetir antes de um descanso longo, sofre 2d12 de dano necrótico por nível da magia logo após conjurá-la, e esse dano cresce 1d12 por nível a cada nova vez. Ele ignora resistência e imunidade."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Inteligência",
  }),

  // ── Monge ──────────────────────────────────────────────────────────────────
  cls({
    id: "monge",
    name: "Monge",
    srdName: "Monk",
    icon: "",
    description: "Artista marcial que canaliza a energia do próprio corpo, o chi, em golpes rápidos e proezas sobre-humanas.",
    flavor: "Anos de disciplina num mosteiro fazem do corpo do monge uma arma: ele corre por paredes, apanha flechas no ar e derruba inimigos de mãos nuas.",
    hitDie: 8,
    primaryAbilities: ["Destreza", "Sabedoria"],
    savingThrows: ["Força", "Destreza"],
    armorProficiencies: [],
    weaponProficiencies: ["Armas simples", "Espadas curtas"],
    toolProficiencies: ["Ferramentas de artesão ou instrumento musical (escolha um)"],
    skillChoices: ["Acrobacia", "Atletismo", "Furtividade", "História", "Intuição", "Religião"],
    skillCount: 2,
    startingEquipment: [
      "(a) qualquer arma simples ou (b) espada curta",
      "(a) pacote de explorador ou (b) pacote de aventureiro",
      "10 dardos",
    ],
    startingGold: "5d4 po",
    subclassLevel: 3,
    progression: [
      f(1, "Defesa sem Armadura", "Sem armadura e sem escudo, sua CA é 10 + mod. de Destreza + mod. de Sabedoria."),
      f(1, "Artes Marciais (1d4)", "Desarmado ou só com armas de monge (espadas curtas e armas simples corpo a corpo sem as propriedades duas mãos ou pesada), sem armadura nem escudo: use Destreza no lugar de Força no ataque e no dano; troque o dano normal pelo dado de Artes Marciais; e, ao usar a ação de Ataque com elas, faça um golpe desarmado como ação bônus. O dado vira d6 no 5° nível, d8 no 11° e d10 no 17°."),
      f(2, "Chi", "Você tem pontos de chi iguais ao nível de monge, recuperados num descanso curto ou longo com 30 minutos de meditação. CD de chi = 8 + bônus de proficiência + mod. de Sabedoria. Rajada de Golpes: logo após a ação de Ataque, gaste 1 ponto para dois golpes desarmados como ação bônus. Defesa Paciente: 1 ponto para Esquivar como ação bônus. Passo do Vento: 1 ponto para Desengajar ou Disparada como ação bônus, e seu salto dobra no turno."),
      f(2, "Movimento sem Armadura", "Sem armadura nem escudo, seu deslocamento aumenta 3 m. O bônus sobe para 4,5 m no 6° nível, 6 m no 10°, 7,5 m no 14° e 9 m no 18°."),
      f(3, "Tradição Monástica", "Você segue uma tradição monástica, que concede características no 3°, 6°, 11° e 17° níveis.", { subclass: "choice" }),
      f(3, "Defletir Projéteis", "Ao ser atingido por ataque à distância com arma, use a reação para reduzir o dano em 1d10 + mod. de Destreza + nível de monge. Se zerar o dano e tiver uma mão livre, você pega o projétil e pode gastar 1 ponto de chi para arremessá-lo de volta na mesma reação, com proficiência e alcance de 6/18 m."),
      f(4, "Queda Lenta", "Ao cair, use a reação para reduzir o dano da queda em 5 × seu nível de monge."),
      f(5, "Ataque Extra", EXTRA_ATTACK),
      f(5, "Golpe Atordoante", "Ao acertar uma criatura com ataque corpo a corpo com arma, gaste 1 ponto de chi: ela faz um teste de resistência de Constituição ou fica atordoada até o fim do seu próximo turno."),
      f(5, "Artes Marciais (1d6)", "O dado de Artes Marciais vira d6.", { scaling: true }),
      f(6, "Golpes de Chi", "Seus golpes desarmados contam como mágicos para vencer resistência e imunidade a ataques e dano não mágicos."),
      f(6, "Movimento sem Armadura (+4,5 m)", "O bônus de deslocamento sobe para 4,5 m.", { scaling: true }),
      f(6, "Característica da Tradição Monástica", "Você ganha a característica de 6° nível da sua tradição.", { subclass: "feature" }),
      f(7, "Evasão", EVASION),
      f(7, "Mente Tranquila", "Com uma ação, encerre um efeito que esteja deixando você enfeitiçado ou amedrontado."),
      f(9, "Movimento sem Armadura aprimorado", "No seu turno, você se desloca por superfícies verticais e sobre líquidos sem cair durante o movimento."),
      f(10, "Pureza Corporal", "O domínio do chi deixa você imune a doenças e a veneno."),
      f(10, "Movimento sem Armadura (+6 m)", "O bônus de deslocamento sobe para 6 m.", { scaling: true }),
      f(11, "Característica da Tradição Monástica", "Você ganha a característica de 11° nível da sua tradição.", { subclass: "feature" }),
      f(11, "Artes Marciais (1d8)", "O dado de Artes Marciais vira d8.", { scaling: true }),
      f(13, "Língua do Sol e da Lua", "Você entende todos os idiomas falados, e qualquer criatura que entenda algum idioma entende o que você diz."),
      f(14, "Alma de Diamante", "Proficiência em todos os testes de resistência. Ao falhar em um, gaste 1 ponto de chi para rolar de novo e fique com o segundo resultado."),
      f(14, "Movimento sem Armadura (+7,5 m)", "O bônus de deslocamento sobe para 7,5 m.", { scaling: true }),
      f(15, "Corpo Atemporal", "Você não sofre as fraquezas da velhice nem pode ser envelhecido por magia (mas ainda morre de velhice) e não precisa mais comer nem beber."),
      f(17, "Característica da Tradição Monástica", "Você ganha a característica de 17° nível da sua tradição.", { subclass: "feature" }),
      f(17, "Artes Marciais (1d10)", "O dado de Artes Marciais vira d10.", { scaling: true }),
      f(18, "Corpo Vazio", "Com uma ação e 4 pontos de chi, fique invisível por 1 minuto, com resistência a todo dano exceto de força. Com 8 pontos, conjure projeção astral sem componentes materiais, sem levar outras criaturas."),
      f(18, "Movimento sem Armadura (+9 m)", "O bônus de deslocamento sobe para 9 m.", { scaling: true }),
      f(20, "Eu Perfeito", "Ao rolar iniciativa sem nenhum ponto de chi, recupere 4."),
    ],
    subclasses: [
      sub({
        id: "caminho-mao-aberta",
        name: "Caminho da Mão Aberta",
        srdName: "Way of the Open Hand",
        description: "Mestres do combate, com ou sem arma, que empurram e derrubam inimigos e usam o chi para curar o próprio corpo.",
        levelFeatures: [
          f(3, "Técnica da Mão Aberta", "Ao acertar uma criatura com um ataque da Rajada de Golpes, imponha um efeito: ela faz teste de resistência de Destreza ou cai derrubada; faz teste de resistência de Força ou é empurrada até 4,5 m; ou fica sem reações até o fim do seu próximo turno."),
          f(6, "Integridade do Corpo", "Com uma ação, recupere PV iguais a 3 × seu nível de monge. Uma vez por descanso longo."),
          f(11, "Tranquilidade", "Ao fim de um descanso longo, você recebe o efeito da magia santuário até o início do próximo descanso longo (ele pode acabar antes, como de costume). A CD é 8 + mod. de Sabedoria + bônus de proficiência."),
          f(17, "Palma Trêmula", "Ao acertar um golpe desarmado, gaste 3 pontos de chi para plantar vibrações imperceptíveis que duram dias iguais ao seu nível de monge. Com uma ação, estando no mesmo plano, você as dispara: o alvo faz um teste de resistência de Constituição; se falhar cai a 0 PV, se passar sofre 10d10 de dano necrótico. Só uma criatura por vez; você pode desfazer as vibrações sem efeito, sem gastar ação."),
        ],
      }),
    ],
    spellcasting: false,
    spellcastingAbility: null,
  }),

  // ── Paladino ───────────────────────────────────────────────────────────────
  cls({
    id: "paladino",
    name: "Paladino",
    srdName: "Paladin",
    icon: "",
    description: "Guerreiro sagrado que tira poder de um juramento solene e o usa para proteger os inocentes e punir o mal.",
    flavor: "O paladino jurou enfrentar o mal e cumpre a palavra de armadura e espada. Cura com as mãos, sente a presença do profano e transforma fé em golpes radiantes.",
    hitDie: 10,
    primaryAbilities: ["Força", "Carisma"],
    savingThrows: ["Sabedoria", "Carisma"],
    armorProficiencies: ["Todas as armaduras", "Escudos"],
    weaponProficiencies: ["Armas simples", "Armas marciais"],
    toolProficiencies: [],
    skillChoices: ["Atletismo", "Intuição", "Intimidação", "Medicina", "Persuasão", "Religião"],
    skillCount: 2,
    startingEquipment: [
      "(a) qualquer arma marcial e escudo ou (b) duas armas marciais à escolha",
      "(a) qualquer arma simples corpo-a-corpo ou (b) cinco azagaias",
      "(a) pacote de explorador ou (b) pacote de sacerdote",
      "Cota de Malha",
      "Símbolo sagrado",
    ],
    startingGold: "5d4 × 10 po",
    subclassLevel: 3,
    progression: [
      f(1, "Sentido Divino", "Com uma ação, até o fim do seu próximo turno você sabe onde está cada celestial, corruptor ou morto-vivo a até 18 m fora de cobertura total (o tipo, não a identidade) e percebe lugares e objetos consagrados ou profanados. Usos iguais a 1 + mod. de Carisma, recuperados num descanso longo."),
      f(1, "Cura pelas Mãos", "Você tem uma reserva de cura de 5 × nível de paladino PV, renovada num descanso longo. Com uma ação, toque uma criatura e cure até o que restar na reserva, ou gaste 5 pontos para curar uma doença ou neutralizar um veneno dela. Não funciona em mortos-vivos nem constructos."),
      f(2, "Estilo de Luta", "Escolha um estilo, sem repetir. Defesa: +1 na CA usando armadura. Duelo: +2 no dano com arma corpo a corpo em uma mão e nenhuma outra arma. Combate com Armas Grandes: ao tirar 1 ou 2 num dado de dano de arma corpo a corpo de duas mãos ou versátil empunhada com as duas mãos, role de novo e fique com o novo resultado. Proteção: com escudo, use a reação para impor desvantagem a um ataque contra outro alvo a até 1,5 m de você."),
      f(2, "Conjuração", "Você prepara magias de paladino usando Carisma: um número igual a mod. de Carisma + metade do nível de paladino, arredondada para baixo (mínimo 1), trocado após descanso longo. Usa um símbolo sagrado como foco."),
      f(2, "Destruição Divina", "Ao acertar um ataque corpo a corpo com arma, gaste um espaço de magia para causar dano radiante extra: 2d8 com espaço de 1° nível, mais 1d8 por nível acima disso, até 5d8. Contra mortos-vivos e corruptores, some mais 1d8."),
      f(3, "Saúde Divina", "A magia divina que corre em você deixa você imune a doenças."),
      f(3, "Juramento Sagrado", "Você presta o juramento que o define como paladino. Ele dá magias de juramento, sempre preparadas, opções de Canalizar Divindade (uma vez por descanso curto ou longo, com a CD das suas magias) e características no 3°, 7°, 15° e 20° níveis.", { subclass: "choice" }),
      f(5, "Ataque Extra", EXTRA_ATTACK),
      f(6, "Aura de Proteção", "Enquanto você estiver consciente, você e as criaturas aliadas a até 3 m somam seu mod. de Carisma (mínimo +1) aos testes de resistência."),
      f(7, "Característica do Juramento Sagrado", "Você ganha a característica de 7° nível do seu juramento.", { subclass: "feature" }),
      f(10, "Aura de Coragem", "Enquanto você estiver consciente, você e as criaturas aliadas a até 3 m não podem ficar amedrontados."),
      f(11, "Destruição Divina Aprimorada", "Cada acerto seu com arma corpo a corpo causa 1d8 de dano radiante extra, que também se soma à Destruição Divina."),
      f(14, "Toque Purificador", "Com uma ação, encerre uma magia em você ou numa criatura voluntária que tocar. Usos iguais ao mod. de Carisma (mínimo 1), recuperados num descanso longo."),
      f(15, "Característica do Juramento Sagrado", "Você ganha a característica de 15° nível do seu juramento.", { subclass: "feature" }),
      f(18, "Auras Aprimoradas", "O alcance das suas auras passa para 9 m."),
      f(20, "Característica do Juramento Sagrado", "Você ganha a característica de 20° nível do seu juramento.", { subclass: "feature" }),
    ],
    subclasses: [
      sub({
        id: "juramento-devocao",
        name: "Juramento de Devoção",
        srdName: "Oath of Devotion",
        description: "Promessa de seguir os ideais mais altos de justiça, virtude e ordem. Seus preceitos: honestidade, coragem, compaixão, honra e dever.",
        levelFeatures: [
          f(3, "Magias de Juramento", "Sempre preparadas e fora do limite: 3° proteção contra o mal e o bem e santuário; 5° restauração menor e zona da verdade; 9° farol de esperança e dissipar magia; 13° movimentação livre e guardião da fé; 17° comunhão e coluna de chamas."),
          f(3, "Canalizar Divindade: Arma Sagrada", "Com uma ação, encha de energia positiva uma arma que esteja segurando, por 1 minuto: some o mod. de Carisma (mínimo +1) às jogadas de ataque com ela, que emite luz plena em 6 m e penumbra por mais 6 m e conta como mágica. O efeito acaba se você soltar a arma ou ficar inconsciente."),
          f(3, "Canalizar Divindade: Expulsar o Profano", "Com uma ação, cada corruptor ou morto-vivo a até 9 m que veja ou ouça você faz um teste de resistência de Sabedoria; quem falhar fica expulso por 1 minuto ou até sofrer dano, fugindo de você sem poder usar reações."),
          f(7, "Aura de Devoção", "Enquanto você estiver consciente, você e as criaturas aliadas a até 3 m não podem ficar enfeitiçados. O alcance passa a 9 m no 18° nível."),
          f(15, "Pureza de Espírito", "Você está sempre sob o efeito da magia proteção contra o mal e o bem."),
          f(20, "Halo Sagrado", "Com uma ação, irradie luz solar por 1 minuto: luz plena em 9 m e penumbra por mais 9 m. Cada inimigo que começar o turno na luz plena sofre 10 de dano radiante, e você tem vantagem em testes de resistência contra magias de corruptores e mortos-vivos. Uma vez por descanso longo."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Carisma",
  }),

  // ── Patrulheiro ────────────────────────────────────────────────────────────
  cls({
    id: "patrulheiro",
    name: "Patrulheiro",
    srdName: "Ranger",
    icon: "",
    description: "Batedor e caçador que une armas e magia natural para enfrentar as ameaças das terras selvagens.",
    flavor: "Longe das estradas, o patrulheiro rastreia monstros, conhece cada trilha e cada sinal do tempo e protege quem vive na fronteira.",
    hitDie: 10,
    primaryAbilities: ["Destreza", "Sabedoria"],
    savingThrows: ["Força", "Destreza"],
    armorProficiencies: ["Armaduras leves", "Armaduras médias", "Escudos"],
    weaponProficiencies: ["Armas simples", "Armas marciais"],
    toolProficiencies: [],
    skillChoices: ["Adestrar Animais", "Atletismo", "Furtividade", "Intuição", "Investigação", "Natureza", "Percepção", "Sobrevivência"],
    skillCount: 3,
    startingEquipment: [
      "(a) Brunea ou (b) Couro",
      "(a) par de espadas curtas ou (b) duas de qualquer arma simples corpo-a-corpo",
      "(a) pacote de explorador ou (b) pacote de aventureiro",
      "Arco longo e aljava com 20 flechas",
    ],
    startingGold: "5d4 × 10 po",
    subclassLevel: 3,
    progression: [
      f(1, "Inimigo Favorito", "Escolha um tipo de inimigo: aberrações, bestas, celestiais, constructos, dragões, elementais, fadas, corruptores, gigantes, monstruosidades, limos, plantas ou mortos-vivos, ou então duas raças de humanoides. Você tem vantagem em testes de Sabedoria (Sobrevivência) para rastreá-los e de Inteligência para lembrar o que sabe deles, e aprende um idioma que falem, se falarem algum. Escolhe mais um no 6° e no 14° nível."),
      f(1, "Explorador Natural", "Escolha um terreno favorito: ártico, litoral, deserto, floresta, campo, montanha ou pântano. Em testes de Inteligência ou Sabedoria ligados a ele, com perícia em que tem proficiência, o bônus de proficiência dobra. Viajando por 1 hora ou mais nele: terreno difícil não atrasa o grupo; o grupo só se perde por magia; você continua alerta a perigos mesmo fazendo outra tarefa; sozinho, anda furtivamente em ritmo normal; acha o dobro de comida ao forragear; e, ao rastrear, descobre quantas criaturas passaram, seu tamanho e há quanto tempo. Escolhe mais um terreno no 6° e no 10° nível."),
      f(2, "Estilo de Luta", "Escolha um estilo, sem repetir. Arquearia: +2 nas jogadas de ataque com armas à distância. Defesa: +1 na CA usando armadura. Duelo: +2 no dano com arma corpo a corpo em uma mão e nenhuma outra arma. Combate com Duas Armas: some o mod. de atributo ao dano do segundo ataque."),
      f(2, "Conjuração", "Você conjura magias de patrulheiro usando Sabedoria. Conhece 2 magias de 1° nível, aprende mais conforme o nível e pode trocar uma a cada nível de patrulheiro."),
      f(3, "Arquétipo de Patrulheiro", "Escolha o arquétipo que você segue. Ele concede características no 3°, 7°, 11° e 15° níveis.", { subclass: "choice" }),
      f(3, "Consciência Primitiva", "Com uma ação e um espaço de magia de patrulheiro, durante 1 minuto por nível do espaço você sente se há aberrações, celestiais, dragões, elementais, fadas, corruptores ou mortos-vivos a até 1,5 km (até 9 km no seu terreno favorito). Não revela onde estão nem quantos são."),
      f(5, "Ataque Extra", EXTRA_ATTACK),
      f(6, "Inimigo Favorito e Explorador Natural aprimorados", "Escolha mais um inimigo favorito, com idioma, e mais um terreno favorito."),
      f(7, "Característica do Arquétipo de Patrulheiro", "Você ganha a característica de 7° nível do seu arquétipo.", { subclass: "feature" }),
      f(8, "Passo da Terra", LANDS_STRIDE),
      f(10, "Explorador Natural aprimorado", "Escolha mais um terreno favorito.", { scaling: true }),
      f(10, "Camuflagem Natural", "Gaste 1 minuto se camuflando com lama, terra, plantas, fuligem ou outro material natural. Encostado numa superfície sólida pelo menos da sua altura e largura, como uma árvore ou um muro, você ganha +10 em testes de Destreza (Furtividade) enquanto ficar parado sem agir. Ao se mover ou usar ação ou reação, precisa se camuflar de novo."),
      f(11, "Característica do Arquétipo de Patrulheiro", "Você ganha a característica de 11° nível do seu arquétipo.", { subclass: "feature" }),
      f(14, "Inimigo Favorito aprimorado", "Escolha mais um inimigo favorito, com idioma.", { scaling: true }),
      f(14, "Desaparecer", "A ação Esconder vira ação bônus para você. Além disso, meios não mágicos não conseguem seguir sua trilha, a menos que você queira deixá-la."),
      f(15, "Característica do Arquétipo de Patrulheiro", "Você ganha a característica de 15° nível do seu arquétipo.", { subclass: "feature" }),
      f(18, "Sentidos Selvagens", "Não enxergar uma criatura não impõe desvantagem aos seus ataques contra ela, e você sabe onde está qualquer criatura invisível a até 9 m que não esteja escondida de você, desde que você não esteja cego nem surdo."),
      f(20, "Matador de Inimigos", "Uma vez em cada um dos seus turnos, some o mod. de Sabedoria à jogada de ataque ou de dano contra um inimigo favorito. Pode decidir antes ou depois da rolagem, mas antes dos efeitos."),
    ],
    subclasses: [
      sub({
        id: "conclave-cacador",
        name: "Caçador",
        srdName: "Hunter",
        legacyNames: ["Conclave do Caçador"],
        description: "A muralha entre a civilização e os horrores do ermo, treinada em técnicas contra ogros furiosos, hordas, gigantes e dragões.",
        levelFeatures: [
          f(3, "Presa do Caçador", "Escolha uma opção. Matador de Colossos: uma vez por turno, ao acertar com arma uma criatura que esteja abaixo do PV máximo, cause 1d8 de dano extra. Assassino de Gigantes: quando uma criatura Grande ou maior a até 1,5 m acertar ou errar um ataque contra você, use a reação para atacá-la logo depois, se puder vê-la. Quebra-Hordas: uma vez em cada um dos seus turnos, ao atacar com arma, faça outro ataque com a mesma arma contra outra criatura a até 1,5 m do alvo original e ao seu alcance."),
          f(7, "Táticas Defensivas", "Escolha uma opção. Fugir da Horda: ataques de oportunidade contra você têm desvantagem. Defesa contra Multiataque: depois que uma criatura acerta você, ganhe +4 na CA contra os ataques seguintes dela no mesmo turno. Vontade de Aço: vantagem em testes de resistência contra ficar amedrontado."),
          f(11, "Ataque Múltiplo", "Escolha uma opção. Saraivada: com uma ação, faça um ataque à distância contra cada criatura a até 3 m de um ponto que você vê ao alcance da arma, com munição e jogada de ataque para cada uma. Ataque Giratório: com uma ação, faça um ataque corpo a corpo contra cada criatura a até 1,5 m de você, com jogada separada para cada uma."),
          f(15, "Defesa Superior do Caçador", "Escolha uma opção. Evasão: sem dano ao passar num teste de resistência de Destreza que daria metade, e metade ao falhar. Resistir à Maré: quando uma criatura hostil erra você com ataque corpo a corpo, use a reação para obrigá-la a repetir o ataque contra outra criatura à sua escolha (que não seja ela mesma). Esquiva Sobrenatural: quando um atacante que você vê acerta você, use a reação para cortar o dano pela metade."),
        ],
      }),
    ],
    spellcasting: true,
    spellcastingAbility: "Sabedoria",
  }),
];

export const CLASS_LABELS: Record<string, string> = {
  barbaro:    "Bárbaro",
  bardo:      "Bardo",
  bruxo:      "Bruxo",
  clerigo:    "Clérigo",
  druida:     "Druida",
  feiticeiro: "Feiticeiro",
  guerreiro:  "Guerreiro",
  ladino:     "Ladino",
  mago:       "Mago",
  monge:      "Monge",
  paladino:   "Paladino",
  patrulheiro: "Patrulheiro",
};

export function getHitDieLabel(die: number): string {
  return `d${die}`;
}

/**
 * Acha a subclasse gravada numa ficha. O banco guarda o nome (às vezes o id);
 * nomes antigos e subclasses que saíram do catálogo voltam `undefined`, e quem
 * chama cai no texto genérico da característica.
 */
export function findSubclass(cls: DndClass | undefined, value: string | null | undefined): Subclass | undefined {
  if (!cls || !value) return undefined;
  const v = value.trim().toLowerCase();
  return cls.subclasses.find((s) =>
    s.id === v ||
    s.name.toLowerCase() === v ||
    s.srdName?.toLowerCase() === v ||
    (s.legacyNames ?? []).some((n) => n.toLowerCase() === v),
  );
}
