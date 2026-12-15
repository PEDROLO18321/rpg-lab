"use client";

import { Guide, type Section } from "@/components/mesa/Guide";

const SECTIONS: Section[] = [
  {
    id: "sanidade",
    title: "Sanidade e insanidade",
    note: "Cap. 8 — lembretes de mesa para o Guardião.",
    blocks: [
      {
        rows: [
          { term: "Sanidade Máxima", text: "Começa em 99. Sempre = 99 − pontos na perícia Mythos de Cthulhu. Ganhar Mythos reduz a SAN máxima na mesma quantidade." },
          { term: "Insanidade Temporária", text: "Perdeu 5+ SAN de uma única fonte. Teste de INT: falha = reprime a memória (não fica insano); sucesso = fica insano por 1d10 horas." },
          { term: "Insanidade Indefinida", text: "Perdeu 1/5 ou mais da SAN atual em um único 'dia' de jogo. Dura até tratamento/recuperação (cap. 8, pág. 164)." },
          { term: "Insanidade Permanente", text: "SAN chega a 0. Personagem incurável, deixa de ser jogável (aposentado)." },
          { term: "Acesso de Loucura (fase 1)", text: "Controle passa ao Guardião por 1d10 rodadas (tempo real). O investigador não perde mais SAN durante o acesso." },
          { term: "Insanidade Latente (fase 2)", text: "Controle volta ao jogador, mas com fobias/manias/delírios possíveis até a recuperação." },
          { term: "Perícias 90%+", text: "Ao atingir 90%+ numa perícia na fase de desenvolvimento, ganha +2d6 de SAN atual (recompensa de domínio)." },
        ],
      },
      {
        heading: "Exemplos de custo de SAN (perda normal/desastre)",
        rows: [
          { term: "0/1d2", text: "Dar de cara com um bicho morto e retalhado." },
          { term: "0/1d3", text: "Topar sem aviso com um corpo, ou com pedaços de um." },
          { term: "0/1d4", text: "Ver a água de um córrego correr vermelha." },
          { term: "1/1d4+1", text: "Achar uma pessoa morta e brutalmente desfigurada." },
          { term: "0/1d6", text: "Despertar trancado num caixão · Ver um amigo morrer de forma violenta · Ver um carniçal." },
          { term: "1/1d6+1", text: "Cruzar com alguém que você tem certeza de que já morreu." },
          { term: "0/1d10", text: "Passar por uma sessão de tortura brutal." },
          { term: "1/1d10", text: "Ver um morto sair da própria sepultura." },
          { term: "2/2d10+1", text: "Ver uma cabeça colossal, decepada, despencar do céu." },
          { term: "1d10/1d100", text: "Ver o Grande Cthulhu." },
        ],
      },
    ],
  },
  {
    id: "testes",
    title: "Testes e combate",
    note: "Lembretes de teste forçado, agonia e ferimento grave.",
    blocks: [
      {
        rows: [
          { term: "Teste Forçado", text: "Jogador arrisca falhar de novo por um resultado melhor. Se falhar o teste forçado, o Guardião tem liberdade total sobre a consequência (dano, perda de SAN, item, isolamento…)." },
          { term: "Ferimento Grave", text: "Dano de uma vez ≥ metade do PV máximo. Teste de CON ou cai inconsciente; a recuperação passa a exigir teste." },
          { term: "Morrendo", text: "PV chega a 0 após ferimento grave. Primeiros socorros estabilizam; senão, teste de CON por rodada." },
          { term: "Ação de Combate Involuntária", text: "Se um teste de Sanidade falha durante o combate, o Guardião pode decidir a ação da rodada (atacar aleatoriamente, apertar o gatilho, se esconder…)." },
        ],
      },
    ],
  },
  {
    id: "fobias",
    title: "Fobias e manias",
    note: "Efeitos colaterais da insanidade — referência rápida.",
    blocks: [
      {
        rows: [
          { term: "Fobia — Exposição", text: "Proximidade física ao objeto causa pânico. Outras ações (que não lutar/fugir) só com dado de penalidade. Não afeta testes de Sanidade/Exame da Realidade." },
          { term: "Mania — Exposição", text: "Provoca reação obsessiva. Em insanidade latente, exposição gera resposta irresistível; se resistir à obsessão, sofre dado de penalidade em tudo até saciar ou se afastar." },
          { term: "Exame da Realidade", text: "Teste de Sanidade pedido para 'ver através' de algo que parece alucinação/ilusão — normalmente para investigadores insanos, mas jogador pode solicitar." },
          { term: "Tratamento", text: "Só insanidade indefinida tem chance real de tratamento. Fobias/manias só somem com Psicoterapia." },
        ],
      },
    ],
  },
];

export function CthulhuGuide() {
  return <Guide sections={SECTIONS} title="Guia de regras"
    lead="Consulta rápida para a hora do aperto: sanidade, testes forçados, fobias. Busque pelo termo; o texto completo está no livro." />;
}
