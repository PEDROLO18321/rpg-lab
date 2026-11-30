// ─── TORMENTA 20 — Origens (JdA, cap. 1, Tabela 1-19) ────────────────────────
// 35 origens. Cada origem dá itens iniciais e uma lista de benefícios; o
// jogador escolhe DOIS benefícios (duas perícias, dois poderes, ou um de cada).
// O poder único da origem pode ser um dos dois, e só quem tem a origem o pega.
// Regra rápida do livro: escolher apenas perícias.
// O Ameaças de Arton não traz origens. Textos parafraseados (ver ATTRIBUTION.md).

export interface Origin {
  id: string;
  name: string;
  source: "JdA";
  page?: number;
  /** Perícias da lista de benefícios (ids de SKILLS). */
  skillPool: string[];
  /** Especialização exigida em uma perícia (ex.: oficio → "alquimista"). */
  skillSpecialty?: Record<string, string>;
  /** Poderes gerais da lista de benefícios (nomes), sem o poder único. */
  powers: string[];
  /** Há também "um poder de combate a sua escolha" na lista. */
  anyCombatPower?: boolean;
  /** Há também "um poder da Tormenta a sua escolha" na lista. */
  anyTormentaPower?: boolean;
  /** Quantos benefícios o jogador escolhe (perícias + poderes). */
  benefitCount: number;
  /** Compat: nº de escolhas na lista (igual a benefitCount; 0 se o mestre escolhe). */
  chooseCount: number;
  /** Amnésico: o mestre escolhe uma perícia e um poder, e o jogador recebe o poder único. */
  mestreEscolhe?: boolean;
  uniquePower: { name: string; description: string };
  /** Compat com a API anterior (= uniquePower). */
  powerName: string;
  powerDesc: string;
  items: string;
  description: string;
}

interface OriginInput {
  id: string; name: string; page: number;
  skills: string[]; specialty?: Record<string, string>;
  powers?: string[]; combat?: boolean; tormenta?: boolean;
  unique: [string, string];
  items: string; description: string;
  mestreEscolhe?: boolean;
}

function origin(i: OriginInput): Origin {
  const benefitCount = i.mestreEscolhe ? 0 : 2;
  return {
    id: i.id, name: i.name, source: "JdA", page: i.page,
    skillPool: i.skills, skillSpecialty: i.specialty,
    powers: i.powers ?? [], anyCombatPower: i.combat, anyTormentaPower: i.tormenta,
    benefitCount, chooseCount: benefitCount, mestreEscolhe: i.mestreEscolhe,
    uniquePower: { name: i.unique[0], description: i.unique[1] },
    powerName: i.unique[0], powerDesc: i.unique[1],
    items: i.items, description: i.description,
  };
}

export const ORIGINS: Origin[] = [
  origin({ id: "acolito", name: "Acólito", page: 85, skills: ["cura", "religiao", "vontade"], powers: ["Medicina", "Vontade de Ferro"],
    unique: ["Membro da Igreja", "Hospedagem confortável e informação em qualquer templo da sua divindade, para você e aliados."],
    items: "Símbolo sagrado, traje de sacerdote.", description: "Cresceu numa ordem religiosa." }),
  origin({ id: "amigo-dos-animais", name: "Amigo dos Animais", page: 85, skills: ["adestramento", "cavalgar"],
    unique: ["Amigo Especial", "+5 em Adestramento com animais; um animal de estimação é parceiro que dá +2 em uma perícia (exceto Luta e Pontaria, com aval do mestre) e não conta no limite de parceiros."],
    items: "Cão de caça, cavalo, pônei ou trobo (um).", description: "Sempre teve afinidade com animais." }),
  origin({ id: "amnesico", name: "Amnésico", page: 86, skills: [], mestreEscolhe: true,
    unique: ["Lembranças Graduais", "Em momentos a critério do mestre, teste de Sabedoria (CD 10) para reconhecer pessoas, criaturas ou lugares de antes da perda de memória."],
    items: "Um ou mais itens somando até T$ 500, aprovados pelo mestre (possível pista do passado).",
    description: "Perdeu a memória; o mestre escolhe uma perícia e um poder, e você recebe o poder único." }),
  origin({ id: "aristocrata", name: "Aristocrata", page: 86, skills: ["diplomacia", "enganacao", "nobreza"], powers: ["Comandar"],
    unique: ["Sangue Azul", "Influência política: leniência da guarda, audiência com o nobre local etc."],
    items: "Joia de família (T$ 300), traje da corte.", description: "Nasceu na nobreza." }),
  origin({ id: "artesao", name: "Artesão", page: 86, skills: ["oficio", "vontade"], powers: ["Sortudo"],
    unique: ["Frutos do Trabalho", "No início de cada aventura recebe até 5 itens gerais que possa fabricar, até T$ 50 no total (T$ 100 veterano, T$ 300 heroico, T$ 500 lenda)."],
    items: "Instrumentos de ofício (qualquer), um item que possa fabricar de até T$ 50.", description: "Treinado para fabricar itens." }),
  origin({ id: "artista", name: "Artista", page: 86, skills: ["atuacao", "enganacao"], powers: ["Atraente", "Sortudo", "Torcida"],
    unique: ["Dom Artístico", "+2 em Atuação e dobro de tibares em apresentações."],
    items: "Estojo de disfarces ou um instrumento musical à escolha.", description: "Vive de entreter." }),
  origin({ id: "assistente-de-laboratorio", name: "Assistente de Laboratório", page: 87, skills: ["oficio", "misticismo"], specialty: { oficio: "alquimista" },
    powers: ["Venefício"], tormenta: true,
    unique: ["Esse Cheiro...", "+2 em Fortitude e detecta a presença (não a localização) de itens alquímicos em alcance curto."],
    items: "Instrumentos de Ofício (alquimista).", description: "Ajudou um alquimista, inventor ou mago." }),
  origin({ id: "batedor", name: "Batedor", page: 88, skills: ["furtividade", "percepcao", "sobrevivencia"], powers: ["Estilo de Disparo", "Sentidos Aguçados"],
    unique: ["À Prova de Tudo", "Sem penalidade em deslocamento e Sobrevivência por clima ruim e terreno difícil natural."],
    items: "Barraca, equipamento de viagem, uma arma simples ou marcial de ataque à distância.", description: "Guia e rastreador." }),
  origin({ id: "capanga", name: "Capanga", page: 88, skills: ["luta", "intimidacao"], combat: true,
    unique: ["Confissão", "Usa Intimidação para interrogar sem custo e em uma hora."],
    items: "Tatuagem ou adereço da gangue (+1 em Intimidação), uma arma simples corpo a corpo.", description: "Músculo de bandidos." }),
  origin({ id: "charlatao", name: "Charlatão", page: 88, skills: ["enganacao", "jogatina"], powers: ["Aparência Inofensiva", "Sortudo"],
    unique: ["Alpinista Social", "Pode substituir testes de Diplomacia por testes de Enganação."],
    items: "Estojo de disfarces, joia falsificada (aparenta T$ 100, sem valor real).", description: "Resolve problemas na lábia." }),
  origin({ id: "circense", name: "Circense", page: 89, skills: ["acrobacia", "atuacao", "reflexos"], powers: ["Acrobático", "Torcida"],
    unique: ["Truque de Mágica", "Lança Explosão de Chamas, Hipnotismo e Queda Suave, só com o aprimoramento Truque; é prestidigitação, não magia."],
    items: "Três bolas de malabarismo (+1 em Atuação).", description: "Treinou artes circenses." }),
  origin({ id: "criminoso", name: "Criminoso", page: 89, skills: ["enganacao", "furtividade", "ladinagem"], powers: ["Venefício"],
    unique: ["Punguista", "Ladinagem serve para sustento (como Ofício), em um dia; se passar, dobro do dinheiro; se falhar, pode haver problemas com a lei."],
    items: "Estojo de disfarces ou gazua.", description: "Viveu fora da lei." }),
  origin({ id: "curandeiro", name: "Curandeiro", page: 89, skills: ["cura", "vontade"], powers: ["Medicina", "Venefício"],
    unique: ["Médico de Campo", "Soma Sabedoria aos PV restaurados por suas habilidades e itens mundanos de cura."],
    items: "Bálsamo restaurador x2, maleta de medicamentos.", description: "Trata doenças e ferimentos sem magia." }),
  origin({ id: "eremita", name: "Eremita", page: 89, skills: ["misticismo", "religiao", "sobrevivencia"], powers: ["Lobo Solitário"],
    unique: ["Busca Interior", "Diante de um mistério sem saída, gaste 1 PM para meditar a sós e receber uma dica do mestre."],
    items: "Barraca, equipamento de viagem.", description: "Viveu isolado da sociedade." }),
  origin({ id: "escravo", name: "Escravo", page: 89, skills: ["atletismo", "fortitude", "furtividade"], powers: ["Vitalidade"],
    unique: ["Desejo de Liberdade", "+5 em testes contra a manobra agarrar e contra efeitos de movimento."],
    items: "Algemas, uma ferramenta pesada (estatísticas de maça).", description: "Já foi escravizado." }),
  origin({ id: "estudioso", name: "Estudioso", page: 90, skills: ["conhecimento", "guerra", "misticismo"], powers: ["Aparência Inofensiva"],
    unique: ["Palpite Fundamentado", "Gaste 2 PM para substituir um teste de perícia baseada em Inteligência ou Sabedoria por Conhecimento."],
    items: "Coleção de livros (+1 em Conhecimento, Guerra, Misticismo ou Nobreza, à escolha).", description: "Passou anos entre livros." }),
  origin({ id: "fazendeiro", name: "Fazendeiro", page: 90, skills: ["adestramento", "cavalgar", "oficio", "sobrevivencia"], powers: ["Ginete"],
    unique: ["Água no Feijão", "Sem a penalidade de −5 nem matéria-prima extra para fabricar pratos para cinco pessoas."],
    items: "Carroça, ferramenta agrícola (estatísticas de lança), 10 rações de viagem, um animal não combativo.", description: "Trabalhou no campo." }),
  origin({ id: "forasteiro", name: "Forasteiro", page: 90, skills: ["cavalgar", "pilotagem", "sobrevivencia"], powers: ["Lobo Solitário"],
    unique: ["Cultura Exótica", "Gaste 1 PM para fazer um teste de perícia só-treinada mesmo sem treino."],
    items: "Equipamento de viagem, instrumento musical exótico (+1 em uma perícia de Carisma aprovada pelo mestre), traje estrangeiro.", description: "Vem de uma cultura distante." }),
  origin({ id: "gladiador", name: "Gladiador", page: 90, skills: ["atuacao", "luta"], powers: ["Atraente", "Torcida"], combat: true,
    unique: ["Pão e Circo", "Pode causar dano não letal sem a penalidade de −5."],
    items: "Uma arma marcial ou exótica, um item sem valor dado por um admirador.", description: "Lutou em arenas." }),
  origin({ id: "guarda", name: "Guarda", page: 91, skills: ["investigacao", "luta", "percepcao"], powers: ["Investigador"], combat: true,
    unique: ["Detetive", "Gaste 1 PM para trocar testes de Percepção e Intuição por Investigação até o fim da cena."],
    items: "Apito, insígnia da milícia, uma arma marcial.", description: "Agente da lei de vila ou cidade." }),
  origin({ id: "herdeiro", name: "Herdeiro", page: 91, skills: ["misticismo", "nobreza", "oficio"], powers: ["Comandar"],
    unique: ["Herança", "Recebe um item de até T$ 1.000; pode pegar o poder duas vezes para um item de até T$ 2.000."],
    items: "Símbolo da herança (anel de sinete, manto cerimonial etc.); com ele você pode ser reconhecido pela descendência.", description: "Descende de linhagem tradicional." }),
  origin({ id: "heroi-campones", name: "Herói Camponês", page: 91, skills: ["adestramento", "oficio"], powers: ["Sortudo", "Surto Heroico", "Torcida"],
    unique: ["Coração Heroico", "+3 PM; mais +3 PM ao atingir cada novo patamar (5º, 11º e 17º níveis)."],
    items: "Instrumentos de ofício ou uma arma simples, traje de plebeu.", description: "Campeão local de uma vila." }),
  origin({ id: "marujo", name: "Marujo", page: 92, skills: ["atletismo", "jogatina", "pilotagem"], powers: ["Acrobático"],
    unique: ["Passagem de Navio", "Transporte marítimo gratuito para você e aliados, se todos pagarem com trabalho (passar em ao menos um teste de perícia adequado na viagem)."],
    items: "T$ 2d6 (último salário), corda.", description: "Tripulou embarcações." }),
  origin({ id: "mateiro", name: "Mateiro", page: 92, skills: ["atletismo", "furtividade", "sobrevivencia"], powers: ["Lobo Solitário", "Sentidos Aguçados"],
    unique: ["Vendedor de Carcaças", "Extrai recursos de criaturas em um minuto (em vez de uma hora) e com +5 no teste."],
    items: "Arco curto, barraca, equipamento de viagem, 20 flechas.", description: "Caçador." }),
  origin({ id: "membro-de-guilda", name: "Membro de Guilda", page: 92, skills: ["diplomacia", "enganacao", "misticismo", "oficio"], powers: ["Foco em Perícia"],
    unique: ["Rede de Contatos", "Usa Diplomacia para interrogar sem custo e em uma hora."],
    items: "Gazua ou instrumentos de ofício.", description: "Pertenceu a uma grande guilda." }),
  origin({ id: "mercador", name: "Mercador", page: 93, skills: ["diplomacia", "intuicao", "oficio"], powers: ["Proficiência", "Sortudo"],
    unique: ["Negociação", "Vende itens 10% mais caro (não cumulativo com barganha)."],
    items: "Carroça, trobo, mercadorias para vender no valor de T$ 100.", description: "Atuou como comerciante." }),
  origin({ id: "minerador", name: "Minerador", page: 93, skills: ["atletismo", "fortitude", "oficio"], specialty: { oficio: "minerador" }, powers: ["Ataque Poderoso", "Sentidos Aguçados"],
    unique: ["Escavador", "Proficiência em picaretas, +1 de dano com elas e ignora terreno difícil em masmorras e subterrâneos."],
    items: "Gemas preciosas no valor de T$ 100, picareta.", description: "Trabalhou em minas." }),
  origin({ id: "nomade", name: "Nômade", page: 93, skills: ["cavalgar", "pilotagem", "sobrevivencia"], powers: ["Lobo Solitário", "Sentidos Aguçados"],
    unique: ["Mochileiro", "Seu limite de carga aumenta em 5 espaços."],
    items: "Bordão, equipamento de viagem.", description: "Nunca teve lar fixo." }),
  origin({ id: "pivete", name: "Pivete", page: 93, skills: ["furtividade", "iniciativa", "ladinagem"], powers: ["Acrobático", "Aparência Inofensiva"],
    unique: ["Quebra-Galho", "Em cidades ou metrópoles, compra qualquer item mundano não superior por metade do preço (não matéria-prima; não pode revender)."],
    items: "Gazua, traje de plebeu, um animal urbano (cão, gato, rato ou pombo).", description: "Criança de rua." }),
  origin({ id: "refugiado", name: "Refugiado", page: 93, skills: ["fortitude", "reflexos", "vontade"], powers: ["Vontade de Ferro"],
    unique: ["Estoico", "Sua condição de descanso sobe uma categoria (normal em condições ruins, confortável em normais, luxuosa em confortáveis ou melhores)."],
    items: "Um item estrangeiro de até T$ 100.", description: "Sobrevivente de guerra ou tragédia." }),
  origin({ id: "seguidor", name: "Seguidor", page: 94, skills: ["adestramento", "oficio"], powers: ["Proficiência", "Surto Heroico"],
    unique: ["Antigo Mestre", "Uma vez por aventura, o herói que você servia surge para ajudar por uma cena, como parceiro mestre de tipo à escolha que não conta no limite de aliados."],
    items: "Um item recebido do mestre de até T$ 100.", description: "Ajudante de um aventureiro de verdade." }),
  origin({ id: "selvagem", name: "Selvagem", page: 94, skills: ["percepcao", "reflexos", "sobrevivencia"], powers: ["Lobo Solitário", "Vitalidade"],
    unique: ["Vida Rústica", "Imune a efeitos prejudiciais de itens ingeríveis e, mesmo dormindo ao relento, recupera PV e PM no mínimo igual ao seu nível."],
    items: "Uma arma simples, um pequeno animal de estimação (pássaro ou esquilo).", description: "Criado fora da civilização." }),
  origin({ id: "soldado", name: "Soldado", page: 94, skills: ["fortitude", "guerra", "luta", "pontaria"], combat: true,
    unique: ["Influência Militar", "Onde houver acampamentos ou bases militares, consegue hospedagem e informações para você e aliados."],
    items: "Uma arma marcial, um uniforme militar, uma insígnia do exército.", description: "Serviu em um exército." }),
  origin({ id: "taverneiro", name: "Taverneiro", page: 94, skills: ["diplomacia", "jogatina", "oficio"], specialty: { oficio: "cozinheiro" }, powers: ["Proficiência", "Vitalidade"],
    unique: ["Gororoba", "Sem a penalidade de −5 para fabricar um prato especial adicional."],
    items: "Rolo de macarrão ou martelo de carne (estatísticas de clava), panela, avental, caneca, pano sujo.", description: "Cresceu em taverna de aventureiros." }),
  origin({ id: "trabalhador", name: "Trabalhador", page: 95, skills: ["atletismo", "fortitude"], powers: ["Atlético"],
    unique: ["Esforçado", "+2 em todos os testes de perícias estendidos (incluindo perigos complexos)."],
    items: "Uma ferramenta pesada (estatísticas de maça ou lança, à escolha).", description: "Trabalho braçal pesado." }),
];

export const ORIGIN_BY_ID: Record<string, Origin> = Object.fromEntries(
  ORIGINS.map((o) => [o.id, o]),
);
