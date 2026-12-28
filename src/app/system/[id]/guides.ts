// Textos dos guias de cada sistema (/system/[id]), em português e em inglês.
// O inglês repete cores e links do português e troca só os textos.

/* ─── Types ─────────────────────────────────────────────── */

export interface WikiSection {
  title: string;
  body: string;
  highlight?: string; // pull-quote / callout text
  link?: { href: string; label: string }; // link interno ao fim da seção (só da 2ª em diante)
}

export interface SystemData {
  name: string;
  tagline: string;
  orbColor: string;
  accentColor: string;
  lore: string;           // short teaser (used on placeholder pages)
  ptOnly?: boolean;       // guia só em português (o inglês mostra um aviso e o texto original)
  ctaHref: string;
  wiki?: {                // full wiki content (D&D has this; others → placeholder)
    intro: string;
    sections: WikiSection[];
    quickFacts: { label: string; value: string }[];
  };
}

/* ─── Content ────────────────────────────────────────────── */

export const SYSTEMS_PT: Record<string, SystemData> = {
  dnd: {
    name: "5ª Edição (SRD)",
    tagline: "Fantasia heroica com as regras abertas do SRD 5.1, compatível com a 5ª edição",
    orbColor: "rgba(245,165,36,0.22)",
    accentColor: "#f5a524",
    ctaHref: "/dashboard/dnd",
    lore: "Em terras onde dragões voam sobre montanhas nevadas e magos travam batalhas cósmicas, heróis comuns forjam lendas com aço, magia e coragem.",
    wiki: {
      intro:
        "A 5ª Edição (SRD) é o sistema de fantasia heroica do Ficha Forge, compatível com a 5ª edição. Ele usa as regras abertas do SRD 5.1 (System Reference Document 5.1), que podem ser usadas livremente, inclusive em produtos comerciais, sob a licença Creative Commons Attribution 4.0. Heróis de várias raças e classes exploram masmorras, enfrentam monstros e crescem do nível 1 ao 20, com um d20 decidindo cada momento de risco.",
      quickFacts: [
        { label: "Compatível com",  value: "5ª edição" },
        { label: "Regras",          value: "SRD 5.1" },
        { label: "Licença",         value: "CC BY 4.0" },
        { label: "Gênero",          value: "Fantasia heroica" },
        { label: "Dado principal",  value: "d20 (icosaedro de 20 faces)" },
        { label: "Níveis",          value: "1 a 20" },
        { label: "Jogadores",       value: "3 a 6 + Mestre" },
      ],
      sections: [
        {
          title: "O que é um RPG de mesa?",
          body:
            "Um grupo de jogadores — geralmente de 3 a 6 pessoas — cria personagens e vive aventuras num mundo de fantasia narrado pelo Mestre. O Mestre descreve o ambiente, interpreta vilões e coadjuvantes e arbitra as regras. Os jogadores decidem o que seus personagens fazem, e os dados determinam o sucesso ou o fracasso das ações.\n\nNão há tabuleiro fixo nem regra de \"vencer\". O objetivo é contar uma história juntos — e se divertir no caminho.",
          highlight:
            "\"Você não joga para ganhar. Você joga para descobrir o que acontece com o seu personagem.\"",
        },
        {
          title: "Como funciona: mecânicas básicas",
          body:
            "Quando um personagem tenta algo com chance de falhar, o jogador rola um d20, soma o modificador do atributo (e o bônus de proficiência, se for treinado) e compara o total a uma Classe de Dificuldade (CD) definida pelo Mestre. Com vantagem ou desvantagem, rolam-se dois d20 e fica o maior ou o menor.\n\n• Atributos — Força, Destreza, Constituição, Inteligência, Sabedoria e Carisma.\n\n• Classes — Bárbaro, Bardo, Bruxo, Clérigo, Druida, Feiticeiro, Guerreiro, Ladino, Mago, Monge, Paladino e Patrulheiro, cada uma com a sua subclasse do SRD.\n\n• Raças — Anão, Draconato, Elfo, Gnomo, Halfling, Humano, Meio-Elfo, Meio-Orc e Tiefling.\n\n• Nível — os personagens vão do nível 1 ao 20, ganhando pontos de vida, características de classe e magias.\n\n• Pontos de vida e morte — com 0 PV o personagem cai inconsciente e faz testes de resistência contra a morte: três sucessos o estabilizam, três falhas o matam.\n\n• Combate por turnos — cada criatura age uma vez por rodada, na ordem da iniciativa.",
        },
        {
          title: "O que o Ficha Forge oferece",
          body:
            "• Ficha digital — atributos, perícias, testes de resistência, CA, iniciativa e espaços de magia calculados sozinhos, com um modo Jogar para rolar os dados direto da ficha.\n\n• Criação de personagem — um assistente passo a passo (raça, classe, antecedente, atributos, equipamento e magias) ou o gerador que monta um personagem completo e válido no nível que você escolher.\n\n• Subida de nível — pontos de vida, características de classe, Melhoria de Valor de Habilidade e novas magias aplicados pela regra de cada classe.\n\n• Magias — o grimório do personagem com as magias do SRD: nível, escola, tempo de conjuração, alcance, componentes e duração.\n\n• Bestiário — as criaturas do SRD com CA, PV, atributos, ações e nível de desafio, prontas para o combate.\n\n• Área do Mestre — campanhas, NPCs, iniciativa, sessões, pistas, relógios, recompensas e as fichas dos jogadores vinculadas.",
          highlight:
            "A ficha faz as contas. Você cuida da história.",
        },
        {
          title: "Conteúdo aberto e licença",
          body:
            "O conteúdo de regras deste sistema — classes, raças, magias, monstros e itens — vem do SRD 5.1, publicado sob a licença Creative Commons Attribution 4.0 International (CC BY 4.0). O texto em português foi traduzido e adaptado do original em inglês pelo Ficha Forge.\n\nO Ficha Forge é um produto independente, compatível com a 5ª edição. Cenários, personagens e livros que não fazem parte do SRD não estão incluídos.",
          link: { href: "/licencas", label: "Ver a atribuição completa e as licenças" },
        },
      ],
    },
  },
  cthulhu: {
    name: "Call of Cthulhu",
    tagline: "Horror cósmico, investigação e à beira da loucura",
    orbColor: "rgba(107,122,58,0.22)",
    accentColor: "#6b7a3a",
    ctaHref: "/dashboard/cthulhu",
    lore: "Os livros proibidos sussurram verdades que a mente humana não foi feita para suportar. Nas cidades costeiras, pescadores desaparecem. Nos manicômios, os sobreviventes desenham os mesmos símbolos.",
    wiki: {
      intro:
        "Call of Cthulhu é um RPG de horror e investigação publicado pela Chaosium desde 1981 e baseado nas obras de H.P. Lovecraft, o jogo coloca os jogadores no papel de investigadores comuns que descobrem — sempre a um custo terrível — que o universo é habitado por entidades antigas, indiferentes e imensamente mais poderosas do que a humanidade jamais imaginou. Não é um jogo sobre heróis. É sobre mortais tentando sobreviver ao contato com o inominável.",
      quickFacts: [
        { label: "Criado por",      value: "Sandy Petersen" },
        { label: "Baseado em",      value: "H.P. Lovecraft (Mythos)" },
        { label: "Ano de criação",  value: "1981" },
        { label: "Edição atual",    value: "7ª Edição (2014)" },
        { label: "Publicado por",   value: "Chaosium" },
        { label: "Gênero",         value: "Horror cósmico / investigação" },
        { label: "Dado principal",  value: "d100 (percentual)" },
        { label: "Jogadores",       value: "2 a 5 + Guardião" },
      ],
      sections: [
        {
          title: "O que é um RPG de mesa?",
          body:
            "Em Call of Cthulhu, um grupo de jogadores — geralmente de 2 a 5 pessoas — interpreta investigadores que enfrentam mistérios sobrenaturais narrados pelo Guardião (Keeper of Arcane Lore). O Guardião descreve cenas, controla NPCs e árbitro das regras. Os jogadores decidem como seus personagens investigam, interagem e reagem ao horror que encontram.\n\nDiferente de outros RPGs, aqui não há \"vencer\" no sentido tradicional. O sucesso é sobreviver, preservar a sanidade e, talvez, impedir que algo terrível aconteça — sabendo que, no fim, as forças em jogo são incompreensivelmente maiores do que qualquer investigador.",
          highlight:
            "\"Os personagens mais poderosos de Call of Cthulhu ainda são apenas humanos. E humanos quebram.\"",
        },
        {
          title: "O universo: os mitos de Cthulhu",
          body:
            "O cenário de Call of Cthulhu é baseado nos Mitos de Cthulhu — o conjunto de histórias de horror cósmico escrito por H.P. Lovecraft entre os anos 1920 e 1930, expandido por autores como August Derleth, Clark Ashton Smith e Robert E. Howard.\n\nNo centro dos Mitos está uma ideia perturbadora: a humanidade não é especial. O universo é vasto, indiferente e habitado por entidades tão antigas e poderosas que sequer percebem nossa existência. Alguns exemplos:\n\n• Cthulhu — Uma entidade dormente nas profundezas do oceano Pacífico, na cidade submersa de R'lyeh. Seus sonhos influenciam mentes sensíveis ao redor do mundo. Sua forma: humanoide colossal com tentáculos no rosto e asas de morcego. Sua escala: maior que arranha-céus.\n\n• Nyarlathotep — O Mensageiro dos Deuses Exteriores. Diferente dos outros, ele interage com humanos — mas apenas para corromper, manipular e destruir. Assume mil formas.\n\n• Azathoth — O Caos Cego e Idiota. O deus supremo dos Mitos. Uma massa borbulhante no centro do universo, sem consciência ou propósito. A existência inteira é apenas um sonho de algo que não sabe que sonha.\n\n• Shub-Niggurath — A Cabra Negra dos Bosques com Mil Filhotes. Fertilidade e horror biológico. Seus cultistas praticam rituais que produzem criaturas chamadas Filhos Negros.\n\nAlém dessas entidades, os Mitos incluem raças alienígenas que habitaram a Terra muito antes dos humanos: os Mi-Go (fungos inteligentes de Plutão), os Profundos (seres aquáticos semi-humanos que não morrem de velhice) e os Grandes Antigos adormecidos em cidades subterrâneas e submarinas.",
        },
        {
          title: "Ambientação: os anos 1920 e além",
          body:
            "A ambientação padrão de Call of Cthulhu são os anos 1920 — a Era do Jazz nos Estados Unidos. É um período de contradições perfeito para horror: prosperidade superficial e tensão social profunda, ciência avançando mas superstição ainda presente, comunicação lenta o suficiente para que segredos se mantenham por décadas.\n\nOs investigadores típicos são jornalistas, professores, médicos, detetives particulares, antiquários e escritores — pessoas com acesso a informações e recursos, mas sem poder sobrenatural. Eles investigam casos que a polícia descarta: desaparecimentos em cidades costeiras, cultos em mansões antigas, artefatos que enlouquecem quem os toca.\n\nMas o sistema suporta outras épocas:\n\n• Gaslight (Era Vitoriana, 1890s) — Londres nebulosa, Jack o Estripador, espíritas e ocultistas de verdade.\n\n• Dias atuais — A mesma ameaça, agora com celular, câmera em todo canto e ninguém acreditando em vídeo nenhum.",
        },
        {
          title: "Temática: o horror que está além da compreensão",
          body:
            "Call of Cthulhu não é sobre monstros que você mata. É sobre o momento em que você percebe que o monstro nem sabe que você existe — e isso, de alguma forma, é mais aterrorizante.\n\nO horror lovecraftiano tem características específicas que o diferenciam do horror convencional:\n\n• Indiferença cósmica — As entidades não são malignas da forma que entendemos. Elas simplesmente existem em uma escala onde humanos não são relevantes. Não há negociação, não há apelo à misericórdia.\n\n• Conhecimento como maldição — Aprender sobre os Mitos aumenta o poder do personagem, mas corrói sua sanidade. Quanto mais você sabe, mais perigoso você é — e mais próximo do colapso mental.\n\n• Cultos humanos — Muitas vezes, o verdadeiro vilão é um ser humano que escolheu servir às entidades em troca de poder. Pessoas comuns que cruzaram uma linha e não voltaram.\n\n• A investigação como tragédia — Mesmo quando os investigadores \"vencem\" — fecham o portal, destroem o culto, sobrevivem — o mundo continua igual. Os Grandes Antigos ainda existem. A próxima abertura está apenas adiada.",
        },
        {
          title: "Como funciona: mecânicas da 7ª edição",
          body:
            "Call of Cthulhu usa um sistema percentual (d100): cada perícia tem um valor de 0 a 100, e o jogador precisa rolar igual ou abaixo desse valor para ter sucesso. Simples, intuitivo e brutal na hora em que importa.\n\n• Perícias — São o coração do jogo. Biblioteca (pesquisa), Medicina, Psicologia, Furtividade, Tiro, Mito de Cthulhu, Artes Marciais, Direção, Percepção e dezenas de outras. Definir bem as perícias do seu investigador define como ele aborda os problemas.\n\n• Sanidade — O recurso mais precioso. A Sanidade inicial é igual ao Poder do investigador. Cada encontro com o sobrenatural causa perda de SAN. Quando chega a zero, o personagem enlouquece permanentemente. Traumas temporários (fobia, delírio) ocorrem ao longo do caminho.\n\n• Rolagens com Sucesso Extremo/Difícil — A 7ª edição introduziu graus de sucesso: uma rolagem em metade do valor da perícia é Difícil; em um quinto, é Extremo. Esses graus determinam a qualidade do resultado.\n\n• Empurrar Rolagens — Se falhar numa rolagem, pode tentar de novo — mas as consequências de uma segunda falha são piores.\n\n• Combate como último recurso — Lutar contra cultistas é perigoso. Lutar contra criaturas dos Mitos é suicida. A maioria dos encontros com entidades termina em fuga, loucura ou morte.",
        },
        {
          title: "Por que jogar Call of Cthulhu?",
          body:
            "Call of Cthulhu oferece consequências reais. Personagens morrem. Personagens enlouquecem. Vitórias são parciais e têm custo. É daí que vem a tensão.\n\nPara grupos que gostam de narrativa, investigação e roleplay — mais do que combate e progressão de poder — é uma boa escolha. Não há nível 20. Não há poderes que transformem seu investigador em um semideus. Há apenas pessoas tentando entender um mundo que não foi feito para ser entendido.\n\nO jogo funciona em mistérios de uma noite e em campanhas longas, em que cada resposta custa mais do que a anterior.\n\nNo Ficha Forge, a ficha digital de Call of Cthulhu cuida das perícias percentuais, cálculos de Sanidade, Sorte e Pontos de Vida — para que você pense apenas em como seu investigador vai sobreviver à próxima sessão.",
        },
        {
          title: "Conteúdo de fã e licença",
          body:
            "A área de Call of Cthulhu do Ficha Forge é um projeto de fã, gratuito para todos e fora de qualquer plano pago, feito sob a Fan Material Policy da Chaosium. Ela não é publicada, endossada nem aprovada pela Chaosium Inc.\n\nA ficha e as ferramentas trazem só o necessário para jogar, com textos próprios. As regras completas estão nos livros da Chaosium. Call of Cthulhu e Chaosium são marcas da Chaosium Inc.",
          link: { href: "/licencas#call-of-cthulhu", label: "Ver o aviso completo da Chaosium" },
        },
      ],
    },
  },
  ordem: {
    name: "Ordem Paranormal",
    tagline: "Agentes contra o que não pode ser explicado",
    orbColor: "rgba(255,255,255,0.16)",
    accentColor: "#ffffff",
    ctaHref: "/dashboard/ordem",
    lore: "Há um Outro Lado, e a Membrana que o separa do nosso mundo não é tão firme quanto parece. Alguém precisa investigar o que passa por ela.",
    wiki: {
      intro:
        "Ordem Paranormal é um RPG de investigação e terror que se passa nos dias de hoje. Os personagens são agentes da Ordo Realitas: gente comum que encarou o paranormal e decidiu enfrentá-lo. Esta área traz a ficha e as ferramentas de mesa; as regras completas estão no livro oficial.",
      quickFacts: [
        { label: "Gênero", value: "Investigação e terror" },
        { label: "Época", value: "Dias atuais" },
        { label: "Dado principal", value: "d20" },
        { label: "Atributos", value: "5 (AGI, FOR, INT, PRE, VIG)" },
        { label: "Progressão", value: "NEX, de 5% a 99%" },
        { label: "Classes", value: "Combatente, Especialista e Ocultista" },
        { label: "Jogadores", value: "2 a 5 + Mestre" },
      ],
      sections: [
        {
          title: "O que é um RPG de mesa?",
          body:
            "Um grupo se reúne para contar uma história. Cada jogador cuida de um personagem; o Mestre apresenta as cenas, interpreta quem mais aparece nelas e aplica as regras.\n\nEm Ordem Paranormal, a história costuma começar com algo fora do lugar: um desaparecimento, uma casa que ninguém quer alugar, um vídeo que não deveria existir. Os agentes chegam, fazem perguntas, juntam pistas e descobrem tarde demais com o que estão lidando.",
          highlight:
            "A pista certa vale mais do que a arma maior.",
        },
        {
          title: "A Membrana e o Outro Lado",
          body:
            "A Membrana separa a nossa Realidade do Outro Lado. Onde há medo ela enfraquece, e o paranormal encontra passagem.\n\nO que vem de lá se divide em elementos: Sangue, Morte, Conhecimento, Energia e Medo. Cada elemento tem rituais e criaturas próprias, e cada um vence e perde para outro. Saber qual deles está em jogo é metade da investigação.",
        },
        {
          title: "O papel dos agentes",
          body:
            "Os agentes trabalham para a Ordo Realitas, que investiga ocorrências paranormais e tenta manter a Membrana de pé. O Mestre cria os casos, os lugares e as pessoas da sua própria mesa.\n\nToda personagem tem uma origem, que é a vida de antes: policial, atleta, estudante, religioso. A origem dá duas perícias e um poder, e quase sempre explica como ela acabou nessa história.",
        },
        {
          title: "Como funciona",
          body:
            "• Testes: role tantos d20 quanto o valor do atributo e fique com o maior. Some o bônus da perícia e compare com a dificuldade. Com atributo zero, role dois e fique com o pior.\n\n• Atributos: são cinco — Agilidade, Força, Intelecto, Presença e Vigor.\n\n• Classes: o Combatente luta, o Especialista resolve problemas e o Ocultista conjura rituais. Cada classe se divide em trilhas.\n\n• PV, PE e Sanidade: são vida, esforço e estabilidade mental. Habilidades e rituais gastam PE. Com a regra opcional de Determinação, uma reserva só substitui PE e Sanidade.\n\n• NEX: mede a exposição ao paranormal. Ele sobe de 5 em 5 pontos e libera poderes, atributos e rituais mais fortes.",
        },
        {
          title: "Sanidade",
          body:
            "Encontrar uma criatura, usar certos rituais ou presenciar algo impossível custa Sanidade. Abaixo da metade, o agente fica perturbado e passa a reagir de um jeito estranho. No zero, ele começa a enlouquecer e precisa de ajuda depressa.\n\nConversar, descansar e cuidar uns dos outros entre as cenas recupera parte do que se perdeu. Por isso o grupo importa tanto quanto a ficha.",
        },
        {
          title: "Por que jogar?",
          body:
            "Combina com grupos que gostam de mistério, de clima pesado e de personagens que podem falhar. Funciona bem em histórias curtas, de um caso só, e em campanhas em que cada resposta abre outra pergunta.\n\nNo Ficha Forge, a ficha calcula PV, PE, Sanidade, Defesa e perícias, guarda rituais e itens e acompanha a subida de NEX. A área do Mestre cuida de pistas, relógios, iniciativa e ameaças.",
        },
        {
          title: "Conteúdo não oficial e licença",
          body:
            "Este é um conteúdo não oficial, publicado sob a Licença da Comunidade de Ordem Paranormal. Ele não é canônico e não tem parceria, aprovação nem endosso do licenciante.\n\nOs textos foram escritos para o Ficha Forge. O livro oficial continua necessário para jogar.",
          link: { href: "/licencas#ordem-paranormal", label: "Ver o aviso completo" },
        },
      ],
    },
  },
  tormenta: {
    name: "Fantasia Épica",
    tagline: "Heróis, deuses e magia com regras abertas",
    orbColor: "rgba(160,24,24,0.22)",
    accentColor: "#a01818",
    ctaHref: "/dashboard/tormenta",
    lore: "Reinos em disputa, deuses que se metem em tudo e uma corrupção que veio de fora do mundo. Alguém vai ter de resolver.",
    wiki: {
      intro:
        "Fantasia Épica é a área de fantasia medieval do Ficha Forge. Ela usa regras publicadas como conteúdo aberto sob a Open Game License e um cenário próprio: os deuses, os povos e a ameaça central foram escritos para este site.",
      quickFacts: [
        { label: "Gênero", value: "Fantasia medieval" },
        { label: "Regras", value: "Abertas (OGL 1.0a)" },
        { label: "Dado principal", value: "d20" },
        { label: "Raças", value: "17" },
        { label: "Classes", value: "13" },
        { label: "Divindades", value: "20" },
        { label: "Níveis", value: "1 a 20" },
        { label: "Jogadores", value: "3 a 6 + Mestre" },
      ],
      sections: [
        {
          title: "O que é um RPG de mesa?",
          body:
            "Um grupo conta uma história em conjunto. Cada jogador controla um herói e decide o que ele faz; o Mestre descreve o mundo e responde às escolhas. Quando o resultado de uma ação é incerto, os dados decidem.\n\nNinguém vence a partida. O que fica é a aventura que o grupo viveu.",
        },
        {
          title: "O mundo é da sua mesa",
          body:
            "Não há mapa oficial para decorar. O sistema entrega as peças — povos, templos, ordens, monstros — e o Mestre monta o reino como quiser.\n\nDuas coisas já vêm prontas. A primeira são as vinte divindades, de Solenar, o sol que não mente, a Vorhul, a fome que ninguém deveria cultuar. A segunda é a Ruína.",
        },
        {
          title: "A Ruína",
          body:
            "A Ruína é uma corrupção vinda de fora do mundo. Onde ela toca, a terra apodrece, os bichos mudam e as pessoas passam a ouvir coisas.\n\nEla também tenta: quem a aceita ganha poderes que nenhum treino daria e paga com a própria presença entre os outros, porque cada poder da Ruína pode custar Carisma.",
          highlight:
            "Todo poder da Ruína funciona. Esse é o problema.",
        },
        {
          title: "Como funciona",
          body:
            "• Testes: d20 mais o bônus da perícia, contra a dificuldade definida pelo Mestre.\n\n• Atributos: Força, Destreza, Constituição, Inteligência, Sabedoria e Carisma. O valor do atributo já é o número que você soma.\n\n• Pontos de mana: magias e boa parte das habilidades gastam PM da mesma reserva. Gastar mais melhora a magia.\n\n• Poderes: quase todo nível dá um poder à escolha, da classe ou dos poderes gerais.\n\n• Devoção: quem segue uma divindade recebe um poder dela e assume as obrigações que ela cobra.",
        },
        {
          title: "Montando um herói",
          body:
            "A criação passa por raça, classe, origem, atributos e, se você quiser, divindade.\n\nAs treze classes vão do Arcanista, que vive de magia, ao Lutador, que resolve com as mãos. A origem conta o que o herói fazia antes e entrega dois benefícios, entre perícias e poderes.",
        },
        {
          title: "Por que jogar?",
          body:
            "É para quem gosta de muitas opções na ficha e de heróis que crescem a cada nível. Serve tanto para exploração de masmorras quanto para intrigas de corte.\n\nNo Ficha Forge, a ficha soma os bônus de raça, classe, poderes e equipamento, controla vida e mana e guarda o grimório. O Mestre tem bestiário, iniciativa e geradores.",
        },
        {
          title: "Licença das regras",
          body:
            "As regras desta área são Conteúdo Open Game, usadas sob a Open Game License v1.0a. Nomes próprios, divindades e textos de cenário são criação do Ficha Forge.",
          link: { href: "/licencas/ogl", label: "Ler a licença completa" },
        },
      ],
    },
  },
  cyberpunk: {
    name: "Cyberpunk RED",
    tagline: "Edgerunners, ciberware e a Era do Vermelho em Night City",
    orbColor: "rgba(168,85,247,0.22)",
    accentColor: "#a855f7",
    ctaHref: "/dashboard/cyberpunk",
    lore: "Neon, chuva ácida e corporações que valem mais que países. Em Night City, 2045, quem vive de bicos precisa de coragem, de contatos e de um pouco de ferro implantado — e o preço é a própria humanidade.",
    wiki: {
      intro:
        "Cyberpunk RED é um RPG de ficção científica sombria criado por Mike Pondsmith e publicado pela R. Talsorian Games. Ele se passa depois da Quarta Guerra Corporativa, num mundo que tenta se reerguer dos escombros: a rede global foi destruída, o governo é frágil e as megacorporações voltaram a mandar. Os jogadores interpretam Edgerunners, mercenários e aventureiros que tocam trabalhos arriscados nas ruas de Night City.",
      quickFacts: [
        { label: "Criado por",     value: "Mike Pondsmith" },
        { label: "Publicado por",  value: "R. Talsorian Games" },
        { label: "Série iniciada", value: "1988 (Cyberpunk 2013)" },
        { label: "Esta edição",    value: "Cyberpunk RED (2020)" },
        { label: "Ambientação",    value: "Night City, 2045 — a Era do Vermelho" },
        { label: "Gênero",         value: "Ficção científica sombria / ação" },
        { label: "Dado principal", value: "d10 (explode no 10, implode no 1)" },
        { label: "Jogadores",      value: "3 a 5 + Mestre" },
      ],
      sections: [
        {
          title: "O que é um RPG de mesa?",
          body:
            "Num RPG de mesa, cada jogador controla um personagem e uma pessoa, o Mestre, narra o mundo, interpreta os coadjuvantes e arbitra as regras. Em Cyberpunk RED o grupo é uma equipe de Edgerunners: gente que aceita contratos que ninguém mais quer, de resgates a roubos de dados, e tenta sair vivo e com o pagamento.\n\nNão existe vencedor. A graça está em construir uma história de ação, estilo e consequências — junto com os amigos.",
          highlight:
            "\"Em Night City, estilo é tudo — mas é a sua reputação que mantém você vivo.\"",
        },
        {
          title: "O universo: Night City, 2045",
          body:
            "A Quarta Guerra Corporativa deixou cicatrizes: a antiga rede global foi derrubada, e o que restou dela é perigoso e isolado. Night City foi reconstruída entre bairros ricos e blocos de concreto onde a lei quase não chega. As corporações ainda controlam o dinheiro, a segurança e a informação; as gangues controlam as esquinas.\n\nÉ nesse cenário que a Era do Vermelho começa — uma época de recomeço frágil, onde cada comunidade luta para se manter de pé e cada trabalho pode mudar o equilíbrio de poder.",
        },
        {
          title: "Os papéis",
          body:
            "Cada personagem escolhe um papel, que define o que ele faz melhor e lhe dá uma habilidade exclusiva:\n\n• Roqueiro — artista que move multidões\n• Solo — especialista em combate e segurança\n• Netrunner — invasor da NET\n• Técnico — conserta, melhora e inventa\n• Médico — salva vidas nas ruas\n• Mídia — jornalista e formador de opinião\n• Executivo — peça de uma corporação\n• Policial — a lei, para o bem ou para o mal\n• Fixer — o intermediário que arranja de tudo\n• Nômade — família, estrada e veículos",
        },
        {
          title: "Temática: humanidade e preço do Chrome",
          body:
            "Ciberware dá força, velocidade e vantagens, mas cada implante consome Humanidade. Quanto menor ela fica, menos Empatia o personagem tem; no limite, ele perde o controle e vira um ciberpsicopata. O jogo propõe a pergunta central do gênero: até onde vale trocar o que você é por poder?\n\nOutros temas recorrentes: ganância corporativa, lealdade entre a equipe, liberdade contra controle e o custo de viver no limite.",
          highlight:
            "Cada upgrade tem um preço, e ele nunca é só em eurodólares.",
        },
        {
          title: "Como funciona: mecânicas",
          body:
            "O teste básico soma um Atributo, o nível da Perícia e 1d10, e o total precisa superar uma Dificuldade (DV) definida pelo Mestre. Um 10 natural permite rolar de novo e somar; um 1 natural manda rolar de novo e subtrair.\n\n• Pontos de Vida — calculados a partir de Corpo e Vontade\n• Armadura — reduz o dano por local (cabeça e corpo) e vai se desgastando\n• Ferimentos — abaixo da metade do HP há penalidades; a zero, o personagem tem uma Salvaguarda contra a Morte\n• Ferimentos Críticos — dois seis nos dados de dano abrem uma tabela de lesões graves\n• Humanidade — cai com o ciberware e define a Empatia atual\n• Netrunning — a NET é um mapa de andares com defesas, programas e Black ICE",
        },
        {
          title: "Por que jogar Cyberpunk RED?",
          body:
            "O sistema é rápido e letal, com combates tensos em que quem acerta primeiro costuma vencer, e recompensa planejamento, estilo e trabalho em equipe. Ele serve bem tanto para quem curte ação e tiroteios quanto para quem prefere intriga, investigação e drama pessoal.\n\nO Ficha Forge cuida das contas — HP, armadura por local, perda de Humanidade, rolagens com d10 que explode e implode — para você se concentrar na história.",
        },
        {
          title: "Conteúdo de fã e licença",
          body:
            "A área de Cyberpunk RED do Ficha Forge é conteúdo de fã, gratuita para todos e fora de qualquer plano pago, feita sob a Homebrew Content Policy da R. Talsorian Games. Ela não é aprovada nem endossada pela RTG.\n\nA ficha preenche os valores de armas, armaduras, ciberware e equipamento e traz só resumos curtos das regras. As regras completas, as fichas oficiais de NPCs e o Black ICE estão no livro básico. Cyberpunk RED é marca da R. Talsorian Games.",
          link: { href: "/licencas#cyberpunk-red", label: "Ver o aviso completo da R. Talsorian" },
        },
      ],
    },
  },
  starwars: {
    name: "Star Wars: Além da Fronteira",
    tagline: "Exploração e Força nas Regiões Desconhecidas",
    orbColor: "rgba(93,158,214,0.22)",
    accentColor: "#5d9ed6",
    ctaHref: "/dashboard/starwars",
    lore: "Numa galáxia em que Anakin Skywalker nunca existiu, a história tomou outro rumo. Além dos mapas conhecidos, as Regiões Desconhecidas esperam por quem tiver coragem de atravessar a fronteira.",
    wiki: {
      intro:
        "Star Wars: Além da Fronteira é um sistema de RPG de mesa autoral, feito para o Ficha Forge e inspirado na estrutura de Ordem Paranormal. A história acontece numa linha do tempo alternativa, em que Anakin Skywalker nunca existiu, e o foco está em explorar as Regiões Desconhecidas: territórios sem mapa, cheios de criaturas, ruínas, facções e segredos ligados à Força. Não é um produto oficial da Lucasfilm; é um jogo de fã com regras próprias.",
      quickFacts: [
        { label: "Tipo",              value: "Sistema autoral" },
        { label: "Cenário",           value: "Linha do tempo alternativa" },
        { label: "Foco",              value: "Regiões Desconhecidas" },
        { label: "Atributos",         value: "6 (AGI, INT, FOR, VIG, PRE, SEN)" },
        { label: "Espécies",          value: "35" },
        { label: "Planetas de origem", value: "28" },
        { label: "Classes",           value: "25" },
        { label: "Nível máximo",      value: "2000" },
      ],
      sections: [
        {
          title: "O que é este sistema?",
          body:
            "Num RPG de mesa, um grupo cria personagens e vive uma história narrada por um Mestre. Aqui, o cenário é a galáxia de Star Wars como ela seria se Anakin nunca tivesse nascido: sem a queda de um herói, a ordem das coisas muda, e as grandes potências disputam um espaço que ninguém dominou, as Regiões Desconhecidas.\n\nOs personagens são exploradores, soldados, contrabandistas, técnicos ou sensitivos da Força que cruzam a fronteira em busca de respostas, recursos ou simples sobrevivência. O Mestre conduz a narrativa e os jogadores decidem o que seus personagens fazem.",
          highlight:
            "\"Quando o mapa acaba, a aventura começa.\"",
        },
        {
          title: "O universo: além da fronteira",
          body:
            "A galáxia que conhecemos tem rotas, planetas catalogados e governos. As Regiões Desconhecidas são o oposto disso: faixas do espaço inexploradas, onde a fauna é imprevisível, as ruínas são antigas e a presença da Força pode ser mais forte do que em qualquer mundo civilizado.\n\nCada personagem vem de um dos 28 planetas de origem, e cada planeta concede uma Habilidade Natal, um bônus em perícias que reflete a criação do personagem. Por isso, um nativo de um mundo desértico e outro de uma metrópole planetária jogam de maneiras diferentes desde o primeiro nível.\n\nO Bestiário do Mestre reúne mais de uma centena de criaturas e NPCs: fauna de planetas conhecidos, Jedi, Sith, sensitivos de ordens antigas, mandalorianos, militares das grandes facções, mercenários, caçadores de recompensa e civis.",
        },
        {
          title: "Criando um personagem",
          body:
            "A criação segue uma ordem simples:\n\n• Espécie — são 35 espécies jogáveis. Cada uma concede perícias iniciais, um modificador de atributo e uma faixa de vida e energia.\n\n• Planeta de origem — define a Habilidade Natal.\n\n• Caminho — é a relação do personagem com a Força.\n\n• Classe — define o papel principal e a área de talento. São 18 classes, entre comuns, classes de Caminho e classes de Profecia, que só se abrem quando o personagem descobre a profecia correspondente.\n\nOs atributos são distribuídos com uma reserva de pontos inicial, e a ficha digital calcula vida, energia, pontos de poder e perícias treinadas a partir das escolhas feitas.",
        },
        {
          title: "Como funciona: mecânicas",
          body:
            "O personagem tem seis atributos: Agilidade, Inteligência, Força, Vigor, Presença e Sensitividade. Há um conjunto de perícias, cada uma ligada a um ou dois atributos, e cada perícia tem um grau de treinamento que vai de Inexperiente a Mestre.\n\n• Arquétipos — toda classe pertence a um de três arquétipos: Marcial (combate físico), Especialista (conhecimento técnico, hacking, pilotagem, investigação) e Sensível à Força (poderes e Domínio da Força). O arquétipo define como crescem os pontos de vida e de energia.\n\n• Pontos de Poder — são o recurso gasto para usar poderes. Poderes instantâneos custam uma vez; poderes sustentados continuam custando enquanto durarem. Existe um limite de gasto por turno que cresce com o nível.\n\n• Poderes Gerais — uma lista de poderes que qualquer classe ou espécie pode aprender, divididos em básicos e avançados, estes com pré-requisito.",
        },
        {
          title: "Progressão e multiclasse",
          body:
            "A progressão é muito mais longa do que na maioria dos sistemas: o personagem pode ir até o nível 2000. Cada classe tem seu próprio teto de 40 níveis, então para continuar crescendo é preciso combinar classes ou investir em níveis bônus, que contam para o nível total sem pertencer a nenhuma classe.\n\nAo subir de nível, vida, energia e pontos de poder aumentam automaticamente. As outras evoluções são escolhas do jogador: atributo, Poder Geral, habilidade de classe ou grau de perícia. A multiclasse tem uma janela livre no nível 2 e, depois dela, cada classe nova exige investimento em perícias.",
          highlight:
            "Um herói no auge das regras pode ter as mãos em quase tudo, mas cada escolha deixa outra para trás.",
        },
        {
          title: "Por que jogar?",
          body:
            "É um sistema para quem quer a galáxia de Star Wars sem o peso de uma história já escrita. A linha do tempo alternativa dá liberdade ao Mestre, e a exploração das Regiões Desconhecidas favorece campanhas de descoberta, em que cada sessão pode revelar um lugar novo.\n\nNo Ficha Forge, a ficha digital cuida das contas, do progresso de nível e da rolagem de dados, e a área do Mestre traz o bestiário, a iniciativa e o controle da campanha, para você se concentrar na história.",
        },
      ],
    },
  },
};

/* ─── English ────────────────────────────────────────────── */

// Ordem Paranormal fica em português por enquanto (a licença ainda não foi
// conferida para tradução): o guia inglês mostra um aviso e o texto original.
export const SYSTEMS_EN: Record<string, SystemData> = {
  dnd: {
    ...SYSTEMS_PT.dnd,
    name: "5th Edition (SRD)",
    tagline: "Heroic fantasy with the open rules of SRD 5.1, compatible with 5th edition",
    lore: "In lands where dragons soar over snowy mountains and sorcerers wage cosmic battles, ordinary heroes forge legends with steel, magic and courage.",
    wiki: {
      intro:
        "5th Edition (SRD) is Ficha Forge's heroic fantasy system, compatible with 5th edition. It uses the open rules of SRD 5.1 (System Reference Document 5.1), which can be used freely, including in commercial products, under the Creative Commons Attribution 4.0 licence. Heroes of many races and classes explore dungeons, face monsters and grow from level 1 to 20, with a d20 deciding every risky moment.",
      quickFacts: [
        { label: "Compatible with", value: "5th edition" },
        { label: "Rules",           value: "SRD 5.1" },
        { label: "Licence",         value: "CC BY 4.0" },
        { label: "Genre",           value: "Heroic fantasy" },
        { label: "Main die",        value: "d20 (20-sided icosahedron)" },
        { label: "Levels",          value: "1 to 20" },
        { label: "Players",         value: "3 to 6 + Game Master" },
      ],
      sections: [
        {
          title: "What is a tabletop RPG?",
          body:
            "A group of players — usually 3 to 6 people — creates characters and lives out adventures in a fantasy world narrated by the Game Master. The Game Master describes the surroundings, plays the villains and supporting characters and adjudicates the rules. The players decide what their characters do, and the dice determine whether their actions succeed or fail.\n\nThere is no fixed board and no rule for \"winning\". The goal is to tell a story together — and have fun along the way.",
          highlight:
            "\"You don't play to win. You play to find out what happens to your character.\"",
        },
        {
          title: "How it works: the basic mechanics",
          body:
            "When a character attempts something that could fail, the player rolls a d20, adds the ability modifier (plus the proficiency bonus, if trained) and compares the total with a Difficulty Class (DC) set by the Game Master. With advantage or disadvantage, you roll two d20s and keep the higher or the lower.\n\n• Abilities — Strength, Dexterity, Constitution, Intelligence, Wisdom and Charisma.\n\n• Classes — Barbarian, Bard, Cleric, Druid, Fighter, Monk, Paladin, Ranger, Rogue, Sorcerer, Warlock and Wizard, each with its SRD subclass.\n\n• Races — Dragonborn, Dwarf, Elf, Gnome, Half-Elf, Half-Orc, Halfling, Human and Tiefling.\n\n• Level — characters go from level 1 to 20, gaining hit points, class features and spells.\n\n• Hit points and death — at 0 HP a character falls unconscious and makes death saving throws: three successes stabilise them, three failures kill them.\n\n• Turn-based combat — each creature acts once per round, in initiative order.",
        },
        {
          title: "What Ficha Forge offers",
          body:
            "• Digital character sheet — abilities, skills, saving throws, AC, initiative and spell slots calculated automatically, with a Play mode for rolling dice straight from the sheet.\n\n• Character creation — a step-by-step wizard (race, class, background, abilities, equipment and spells) or the generator that builds a complete, valid character at the level you choose.\n\n• Levelling up — hit points, class features, Ability Score Improvements and new spells applied according to each class's rules.\n\n• Spells — the character's spellbook with the SRD spells: level, school, casting time, range, components and duration.\n\n• Bestiary — the SRD creatures with AC, HP, abilities, actions and challenge rating, ready for combat.\n\n• Game Master area — campaigns, NPCs, initiative, sessions, clues, clocks, rewards and linked player character sheets.",
          highlight:
            "The sheet does the maths. You take care of the story.",
        },
        {
          title: "Open content and licence",
          body:
            "The rules content of this system — classes, races, spells, monsters and items — comes from SRD 5.1, published under the Creative Commons Attribution 4.0 International licence (CC BY 4.0). The Portuguese text was translated and adapted from the English original by Ficha Forge.\n\nFicha Forge is an independent product, compatible with 5th edition. Settings, characters and books that are not part of the SRD are not included.",
          link: { href: "/licencas", label: "See the full attribution and licences" },
        },
      ],
    },
  },
  cthulhu: {
    ...SYSTEMS_PT.cthulhu,
    tagline: "Cosmic horror, investigation and the brink of madness",
    lore: "Forbidden books whisper truths the human mind was not made to bear. In coastal towns, fishermen vanish. In asylums, the survivors draw the same symbols.",
    wiki: {
      intro:
        "Call of Cthulhu is a horror and investigation RPG published by Chaosium since 1981 and based on the works of H.P. Lovecraft. The game casts the players as ordinary investigators who discover — always at a terrible cost — that the universe is inhabited by ancient entities, indifferent and immensely more powerful than humanity ever imagined. It is not a game about heroes. It is about mortals trying to survive contact with the unnameable.",
      quickFacts: [
        { label: "Created by",      value: "Sandy Petersen" },
        { label: "Based on",        value: "H.P. Lovecraft (Mythos)" },
        { label: "First published", value: "1981" },
        { label: "Current edition", value: "7th Edition (2014)" },
        { label: "Published by",    value: "Chaosium" },
        { label: "Genre",           value: "Cosmic horror / investigation" },
        { label: "Main die",        value: "d100 (percentile)" },
        { label: "Players",         value: "2 to 5 + Keeper" },
      ],
      sections: [
        {
          title: "What is a tabletop RPG?",
          body:
            "In Call of Cthulhu, a group of players — usually 2 to 5 people — plays investigators facing supernatural mysteries narrated by the Keeper (Keeper of Arcane Lore). The Keeper describes scenes, controls NPCs and adjudicates the rules. The players decide how their characters investigate, interact and react to the horror they encounter.\n\nUnlike other RPGs, there is no \"winning\" in the traditional sense. Success means surviving, keeping your sanity and, perhaps, stopping something terrible from happening — knowing that, in the end, the forces at play are incomprehensibly greater than any investigator.",
          highlight:
            "\"The most powerful characters in Call of Cthulhu are still only human. And humans break.\"",
        },
        {
          title: "The universe: the Cthulhu Mythos",
          body:
            "The setting of Call of Cthulhu is based on the Cthulhu Mythos — the body of cosmic horror stories written by H.P. Lovecraft in the 1920s and 1930s, expanded by authors such as August Derleth, Clark Ashton Smith and Robert E. Howard.\n\nAt the heart of the Mythos lies a disturbing idea: humanity is not special. The universe is vast, indifferent and inhabited by entities so ancient and powerful that they barely notice we exist. Some examples:\n\n• Cthulhu — An entity sleeping in the depths of the Pacific Ocean, in the sunken city of R'lyeh. Its dreams influence sensitive minds around the world. Its form: a colossal humanoid with tentacles on its face and bat-like wings. Its scale: taller than skyscrapers.\n\n• Nyarlathotep — The Messenger of the Outer Gods. Unlike the others, it interacts with humans — but only to corrupt, manipulate and destroy. It takes a thousand forms.\n\n• Azathoth — The Blind Idiot God. The supreme deity of the Mythos. A bubbling mass at the centre of the universe, without consciousness or purpose. All of existence is merely the dream of something that does not know it dreams.\n\n• Shub-Niggurath — The Black Goat of the Woods with a Thousand Young. Fertility and biological horror. Its cultists perform rituals that produce creatures called Dark Young.\n\nBeyond these entities, the Mythos includes alien races that inhabited the Earth long before humans: the Mi-Go (intelligent fungi from Pluto), the Deep Ones (semi-human aquatic beings who do not die of old age) and the Great Old Ones, sleeping in underground and undersea cities.",
        },
        {
          title: "Setting: the 1920s and beyond",
          body:
            "The default setting of Call of Cthulhu is the 1920s — the Jazz Age in the United States. It is a period of contradictions that is perfect for horror: surface prosperity and deep social tension, science advancing while superstition lingers, and communication slow enough for secrets to be kept for decades.\n\nTypical investigators are journalists, professors, doctors, private detectives, antiquarians and writers — people with access to information and resources, but no supernatural power. They investigate cases the police dismiss: disappearances in coastal towns, cults in old mansions, artefacts that drive whoever touches them mad.\n\nBut the system supports other eras:\n\n• Gaslight (Victorian era, 1890s) — foggy London, Jack the Ripper, spiritualists and real occultists.\n\n• Modern day — The same threat, now with mobile phones, cameras everywhere and nobody believing any video.",
        },
        {
          title: "Themes: horror beyond understanding",
          body:
            "Call of Cthulhu is not about monsters you kill. It is about the moment you realise the monster doesn't even know you exist — and that, somehow, is more terrifying.\n\nLovecraftian horror has specific traits that set it apart from conventional horror:\n\n• Cosmic indifference — The entities are not evil in the way we understand it. They simply exist on a scale where humans are irrelevant. There is no negotiating and no appeal to mercy.\n\n• Knowledge as a curse — Learning about the Mythos increases a character's power, but erodes their sanity. The more you know, the more dangerous you are — and the closer to mental collapse.\n\n• Human cults — Often, the real villain is a human being who chose to serve the entities in exchange for power. Ordinary people who crossed a line and never came back.\n\n• Investigation as tragedy — Even when the investigators \"win\" — close the portal, destroy the cult, survive — the world stays the same. The Great Old Ones still exist. The next opening has merely been postponed.",
        },
        {
          title: "How it works: 7th edition mechanics",
          body:
            "Call of Cthulhu uses a percentile system (d100): each skill has a value from 0 to 100, and the player must roll equal to or under that value to succeed. Simple, intuitive and brutal when it matters.\n\n• Skills — The heart of the game. Library Use (research), Medicine, Psychology, Stealth, Firearms, Cthulhu Mythos, Martial Arts, Drive, Spot Hidden and dozens of others. Choosing your investigator's skills well defines how they approach problems.\n\n• Sanity — The most precious resource. Starting Sanity equals the investigator's Power. Every encounter with the supernatural causes SAN loss. When it reaches zero, the character goes permanently insane. Temporary traumas (phobias, delusions) occur along the way.\n\n• Hard/Extreme successes — 7th edition introduced levels of success: a roll at half the skill value is a Hard success; at one fifth, an Extreme one. These levels determine the quality of the result.\n\n• Pushing rolls — If you fail a roll, you can try again — but the consequences of a second failure are worse.\n\n• Combat as a last resort — Fighting cultists is dangerous. Fighting Mythos creatures is suicidal. Most encounters with entities end in flight, madness or death.",
        },
        {
          title: "Why play Call of Cthulhu?",
          body:
            "Call of Cthulhu offers real consequences. Characters die. Characters go mad. Victories are partial and come at a cost. That is where the tension comes from.\n\nFor groups that enjoy narrative, investigation and roleplay — more than combat and power progression — it is a great choice. There is no level 20. There are no powers that turn your investigator into a demigod. There are only people trying to understand a world that was not made to be understood.\n\nThe game works for one-night mysteries and for long campaigns in which every answer costs more than the last.\n\nOn Ficha Forge, the Call of Cthulhu digital character sheet handles percentile skills and the calculations for Sanity, Luck and Hit Points — so you only need to think about how your investigator will survive the next session.",
        },
        {
          title: "Fan content and licence",
          body:
            "The Call of Cthulhu area of Ficha Forge is a fan project, free for everyone and outside any paid plan, made under Chaosium's Fan Material Policy. It is not published, endorsed or approved by Chaosium Inc.\n\nThe character sheet and tools include only what you need to play, with our own text. The full rules are in Chaosium's books. Call of Cthulhu and Chaosium are trademarks of Chaosium Inc.",
          link: { href: "/licencas#call-of-cthulhu", label: "See the full Chaosium notice" },
        },
      ],
    },
  },
  ordem: { ...SYSTEMS_PT.ordem, ptOnly: true },
  tormenta: {
    ...SYSTEMS_PT.tormenta,
    name: "Epic Fantasy",
    tagline: "Heroes, gods and magic with open rules",
    lore: "Rival kingdoms, gods who meddle in everything and a corruption that came from beyond the world. Someone will have to deal with it.",
    wiki: {
      intro:
        "Epic Fantasy is Ficha Forge's medieval fantasy area. It uses rules published as open content under the Open Game License and a setting of its own: the gods, the peoples and the central threat were written for this site.",
      quickFacts: [
        { label: "Genre",    value: "Medieval fantasy" },
        { label: "Rules",    value: "Open (OGL 1.0a)" },
        { label: "Main die", value: "d20" },
        { label: "Races",    value: "17" },
        { label: "Classes",  value: "13" },
        { label: "Deities",  value: "20" },
        { label: "Levels",   value: "1 to 20" },
        { label: "Players",  value: "3 to 6 + Game Master" },
      ],
      sections: [
        {
          title: "What is a tabletop RPG?",
          body:
            "A group tells a story together. Each player controls a hero and decides what they do; the Game Master describes the world and responds to the players' choices. When the outcome of an action is uncertain, the dice decide.\n\nNobody wins the game. What remains is the adventure the group lived through.",
        },
        {
          title: "The world belongs to your table",
          body:
            "There is no official map to memorise. The system provides the pieces — peoples, temples, orders, monsters — and the Game Master builds the realm however they like.\n\nTwo things come ready-made. The first is the twenty deities, from Solenar, the sun that does not lie, to Vorhul, the hunger nobody should worship. The second is the Ruin.",
        },
        {
          title: "The Ruin",
          body:
            "The Ruin is a corruption from beyond the world. Wherever it touches, the land rots, animals change and people start hearing things.\n\nIt also tempts: whoever accepts it gains powers no training could give and pays with their own standing among others, because every power of the Ruin can cost Charisma.",
          highlight:
            "Every power of the Ruin works. That's the problem.",
        },
        {
          title: "How it works",
          body:
            "• Tests: d20 plus the skill bonus, against the difficulty set by the Game Master.\n\n• Attributes: Strength, Dexterity, Constitution, Intelligence, Wisdom and Charisma. The attribute value is the number you add.\n\n• Mana points: spells and most abilities spend MP from the same pool. Spending more improves the spell.\n\n• Powers: almost every level grants a power of your choice, from your class or from the general powers.\n\n• Devotion: those who follow a deity receive a power from it and take on the obligations it demands.",
        },
        {
          title: "Building a hero",
          body:
            "Creation covers race, class, origin, attributes and, if you wish, a deity.\n\nThe thirteen classes range from the Arcanist, who lives by magic, to the Brawler, who settles things with their fists. The origin tells what the hero did before and grants two benefits, chosen from skills and powers.",
        },
        {
          title: "Why play?",
          body:
            "It is for those who enjoy lots of options on the character sheet and heroes who grow with every level. It suits dungeon crawls as well as court intrigue.\n\nOn Ficha Forge, the character sheet adds up the bonuses from race, class, powers and equipment, tracks hit points and mana and keeps the spellbook. The Game Master has a bestiary, initiative and generators.",
        },
        {
          title: "Rules licence",
          body:
            "The rules in this area are Open Game Content, used under the Open Game License v1.0a. Proper names, deities and setting text are Ficha Forge's own creations.",
          link: { href: "/licencas/ogl", label: "Read the full licence" },
        },
      ],
    },
  },
  cyberpunk: {
    ...SYSTEMS_PT.cyberpunk,
    tagline: "Edgerunners, cyberware and the Time of the Red in Night City",
    lore: "Neon, acid rain and corporations worth more than countries. In Night City, 2045, anyone living gig to gig needs nerve, contacts and a bit of implanted chrome — and the price is their own humanity.",
    wiki: {
      intro:
        "Cyberpunk RED is a dark science fiction RPG created by Mike Pondsmith and published by R. Talsorian Games. It is set after the Fourth Corporate War, in a world trying to rebuild from the rubble: the global network has been destroyed, the government is fragile and the megacorporations are back in charge. The players are Edgerunners, mercenaries and adventurers who take on risky jobs on the streets of Night City.",
      quickFacts: [
        { label: "Created by",     value: "Mike Pondsmith" },
        { label: "Published by",   value: "R. Talsorian Games" },
        { label: "Series began",   value: "1988 (Cyberpunk 2013)" },
        { label: "This edition",   value: "Cyberpunk RED (2020)" },
        { label: "Setting",        value: "Night City, 2045 — the Time of the Red" },
        { label: "Genre",          value: "Dark science fiction / action" },
        { label: "Main die",       value: "d10 (explodes on 10, implodes on 1)" },
        { label: "Players",        value: "3 to 5 + Game Master" },
      ],
      sections: [
        {
          title: "What is a tabletop RPG?",
          body:
            "In a tabletop RPG, each player controls a character and one person, the Game Master, narrates the world, plays the supporting characters and adjudicates the rules. In Cyberpunk RED the group is a crew of Edgerunners: people who take the contracts nobody else wants, from rescues to data heists, and try to get out alive and paid.\n\nThere is no winner. The fun lies in building a story of action, style and consequences — together with your friends.",
          highlight:
            "\"In Night City, style is everything — but it's your reputation that keeps you alive.\"",
        },
        {
          title: "The universe: Night City, 2045",
          body:
            "The Fourth Corporate War left scars: the old global network was brought down, and what remains of it is dangerous and isolated. Night City has been rebuilt between wealthy districts and concrete blocks where the law barely reaches. The corporations still control the money, the security and the information; the gangs control the street corners.\n\nThis is where the Time of the Red begins — an era of fragile new beginnings, where every community fights to stay on its feet and every job can shift the balance of power.",
        },
        {
          title: "The Roles",
          body:
            "Each character chooses a Role, which defines what they do best and gives them a unique ability:\n\n• Rockerboy — an artist who moves crowds\n• Solo — a combat and security specialist\n• Netrunner — an intruder of the NET\n• Tech — fixes, upgrades and invents\n• Medtech — saves lives on the streets\n• Media — journalist and opinion-maker\n• Exec — a cog in a corporation\n• Lawman — the law, for better or worse\n• Fixer — the go-between who can get anything\n• Nomad — family, the road and vehicles",
        },
        {
          title: "Themes: humanity and the price of chrome",
          body:
            "Cyberware gives strength, speed and advantages, but every implant consumes Humanity. The lower it gets, the less Empathy the character has; at the limit, they lose control and become a cyberpsycho. The game poses the genre's central question: how far is it worth trading what you are for power?\n\nOther recurring themes: corporate greed, loyalty within the crew, freedom versus control and the cost of living on the edge.",
          highlight:
            "Every upgrade has a price, and it's never just in eurodollars.",
        },
        {
          title: "How it works: mechanics",
          body:
            "The basic check adds a Stat, the Skill level and 1d10, and the total must beat a Difficulty Value (DV) set by the Game Master. A natural 10 lets you roll again and add; a natural 1 makes you roll again and subtract.\n\n• Hit Points — calculated from BODY and WILL\n• Armour — reduces damage by location (head and body) and wears down over time\n• Wounds — below half HP there are penalties; at zero, the character makes a Death Save\n• Critical Injuries — two sixes on the damage dice open a table of serious injuries\n• Humanity — drops with cyberware and sets current Empathy\n• Netrunning — the NET is a map of floors with defences, programs and Black ICE",
        },
        {
          title: "Why play Cyberpunk RED?",
          body:
            "The system is fast and lethal, with tense fights in which whoever hits first usually wins, and it rewards planning, style and teamwork. It suits players who enjoy action and gunfights as well as those who prefer intrigue, investigation and personal drama.\n\nFicha Forge handles the maths — HP, armour by location, Humanity loss, d10 rolls that explode and implode — so you can focus on the story.",
        },
        {
          title: "Fan content and licence",
          body:
            "The Cyberpunk RED area of Ficha Forge is fan content, free for everyone and outside any paid plan, made under R. Talsorian Games' Homebrew Content Policy. It is not approved or endorsed by RTG.\n\nThe character sheet fills in the values for weapons, armour, cyberware and gear and includes only short summaries of the rules. The full rules, the official NPC stat blocks and Black ICE are in the core rulebook. Cyberpunk RED is a trademark of R. Talsorian Games.",
          link: { href: "/licencas#cyberpunk-red", label: "See the full R. Talsorian notice" },
        },
      ],
    },
  },
  starwars: {
    ...SYSTEMS_PT.starwars,
    name: "Star Wars: Beyond the Frontier",
    tagline: "Exploration and the Force in the Unknown Regions",
    lore: "In a galaxy where Anakin Skywalker never existed, history took another course. Beyond the known maps, the Unknown Regions await anyone brave enough to cross the frontier.",
    wiki: {
      intro:
        "Star Wars: Beyond the Frontier is an original tabletop RPG system, made for Ficha Forge and inspired by the structure of Ordem Paranormal. The story takes place in an alternate timeline in which Anakin Skywalker never existed, and the focus is on exploring the Unknown Regions: uncharted territories full of creatures, ruins, factions and secrets tied to the Force. It is not an official Lucasfilm product; it is a fan game with its own rules.",
      quickFacts: [
        { label: "Type",           value: "Original system" },
        { label: "Setting",        value: "Alternate timeline" },
        { label: "Focus",          value: "Unknown Regions" },
        { label: "Attributes",     value: "6 (AGI, INT, STR, VIG, PRE, SEN)" },
        { label: "Species",        value: "35" },
        { label: "Home planets",   value: "28" },
        { label: "Classes",        value: "25" },
        { label: "Maximum level",  value: "2000" },
      ],
      sections: [
        {
          title: "What is this system?",
          body:
            "In a tabletop RPG, a group creates characters and lives out a story narrated by a Game Master. Here, the setting is the Star Wars galaxy as it would be if Anakin had never been born: without a hero's fall, the order of things changes, and the great powers compete for a space nobody has mastered, the Unknown Regions.\n\nThe characters are explorers, soldiers, smugglers, technicians or Force-sensitives who cross the frontier in search of answers, resources or simple survival. The Game Master leads the narrative and the players decide what their characters do.",
          highlight:
            "\"When the map ends, the adventure begins.\"",
        },
        {
          title: "The universe: beyond the frontier",
          body:
            "The galaxy we know has routes, catalogued planets and governments. The Unknown Regions are the opposite: unexplored stretches of space, where the fauna is unpredictable, the ruins are ancient and the presence of the Force may be stronger than on any civilised world.\n\nEach character comes from one of 28 home planets, and each planet grants a Native Ability, a skill bonus that reflects the character's upbringing. That is why a native of a desert world and one from a planet-wide city play differently from the very first level.\n\nThe Game Master's Bestiary brings together more than a hundred creatures and NPCs: fauna from known planets, Jedi, Sith, Force-sensitives from ancient orders, Mandalorians, soldiers of the great factions, mercenaries, bounty hunters and civilians.",
        },
        {
          title: "Creating a character",
          body:
            "Creation follows a simple order:\n\n• Species — there are 35 playable species. Each grants starting skills, an attribute modifier and a range of hit points and energy.\n\n• Home planet — sets the Native Ability.\n\n• Path — the character's relationship with the Force.\n\n• Class — sets the main role and area of talent. There are 18 classes, including common classes, Path classes and Prophecy classes, which only open up when the character discovers the corresponding prophecy.\n\nAttributes are distributed from a starting pool of points, and the digital character sheet calculates hit points, energy, power points and trained skills from the choices made.",
        },
        {
          title: "How it works: mechanics",
          body:
            "The character has six attributes: Agility, Intelligence, Strength, Vigour, Presence and Sensitivity. There is a set of skills, each linked to one or two attributes, and each skill has a training grade ranging from Inexperienced to Master.\n\n• Archetypes — every class belongs to one of three archetypes: Martial (physical combat), Specialist (technical knowledge, hacking, piloting, investigation) and Force-Sensitive (powers and Force Mastery). The archetype defines how hit points and energy grow.\n\n• Power Points — the resource spent to use powers. Instant powers cost once; sustained powers keep costing for as long as they last. There is a per-turn spending limit that grows with level.\n\n• General Powers — a list of powers that any class or species can learn, divided into basic and advanced, the latter with prerequisites.",
        },
        {
          title: "Progression and multiclassing",
          body:
            "Progression is much longer than in most systems: a character can reach level 2000. Each class has its own cap of 40 levels, so to keep growing you need to combine classes or invest in bonus levels, which count towards your total level without belonging to any class.\n\nWhen you level up, hit points, energy and power points increase automatically. Other improvements are the player's choice: an attribute, a General Power, a class ability or a skill grade. Multiclassing has a free window at level 2; after that, each new class requires an investment in skills.",
          highlight:
            "A hero at the peak of the rules can have a hand in almost everything, but every choice leaves another behind.",
        },
        {
          title: "Why play?",
          body:
            "It is a system for those who want the Star Wars galaxy without the weight of a story already written. The alternate timeline gives the Game Master freedom, and exploring the Unknown Regions favours campaigns of discovery, in which every session can reveal a new place.\n\nOn Ficha Forge, the digital character sheet handles the maths, levelling and dice rolling, and the Game Master area provides the bestiary, initiative and campaign management, so you can focus on the story.",
        },
      ],
    },
  },
};
