// Textos dos guias de cada sistema (/system/[id]), em português, inglês, espanhol e chinês.
// O inglês, o espanhol e o chinês repetem cores e links do português e trocam só os textos.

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
        { label: "Classes",           value: "18" },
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
        { label: "Classes",        value: "18" },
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

/* ─── Español ────────────────────────────────────────────── */

// Mesmo critério do inglês: cores e links do português, só os textos trocam.
// Ordem Paranormal fica em português (aviso no topo da página).
export const SYSTEMS_ES: Record<string, SystemData> = {
  dnd: {
    ...SYSTEMS_PT.dnd,
    name: "5.ª Edición (SRD)",
    tagline: "Fantasía heroica con las reglas abiertas del SRD 5.1, compatible con la 5.ª edición",
    lore: "En tierras donde los dragones vuelan sobre montañas nevadas y los hechiceros libran batallas cósmicas, héroes comunes forjan leyendas con acero, magia y valor.",
    wiki: {
      intro:
        "La 5.ª Edición (SRD) es el sistema de fantasía heroica de Ficha Forge, compatible con la 5.ª edición. Usa las reglas abiertas del SRD 5.1 (System Reference Document 5.1), que se pueden usar libremente, incluso en productos comerciales, bajo la licencia Creative Commons Atribución 4.0. Héroes de muchas razas y clases exploran mazmorras, enfrentan monstruos y crecen del nivel 1 al 20, con un d20 decidiendo cada momento de riesgo.",
      quickFacts: [
        { label: "Compatible con",  value: "5.ª edición" },
        { label: "Reglas",          value: "SRD 5.1" },
        { label: "Licencia",        value: "CC BY 4.0" },
        { label: "Género",          value: "Fantasía heroica" },
        { label: "Dado principal",  value: "d20 (icosaedro de 20 caras)" },
        { label: "Niveles",         value: "1 a 20" },
        { label: "Jugadores",       value: "3 a 6 + Director de juego" },
      ],
      sections: [
        {
          title: "¿Qué es un juego de rol de mesa?",
          body:
            "Un grupo de jugadores —normalmente de 3 a 6 personas— crea personajes y vive aventuras en un mundo de fantasía narrado por el Director de juego. El Director de juego describe el entorno, interpreta a los villanos y personajes secundarios y arbitra las reglas. Los jugadores deciden qué hacen sus personajes, y los dados determinan si sus acciones tienen éxito o fracasan.\n\nNo hay tablero fijo ni regla para \"ganar\". El objetivo es contar una historia juntos, y divertirse en el camino.",
          highlight:
            "\"No juegas para ganar. Juegas para descubrir qué le pasa a tu personaje.\"",
        },
        {
          title: "Cómo funciona: mecánicas básicas",
          body:
            "Cuando un personaje intenta algo que podría fallar, el jugador tira un d20, suma el modificador de característica (y el bonificador por competencia, si es competente) y compara el total con una Clase de Dificultad (CD) fijada por el Director de juego. Con ventaja o desventaja, se tiran dos d20 y se queda el mayor o el menor.\n\n• Características — Fuerza, Destreza, Constitución, Inteligencia, Sabiduría y Carisma.\n\n• Clases — Bárbaro, Bardo, Brujo, Clérigo, Druida, Explorador, Guerrero, Hechicero, Mago, Monje, Paladín y Pícaro, cada una con su subclase del SRD.\n\n• Razas — Dracónido, Elfo, Enano, Gnomo, Humano, Mediano, Semielfo, Semiorco y Tiefling.\n\n• Nivel — los personajes van del nivel 1 al 20, ganando puntos de golpe, rasgos de clase y conjuros.\n\n• Puntos de golpe y muerte — con 0 PG el personaje cae inconsciente y hace tiradas de salvación contra muerte: tres éxitos lo estabilizan, tres fallos lo matan.\n\n• Combate por turnos — cada criatura actúa una vez por asalto, en orden de iniciativa.",
        },
        {
          title: "Lo que ofrece Ficha Forge",
          body:
            "• Ficha digital — características, habilidades, tiradas de salvación, CA, iniciativa y espacios de conjuro calculados automáticamente, con un modo Jugar para tirar los dados directamente desde la ficha.\n\n• Creación de personajes — un asistente paso a paso (raza, clase, trasfondo, características, equipo y conjuros) o el generador que arma un personaje completo y válido en el nivel que elijas.\n\n• Subida de nivel — puntos de golpe, rasgos de clase, Mejoras de Puntuación de Característica y nuevos conjuros aplicados según las reglas de cada clase.\n\n• Conjuros — el libro de conjuros del personaje con los conjuros del SRD: nivel, escuela, tiempo de lanzamiento, alcance, componentes y duración.\n\n• Bestiario — las criaturas del SRD con CA, PG, características, acciones y valor de desafío, listas para el combate.\n\n• Área del Director de juego — campañas, PNJ, iniciativa, sesiones, pistas, relojes, recompensas y las fichas de los jugadores vinculadas.",
          highlight:
            "La ficha hace las cuentas. Tú te encargas de la historia.",
        },
        {
          title: "Contenido abierto y licencia",
          body:
            "El contenido de reglas de este sistema —clases, razas, conjuros, monstruos y objetos— proviene del SRD 5.1, publicado bajo la licencia Creative Commons Atribución 4.0 Internacional (CC BY 4.0). Ficha Forge tradujo y adaptó el texto a partir del original en inglés.\n\nFicha Forge es un producto independiente, compatible con la 5.ª edición. No se incluyen ambientaciones, personajes ni libros que no formen parte del SRD.",
          link: { href: "/licencas", label: "Ver la atribución completa y las licencias" },
        },
      ],
    },
  },
  cthulhu: {
    ...SYSTEMS_PT.cthulhu,
    tagline: "Horror cósmico, investigación y el borde de la locura",
    lore: "Libros prohibidos susurran verdades que la mente humana no fue hecha para soportar. En los pueblos costeros desaparecen pescadores. En los manicomios, los sobrevivientes dibujan los mismos símbolos.",
    wiki: {
      intro:
        "Call of Cthulhu es un juego de rol de horror e investigación publicado por Chaosium desde 1981 y basado en la obra de H.P. Lovecraft. El juego pone a los jugadores en el papel de investigadores comunes que descubren —siempre a un precio terrible— que el universo está habitado por entidades antiguas, indiferentes e inmensamente más poderosas de lo que la humanidad jamás imaginó. No es un juego sobre héroes. Es sobre mortales que intentan sobrevivir al contacto con lo innombrable.",
      quickFacts: [
        { label: "Creado por",          value: "Sandy Petersen" },
        { label: "Basado en",           value: "H.P. Lovecraft (Mitos)" },
        { label: "Primera publicación", value: "1981" },
        { label: "Edición actual",      value: "7.ª edición (2014)" },
        { label: "Publicado por",       value: "Chaosium" },
        { label: "Género",              value: "Horror cósmico / investigación" },
        { label: "Dado principal",      value: "d100 (percentil)" },
        { label: "Jugadores",           value: "2 a 5 + Guardián" },
      ],
      sections: [
        {
          title: "¿Qué es un juego de rol de mesa?",
          body:
            "En Call of Cthulhu, un grupo de jugadores —normalmente de 2 a 5 personas— interpreta a investigadores que enfrentan misterios sobrenaturales narrados por el Guardián (Guardián de los Arcanos). El Guardián describe las escenas, controla a los PNJ y arbitra las reglas. Los jugadores deciden cómo sus personajes investigan, interactúan y reaccionan ante el horror que encuentran.\n\nA diferencia de otros juegos de rol, no hay \"victoria\" en el sentido tradicional. Tener éxito significa sobrevivir, conservar la cordura y, quizás, impedir que ocurra algo terrible, sabiendo que, al final, las fuerzas en juego son incomprensiblemente mayores que cualquier investigador.",
          highlight:
            "\"Los personajes más poderosos de Call of Cthulhu siguen siendo solo humanos. Y los humanos se quiebran.\"",
        },
        {
          title: "El universo: los Mitos de Cthulhu",
          body:
            "La ambientación de Call of Cthulhu se basa en los Mitos de Cthulhu, el conjunto de relatos de horror cósmico escritos por H.P. Lovecraft en las décadas de 1920 y 1930 y ampliados por autores como August Derleth, Clark Ashton Smith y Robert E. Howard.\n\nEn el centro de los Mitos hay una idea inquietante: la humanidad no es especial. El universo es vasto, indiferente y está habitado por entidades tan antiguas y poderosas que apenas notan que existimos. Algunos ejemplos:\n\n• Cthulhu — Una entidad que duerme en las profundidades del océano Pacífico, en la ciudad sumergida de R'lyeh. Sus sueños influyen en mentes sensibles de todo el mundo. Su forma: un humanoide colosal con tentáculos en el rostro y alas de murciélago. Su escala: más alto que los rascacielos.\n\n• Nyarlathotep — El Mensajero de los Dioses Exteriores. A diferencia de los demás, interactúa con los humanos, pero solo para corromper, manipular y destruir. Adopta mil formas.\n\n• Azathoth — El Dios Idiota y Ciego. La deidad suprema de los Mitos. Una masa burbujeante en el centro del universo, sin conciencia ni propósito. Toda la existencia no es más que el sueño de algo que no sabe que sueña.\n\n• Shub-Niggurath — La Cabra Negra de los Bosques con un Millar de Retoños. Fertilidad y horror biológico. Sus cultistas realizan rituales que producen criaturas llamadas Retoños Oscuros.\n\nAdemás de estas entidades, los Mitos incluyen razas alienígenas que habitaron la Tierra mucho antes que los humanos: los Mi-Go (hongos inteligentes de Plutón), los Profundos (seres acuáticos semihumanos que no mueren de vejez) y los Primigenios, que duermen en ciudades subterráneas y submarinas.",
        },
        {
          title: "Ambientación: los años 20 y más allá",
          body:
            "La ambientación por defecto de Call of Cthulhu son los años 20, la Era del Jazz en Estados Unidos. Es una época de contradicciones perfecta para el horror: prosperidad en la superficie y profunda tensión social, la ciencia avanzando mientras la superstición persiste, y una comunicación lo bastante lenta como para que los secretos se guarden durante décadas.\n\nLos investigadores típicos son periodistas, profesores, médicos, detectives privados, anticuarios y escritores: personas con acceso a información y recursos, pero sin ningún poder sobrenatural. Investigan casos que la policía descarta: desapariciones en pueblos costeros, cultos en viejas mansiones, artefactos que enloquecen a quien los toca.\n\nPero el sistema admite otras épocas:\n\n• Gaslight (época victoriana, década de 1890) — el Londres de la niebla, Jack el Destripador, espiritistas y ocultistas reales.\n\n• Época actual — La misma amenaza, ahora con teléfonos celulares, cámaras por todas partes y nadie que crea en ningún video.",
        },
        {
          title: "Temas: un horror más allá de la comprensión",
          body:
            "Call of Cthulhu no trata de monstruos que matas. Trata del momento en que te das cuenta de que el monstruo ni siquiera sabe que existes, y eso, de algún modo, es más aterrador.\n\nEl horror lovecraftiano tiene rasgos específicos que lo distinguen del horror convencional:\n\n• Indiferencia cósmica — Las entidades no son malvadas en el sentido que conocemos. Simplemente existen a una escala en la que los humanos son irrelevantes. No hay negociación ni apelación a la piedad.\n\n• El conocimiento como maldición — Aprender sobre los Mitos aumenta el poder de un personaje, pero erosiona su cordura. Cuanto más sabes, más peligroso eres, y más cerca estás del colapso mental.\n\n• Cultos humanos — A menudo, el verdadero villano es un ser humano que eligió servir a las entidades a cambio de poder. Personas comunes que cruzaron una línea y nunca regresaron.\n\n• La investigación como tragedia — Incluso cuando los investigadores \"ganan\" —cierran el portal, destruyen el culto, sobreviven—, el mundo sigue igual. Los Primigenios siguen existiendo. La próxima apertura solo se ha aplazado.",
        },
        {
          title: "Cómo funciona: mecánicas de la 7.ª edición",
          body:
            "Call of Cthulhu usa un sistema de percentiles (d100): cada habilidad tiene un valor de 0 a 100, y el jugador debe sacar un resultado igual o menor que ese valor para tener éxito. Simple, intuitivo y brutal cuando importa.\n\n• Habilidades — El corazón del juego. Buscar libros (investigación), Medicina, Psicología, Sigilo, Armas de fuego, Mitos de Cthulhu, Artes marciales, Conducir automóviles, Descubrir y decenas más. Elegir bien las habilidades de tu investigador define cómo enfrenta los problemas.\n\n• Cordura — El recurso más valioso. La Cordura inicial es igual al Poder del investigador. Cada encuentro con lo sobrenatural causa pérdida de COR. Cuando llega a cero, el personaje enloquece de forma permanente. En el camino aparecen traumas temporales (fobias, delirios).\n\n• Éxitos Difíciles y Extremos — La 7.ª edición introdujo niveles de éxito: una tirada igual o menor que la mitad del valor de la habilidad es un éxito Difícil; igual o menor que un quinto, uno Extremo. Estos niveles determinan la calidad del resultado.\n\n• Forzar tiradas — Si fallas una tirada, puedes intentarlo de nuevo, pero las consecuencias de un segundo fallo son peores.\n\n• El combate como último recurso — Pelear contra cultistas es peligroso. Pelear contra criaturas de los Mitos es suicida. La mayoría de los encuentros con entidades terminan en huida, locura o muerte.",
        },
        {
          title: "¿Por qué jugar Call of Cthulhu?",
          body:
            "Call of Cthulhu ofrece consecuencias reales. Los personajes mueren. Los personajes enloquecen. Las victorias son parciales y tienen un costo. De ahí viene la tensión.\n\nPara grupos a los que les gustan la narrativa, la investigación y la interpretación —más que el combate y la progresión de poder—, es una gran elección. No hay nivel 20. No hay poderes que conviertan a tu investigador en un semidiós. Solo hay personas que intentan entender un mundo que no fue hecho para ser entendido.\n\nEl juego funciona para misterios de una sola noche y para campañas largas en las que cada respuesta cuesta más que la anterior.\n\nEn Ficha Forge, la ficha digital de Call of Cthulhu se encarga de las habilidades en percentiles y de los cálculos de Cordura, Suerte y Puntos de Vida, para que solo tengas que pensar en cómo sobrevivirá tu investigador a la próxima sesión.",
        },
        {
          title: "Contenido de fans y licencia",
          body:
            "El área de Call of Cthulhu de Ficha Forge es un proyecto de fans, gratuito para todos y fuera de cualquier plan de pago, hecho bajo la Política de Material de Fans de Chaosium. No está publicado, respaldado ni aprobado por Chaosium Inc.\n\nLa ficha y las herramientas incluyen solo lo necesario para jugar, con textos propios. Las reglas completas están en los libros de Chaosium. Call of Cthulhu y Chaosium son marcas de Chaosium Inc.",
          link: { href: "/licencas#call-of-cthulhu", label: "Ver el aviso completo de Chaosium" },
        },
      ],
    },
  },
  ordem: { ...SYSTEMS_PT.ordem, ptOnly: true },
  tormenta: {
    ...SYSTEMS_PT.tormenta,
    name: "Fantasía Épica",
    tagline: "Héroes, dioses y magia con reglas abiertas",
    lore: "Reinos rivales, dioses que se meten en todo y una corrupción que llegó de más allá del mundo. Alguien tendrá que encargarse de ella.",
    wiki: {
      intro:
        "Fantasía Épica es el área de fantasía medieval de Ficha Forge. Usa reglas publicadas como contenido abierto bajo la Open Game License y una ambientación propia: los dioses, los pueblos y la amenaza central fueron escritos para este sitio.",
      quickFacts: [
        { label: "Género",         value: "Fantasía medieval" },
        { label: "Reglas",         value: "Abiertas (OGL 1.0a)" },
        { label: "Dado principal", value: "d20" },
        { label: "Razas",          value: "17" },
        { label: "Clases",         value: "13" },
        { label: "Deidades",       value: "20" },
        { label: "Niveles",        value: "1 a 20" },
        { label: "Jugadores",      value: "3 a 6 + Director de juego" },
      ],
      sections: [
        {
          title: "¿Qué es un juego de rol de mesa?",
          body:
            "Un grupo cuenta una historia en conjunto. Cada jugador controla a un héroe y decide qué hace; el Director de juego describe el mundo y responde a las decisiones de los jugadores. Cuando el resultado de una acción es incierto, deciden los dados.\n\nNadie gana la partida. Lo que queda es la aventura que vivió el grupo.",
        },
        {
          title: "El mundo es de tu mesa",
          body:
            "No hay un mapa oficial que memorizar. El sistema da las piezas —pueblos, templos, órdenes, monstruos— y el Director de juego arma el reino como quiera.\n\nDos cosas vienen listas. La primera son las veinte deidades, desde Solenar, el sol que no miente, hasta Vorhul, el hambre que nadie debería adorar. La segunda es la Ruina.",
        },
        {
          title: "La Ruina",
          body:
            "La Ruina es una corrupción de más allá del mundo. Donde toca, la tierra se pudre, los animales cambian y las personas empiezan a oír cosas.\n\nTambién tienta: quien la acepta gana poderes que ningún entrenamiento podría dar y paga con su propio lugar entre los demás, porque todo poder de la Ruina puede costar Carisma.",
          highlight:
            "Todo poder de la Ruina funciona. Ese es el problema.",
        },
        {
          title: "Cómo funciona",
          body:
            "• Pruebas: d20 más el bonificador de la habilidad, contra la dificultad fijada por el Director de juego.\n\n• Atributos: Fuerza, Destreza, Constitución, Inteligencia, Sabiduría y Carisma. El valor del atributo es el número que sumas.\n\n• Puntos de maná: los conjuros y la mayoría de las habilidades gastan PM de la misma reserva. Gastar más mejora el conjuro.\n\n• Poderes: casi todos los niveles dan un poder a tu elección, de tu clase o de los poderes generales.\n\n• Devoción: quien sigue a una deidad recibe un poder de ella y asume las obligaciones que exige.",
        },
        {
          title: "Crear un héroe",
          body:
            "La creación abarca raza, clase, origen, atributos y, si quieres, una deidad.\n\nLas trece clases van desde el Arcanista, que vive de la magia, hasta el Luchador, que resuelve todo a puñetazos. El origen cuenta qué hacía el héroe antes y da dos beneficios, elegidos entre habilidades y poderes.",
        },
        {
          title: "¿Por qué jugar?",
          body:
            "Es para quienes disfrutan de muchas opciones en la ficha y de héroes que crecen en cada nivel. Sirve tanto para explorar mazmorras como para intrigas de corte.\n\nEn Ficha Forge, la ficha suma los bonificadores de raza, clase, poderes y equipo, lleva la cuenta de los puntos de vida y el maná y guarda el libro de conjuros. El Director de juego tiene bestiario, iniciativa y generadores.",
        },
        {
          title: "Licencia de las reglas",
          body:
            "Las reglas de esta área son Contenido Open Game, usado bajo la Open Game License v1.0a. Los nombres propios, las deidades y los textos de ambientación son creación de Ficha Forge.",
          link: { href: "/licencas/ogl", label: "Leer la licencia completa" },
        },
      ],
    },
  },
  cyberpunk: {
    ...SYSTEMS_PT.cyberpunk,
    tagline: "Edgerunners, ciberequipo y el Tiempo del Rojo en Night City",
    lore: "Neón, lluvia ácida y corporaciones que valen más que países. En Night City, 2045, quien vive de trabajo en trabajo necesita nervios, contactos y un poco de cromo implantado, y el precio es su propia humanidad.",
    wiki: {
      intro:
        "Cyberpunk RED es un juego de rol de ciencia ficción oscura creado por Mike Pondsmith y publicado por R. Talsorian Games. Transcurre después de la Cuarta Guerra Corporativa, en un mundo que intenta reconstruirse entre los escombros: la red global fue destruida, el gobierno es frágil y las megacorporaciones vuelven a mandar. Los jugadores son Edgerunners, mercenarios y aventureros que aceptan trabajos arriesgados en las calles de Night City.",
      quickFacts: [
        { label: "Creado por",       value: "Mike Pondsmith" },
        { label: "Publicado por",    value: "R. Talsorian Games" },
        { label: "Inicio de la serie", value: "1988 (Cyberpunk 2013)" },
        { label: "Esta edición",     value: "Cyberpunk RED (2020)" },
        { label: "Ambientación",     value: "Night City, 2045 — el Tiempo del Rojo" },
        { label: "Género",           value: "Ciencia ficción oscura / acción" },
        { label: "Dado principal",   value: "d10 (explota con 10, implota con 1)" },
        { label: "Jugadores",        value: "3 a 5 + Director de juego" },
      ],
      sections: [
        {
          title: "¿Qué es un juego de rol de mesa?",
          body:
            "En un juego de rol de mesa, cada jugador controla a un personaje y una persona, el Director de juego, narra el mundo, interpreta a los personajes secundarios y arbitra las reglas. En Cyberpunk RED el grupo es una banda de Edgerunners: gente que acepta los contratos que nadie más quiere, desde rescates hasta robos de datos, e intenta salir con vida y con la paga.\n\nNo hay ganador. La diversión está en construir una historia de acción, estilo y consecuencias, junto con tus amigos.",
          highlight:
            "\"En Night City, el estilo lo es todo, pero lo que te mantiene vivo es tu reputación.\"",
        },
        {
          title: "El universo: Night City, 2045",
          body:
            "La Cuarta Guerra Corporativa dejó cicatrices: la antigua red global cayó, y lo que queda de ella es peligroso y aislado. Night City se reconstruyó entre distritos ricos y bloques de concreto adonde la ley apenas llega. Las corporaciones siguen controlando el dinero, la seguridad y la información; las pandillas controlan las esquinas.\n\nAquí comienza el Tiempo del Rojo, una época de nuevos comienzos frágiles, en la que cada comunidad lucha por mantenerse en pie y cada trabajo puede cambiar el equilibrio de poder.",
        },
        {
          title: "Los Roles",
          body:
            "Cada personaje elige un Rol, que define lo que hace mejor y le da una habilidad única:\n\n• Rockerboy — un artista que mueve multitudes\n• Solo — especialista en combate y seguridad\n• Netrunner — un intruso de la NET\n• Tech — repara, mejora e inventa\n• Medtech — salva vidas en la calle\n• Media — periodista y formador de opinión\n• Exec — un engranaje de una corporación\n• Lawman — la ley, para bien o para mal\n• Fixer — el intermediario que consigue cualquier cosa\n• Nomad — la familia, la carretera y los vehículos",
        },
        {
          title: "Temas: la humanidad y el precio del cromo",
          body:
            "El ciberequipo da fuerza, velocidad y ventajas, pero cada implante consume Humanidad. Cuanto más baja, menos Empatía tiene el personaje; en el límite, pierde el control y se convierte en un ciberpsicópata. El juego plantea la pregunta central del género: ¿hasta dónde vale la pena cambiar lo que eres por poder?\n\nOtros temas recurrentes: la codicia corporativa, la lealtad dentro de la banda, la libertad frente al control y el costo de vivir al límite.",
          highlight:
            "Cada mejora tiene un precio, y nunca es solo en eurodólares.",
        },
        {
          title: "Cómo funciona: mecánicas",
          body:
            "La prueba básica suma una Estadística, el nivel de la Habilidad y 1d10, y el total debe superar un Valor de Dificultad (VD) fijado por el Director de juego. Un 10 natural te deja tirar otra vez y sumar; un 1 natural te obliga a tirar otra vez y restar.\n\n• Puntos de Vida — se calculan a partir de CUERPO y VOLUNTAD\n• Armadura — reduce el daño por zona (cabeza y cuerpo) y se desgasta con el tiempo\n• Heridas — por debajo de la mitad de los PV hay penalizaciones; en cero, el personaje hace una Salvación contra la Muerte\n• Heridas Críticas — dos seises en los dados de daño abren una tabla de lesiones graves\n• Humanidad — baja con el ciberequipo y define la Empatía actual\n• Netrunning — la NET es un mapa de pisos con defensas, programas y Black ICE",
        },
        {
          title: "¿Por qué jugar Cyberpunk RED?",
          body:
            "El sistema es rápido y letal, con peleas tensas en las que quien golpea primero suele ganar, y premia la planificación, el estilo y el trabajo en equipo. Sirve tanto para jugadores que disfrutan de la acción y los tiroteos como para quienes prefieren la intriga, la investigación y el drama personal.\n\nFicha Forge se encarga de las cuentas —PV, armadura por zona, pérdida de Humanidad, tiradas de d10 que explotan e implotan— para que te concentres en la historia.",
        },
        {
          title: "Contenido de fans y licencia",
          body:
            "El área de Cyberpunk RED de Ficha Forge es contenido de fans, gratuito para todos y fuera de cualquier plan de pago, hecho bajo la Homebrew Content Policy de R. Talsorian Games. No está aprobado ni respaldado por RTG.\n\nLa ficha completa los valores de armas, armaduras, ciberequipo y equipo e incluye solo resúmenes breves de las reglas. Las reglas completas, las fichas oficiales de PNJ y el Black ICE están en el libro básico. Cyberpunk RED es una marca de R. Talsorian Games.",
          link: { href: "/licencas#cyberpunk-red", label: "Ver el aviso completo de R. Talsorian" },
        },
      ],
    },
  },
  starwars: {
    ...SYSTEMS_PT.starwars,
    name: "Star Wars: Más allá de la Frontera",
    tagline: "Exploración y la Fuerza en las Regiones Desconocidas",
    lore: "En una galaxia donde Anakin Skywalker nunca existió, la historia tomó otro rumbo. Más allá de los mapas conocidos, las Regiones Desconocidas esperan a quien tenga el valor de cruzar la frontera.",
    wiki: {
      intro:
        "Star Wars: Más allá de la Frontera es un sistema de rol de mesa original, hecho para Ficha Forge e inspirado en la estructura de Ordem Paranormal. La historia transcurre en una línea temporal alternativa en la que Anakin Skywalker nunca existió, y el foco está en explorar las Regiones Desconocidas: territorios sin cartografiar, llenos de criaturas, ruinas, facciones y secretos ligados a la Fuerza. No es un producto oficial de Lucasfilm; es un juego de fans con reglas propias.",
      quickFacts: [
        { label: "Tipo",            value: "Sistema original" },
        { label: "Ambientación",    value: "Línea temporal alternativa" },
        { label: "Enfoque",         value: "Regiones Desconocidas" },
        { label: "Atributos",       value: "6 (AGI, INT, FUE, VIG, PRE, SEN)" },
        { label: "Especies",        value: "35" },
        { label: "Planetas natales", value: "28" },
        { label: "Clases",          value: "18" },
        { label: "Nivel máximo",    value: "2000" },
      ],
      sections: [
        {
          title: "¿Qué es este sistema?",
          body:
            "En un juego de rol de mesa, un grupo crea personajes y vive una historia narrada por un Director de juego. Aquí, la ambientación es la galaxia de Star Wars tal como sería si Anakin nunca hubiera nacido: sin la caída de un héroe, el orden de las cosas cambia, y las grandes potencias compiten por un espacio que nadie domina, las Regiones Desconocidas.\n\nLos personajes son exploradores, soldados, contrabandistas, técnicos o sensibles a la Fuerza que cruzan la frontera en busca de respuestas, recursos o simple supervivencia. El Director de juego conduce la narración y los jugadores deciden qué hacen sus personajes.",
          highlight:
            "\"Cuando el mapa termina, empieza la aventura.\"",
        },
        {
          title: "El universo: más allá de la frontera",
          body:
            "La galaxia que conocemos tiene rutas, planetas catalogados y gobiernos. Las Regiones Desconocidas son lo opuesto: tramos inexplorados del espacio, donde la fauna es impredecible, las ruinas son antiguas y la presencia de la Fuerza puede ser más intensa que en cualquier mundo civilizado.\n\nCada personaje viene de uno de 28 planetas natales, y cada planeta da una Habilidad Nativa, un bonificador de habilidad que refleja la crianza del personaje. Por eso, alguien nacido en un mundo desértico y alguien de un planeta-ciudad juegan distinto desde el primer nivel.\n\nEl Bestiario del Director de juego reúne más de cien criaturas y PNJ: fauna de planetas conocidos, Jedi, Sith, sensibles a la Fuerza de órdenes antiguas, mandalorianos, soldados de las grandes facciones, mercenarios, cazarrecompensas y civiles.",
        },
        {
          title: "Crear un personaje",
          body:
            "La creación sigue un orden simple:\n\n• Especie — hay 35 especies jugables. Cada una da habilidades iniciales, un modificador de atributo y un rango de puntos de vida y energía.\n\n• Planeta natal — define la Habilidad Nativa.\n\n• Senda — la relación del personaje con la Fuerza.\n\n• Clase — define el papel principal y el área de talento. Hay 18 clases, entre clases comunes, clases de Senda y clases de Profecía, que solo se abren cuando el personaje descubre la profecía correspondiente.\n\nLos atributos se reparten a partir de una reserva inicial de puntos, y la ficha digital calcula los puntos de vida, la energía, los puntos de poder y las habilidades entrenadas a partir de las elecciones hechas.",
        },
        {
          title: "Cómo funciona: mecánicas",
          body:
            "El personaje tiene seis atributos: Agilidad, Inteligencia, Fuerza, Vigor, Presencia y Sensibilidad. Hay un conjunto de habilidades, cada una ligada a uno o dos atributos, y cada habilidad tiene un grado de entrenamiento que va de Inexperto a Maestro.\n\n• Arquetipos — cada clase pertenece a uno de tres arquetipos: Marcial (combate físico), Especialista (conocimiento técnico, hackeo, pilotaje, investigación) y Sensible a la Fuerza (poderes y Maestría de la Fuerza). El arquetipo define cómo crecen los puntos de vida y la energía.\n\n• Puntos de Poder — el recurso que se gasta para usar poderes. Los poderes instantáneos cuestan una vez; los sostenidos siguen costando mientras duran. Hay un límite de gasto por turno que crece con el nivel.\n\n• Poderes Generales — una lista de poderes que cualquier clase o especie puede aprender, divididos en básicos y avanzados, estos últimos con requisitos previos.",
        },
        {
          title: "Progresión y multiclase",
          body:
            "La progresión es mucho más larga que en la mayoría de los sistemas: un personaje puede llegar al nivel 2000. Cada clase tiene su propio tope de 40 niveles, así que para seguir creciendo hay que combinar clases o invertir en niveles extra, que cuentan para el nivel total sin pertenecer a ninguna clase.\n\nAl subir de nivel, los puntos de vida, la energía y los puntos de poder aumentan automáticamente. Las demás mejoras las elige el jugador: un atributo, un Poder General, una habilidad de clase o un grado de habilidad. La multiclase tiene una ventana libre en el nivel 2; después, cada nueva clase exige una inversión en habilidades.",
          highlight:
            "Un héroe en la cima de las reglas puede meter mano en casi todo, pero cada elección deja otra atrás.",
        },
        {
          title: "¿Por qué jugar?",
          body:
            "Es un sistema para quienes quieren la galaxia de Star Wars sin el peso de una historia ya escrita. La línea temporal alternativa da libertad al Director de juego, y la exploración de las Regiones Desconocidas favorece campañas de descubrimiento, en las que cada sesión puede revelar un lugar nuevo.\n\nEn Ficha Forge, la ficha digital se encarga de las cuentas, la subida de nivel y las tiradas de dados, y el área del Director de juego ofrece el bestiario, la iniciativa y la gestión de campañas, para que te concentres en la historia.",
        },
      ],
    },
  },
};

/* ─── 中文（简体） ────────────────────────────────────────── */

// Mesmo critério do inglês e do espanhol: cores e links do português, só os textos trocam.
// Ordem Paranormal fica em português (aviso no topo da página).
export const SYSTEMS_ZH: Record<string, SystemData> = {
  dnd: {
    ...SYSTEMS_PT.dnd,
    name: "第五版（SRD）",
    tagline: "基于 SRD 5.1 开放规则的英雄奇幻，兼容第五版",
    lore: "在巨龙翱翔于雪山之上、法师掀起宇宙之战的土地上，平凡的英雄用钢铁、魔法和勇气铸就传奇。",
    wiki: {
      intro:
        "第五版（SRD）是 Ficha Forge 的英雄奇幻系统，兼容第五版。它使用 SRD 5.1（System Reference Document 5.1，系统参考文档）的开放规则，这些规则依据知识共享署名 4.0（CC BY 4.0）许可，可以自由使用，包括用于商业产品。来自不同种族和职业的英雄探索地下城、对抗怪物，从1级成长到20级，每一个充满风险的时刻都由一颗 d20 决定。",
      quickFacts: [
        { label: "兼容",     value: "第五版" },
        { label: "规则",     value: "SRD 5.1" },
        { label: "许可",     value: "CC BY 4.0" },
        { label: "类型",     value: "英雄奇幻" },
        { label: "主骰",     value: "d20（二十面骰）" },
        { label: "等级",     value: "1–20级" },
        { label: "玩家人数", value: "3–6人 + 主持人（DM）" },
      ],
      sections: [
        {
          title: "什么是桌面角色扮演游戏？",
          body:
            "一群玩家——通常3到6人——创建角色，在由主持人（DM）讲述的奇幻世界中经历冒险。主持人描述周围环境，扮演反派和配角，并裁定规则。玩家决定自己的角色做什么，骰子决定行动的成败。\n\n没有固定的棋盘，也没有“获胜”的规则。目标是一起讲述一个故事——并在过程中享受乐趣。",
          highlight:
            "“你不是为了赢而玩。你是为了发现你的角色会遭遇什么而玩。”",
        },
        {
          title: "玩法：基本机制",
          body:
            "当角色尝试可能失败的事情时，玩家掷一颗 d20，加上属性调整值（如果受过训练，再加熟练加值），并将总值与主持人设定的难度等级（DC）比较。处于优势或劣势时，掷两颗 d20，取较高或较低的一个。\n\n• 属性——力量、敏捷、体质、智力、感知和魅力。\n\n• 职业——野蛮人、吟游诗人、牧师、德鲁伊、战士、武僧、圣武士、游侠、游荡者、术士、邪术师和法师，每个职业各有其 SRD 子职业。\n\n• 种族——龙裔、矮人、精灵、侏儒、半精灵、半兽人、半身人、人类和提夫林。\n\n• 等级——角色从1级成长到20级，获得生命值、职业特性和法术。\n\n• 生命值与死亡——生命值降到0时，角色陷入昏迷并进行死亡豁免检定：三次成功则伤势稳定，三次失败则死亡。\n\n• 回合制战斗——每个生物每轮行动一次，按先攻顺序进行。",
        },
        {
          title: "Ficha Forge 提供什么",
          body:
            "• 数字角色卡——属性、技能、豁免检定、护甲等级（AC）、先攻和法术位自动计算，并提供“游玩”模式，可直接在角色卡上掷骰。\n\n• 角色创建——逐步引导的向导（种族、职业、背景、属性、装备和法术），或一键生成器，按你选择的等级生成一个完整且合规的角色。\n\n• 升级——生命值、职业特性、属性值提升和新法术，均按各职业的规则自动应用。\n\n• 法术——角色的法术书，收录 SRD 法术：环阶、学派、施法时间、射程、成分和持续时间。\n\n• 怪物图鉴——SRD 生物，附护甲等级、生命值、属性、动作和挑战等级，随时可以投入战斗。\n\n• 主持人区——战役、NPC、先攻、团次、线索、时钟、奖励，以及关联的玩家角色卡。",
          highlight:
            "角色卡负责计算，你负责故事。",
        },
        {
          title: "开放内容与许可",
          body:
            "本系统的规则内容——职业、种族、法术、怪物和物品——来自 SRD 5.1，依据知识共享署名 4.0 国际许可协议（CC BY 4.0）发布。本站的规则文本由 Ficha Forge 根据英文原版翻译并改编。\n\nFicha Forge 是一款独立产品，兼容第五版。不属于 SRD 的背景设定、角色和书籍均不包含在内。",
          link: { href: "/licencas", label: "查看完整的署名与许可" },
        },
      ],
    },
  },
  cthulhu: {
    ...SYSTEMS_PT.cthulhu,
    name: "克苏鲁的呼唤",
    tagline: "宇宙恐怖、调查，以及疯狂的边缘",
    lore: "禁忌之书低语着人类心智无法承受的真相。在海滨小镇，渔民接连失踪。在精神病院，幸存者画着同样的符号。",
    wiki: {
      intro:
        "克苏鲁的呼唤（Call of Cthulhu）是一款恐怖调查类角色扮演游戏，自1981年起由 Chaosium 出版，取材于 H.P. 洛夫克拉夫特的作品。在游戏中，玩家扮演普通的调查员，他们发现——总是付出可怕的代价——宇宙中栖息着古老的存在，它们漠不关心，力量远超人类的想象。这不是一个关于英雄的游戏，而是关于凡人如何在与不可名状之物的接触中活下来。",
      quickFacts: [
        { label: "设计者",   value: "Sandy Petersen" },
        { label: "取材于",   value: "H.P. 洛夫克拉夫特（克苏鲁神话）" },
        { label: "首次出版", value: "1981年" },
        { label: "当前版本", value: "第七版（2014年）" },
        { label: "出版商",   value: "Chaosium" },
        { label: "类型",     value: "宇宙恐怖 / 调查" },
        { label: "主骰",     value: "d100（百分骰）" },
        { label: "玩家人数", value: "2–5人 + 守秘人（KP）" },
      ],
      sections: [
        {
          title: "什么是桌面角色扮演游戏？",
          body:
            "在克苏鲁的呼唤中，一群玩家——通常2到5人——扮演调查员，面对由守秘人（KP，Keeper of Arcane Lore）讲述的超自然谜团。守秘人描述场景、操控 NPC 并裁定规则。玩家决定自己的角色如何调查、互动，以及如何应对所遭遇的恐怖。\n\n与其他角色扮演游戏不同，这里没有传统意义上的“获胜”。成功意味着活下来、保住理智，或许还能阻止某件可怕的事情发生——同时明白，归根结底，起作用的力量远比任何调查员都要强大得多，强大到无法理解。",
          highlight:
            "“克苏鲁的呼唤中最强大的角色也不过是人类。而人类是会崩溃的。”",
        },
        {
          title: "世界观：克苏鲁神话",
          body:
            "克苏鲁的呼唤的背景基于克苏鲁神话——H.P. 洛夫克拉夫特在1920至1930年代写下的一系列宇宙恐怖故事，后由奥古斯特·德雷斯、克拉克·阿什顿·史密斯和罗伯特·E·霍华德等作家扩展。\n\n神话的核心是一个令人不安的观念：人类并不特别。宇宙浩瀚、冷漠，栖息着古老而强大的存在，它们几乎察觉不到我们的存在。几个例子：\n\n• 克苏鲁——沉睡于太平洋深处、沉没之城拉莱耶中的存在。它的梦影响着世界各地敏感的心灵。它的形态：脸上长着触手、背生蝠翼的巨大人形。它的尺度：比摩天大楼还高。\n\n• 奈亚拉托提普——外神的使者。与其他存在不同，它会与人类互动——但只是为了腐化、操纵和毁灭。它有千种化身。\n\n• 阿撒托斯——盲目痴愚之神。神话中的至高神祇。位于宇宙中心的一团沸腾之物，没有意识，也没有目的。整个存在不过是某个不知道自己在做梦之物的梦。\n\n• 莎布·尼古拉丝——孕育千万子嗣的森之黑山羊。象征生育与生物恐怖。它的信徒举行仪式，召唤出被称为“黑山羊幼崽”的生物。\n\n除了这些存在之外，神话还包括早在人类之前就栖息于地球的外星种族：米·戈（来自冥王星的智慧真菌）、深潜者（不会老死的半人水生生物），以及沉睡于地下和海底城市中的旧日支配者。",
        },
        {
          title: "背景：1920年代及其他时代",
          body:
            "克苏鲁的呼唤的默认背景是1920年代——美国的爵士时代。这是一个充满矛盾、非常适合恐怖故事的时期：表面繁荣而社会矛盾深重，科学进步而迷信犹存，通讯缓慢到足以让秘密被保守数十年。\n\n典型的调查员是记者、教授、医生、私家侦探、古董商和作家——他们能获取信息和资源，却没有任何超自然力量。他们调查警方不予理会的案件：海滨小镇的失踪事件、古老宅邸中的邪教、让触碰者发疯的古物。\n\n但这个系统也支持其他时代：\n\n• 煤气灯时代（维多利亚时代，1890年代）——雾都伦敦、开膛手杰克、通灵者和真正的神秘学家。\n\n• 现代——同样的威胁，只是现在有了手机、无处不在的摄像头，以及没人相信任何视频的世界。",
        },
        {
          title: "主题：超越理解的恐怖",
          body:
            "克苏鲁的呼唤不是关于你能杀死的怪物，而是关于你意识到怪物根本不知道你存在的那一刻——不知为何，这更加可怕。\n\n洛夫克拉夫特式恐怖有一些与传统恐怖不同的特点：\n\n• 宇宙的冷漠——这些存在并不是我们所理解的那种邪恶。它们只是存在于一个人类无足轻重的尺度上。无法谈判，也无法乞求怜悯。\n\n• 知识即诅咒——了解神话会增强角色的力量，却会侵蚀他们的理智。知道得越多，你就越危险——也越接近精神崩溃。\n\n• 人类邪教——真正的反派往往是选择侍奉这些存在以换取力量的人类。越过了界线、再也回不了头的普通人。\n\n• 作为悲剧的调查——即使调查员“赢了”——关闭了传送门、摧毁了邪教、活了下来——世界依然如故。旧日支配者仍然存在。下一次开启只是被推迟了而已。",
        },
        {
          title: "玩法：第七版机制",
          body:
            "克苏鲁的呼唤使用百分骰系统（d100）：每项技能都有0到100的数值，玩家需要掷出等于或低于该数值才能成功。简单、直观，关键时刻却十分残酷。\n\n• 技能——游戏的核心。图书馆使用（查资料）、医学、心理学、潜行、射击、克苏鲁神话、格斗、汽车驾驶、侦查，以及其他数十项技能。为调查员选好技能，决定了他们处理问题的方式。\n\n• 理智值（SAN）——最宝贵的资源。初始理智值等于调查员的意志（POW）。每次遭遇超自然事物都会损失理智值。降到零时，角色会永久疯狂。过程中还会出现临时创伤（恐惧症、妄想）。\n\n• 困难/极难成功——第七版引入了成功等级：掷出技能值一半以内为困难成功；五分之一以内为极难成功。这些等级决定结果的质量。\n\n• 孤注一掷——检定失败后，你可以再试一次——但第二次失败的后果会更糟。\n\n• 战斗是最后手段——与邪教徒战斗很危险。与神话生物战斗等于自杀。大多数与这些存在的遭遇都以逃跑、疯狂或死亡告终。",
        },
        {
          title: "为什么玩克苏鲁的呼唤？",
          body:
            "克苏鲁的呼唤带来真实的后果。角色会死。角色会疯。胜利总是不完整的，而且有代价。紧张感正来源于此。\n\n对于喜欢叙事、调查和角色扮演——胜过战斗和力量成长——的团体来说，这是一个很好的选择。没有20级。没有能把调查员变成半神的能力。只有试图理解一个本就不是为被理解而创造的世界的普通人。\n\n这个游戏既适合一晚就能结束的悬案，也适合每个答案都比上一个代价更高的长篇战役。\n\n在 Ficha Forge 上，克苏鲁的呼唤的数字角色卡会处理百分制技能，以及理智值、幸运和生命值的计算——你只需要考虑调查员如何活过下一次团。",
        },
        {
          title: "同人内容与许可",
          body:
            "Ficha Forge 的克苏鲁的呼唤专区是一个同人项目，对所有人免费，不属于任何付费套餐，依据 Chaosium 的同人素材政策（Fan Material Policy）制作。它并非由 Chaosium Inc. 出版，也未获其背书或批准。\n\n角色卡和工具只包含游玩所需的内容，文字均由我们自己撰写。完整规则请见 Chaosium 的规则书。Call of Cthulhu 和 Chaosium 是 Chaosium Inc. 的商标。",
          link: { href: "/licencas#call-of-cthulhu", label: "查看 Chaosium 的完整声明" },
        },
      ],
    },
  },
  ordem: { ...SYSTEMS_PT.ordem, ptOnly: true },
  tormenta: {
    ...SYSTEMS_PT.tormenta,
    name: "史诗奇幻",
    tagline: "英雄、诸神与魔法，采用开放规则",
    lore: "敌对的王国、事事插手的诸神，以及一股来自世界之外的腐化。总得有人去面对它。",
    wiki: {
      intro:
        "史诗奇幻是 Ficha Forge 的中世纪奇幻专区。它使用依据 Open Game License（开放游戏许可）作为开放内容发布的规则，以及一套原创的背景设定：诸神、各民族和核心威胁都是为本站撰写的。",
      quickFacts: [
        { label: "类型",     value: "中世纪奇幻" },
        { label: "规则",     value: "开放（OGL 1.0a）" },
        { label: "主骰",     value: "d20" },
        { label: "种族",     value: "17" },
        { label: "职业",     value: "13" },
        { label: "神祇",     value: "20" },
        { label: "等级",     value: "1–20级" },
        { label: "玩家人数", value: "3–6人 + 主持人（GM）" },
      ],
      sections: [
        {
          title: "什么是桌面角色扮演游戏？",
          body:
            "一群人一起讲述一个故事。每位玩家操控一名英雄，决定他做什么；主持人描述世界，并回应玩家的选择。当行动的结果不确定时，由骰子决定。\n\n没有人会赢得游戏。留下的是团队共同经历的冒险。",
        },
        {
          title: "世界属于你的游戏桌",
          body:
            "没有需要背下来的官方地图。系统提供素材——民族、神殿、骑士团、怪物——由主持人随心所欲地构建王国。\n\n有两样东西是现成的。第一是二十位神祇，从不说谎的太阳索勒纳（Solenar），到无人应当崇拜的饥饿沃胡尔（Vorhul）。第二是“毁灭”。",
        },
        {
          title: "毁灭",
          body:
            "“毁灭”是一股来自世界之外的腐化。它所触及之处，土地腐烂，动物变异，人们开始听到奇怪的声音。\n\n它也会诱惑：接受它的人会获得任何训练都无法给予的力量，并以自己在他人中的地位为代价，因为“毁灭”的每一种能力都可能消耗魅力。",
          highlight:
            "“毁灭”的每一种能力都有效。问题就在这里。",
        },
        {
          title: "玩法",
          body:
            "• 检定：d20 加技能加值，对抗主持人设定的难度。\n\n• 属性：力量、敏捷、体质、智力、感知和魅力。属性值就是你要加上的数字。\n\n• 法力值：法术和大多数能力都从同一个法力池中消耗法力值（MP）。消耗更多，法术效果更强。\n\n• 能力：几乎每一级都会获得一项自选能力，来自你的职业或通用能力。\n\n• 信仰：追随某位神祇的人会从祂那里获得一项能力，并承担祂所要求的戒律。",
        },
        {
          title: "打造一名英雄",
          body:
            "创建包括种族、职业、出身、属性，以及（如果你愿意）一位神祇。\n\n十三个职业从以魔法为生的奥术师，到用拳头解决问题的格斗家，应有尽有。出身讲述英雄过去做过什么，并提供两项从技能和能力中选择的好处。",
        },
        {
          title: "为什么玩？",
          body:
            "它适合喜欢角色卡上有大量选项、英雄随每一级成长的玩家。无论是地下城探险还是宫廷阴谋都很合适。\n\n在 Ficha Forge 上，角色卡会汇总来自种族、职业、能力和装备的加值，记录生命值和法力值，并保存法术书。主持人拥有怪物图鉴、先攻和各种生成器。",
        },
        {
          title: "规则许可",
          body:
            "本专区的规则属于开放游戏内容（Open Game Content），依据 Open Game License v1.0a 使用。专有名称、神祇和背景设定文字均由 Ficha Forge 创作。",
          link: { href: "/licencas/ogl", label: "阅读完整许可" },
        },
      ],
    },
  },
  cyberpunk: {
    ...SYSTEMS_PT.cyberpunk,
    name: "赛博朋克 RED",
    tagline: "夜之城中的边缘行者、赛博义体与红色时代",
    lore: "霓虹、酸雨，以及比国家还值钱的公司。在2045年的夜之城，靠一单单活计过日子的人需要胆量、人脉和一点植入的铬金——代价是自己的人性。",
    wiki: {
      intro:
        "赛博朋克 RED（Cyberpunk RED）是一款黑暗科幻角色扮演游戏，由 Mike Pondsmith 设计，R. Talsorian Games 出版。故事发生在第四次公司战争之后，一个试图从废墟中重建的世界：全球网络已被摧毁，政府脆弱不堪，巨型公司重新掌权。玩家扮演边缘行者（Edgerunner），即在夜之城街头接下危险活计的佣兵和冒险者。",
      quickFacts: [
        { label: "设计者",   value: "Mike Pondsmith" },
        { label: "出版商",   value: "R. Talsorian Games" },
        { label: "系列始于", value: "1988年（Cyberpunk 2013）" },
        { label: "本版本",   value: "Cyberpunk RED（2020年）" },
        { label: "背景",     value: "夜之城，2045年——红色时代" },
        { label: "类型",     value: "黑暗科幻 / 动作" },
        { label: "主骰",     value: "d10（掷出10爆骰，掷出1内爆）" },
        { label: "玩家人数", value: "3–5人 + 主持人（GM）" },
      ],
      sections: [
        {
          title: "什么是桌面角色扮演游戏？",
          body:
            "在桌面角色扮演游戏中，每位玩家操控一个角色，由一个人担任主持人，讲述世界、扮演配角并裁定规则。在赛博朋克 RED 中，团队是一支边缘行者小队：他们接下没人愿意接的合同，从营救到数据窃取，并努力活着拿到报酬。\n\n没有赢家。乐趣在于和朋友们一起，构建一个充满动作、风格与后果的故事。",
          highlight:
            "“在夜之城，风格就是一切——但让你活下来的是你的名声。”",
        },
        {
          title: "世界观：夜之城，2045年",
          body:
            "第四次公司战争留下了伤疤：旧的全球网络被摧毁，残存的部分危险而孤立。夜之城在富人区和法律几乎触及不到的水泥街区之间重建起来。公司依旧掌控着金钱、安保和信息；帮派掌控着街角。\n\n红色时代就从这里开始——一个脆弱的新起点，每个社区都在努力站稳脚跟，每一单活计都可能改变力量的平衡。",
        },
        {
          title: "角色职能（Role）",
          body:
            "每个角色选择一种职能（Role），它决定角色最擅长什么，并赋予一项独特能力：\n\n• Rockerboy（摇滚客）——打动人群的艺术家\n• Solo（独狼）——战斗与安保专家\n• Netrunner（网行者）——NET 的入侵者\n• Tech（技师）——修理、改装和发明\n• Medtech（医疗技师）——在街头救死扶伤\n• Media（媒体人）——记者与意见领袖\n• Exec（公司高管）——公司中的一颗齿轮\n• Lawman（执法者）——法律，无论好坏\n• Fixer（中间人）——什么都能弄到的掮客\n• Nomad（游牧民）——家族、公路与载具",
        },
        {
          title: "主题：人性与铬金的代价",
          body:
            "赛博义体带来力量、速度和优势，但每一次植入都会消耗人性（Humanity）。人性越低，角色的共情（EMP）就越低；到了极限，角色会失去控制，变成赛博精神病。游戏提出了这一类型的核心问题：为了力量，值得把自己的本质交易到什么地步？\n\n其他反复出现的主题：公司的贪婪、小队内部的忠诚、自由与控制，以及在边缘生活的代价。",
          highlight:
            "每一次升级都有代价，而且从来不只是欧元币。",
        },
        {
          title: "玩法：机制",
          body:
            "基本检定是属性值 + 技能等级 + 1d10，总值需要超过主持人设定的难度值（DV）。自然掷出10可以再掷一次并相加；自然掷出1则要再掷一次并相减。\n\n• 生命值——由体格（BODY）和意志（WILL）计算\n• 护甲——按部位（头部和身体）减少伤害，并会随时间磨损\n• 伤势——生命值低于一半时会有减值；降到零时，角色要进行死亡豁免\n• 重伤——伤害骰中出现两个6，就要查询重伤表\n• 人性——随赛博义体下降，并决定当前的共情值\n• 网络潜行——NET 是一张由多层组成的地图，有防御、程序和 Black ICE（黑冰）",
        },
        {
          title: "为什么玩赛博朋克 RED？",
          body:
            "这个系统快速而致命，战斗紧张，往往先命中的一方获胜；它奖励计划、风格和团队合作。无论是喜欢动作和枪战的玩家，还是更喜欢阴谋、调查和个人戏剧的玩家，都很适合。\n\nFicha Forge 负责计算——生命值、分部位护甲、人性损失、会爆骰和内爆的 d10——让你专注于故事。",
        },
        {
          title: "同人内容与许可",
          body:
            "Ficha Forge 的赛博朋克 RED 专区属于同人内容，对所有人免费，不属于任何付费套餐，依据 R. Talsorian Games 的自制内容政策（Homebrew Content Policy）制作。它未经 RTG 批准或背书。\n\n角色卡会填入武器、护甲、赛博义体和装备的数值，只包含简短的规则摘要。完整规则、官方 NPC 数据卡和 Black ICE 请见核心规则书。Cyberpunk RED 是 R. Talsorian Games 的商标。",
          link: { href: "/licencas#cyberpunk-red", label: "查看 R. Talsorian 的完整声明" },
        },
      ],
    },
  },
  starwars: {
    ...SYSTEMS_PT.starwars,
    name: "星球大战：边境之外",
    tagline: "在未知区域中探索与原力同行",
    lore: "在一个阿纳金·天行者从未存在过的银河系里，历史走上了另一条道路。在已知星图之外，未知区域等待着敢于跨越边境的人。",
    wiki: {
      intro:
        "星球大战：边境之外是一套原创的桌面角色扮演游戏系统，为 Ficha Forge 打造，结构上受 Ordem Paranormal 启发。故事发生在一条阿纳金·天行者从未存在过的架空时间线上，重点是探索未知区域：充满生物、遗迹、势力和原力秘密的未知领域。它不是卢卡斯影业的官方产品，而是一款拥有自己规则的同人游戏。",
      quickFacts: [
        { label: "类型",     value: "原创系统" },
        { label: "背景",     value: "架空时间线" },
        { label: "重点",     value: "未知区域" },
        { label: "属性",     value: "6项（敏捷、智力、力量、活力、风度、感应）" },
        { label: "物种",     value: "35" },
        { label: "母星",     value: "28" },
        { label: "职业",     value: "18" },
        { label: "最高等级", value: "2000" },
      ],
      sections: [
        {
          title: "这是什么系统？",
          body:
            "在桌面角色扮演游戏中，一群人创建角色，经历由主持人讲述的故事。这里的背景是假如阿纳金从未出生的星球大战银河系：没有英雄的堕落，事情的秩序随之改变，各大势力争夺一片无人掌控的空间——未知区域。\n\n角色是探险家、士兵、走私者、技师或原力敏感者，他们跨越边境，寻找答案、资源，或者只是为了活下去。主持人引导叙事，玩家决定自己的角色做什么。",
          highlight:
            "“星图的尽头，就是冒险的起点。”",
        },
        {
          title: "世界观：边境之外",
          body:
            "我们所知的银河系有航线、登记在册的星球和政府。未知区域正好相反：未经探索的星域，动植物难以预测，遗迹古老，原力的存在可能比任何文明世界都更强烈。\n\n每个角色来自28颗母星之一，每颗母星都提供一项本土能力，即反映角色成长背景的技能加值。因此，沙漠星球的原住民和城市星球的原住民从第一级起玩法就不一样。\n\n主持人的怪物图鉴汇集了一百多种生物和 NPC：已知星球的动物、绝地、西斯、古老教团的原力敏感者、曼达洛人、各大势力的士兵、佣兵、赏金猎人和平民。",
        },
        {
          title: "创建角色",
          body:
            "创建按简单的顺序进行：\n\n• 物种——共有35个可玩物种。每个物种提供初始技能、一项属性调整值，以及生命值和能量的范围。\n\n• 母星——决定本土能力。\n\n• 道路——角色与原力的关系。\n\n• 职业——决定主要定位和擅长领域。共有18个职业，包括普通职业、道路职业和预言职业，后者只有在角色发现对应的预言后才会开放。\n\n属性从初始点数池中分配，数字角色卡会根据所做的选择计算生命值、能量、能力点和受训技能。",
        },
        {
          title: "玩法：机制",
          body:
            "角色有六项属性：敏捷、智力、力量、活力、风度和感应。系统有一套技能，每项技能关联一到两项属性，每项技能都有从“生疏”到“大师”的训练等级。\n\n• 原型——每个职业属于三种原型之一：武斗（近身战斗）、专家（技术知识、骇入、驾驶、调查）和原力敏感（能力与原力精通）。原型决定生命值和能量如何成长。\n\n• 能力点——使用能力时消耗的资源。瞬发能力只消耗一次；持续能力在持续期间不断消耗。每回合有消耗上限，随等级提升。\n\n• 通用能力——任何职业或物种都能学习的能力列表，分为基础和进阶两类，后者有前置条件。",
        },
        {
          title: "成长与兼职",
          body:
            "成长比大多数系统都要长得多：角色最高可以达到2000级。每个职业有自己40级的上限，所以要继续成长，就需要组合多个职业，或投入奖励等级——奖励等级计入总等级，但不属于任何职业。\n\n升级时，生命值、能量和能力点会自动增加。其他提升由玩家选择：一项属性、一项通用能力、一项职业能力或一个技能等级。兼职在2级时有一次免费机会；之后，每个新职业都需要在技能上有所投入。",
          highlight:
            "站在规则巅峰的英雄几乎什么都能插一手，但每一个选择都意味着放弃另一个。",
        },
        {
          title: "为什么玩？",
          body:
            "这是一个为想要星球大战银河系、又不想背负既定故事的人准备的系统。架空时间线给了主持人自由，而对未知区域的探索非常适合发现型战役，每一次团都可能揭示一个新的地方。\n\n在 Ficha Forge 上，数字角色卡负责计算、升级和掷骰，主持人区提供怪物图鉴、先攻和战役管理，让你专注于故事。",
        },
      ],
    },
  },
};
