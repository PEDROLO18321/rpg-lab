// ─── TORMENTA 20 (JdA) — Poderes de Combate (cap. 2, pág. 124–128) ──────────
// Descrições parafraseadas; pré-requisitos estruturados em `req` (ids de poder
// em `powers`, perícias treinadas em `skills`, valor mínimo de atributo em `attrs`).
import { gp } from "./build";
import type { Power } from "./types";

const c = (name: string, description: string, prerequisite?: string, req?: Power["req"]) =>
  gp("combate", name, description, prerequisite, req);

export const COMBAT_POWERS: Power[] = [
  c("Acuidade com Arma", "Com arma corpo a corpo leve ou de arremesso, pode usar Destreza no lugar de Força em ataque e dano.", "Des 1", { attrs: { des: 1 } }),
  c("Arma Secundária Grande", "Permite usar Estilo de Duas Armas com duas armas de uma mão.", "Estilo de Duas Armas", { powers: ["estilo-de-duas-armas"] }),
  c("Arremesso Múltiplo", "Uma vez por rodada, ao atacar com arma de arremesso, gasta 1 PM para um ataque adicional ao mesmo alvo com outra arma de arremesso.", "Des 1, Estilo de Arremesso", { attrs: { des: 1 }, powers: ["estilo-de-arremesso"] }),
  c("Arremesso Potente", "Com arma de arremesso, usa Força no lugar de Destreza no ataque; com Ataque Poderoso, pode usá-lo com armas de arremesso.", "For 1, Estilo de Arremesso", { attrs: { for: 1 }, powers: ["estilo-de-arremesso"] }),
  c("Ataque com Escudo", "Uma vez por rodada, empunhando escudo e agredindo, gasta 1 PM para um ataque corpo a corpo extra com o escudo (sem perder o bônus dele na Defesa).", "Estilo de Arma e Escudo", { powers: ["estilo-de-arma-e-escudo"] }),
  c("Ataque Pesado", "Em ataque corpo a corpo com arma de duas mãos, gasta 1 PM: se acertar, faz derrubar ou empurrar como ação livre (usa o resultado do ataque).", "Estilo de Duas Mãos", { powers: ["estilo-de-duas-maos"] }),
  c("Ataque Poderoso", "Em ataque corpo a corpo, pode sofrer –2 no ataque para +5 no dano.", "For 1", { attrs: { for: 1 } }),
  c("Ataque Preciso", "Com arma corpo a corpo numa mão e nada na outra: +2 na margem de ameaça e +1 no multiplicador de crítico.", "Estilo de Uma Arma", { powers: ["estilo-de-uma-arma"] }),
  c("Bloqueio com Escudo", "Ao sofrer dano com escudo, gasta 1 PM para RD igual ao bônus de Defesa do escudo contra esse dano.", "Estilo de Arma e Escudo", { powers: ["estilo-de-arma-e-escudo"] }),
  c("Carga de Cavalaria", "Em investida montada, +2d8 de dano e pode continuar se movendo em linha reta (limite: dobro do deslocamento).", "Ginete", { powers: ["ginete"] }),
  c("Combate Defensivo", "Ao agredir, pode ficar com –2 em ataques e +5 na Defesa até seu próximo turno.", "Int 1", { attrs: { int: 1 } }),
  c("Derrubar Aprimorado", "+2 em ataques para derrubar; ao derrubar, gasta 1 PM para um ataque extra contra a criatura.", "Combate Defensivo", { powers: ["combate-defensivo"] }),
  c("Desarmar Aprimorado", "+2 em ataques para desarmar; ao desarmar, gasta 1 PM para arremessar a arma para longe (1d8 direção, 1d6 quadrados).", "Combate Defensivo", { powers: ["combate-defensivo"] }),
  c("Disparo Preciso", "Ataques à distância contra oponentes em combate corpo a corpo não sofrem a penalidade de –5.", "Estilo de Disparo ou Estilo de Arremesso", { other: "Estilo de Disparo ou Estilo de Arremesso" }),
  c("Disparo Rápido", "Com arma de disparo recarregável como ação livre e ação completa para agredir, faz um ataque adicional (–2 em todos os ataques até seu próximo turno).", "Des 1, Estilo de Disparo", { attrs: { des: 1 }, powers: ["estilo-de-disparo"] }),
  c("Empunhadura Poderosa", "Usar arma de uma categoria de tamanho maior impõe só –2 no ataque (em vez de –5).", "For 3", { attrs: { for: 3 } }),
  c("Encouraçado", "Com armadura pesada, +2 na Defesa; +2 a mais por outro poder que exija Encouraçado.", "Proficiência com armaduras pesadas", { other: "Proficiência com armaduras pesadas" }),
  c("Esquiva", "+2 na Defesa e em Reflexos.", "Des 1", { attrs: { des: 1 } }),
  c("Estilo de Arma e Escudo", "Com escudo, o bônus de Defesa dele aumenta em +2.", "Treinado em Luta, proficiência com escudos", { skills: ["luta"], other: "Proficiência com escudos" }),
  c("Estilo de Arma Longa", "+2 em ataques com armas alongadas e ataca alvos adjacentes com elas.", "For 1, treinado em Luta", { attrs: { for: 1 }, skills: ["luta"] }),
  c("Estilo de Arremesso", "Saca armas de arremesso como ação livre e +2 no dano com elas (com Saque Rápido, +2 também no ataque).", "Treinado em Pontaria", { skills: ["pontaria"] }),
  c("Estilo de Disparo", "Com arma de disparo, soma Destreza no dano.", "Treinado em Pontaria", { skills: ["pontaria"] }),
  c("Estilo de Duas Armas", "Com duas armas (uma leve), ao agredir faz dois ataques com –2 em ataques até seu próximo turno (sem penalidade se tiver Ambidestria).", "Des 2, treinado em Luta", { attrs: { des: 2 }, skills: ["luta"] }),
  c("Estilo de Duas Mãos", "Com arma corpo a corpo empunhada com as duas mãos, +5 no dano (não vale para armas leves).", "For 2, treinado em Luta", { attrs: { for: 2 }, skills: ["luta"] }),
  c("Estilo de Uma Arma", "Com arma corpo a corpo numa mão e nada na outra: +2 na Defesa e nos ataques com ela (exceto desarmados).", "Treinado em Luta", { skills: ["luta"] }),
  c("Estilo Desarmado", "Ataques desarmados causam 1d6 e podem ser letais ou não letais sem penalidade.", "Treinado em Luta", { skills: ["luta"] }),
  c("Fanático", "O deslocamento não é reduzido por armadura pesada.", "12º nível de personagem, Encouraçado", { level: 12, powers: ["encouracado"] }),
  c("Finta Aprimorada", "+2 em Enganação para fintar e finta como ação de movimento.", "Treinado em Enganação", { skills: ["enganacao"] }),
  c("Foco em Arma", "Escolha uma arma: +2 em ataques com ela. Repetível para armas diferentes.", "Proficiência com a arma", { other: "Proficiência com a arma" }),
  c("Ginete", "Passa automático em Cavalgar para não cair ao sofrer dano e não sofre penalidade para atacar à distância ou lançar magias montado.", "Treinado em Cavalgar", { skills: ["cavalgar"] }),
  c("Inexpugnável", "Com armadura pesada, +2 em todos os testes de resistência.", "Encouraçado, 6º nível de personagem", { level: 6, powers: ["encouracado"] }),
  c("Mira Apurada", "Ao usar a ação mirar, +2 em ataques e na margem de ameaça à distância até o fim do turno.", "Sab 1, Disparo Preciso", { attrs: { sab: 1 }, powers: ["disparo-preciso"] }),
  c("Piqueiro", "Uma vez por rodada, com arma alongada, gasta 1 PM para atacar inimigo que entre voluntariamente no alcance (dois dados extras se ele investiu).", "Estilo de Arma Longa", { powers: ["estilo-de-arma-longa"] }),
  c("Presença Aterradora", "Ação padrão + 1 PM: assusta criaturas escolhidas em alcance curto (regra de assustar de Intimidação).", "Treinado em Intimidação", { skills: ["intimidacao"] }),
  c("Proficiência", "Escolha armas marciais, armas de fogo, armaduras pesadas ou escudos (armas exóticas, se já proficiente em marciais). Repetível para outras proficiências."),
  c("Quebrar Aprimorado", "+2 em ataques para quebrar; ao zerar os PV de uma arma, gasta 1 PM para ataque extra contra o usuário.", "Ataque Poderoso", { powers: ["ataque-poderoso"] }),
  c("Reflexos de Combate", "Ação de movimento extra no seu primeiro turno de cada combate.", "Des 1", { attrs: { des: 1 } }),
  c("Saque Rápido", "+2 em Iniciativa; saca e guarda itens como ação livre; recarregar armas de disparo custa uma categoria de ação a menos.", "Treinado em Iniciativa", { skills: ["iniciativa"] }),
  c("Trespassar", "Ao zerar PV do alvo com ataque corpo a corpo, gasta 1 PM para atacar outra criatura ao alcance.", "Ataque Poderoso", { powers: ["ataque-poderoso"] }),
  c("Vitalidade", "+1 PV por nível de personagem e +2 em Fortitude.", "Con 1", { attrs: { con: 1 } }),
];
