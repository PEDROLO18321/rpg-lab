import Link from "next/link";
import type { CSSProperties } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { ArrowRight } from "lucide-react";
import { Badge, ButtonLink, Empty, Panel, Stat } from "@/components/kit";
import { Telescope } from "lucide-react";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import "./guide.css";
import { FanFooterFor, OrdemSeal } from "@/components/ui/FanNotices";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { LOCKED } from "@/lib/access/features";
import { getViewer } from "@/lib/access/viewer";
import { systemVars } from "@/components/ui/systemTheme";

/* ─── Types ─────────────────────────────────────────────── */

interface WikiSection {
  title: string;
  body: string;
  highlight?: string; // pull-quote / callout text
  link?: { href: string; label: string }; // link interno ao fim da seção (só da 2ª em diante)
}

interface SystemData {
  name: string;
  tagline: string;
  orbColor: string;
  accentColor: string;
  lore: string;           // short teaser (used on placeholder pages)
  ctaHref: string;
  wiki?: {                // full wiki content (D&D has this; others → placeholder)
    intro: string;
    sections: WikiSection[];
    quickFacts: { label: string; value: string }[];
  };
}

/* ─── Content ────────────────────────────────────────────── */

const SYSTEMS: Record<string, SystemData> = {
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

/* ─── Page ───────────────────────────────────────────────── */

export default async function SystemPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sys = SYSTEMS[id];
  if (!sys) notFound();
  // O guia de um sistema fechado só existe para quem tem a liberação.
  const viewer = await getViewer();
  if (LOCKED.has(id as PlaySystem) && !viewer?.can(id as PlaySystem)) notFound();

  return sys.wiki ? <WikiPage id={id as PlaySystem} sys={sys} isAuthed={!!viewer} /> : <PlaceholderPage sys={sys} isAuthed={!!viewer} />;
}

/** Guia em quatro blocos: capa, ficha rápida, leitura com sumário e convite final. */
function WikiPage({ id, sys, isAuthed }: { id: PlaySystem; sys: SystemData; isAuthed: boolean }) {
  const w = sys.wiki!;
  const theme = PLAY_THEME[id];

  return (
    <div className="sg" style={systemVars(id)}>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>

      <main id="conteudo" className="sg__main">
        {/* Capa: arte em faixa larga com o título sobreposto */}
        <header className="sg-cover">
          <Image src={SYSTEM_ART[id]} alt={`Arte do sistema ${sys.name}`} fill priority sizes="(max-width: 1180px) 100vw, 1180px" className="sg-cover__img" style={id === "ordem" ? { objectPosition: "center 62%" } : undefined} />
          <div className="sg-cover__shade" aria-hidden style={{ background: `radial-gradient(70% 90% at 0% 100%, ${theme.glow}, transparent 70%)` }} />
          {id === "ordem" && <OrdemSeal />}
          <div className="sg-cover__body">
            <Badge tone="accent">Guia do sistema</Badge>
            <h1 className="sg-cover__title">{sys.name}</h1>
            <p className="sg-cover__tag">{sys.tagline}</p>
            <div className="k-row">
              <ButtonLink href={sys.ctaHref} variant="primary" size="lg" iconEnd={<ArrowRight />}>Criar personagem</ButtonLink>
              <ButtonLink href="#leitura" variant="secondary" size="lg">Ler o guia</ButtonLink>
            </div>
          </div>
        </header>

        <p className="sg__intro">{w.intro}</p>

        {/* Ficha rápida em fileira de números */}
        <section aria-label="Ficha rápida" className="sg-facts k-stagger">
          {w.quickFacts.map((f, i) => (
            <div key={f.label} style={{ "--i": i } as CSSProperties}><Stat label={f.label} value={<span className="sg-facts__v">{f.value}</span>} /></div>
          ))}
        </section>

        {/* Leitura: sumário fixo à esquerda, seções numeradas à direita */}
        <div id="leitura" className="sg-read">
          <nav className="sg-toc" aria-label="Neste guia">
            <span className="k-eyebrow">Neste guia</span>
            <ol>
              {w.sections.map((sec, i) => <li key={sec.title}><a href={`#sec-${i}`}>{sec.title}</a></li>)}
            </ol>
          </nav>

          <div className="sg-sections">
            {w.sections.map((sec, i) => (
              <Panel key={sec.title} as="article" id={`sec-${i}`} className="sg-sec">
                <span className="sg-sec__n k-num" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                <h2 className="k-h2">{sec.title}</h2>
                <div className="sg-sec__text">
                  {sec.body.split("\n\n").map((para, j) => {
                    // Marcador digitado vira lista de verdade: recuo certo e leitor de tela anuncia os itens.
                    const lines = para.split("\n");
                    if (!lines.every((l) => l.startsWith("• "))) return <p key={j}>{para}</p>;
                    return <ul key={j} className="sg-list">{lines.map((l) => <li key={l}>{l.slice(2)}</li>)}</ul>;
                  })}
                </div>
                {sec.highlight && <blockquote className="sg-sec__quote">{sec.highlight}</blockquote>}
                {sec.link && <Link href={sec.link.href} className="sg-sec__link">{sec.link.label} <ArrowRight aria-hidden /></Link>}
              </Panel>
            ))}
          </div>
        </div>

        <Panel tone="glow" className="sg-final">
          <h2 className="k-h2">Pronto para sentar à mesa?</h2>
          <p className="k-text">A ficha cuida das contas. Você cuida da história.</p>
          <ButtonLink href={sys.ctaHref} variant="primary" size="lg" iconEnd={<ArrowRight />}>Criar personagem</ButtonLink>
        </Panel>

        <FanFooterFor system={id} />
      </main>

      <SiteFooter isAuthed={isAuthed} />
    </div>
  );
}

/* ─── Sistemas sem guia completo ainda ───────────────────── */

function PlaceholderPage({ sys, isAuthed }: { sys: SystemData; isAuthed: boolean }) {
  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      <main id="conteudo" className="sg__main">
        <Empty icon={<Telescope />} title={sys.name} action={<ButtonLink href="/dashboard" variant="primary">Abrir o Salão</ButtonLink>}>
          {sys.lore} O guia completo deste sistema ainda está em preparo.
        </Empty>
      </main>
      <SiteFooter isAuthed={isAuthed} />
    </>
  );
}
