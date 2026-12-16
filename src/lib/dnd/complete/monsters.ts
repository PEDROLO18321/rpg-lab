// Monstros da edição completa (dnd5) que não estão no SRD. Números conferidos por script;
// ataques e habilidades em texto próprio e resumido.
import type { Monster } from "../monsters";

export const EXTRA_MONSTERS: Monster[] = [
  {
    id: "aarakocra", name: "Aarakocra", type: "Humanoide", size: "Médio", alignment: "Neutro e bom",
    ac: 12, hp: 13, cr: "1/4", xp: 50, speed: "6 m, voo 15 m",
    str: 10, dex: 14, con: 10, int: 11, wis: 12, cha: 11,
    skills: "Percepção +5",
    senses: "Percepção passiva 15", languages: "Auran",
    traits: [
      { name: "Mergulho", description: "Voando, se descer pelo menos 9 m em linha reta e acertar corpo a corpo, causa 3 (1d6) de dano a mais." },
    ],
    actions: [
      { name: "Garra", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d4 + 2) cortante." },
      { name: "Azagaia", description: "À distância: +4 para acertar, alcance 1,5 m, um alvo. Dano: 5 (1d6 + 2) perfurante." },
    ],
  },
  {
    id: "bugbear-chefe", name: "Bugbear – Chefe", type: "Humanoide", size: "Médio", alignment: "Caótico e mau",
    ac: 17, hp: 65, cr: "3", xp: 700, speed: "9 m",
    str: 17, dex: 14, con: 14, int: 11, wis: 12, cha: 11,
    skills: "Furtividade +6, Intimidação +2, Sobrevivência +3",
    senses: "Visão no escuro 18 m, Percepção passiva 11", languages: "Comum, Goblin",
    traits: [
      { name: "Coração Valente", description: "Vantagem em testes de resistência contra ficar amedrontado, enfeitiçado, atordoado, paralisado ou envenenado." },
      { name: "Ataque Surpresa", description: "Se surpreender uma criatura e acertá-la na primeira rodada, causa 7 (2d6) de dano a mais." },
    ],
    actions: [
      { name: "Maça Estrela", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 12 (2d8 + 3) perfurante." },
      { name: "Azagaia", description: "Corpo a corpo ou à distância: +5 para acertar, alcance 1,5 m ou 9/36 m, um alvo. Dano: 10 (2d6 + 3) perfurante." },
    ],
  },
  {
    id: "bullywug", name: "Bullywug", type: "Humanoide", size: "Médio", alignment: "Neutro e mau",
    ac: 15, hp: 11, cr: "1/4", xp: 50, speed: "6 m, natação 12 m",
    str: 12, dex: 12, con: 13, int: 7, wis: 10, cha: 7,
    skills: "Furtividade +3",
    senses: "Percepção passiva 10", languages: "Bullywug",
    traits: [
      { name: "Anfíbio", description: "Respira ar e água." },
      { name: "Salto Parado", description: "Salta 6 m de distância e 3 m de altura, com ou sem impulso." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 3 (1d4 + 1) contundente." },
      { name: "Lança", description: "Corpo a corpo ou à distância: +3 para acertar, alcance 1,5 m ou 6/18 m, um alvo. Dano: 4 (1d6 + 1) perfurante." },
    ],
  },
  {
    id: "drow-sacerdotisa", name: "Drow – Sacerdotisa", type: "Humanoide", size: "Médio", alignment: "Neutro e mau",
    ac: 16, hp: 71, cr: "8", xp: 3900, speed: "9 m",
    str: 10, dex: 14, con: 12, int: 13, wis: 17, cha: 18,
    savingThrows: "Con +4, Sab +6, Car +7", skills: "Furtividade +5, Intuição +6, Percepção +6, Religião +4",
    senses: "Visão no escuro 36 m, Percepção passiva 16", languages: "Élfico, Subcomum",
    traits: [
      { name: "Conjuração", description: "Conjuradora de 10º nível, com Sabedoria (CD 14, +6 para acertar): prepara magias de clérigo até o 5º nível." },
      { name: "Sensibilidade à Luz Solar", description: "Desvantagem em ataques e em Percepção pela visão sob luz do sol." },
    ],
    actions: [
      { name: "Açoite", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 5 (1d6 + 2) perfurante mais 17 (5d6) veneno." },
    ],
  },
  {
    id: "githyanki-guerreiro", name: "Githyanki – Guerreiro", type: "Humanoide", size: "Médio", alignment: "Leal e mau",
    ac: 17, hp: 49, cr: "3", xp: 700, speed: "9 m",
    str: 15, dex: 14, con: 12, int: 13, wis: 13, cha: 10,
    savingThrows: "Con +3, Int +3, Sab +3",
    senses: "Percepção passiva 11", languages: "Gith",
    actions: [
      { name: "Espada Grande Prateada", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 9 (2d6 + 2) cortante mais 7 (2d6) psíquico." },
    ],
  },
  {
    id: "githzerai-monge", name: "Githzerai – Monge", type: "Humanoide", size: "Médio", alignment: "Leal e neutro",
    ac: 14, hp: 38, cr: "2", xp: 450, speed: "9 m",
    str: 12, dex: 15, con: 12, int: 13, wis: 14, cha: 10,
    savingThrows: "For +3, Des +4, Int +3, Sab +4", skills: "Intuição +4, Percepção +4",
    senses: "Percepção passiva 14", languages: "Gith",
    traits: [
      { name: "Defesa Psíquica", description: "Sem armadura nem escudo, soma o mod. de Sabedoria à CA." },
    ],
    actions: [
      { name: "Golpe Desarmado", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 6 (1d8 + 2) contundente mais 9 (2d8) psíquico." },
    ],
  },
  {
    id: "rei-goblin", name: "Goblin – Rei", type: "Humanoide", size: "Pequeno", alignment: "Neutro e mau",
    ac: 17, hp: 21, cr: "1", xp: 200, speed: "9 m",
    str: 10, dex: 14, con: 10, int: 10, wis: 8, cha: 10,
    skills: "Furtividade +6",
    senses: "Visão no escuro 18 m, Percepção passiva 9", languages: "Comum, Goblin",
    actions: [
      { name: "Cimitarra", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 5 (1d6 + 2) cortante." },
      { name: "Azagaia", description: "Corpo a corpo ou à distância: +4 para acertar, alcance 1,5 m ou 9/36 m, um alvo. Dano: 5 (1d6 + 2) perfurante." },
    ],
  },
  {
    id: "hobgoblin-capitao", name: "Hobgoblin – Capitão", type: "Humanoide", size: "Médio", alignment: "Leal e mau",
    ac: 17, hp: 39, cr: "3", xp: 700, speed: "9 m",
    str: 15, dex: 14, con: 14, int: 12, wis: 10, cha: 13,
    senses: "Visão no escuro 18 m, Percepção passiva 10", languages: "Comum, Goblin",
    actions: [
      { name: "Espada Grande", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 9 (2d6 + 2) cortante." },
      { name: "Azagaia", description: "Corpo a corpo ou à distância: +4 para acertar, alcance 1,5 m ou 9/36 m, um alvo. Dano: 5 (1d6 + 2) perfurante." },
    ],
  },
  {
    id: "kenku", name: "Kenku", type: "Humanoide", size: "Médio", alignment: "Caótico e neutro",
    ac: 13, hp: 13, cr: "1/4", xp: 50, speed: "9 m",
    str: 10, dex: 16, con: 10, int: 11, wis: 10, cha: 10,
    skills: "Enganação +4, Furtividade +5, Percepção +2",
    senses: "Percepção passiva 12", languages: "Compreendem Auran e Comum, mas falam apenas através do uso do traço Imitar",
    traits: [
      { name: "Emboscada", description: "Vantagem em ataques contra quem surpreendeu." },
      { name: "Imitar", description: "Repete sons e vozes que ouviu. Intuição CD 14 percebe o truque." },
    ],
    actions: [
      { name: "Espada Curta", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 6 (1d6 + 3) perfurante." },
      { name: "Arco Curto", description: "À distância: +5 para acertar, alcance 24/96 m, um alvo. Dano: 6 (1d6 + 3) perfurante." },
    ],
  },
  {
    id: "kuo-toa", name: "Kuo-toa", type: "Humanoide", size: "Médio", alignment: "Neutro e mau",
    ac: 13, hp: 18, cr: "1/4", xp: 50, speed: "9 m, natação 9 m",
    str: 13, dex: 10, con: 11, int: 11, wis: 10, cha: 8,
    skills: "Percepção +4",
    senses: "Visão no escuro 36 m, Percepção passiva 14", languages: "Subcomum",
    traits: [
      { name: "Escudo Pegajoso", description: "Com a reação, quando erram um ataque corpo a corpo contra ele, tenta prender a arma no escudo: teste de resistência de Força CD 11 evita." },
      { name: "Percepção de Outro Mundo", description: "Percebe invisíveis e etéreos a até 9 m, se estiverem em movimento." },
    ],
    actions: [
      { name: "Lança", description: "Corpo a corpo ou à distância: +3 para acertar, alcance 1,5 m ou 6/18 m, um alvo. Dano: 4 (1d6 + 1) perfurante." },
      { name: "Mordida", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 3 (1d4 + 1) perfurante." },
    ],
  },
  {
    id: "orc-olho-gruumsh", name: "Orc – Olho de Gruumsh", type: "Humanoide", size: "Médio", alignment: "Caótico e mau",
    ac: 16, hp: 45, cr: "2", xp: 450, speed: "9 m",
    str: 16, dex: 12, con: 16, int: 9, wis: 13, cha: 12,
    skills: "Intimidação +3, Religião +1",
    senses: "Visão no escuro 18 m, Percepção passiva 11", languages: "Comum, Orc",
    actions: [
      { name: "Lança", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 11 (1d6 + 3 mais 1d8) perfurante." },
    ],
  },
  {
    id: "orc-chefe-guerra", name: "Orc – Chefe de Guerra", type: "Humanoide", size: "Médio", alignment: "Caótico e mau",
    ac: 16, hp: 93, cr: "4", xp: 1100, speed: "9 m",
    str: 18, dex: 12, con: 18, int: 11, wis: 11, cha: 16,
    savingThrows: "For +6, Con +6, Sab +2", skills: "Intimidação +5",
    senses: "Visão no escuro 18 m, Percepção passiva 10", languages: "Comum, Orc",
    traits: [
      { name: "Fúria de Batalha", description: "Seus acertos com arma causam 4 (1d8) de dano a mais, já contados nos ataques." },
    ],
    actions: [
      { name: "Machado Grande", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 14 (1d12 + 4 mais 1d8) cortante." },
      { name: "Lança", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 12 (1d6 + 4 mais 1d8) perfurante." },
    ],
  },
  {
    id: "quaggoth", name: "Quaggoth", type: "Humanoide", size: "Médio", alignment: "Caótico e neutro",
    ac: 13, hp: 45, cr: "2", xp: 450, speed: "9 m, escalar 9 m",
    str: 17, dex: 12, con: 16, int: 6, wis: 12, cha: 7,
    skills: "Atletismo +5",
    damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Visão no escuro 36 m, Percepção passiva 10", languages: "Subcomum",
    traits: [
      { name: "Fúria Ferida", description: "Com 10 PV ou menos, tem vantagem em ataques e causa 7 (2d6) de dano a mais." },
    ],
    actions: [
      { name: "Garras", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 6 (1d6 + 3) cortante." },
    ],
  },
  {
    id: "thri-kreen", name: "Thri-kreen", type: "Humanoide", size: "Médio", alignment: "Caótico e neutro",
    ac: 15, hp: 33, cr: "1", xp: 200, speed: "12 m",
    str: 12, dex: 15, con: 13, int: 8, wis: 12, cha: 7,
    skills: "Furtividade +4, Percepção +3, Sobrevivência +3",
    senses: "Visão no escuro 18 m, Percepção passiva 13", languages: "Thri-kreen",
    traits: [
      { name: "Salto Parado", description: "Salta 9 m de distância e 4,5 m de altura, sem impulso." },
      { name: "Mordida Venenosa", description: "Quem for mordido faz teste de resistência de Constituição CD 11 ou fica envenenado por 1 minuto; falhar por 5 ou mais também paralisa." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d6 + 1) perfurante." },
      { name: "Garras", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 6 (2d4 + 1) cortante." },
    ],
  },
  {
    id: "troglodita", name: "Troglodita", type: "Humanoide", size: "Médio", alignment: "Caótico e mau",
    ac: 11, hp: 13, cr: "1/4", xp: 50, speed: "9 m",
    str: 14, dex: 10, con: 14, int: 6, wis: 10, cha: 6,
    skills: "Furtividade +2",
    senses: "Visão no escuro 18 m, Percepção passiva 10", languages: "Troglodita",
    traits: [
      { name: "Fedor", description: "Quem começar o turno a até 1,5 m faz teste de resistência de Constituição CD 12 ou fica envenenado até o próximo turno." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d4 + 2) perfurante." },
      { name: "Garra", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d4 + 2) cortante." },
    ],
  },
  {
    id: "yuan-ti-sangue-puro", name: "Yuan-ti – Sangue Puro", type: "Humanoide", size: "Médio", alignment: "Neutro e mau",
    ac: 11, hp: 40, cr: "1", xp: 200, speed: "9 m",
    str: 11, dex: 12, con: 11, int: 13, wis: 12, cha: 14,
    skills: "Enganação +6, Furtividade +3, Percepção +3",
    damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Visão no escuro 18 m, Percepção passiva 13", languages: "Abissal, Comum, Dracônico",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
    ],
    actions: [
      { name: "Cimitarra", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d6 + 1) cortante." },
      { name: "Arco Curto", description: "À distância: +3 para acertar, alcance 24/96 m, um alvo. Dano: 4 (1d6 + 1) perfurante mais 7 (2d6) veneno." },
    ],
  },
  {
    id: "yuan-ti-malison", name: "Yuan-ti – Malison", type: "Monstruosidade", size: "Médio", alignment: "Neutro e mau",
    ac: 12, hp: 66, cr: "3", xp: 700, speed: "9 m",
    str: 16, dex: 14, con: 13, int: 14, wis: 12, cha: 16,
    skills: "Enganação +5, Furtividade +4",
    damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Visão no escuro 18 m, Percepção passiva 11", languages: "Abissal, Comum, Dracônico",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 5 (1d4 + 3) perfurante mais 7 (2d6) veneno." },
      { name: "Cimitarra (Forma de Yuan-ti)", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 6 (1d6 + 3) cortante." },
      { name: "Arco Longo (Forma de Yuan-ti)", description: "À distância: +4 para acertar, alcance 45/180 m, um alvo. Dano: 6 (1d8 + 2) perfurante mais 7 (2d6) veneno." },
      { name: "Constrição", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 10 (2d6 + 3) contundente." },
    ],
  },
  {
    id: "yuan-ti-abomination", name: "Yuan-ti – Abominação", type: "Monstruosidade", size: "Grande", alignment: "Neutro e mau",
    ac: 15, hp: 127, cr: "7", xp: 2900, speed: "12 m",
    str: 19, dex: 16, con: 17, int: 17, wis: 15, cha: 18,
    skills: "Furtividade +6, Percepção +5",
    damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Visão no escuro 18 m, Percepção passiva 15", languages: "Abissal, Comum, Dracônico",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 7 (1d6 + 4) perfurante mais 10 (3d6) veneno." },
      { name: "Constrição", description: "Corpo a corpo: +7 para acertar, alcance 3 m, um alvo. Dano: 11 (2d6 + 4) contundente." },
      { name: "Cimitarra (Forma de Abominação)", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 11 (2d6 + 4) cortante." },
      { name: "Arco Longo (Forma de Abominação)", description: "À distância: +6 para acertar, alcance 45/180 m, um alvo. Dano: 12 (2d8 + 3) perfurante mais 10 (3d6) veneno." },
    ],
  },
  {
    id: "homem-chacal", name: "Homem Chacal", type: "Humanoide", size: "Médio", alignment: "Caótico e mau",
    ac: 12, hp: 18, cr: "1/2", xp: 100, speed: "12 m",
    str: 11, dex: 15, con: 11, int: 13, wis: 11, cha: 10,
    skills: "Enganação +4, Furtividade +4, Percepção +2",
    damageImmunities: "Contundente, cortante e perfurante de armas não-mágicas que não sejam de prata",
    senses: "Percepção passiva 12", languages: "Comum (não pode falar em forma de chacal)",
    traits: [
      { name: "Olhar Sonolento", description: "Com uma ação, uma criatura a até 9 m faz teste de resistência de Sabedoria CD 10 ou dorme por 10 minutos, até sofrer dano ou ser sacudida." },
    ],
    actions: [
      { name: "Mordida (formas de Chacal e Híbrida)", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d4 + 2) perfurante." },
      { name: "Cimitarra (formas de Humana e Híbrida)", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 5 (1d6 + 2) cortante." },
    ],
  },
  {
    id: "banshee", name: "Banshee", type: "Morto-vivo", size: "Médio", alignment: "Caótico e mau",
    ac: 12, hp: 58, cr: "4", xp: 1100, speed: "0 m, voo 12 m (planar)",
    str: 1, dex: 14, con: 10, int: 12, wis: 11, cha: 17,
    savingThrows: "Sab +2, Car +4",
    damageResistances: "Ácido, elétrico, fogo, frio, trovejante; contundente, perfurante e cortante de armas não-mágicas", conditionImmunities: "Agarrado, caído, enfeitiçado, envenenado, exausto, impedido, inconsciente, paralisado, petrificado",
    senses: "Visão no escuro 18 m, Percepção passiva 10", languages: "Comum, Élfico",
    traits: [
      { name: "Detectar Vida", description: "Sente criaturas vivas a até 8 km, mas não o lugar exato." },
      { name: "Movimento Incorpóreo", description: "Atravessa criaturas e objetos como terreno difícil; sofre 5 (1d10) de energia se parar dentro de um." },
    ],
    actions: [
      { name: "Toque Corruptor", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 12 (3d6 + 2) necrótico." },
      { name: "Lamento (1/dia)", description: "Fora da luz do sol, quem ouvir a até 9 m faz teste de resistência de Constituição CD 13: cai a 0 PV se falhar, ou sofre 10 (3d6) psíquico." },
      { name: "Rosto do Horror", description: "Quem a vir a até 18 m faz teste de resistência de Sabedoria CD 13 ou fica amedrontado por 1 minuto." },
    ],
  },
  {
    id: "cavaleiro-morte", name: "Cavaleiro da Morte", type: "Morto-vivo", size: "Médio", alignment: "Caótico e mau",
    ac: 20, hp: 180, cr: "17", xp: 18000, speed: "9 m",
    str: 20, dex: 11, con: 20, int: 12, wis: 16, cha: 18,
    savingThrows: "Des +6, Sab +9, Car +10",
    damageImmunities: "Necrótico, veneno", conditionImmunities: "Enfeitiçado, envenenado, exausto",
    senses: "Visão no escuro 36 m, Percepção passiva 13", languages: "Abissal, Comum",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Conjuração", description: "Conjurador de 19º nível, com Carisma (CD 18, +10 para acertar): prepara magias de paladino." },
      { name: "Orbe do Fogo Infernal (1/dia)", description: "Explosão de 6 m de raio a até 36 m: teste de resistência de Destreza CD 18, 35 (10d6) de fogo mais 35 (10d6) necrótico, ou metade." },
    ],
    actions: [
      { name: "Espada Longa", description: "Corpo a corpo: +11 para acertar, alcance 1,5 m, um alvo. Dano: 9 (1d8 + 5) cortante." },
    ],
  },
  {
    id: "caveira-flamejante", name: "Caveira Flamejante", type: "Morto-vivo", size: "Miúdo", alignment: "Neutro e mau",
    ac: 13, hp: 40, cr: "4", xp: 1100, speed: "0 m, voo 12 m",
    str: 1, dex: 17, con: 14, int: 16, wis: 10, cha: 11,
    skills: "Arcanismo +5, Percepção +2",
    damageResistances: "Elétrico, necrótico, perfurante", damageImmunities: "Fogo, frio, veneno", conditionImmunities: "Amedrontado, enfeitiçado, envenenado, exausto",
    senses: "Visão no escuro 18 m, Percepção passiva 12", languages: "Comum",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Renascer", description: "Destruída, volta inteira em 1 hora, a menos que joguem água benta nos restos ou usem dissipar magia ou remover maldição." },
    ],
    actions: [
      { name: "Raio de Fogo", description: "À distância: +5 para acertar, alcance 9 m, um alvo. Dano: 10 (3d6) fogo." },
    ],
  },
  {
    id: "demilich", name: "Demilich", type: "Morto-vivo", size: "Miúdo", alignment: "Neutro e mau",
    ac: 20, hp: 80, cr: "18", xp: 20000, speed: "0 m, voo 9 m (planar)",
    str: 1, dex: 20, con: 10, int: 20, wis: 17, cha: 20,
    savingThrows: "Con +6, Int +11, Sab +9, Car +11",
    damageResistances: "Contundente, cortante e perfurante de armas mágicas", damageImmunities: "Necrótico, psíquico, veneno; contundente, cortante e perfurante de armas não-mágicas", conditionImmunities: "Amedrontado, atordoado, caído, enfeitiçado, envenenado, exausto, paralisado, petrificado",
    senses: "Visão verdadeira 36 m, Percepção passiva 13", languages: "–",
    traits: [
      { name: "Evitação", description: "Quando sofreria metade do dano por passar num teste de resistência, não sofre nada; se falhar, sofre metade." },
      { name: "Resistência Lendária (3/dia)", description: "Quando falha num teste de resistência, pode escolher passar." },
    ],
    actions: [
      { name: "Uivo (Recarga 5–6)", description: "Quem ouvir a até 9 m faz teste de resistência de Constituição CD 15: cai a 0 PV se falhar, ou fica amedrontado até o próximo turno." },
      { name: "Drenar Vida", description: "Até três criaturas a até 3 m fazem teste de resistência de Constituição CD 19 ou sofrem 21 (6d6) necrótico, e ele recupera o total." },
    ],
  },
  {
    id: "dracolich", name: "Dracolich Adulto", type: "Morto-vivo", size: "Enorme", alignment: "Caótico e mau",
    ac: 19, hp: 225, cr: "17", xp: 18000, speed: "12 m, escavar 9 m, voo 24 m",
    str: 25, dex: 10, con: 23, int: 16, wis: 15, cha: 19,
    savingThrows: "Des +5, Con +11, Sab +7, Car +9", skills: "Furtividade +5, Percepção +12",
    damageResistances: "Necrótico", damageImmunities: "Elétrico, veneno", conditionImmunities: "Amedrontado, enfeitiçado, envenenado, paralisado",
    senses: "Percepção às cegas 18 m, visão no escuro 36 m, Percepção passiva 22", languages: "Comum, Dracônico",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Sopro Elétrico (Recarga 5–6)", description: "Linha de 27 m por 1,5 m: teste de resistência de Destreza CD 20, 66 (12d10) elétrico ou metade." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +12 para acertar, alcance 3 m, um alvo. Dano: 18 (2d10 + 7) perfurante mais 5 (1d10) elétrico." },
      { name: "Garra", description: "Corpo a corpo: +12 para acertar, alcance 1,5 m, um alvo. Dano: 14 (2d6 + 7) cortante." },
    ],
  },
  {
    id: "garra-rastejante", name: "Garra Rastejante", type: "Morto-vivo", size: "Miúdo", alignment: "Neutro e mau",
    ac: 12, hp: 2, cr: "0", xp: 10, speed: "6 m, escalar 6 m",
    str: 13, dex: 14, con: 11, int: 5, wis: 10, cha: 4,
    damageImmunities: "Veneno", conditionImmunities: "Enfeitiçado, envenenado, exausto",
    senses: "Percepção às cegas 9 m (cego além desse raio), Percepção passiva 10", languages: "Compreende Comum, mas não pode falar",
    traits: [
      { name: "Imunidade a Expulsão", description: "Não pode ser expulsa por efeitos que afastam mortos-vivos." },
    ],
    actions: [
      { name: "Garra", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 3 (1d4 + 1) contundente." },
    ],
  },
  {
    id: "ressurgido", name: "Ressurgido", type: "Morto-vivo", size: "Médio", alignment: "Neutro",
    ac: 13, hp: 136, cr: "5", xp: 1800, speed: "9 m",
    str: 18, dex: 14, con: 18, int: 13, wis: 16, cha: 18,
    savingThrows: "For +7, Con +7, Sab +6, Car +7",
    damageResistances: "Necrótico, psíquico", damageImmunities: "Veneno", conditionImmunities: "Amedrontado, atordoado, enfeitiçado, envenenado, exausto, paralisado",
    senses: "Visão no escuro 18 m, Percepção passiva 13", languages: "Os idiomas que conhecia em vida",
    traits: [
      { name: "Regeneração", description: "Recupera 10 PV no início do turno, menos se sofreu dano de fogo ou radiante." },
      { name: "Alvo da Vingança", description: "Sabe sempre a direção e a distância de quem persegue, e causa 14 (4d6) de dano a mais nele." },
      { name: "Voltar", description: "Destruído, a alma acha outro corpo em 24 horas, até um ano depois da morte ou até completar a vingança." },
    ],
    actions: [
      { name: "Punho", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 11 (2d6 + 4) contundente." },
    ],
  },
  {
    id: "dragao-fada-latao", name: "Dragão-Fada (jovem)", type: "Dragão", size: "Miúdo", alignment: "Caótico e bom",
    ac: 15, hp: 14, cr: "1", xp: 200, speed: "3 m, voo 18 m",
    str: 3, dex: 20, con: 13, int: 14, wis: 12, cha: 16,
    skills: "Arcanismo +4, Furtividade +7, Percepção +3",
    senses: "Visão no escuro 18 m, Percepção passiva 13", languages: "Dracônico, Silvestre",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Invisibilidade", description: "Fica invisível à vontade, até atacar ou conjurar." },
      { name: "Sopro da Euforia (Recarga 5–6)", description: "Uma criatura a até 1,5 m faz teste de resistência de Sabedoria CD 11 ou, por 1 minuto, não usa reações e age ao acaso." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 1 perfurante." },
    ],
  },
  {
    id: "dragao-sombras", name: "Dragão das Sombras", type: "Dragão", size: "Grande", alignment: "Caótico e mau",
    ac: 18, hp: 178, cr: "13", xp: 10000, speed: "12 m, escalar 12 m, voo 24 m",
    str: 23, dex: 10, con: 21, int: 14, wis: 11, cha: 19,
    savingThrows: "Des +4, Con +9, Sab +4, Car +8", skills: "Furtividade +8, Percepção +8",
    damageResistances: "Necrótico", damageImmunities: "Fogo",
    senses: "Percepção às cegas 9 m, visão no escuro 36 m, Percepção passiva 13", languages: "Comum, Dracônico",
    traits: [
      { name: "Furtividade nas Sombras", description: "Em penumbra ou escuridão, esconde-se com ação bônus e tem resistência a todo dano, menos energia, psíquico e radiante." },
      { name: "Sopro de Sombra (Recarga 5–6)", description: "Cone de 9 m: teste de resistência de Destreza CD 18, 56 (16d6) necrótico ou metade. Humanoide reduzido a 0 PV morre e vira uma sombra." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +10 para acertar, alcance 3 m, um alvo. Dano: 17 (2d10 + 6) perfurante mais 3 (1d6) necrótico." },
      { name: "Garra", description: "Corpo a corpo: +10 para acertar, alcance 1,5 m, um alvo. Dano: 13 (2d6 + 6) cortante." },
    ],
  },
  {
    id: "ciclope", name: "Ciclope", type: "Gigante", size: "Enorme", alignment: "Caótico e neutro",
    ac: 14, hp: 138, cr: "6", xp: 2300, speed: "9 m",
    str: 22, dex: 11, con: 20, int: 8, wis: 6, cha: 10,
    senses: "Percepção passiva 8", languages: "Gigante",
    traits: [
      { name: "Visão de um Olho Só", description: "Desvantagem para atacar alvos a mais de 9 m." },
    ],
    actions: [
      { name: "Clava Grande", description: "Corpo a corpo: +9 para acertar, alcance 3 m, um alvo. Dano: 19 (3d8 + 6) contundente." },
      { name: "Rocha", description: "À distância: +9 para acertar, alcance 9/36 m, um alvo. Dano: 28 (4d10 + 6) contundente." },
    ],
  },
  {
    id: "fomori", name: "Fomori", type: "Gigante", size: "Grande", alignment: "Caótico e mau",
    ac: 14, hp: 149, cr: "8", xp: 3900, speed: "9 m",
    str: 23, dex: 10, con: 20, int: 9, wis: 14, cha: 6,
    skills: "Furtividade +3, Percepção +8",
    senses: "Visão no escuro 18 m, Percepção passiva 18", languages: "Gigante, Subcomum",
    traits: [
      { name: "Mau-olhado", description: "Com uma ação, uma criatura a até 18 m faz teste de resistência de Carisma CD 14: 27 (6d8) psíquico ou metade." },
    ],
    actions: [
      { name: "Clava Grande", description: "Corpo a corpo: +9 para acertar, alcance 4,5 m, um alvo. Dano: 19 (3d8 + 6) contundente." },
    ],
  },
  {
    id: "galeb-duhr", name: "Galeb Duhr", type: "Elemental", size: "Médio", alignment: "Neutro",
    ac: 16, hp: 85, cr: "6", xp: 2300, speed: "4,5 m (9 m rolando, 18 m rolando ladeira abaixo)",
    str: 20, dex: 14, con: 20, int: 11, wis: 12, cha: 11,
    damageResistances: "Contundente, perfurante e cortante de armas não-mágicas", damageImmunities: "Veneno", conditionImmunities: "Envenenado, exausto, paralisado, petrificado",
    senses: "Visão no escuro 18 m, sentido sísmico 18 m, Percepção passiva 11", languages: "Terran",
    traits: [
      { name: "Falsa Aparência", description: "Parado, parece um pedregulho." },
      { name: "Animar Pedras (1/dia)", description: "Anima até duas pedras a até 18 m, que lutam ao lado dele." },
    ],
    actions: [
      { name: "Pancada", description: "Corpo a corpo: +8 para acertar, alcance 1,5 m, um alvo. Dano: 12 (2d6 + 5) contundente." },
    ],
  },
  {
    id: "anomalia-agua", name: "Anomalia da Água", type: "Elemental", size: "Grande", alignment: "Neutro",
    ac: 13, hp: 58, cr: "3", xp: 700, speed: "0 m, natação 18 m",
    str: 17, dex: 16, con: 13, int: 11, wis: 10, cha: 10,
    damageResistances: "Fogo; contundente, perfurante e cortante de armas não-mágicas", damageImmunities: "Veneno", conditionImmunities: "Agarrado, caído, envenenado, exausto, impedido, inconsciente, paralisado",
    senses: "Percepção às cegas 9 m, Percepção passiva 10", languages: "Compreende Aquan, mas não pode falar",
    traits: [
      { name: "Invisível na Água", description: "Fica invisível enquanto estiver inteira dentro d'água." },
    ],
    actions: [
      { name: "Constrição", description: "Corpo a corpo: +5 para acertar, alcance 3 m, um alvo. Dano: 13 (3d6 + 3) contundente." },
    ],
  },
  {
    id: "dao", name: "Dao", type: "Elemental", size: "Grande", alignment: "Neutro e mau",
    ac: 18, hp: 187, cr: "11", xp: 7200, speed: "9 m, escavar 9 m, voo 9 m",
    str: 23, dex: 12, con: 24, int: 12, wis: 13, cha: 14,
    savingThrows: "Int +5, Sab +5, Car +6",
    conditionImmunities: "Petrificado",
    senses: "Visão no escuro 36 m, Percepção passiva 11", languages: "Terran",
    traits: [
      { name: "Deslizar na Terra", description: "Atravessa terra e pedra não trabalhadas sem mexer nelas." },
      { name: "Conjuração Inata", description: "Com Carisma (CD 14): entre outras, moldar pedra à vontade, muralha de pedra 3/dia." },
    ],
    actions: [
      { name: "Punho", description: "Corpo a corpo: +10 para acertar, alcance 1,5 m, um alvo. Dano: 15 (2d8 + 6) contundente." },
      { name: "Malho", description: "Corpo a corpo: +10 para acertar, alcance 1,5 m, um alvo. Dano: 20 (4d6 + 6) contundente." },
    ],
  },
  {
    id: "marid", name: "Marid", type: "Elemental", size: "Grande", alignment: "Caótico e neutro",
    ac: 17, hp: 229, cr: "11", xp: 7200, speed: "9 m, natação 27 m, voo 18 m",
    str: 22, dex: 12, con: 26, int: 18, wis: 17, cha: 18,
    savingThrows: "Des +5, Sab +7, Car +8",
    damageImmunities: "Ácido, elétrico, frio",
    senses: "Percepção às cegas 9 m, visão no escuro 36 m, Percepção passiva 13", languages: "Aquan",
    traits: [
      { name: "Anfíbio", description: "Respira ar e água." },
      { name: "Jato d'Água", description: "Linha de 18 m: teste de resistência de Destreza CD 16, 21 (6d6) contundente e cai empurrado 6 m, ou metade sem empurrão." },
    ],
    actions: [
      { name: "Tridente", description: "Corpo a corpo ou à distância: +10 para acertar, alcance 1,5 m ou 6/18 m, um alvo. Dano: 13 (2d6 + 6) perfurante." },
    ],
  },
  {
    id: "manes", name: "Manes", type: "Corruptor", size: "Pequeno", alignment: "Caótico e mau",
    ac: 9, hp: 9, cr: "1/8", xp: 25, speed: "6 m",
    str: 10, dex: 9, con: 13, int: 3, wis: 8, cha: 4,
    damageResistances: "Elétrico, fogo, frio", damageImmunities: "Veneno", conditionImmunities: "Amedrontado, enfeitiçado, envenenado",
    senses: "Visão no escuro 36 m, Percepção passiva 9", languages: "Compreende Abissal mas não pode falar",
    actions: [
      { name: "Garras", description: "Corpo a corpo: +2 para acertar, alcance 1,5 m, um alvo. Dano: 5 (2d4) cortante." },
    ],
  },
  {
    id: "barlgura", name: "Barlgura", type: "Corruptor", size: "Grande", alignment: "Caótico e mau",
    ac: 15, hp: 68, cr: "5", xp: 1800, speed: "9 m, escalar 9 m",
    str: 18, dex: 15, con: 16, int: 7, wis: 14, cha: 9,
    savingThrows: "Des +5, Con +6", skills: "Furtividade +5, Percepção +5",
    damageResistances: "Elétrico, fogo, frio", damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Percepção às cegas 9 m, visão no escuro 36 m, Percepção passiva 15", languages: "Abissal, telepatia 36 m",
    traits: [
      { name: "Ataque Descuidado", description: "No início do turno, ganha vantagem nos ataques corpo a corpo com Força; ataques contra ele também têm vantagem até o próximo turno." },
      { name: "Salto com Impulso", description: "Salta até 12 m." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 11 (2d6 + 4) perfurante." },
      { name: "Punho", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 9 (1d10 + 4) contundente." },
    ],
  },
  {
    id: "chasme", name: "Chasme", type: "Corruptor", size: "Grande", alignment: "Caótico e mau",
    ac: 15, hp: 84, cr: "6", xp: 2300, speed: "6 m, voo 18 m",
    str: 15, dex: 15, con: 12, int: 11, wis: 14, cha: 10,
    savingThrows: "Des +5, Sab +5", skills: "Percepção +5",
    damageResistances: "Elétrico, fogo, frio", damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Percepção às cegas 3 m, visão no escuro 36 m, Percepção passiva 15", languages: "Abissal, telepatia 36 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Zumbido", description: "Quem começar o turno a até 9 m e ouvir faz teste de resistência de Constituição CD 12 ou fica inconsciente por 10 minutos. Demônios são imunes." },
    ],
    actions: [
      { name: "Picada", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 16 (4d6 + 2) perfurante mais 24 (7d6) necrótico." },
    ],
  },
  {
    id: "goristro", name: "Goristro", type: "Corruptor", size: "Enorme", alignment: "Caótico e mau",
    ac: 19, hp: 310, cr: "17", xp: 18000, speed: "12 m",
    str: 25, dex: 11, con: 25, int: 6, wis: 13, cha: 14,
    savingThrows: "For +13, Des +6, Con +13, Sab +7",
    damageResistances: "Elétrico, fogo, frio; contundente, cortante e perfurante de armas não-mágicas", damageImmunities: "Veneno", conditionImmunities: "Envenenado",
    senses: "Visão no escuro 36 m, Percepção passiva 17", languages: "Abissal",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Investida", description: "Se andar 4,5 m em linha reta e acertar com os chifres, causa 38 (7d10) perfurante a mais e pode empurrar 6 m (Força CD 21)." },
      { name: "Monstro de Cerco", description: "Dano dobrado em objetos e construções." },
    ],
    actions: [
      { name: "Punho", description: "Corpo a corpo: +13 para acertar, alcance 3 m, um alvo. Dano: 20 (3d8 + 7) contundente." },
      { name: "Casco", description: "Corpo a corpo: +13 para acertar, alcance 1,5 m, um alvo. Dano: 23 (3d10 + 7) contundente." },
      { name: "Chifres", description: "Corpo a corpo: +13 para acertar, alcance 3 m, um alvo. Dano: 45 (7d10 + 7) perfurante." },
    ],
  },
  {
    id: "cambion", name: "Cambion", type: "Corruptor", size: "Médio", alignment: "Qualquer mau",
    ac: 19, hp: 82, cr: "5", xp: 1800, speed: "9 m, voo 18 m",
    str: 18, dex: 18, con: 16, int: 14, wis: 12, cha: 16,
    savingThrows: "For +7, Con +6, Int +5, Car +6", skills: "Enganação +6, Furtividade +7, Intimidação +6, Percepção +4",
    damageResistances: "Elétrico, fogo, frio, veneno; contundente, cortante e perfurante de armas não-mágicas",
    senses: "Visão no escuro 18 m, Percepção passiva 14", languages: "Abissal, Comum, Infernal",
    traits: [
      { name: "Bênção Infernal", description: "Soma o mod. de Carisma à CA." },
      { name: "Encanto Infernal", description: "Um humanoide a até 9 m faz teste de resistência de Sabedoria CD 14 ou fica enfeitiçado por 1 dia." },
    ],
    actions: [
      { name: "Lança", description: "Corpo a corpo ou à distância: +7 para acertar, alcance 1,5 m ou 6 m, um alvo. Dano: 7 (1d6 + 4) perfurante." },
      { name: "Raio de Fogo", description: "À distância: +7 para acertar, alcance 36 m, um alvo. Dano: 10 (3d6) fogo." },
    ],
  },
  {
    id: "mezzoloth", name: "Mezzoloth", type: "Corruptor", size: "Médio", alignment: "Neutro e mau",
    ac: 18, hp: 75, cr: "5", xp: 1800, speed: "12 m",
    str: 18, dex: 11, con: 16, int: 7, wis: 10, cha: 11,
    skills: "Percepção +3",
    damageResistances: "Elétrico, fogo, frio; contundente, cortante e perfurante de armas não-mágicas", damageImmunities: "Ácido, veneno", conditionImmunities: "Envenenado",
    senses: "Percepção às cegas 18 m, visão no escuro 18 m, Percepção passiva 13", languages: "Abissal, Infernal, telepatia 36 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Teletransporte", description: "Teletransporta-se até 18 m com uma ação." },
    ],
    actions: [
      { name: "Garras", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 9 (2d4 + 4) cortante." },
      { name: "Tridente", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 7 (1d6 + 4) perfurante." },
    ],
  },
  {
    id: "nycaloth", name: "Nycaloth", type: "Corruptor", size: "Grande", alignment: "Neutro e mau",
    ac: 18, hp: 123, cr: "9", xp: 5000, speed: "12 m, voo 18 m",
    str: 20, dex: 11, con: 19, int: 12, wis: 10, cha: 15,
    skills: "Furtividade +4, Intimidação +6, Percepção +4",
    damageResistances: "Elétrico, fogo, frio; contundente, cortante e perfurante de armas não-mágicas", damageImmunities: "Ácido, veneno", conditionImmunities: "Envenenado",
    senses: "Percepção às cegas 18 m, visão no escuro 18 m, Percepção passiva 14", languages: "Abissal, Infernal, telepatia 36 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Teletransporte", description: "Teletransporta-se até 18 m com uma ação." },
    ],
    actions: [
      { name: "Garras", description: "Corpo a corpo: +9 para acertar, alcance 1,5 m, um alvo. Dano: 12 (2d6 + 5) cortante." },
      { name: "Machado Grande", description: "Corpo a corpo: +9 para acertar, alcance 1,5 m, um alvo. Dano: 18 (2d12 + 5) cortante." },
    ],
  },
  {
    id: "arcanaloth", name: "Arcanaloth", type: "Corruptor", size: "Médio", alignment: "Neutro e mau",
    ac: 17, hp: 104, cr: "12", xp: 8400, speed: "9 m, voo 9 m",
    str: 17, dex: 12, con: 14, int: 20, wis: 16, cha: 17,
    savingThrows: "Des +5, Int +9, Sab +7, Car +7", skills: "Arcanismo +13, Enganação +9, Intuição +9, Percepção +7",
    damageResistances: "Elétrico, fogo, frio; contundente, cortante e perfurante de armas não-mágicas", damageImmunities: "Ácido, veneno", conditionImmunities: "Enfeitiçado, envenenado",
    senses: "Visão verdadeira 36 m, Percepção passiva 17", languages: "Todos, telepatia 36 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Conjuração", description: "Conjurador de 16º nível, com Inteligência (CD 17, +9 para acertar): prepara magias de mago até o 8º nível." },
    ],
    actions: [
      { name: "Garras", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 8 (2d4 + 3) cortante." },
    ],
  },
  {
    id: "ultroloth", name: "Ultroloth", type: "Corruptor", size: "Médio", alignment: "Neutro e mau",
    ac: 19, hp: 153, cr: "13", xp: 10000, speed: "9 m, voo 18 m",
    str: 16, dex: 16, con: 18, int: 18, wis: 15, cha: 19,
    skills: "Furtividade +8, Intimidação +9, Percepção +7",
    damageResistances: "Elétrico, fogo, frio; contundente, cortante e perfurante de armas não-mágicas", damageImmunities: "Ácido, veneno", conditionImmunities: "Amedrontado, enfeitiçado, envenenado",
    senses: "Visão verdadeira 36 m, Percepção passiva 17", languages: "Abissal, Infernal, telepatia 36 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Olhar Hipnótico", description: "Uma criatura a até 9 m faz teste de resistência de Sabedoria CD 17 ou fica enfeitiçada e atordoada por 1 minuto." },
    ],
    actions: [
      { name: "Espada Longa", description: "Corpo a corpo: +8 para acertar, alcance 1,5 m, um alvo. Dano: 7 (1d8 + 3) cortante." },
    ],
  },
  {
    id: "abocanhador", name: "Abocanhador Matraqueante", type: "Aberração", size: "Médio", alignment: "Neutro",
    ac: 9, hp: 67, cr: "2", xp: 450, speed: "3 m, natação 3 m",
    str: 10, dex: 8, con: 16, int: 3, wis: 10, cha: 6,
    conditionImmunities: "Caído",
    senses: "Visão no escuro 18 m, Percepção passiva 10", languages: "–",
    traits: [
      { name: "Falatório", description: "Quem começar o turno a até 6 m e ouvir faz teste de resistência de Sabedoria CD 10 ou age ao acaso naquele turno." },
      { name: "Chão Instável", description: "O chão a até 3 m vira terreno difícil." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +2 para acertar, alcance 1,5 m, um alvo. Dano: 17 (5d6) perfurante." },
    ],
  },
  {
    id: "devorador-intelecto", name: "Devorador de Intelecto", type: "Aberração", size: "Miúdo", alignment: "Leal e mau",
    ac: 12, hp: 21, cr: "2", xp: 450, speed: "12 m",
    str: 6, dex: 14, con: 13, int: 13, wis: 11, cha: 10,
    skills: "Furtividade +4, Percepção +2",
    damageResistances: "Contundente, cortante e perfurante de armas não-mágicas", conditionImmunities: "Cego",
    senses: "Percepção às cegas 18 m (cego além desse raio), Percepção passiva 12", languages: "Compreende o Dialeto Subterrâneo, mas não pode falar, telepatia 18 m",
    traits: [
      { name: "Devorar Intelecto", description: "Uma criatura com cérebro a até 3 m faz teste de resistência de Inteligência CD 12 ou sofre 11 (2d10) psíquico. Se 3d6 igualar ou passar a Inteligência dela, cai a 0 e ela fica atordoada." },
      { name: "Ladrão de Corpos", description: "Entra num humanoide incapacitado se vencer uma disputa de Inteligência, e passa a controlar o corpo." },
    ],
    actions: [
      { name: "Garras", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 7 (2d4 + 2) cortante." },
    ],
  },
  {
    id: "devorador-mentes", name: "Devorador de Mentes", type: "Aberração", size: "Médio", alignment: "Leal e mau",
    ac: 15, hp: 71, cr: "7", xp: 2900, speed: "9 m",
    str: 11, dex: 12, con: 12, int: 19, wis: 17, cha: 17,
    savingThrows: "Int +7, Sab +6, Car +6", skills: "Arcanismo +7, Enganação +6, Furtividade +4, Intuição +6, Percepção +6, Persuasão +6",
    senses: "Visão no escuro 36 m, Percepção passiva 16", languages: "Dialeto Subterrâneo, Subcomum, telepatia 36 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Psiônica", description: "Com Inteligência (CD 15), sem componentes: detectar pensamentos e levitar à vontade; dominar monstro e mudança de plano (só em si) 1/dia cada." },
      { name: "Prender com os Tentáculos", description: "Quem o tentáculo acertar, sendo Médio ou menor, fica agarrado (CD 15) e faz teste de resistência de Inteligência CD 15 ou fica atordoado enquanto preso." },
      { name: "Extrair Cérebro", description: "+7 contra humanoide incapacitado que esteja agarrando: 55 (10d10) perfurante. Se cair a 0 PV, morre sem o cérebro." },
      { name: "Rajada Mental (Recarga 5–6)", description: "Cone de 18 m: teste de resistência de Inteligência CD 15 ou 22 (4d8 + 4) psíquico e atordoado por 1 minuto. Repete no fim de cada turno." },
    ],
    actions: [
      { name: "Tentáculos", description: "Corpo a corpo: +7 para acertar, alcance 1,5 m, um alvo. Dano: 15 (2d10 + 4) psíquico." },
    ],
  },
  {
    id: "flumph", name: "Flumph", type: "Aberração", size: "Pequeno", alignment: "Leal e bom",
    ac: 12, hp: 7, cr: "1/8", xp: 25, speed: "1,5 m, voo 9 m",
    str: 6, dex: 15, con: 10, int: 14, wis: 14, cha: 11,
    skills: "Arcanismo +4, História +4, Religião +4",
    damageVulnerabilities: "Psíquico",
    senses: "Visão no escuro 18 m, Percepção passiva 12", languages: "Compreende Subcomum mas não pode falar, telepatia 18 m",
    traits: [
      { name: "Telepatia Avançada", description: "Ouve o que for dito por telepatia a até 18 m e não pode ser surpreendido por quem fala assim." },
      { name: "Borrifo Fedorento (1/dia)", description: "Cone de 4,5 m: teste de resistência de Destreza CD 10 ou fica fedendo por 1d4 horas." },
    ],
    actions: [
      { name: "Gavinhas", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d4 + 2) perfurante mais 2 (1d4) ácido." },
    ],
  },
  {
    id: "grell", name: "Grell", type: "Aberração", size: "Médio", alignment: "Neutro e mau",
    ac: 12, hp: 55, cr: "3", xp: 700, speed: "3 m, voo 9 m (planar)",
    str: 15, dex: 14, con: 13, int: 12, wis: 11, cha: 9,
    skills: "Furtividade +6, Percepção +4",
    damageImmunities: "Elétrico", conditionImmunities: "Caído, cego",
    senses: "Percepção às cegas 18 m (cego além desse raio), Percepção passiva 14", languages: "Grell",
    traits: [
      { name: "Tentáculos Paralisantes", description: "Quem o tentáculo acertar fica agarrado (CD 15) e faz teste de resistência de Constituição CD 11 ou fica envenenado e paralisado por 1 minuto." },
    ],
    actions: [
      { name: "Tentáculos", description: "Corpo a corpo: +4 para acertar, alcance 3 m, um alvo. Dano: 7 (1d10 + 2) perfurante." },
      { name: "Bico", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 7 (2d4 + 2) perfurante." },
    ],
  },
  {
    id: "notico", name: "Nótico", type: "Aberração", size: "Médio", alignment: "Neutro e mau",
    ac: 15, hp: 45, cr: "2", xp: 450, speed: "9 m",
    str: 14, dex: 16, con: 16, int: 13, wis: 10, cha: 8,
    skills: "Arcanismo +3, Furtividade +5, Intuição +4, Percepção +2",
    senses: "Visão verdadeira 36 m, Percepção passiva 12", languages: "Subcomum",
    traits: [
      { name: "Olhar Apodrecedor", description: "Uma criatura a até 9 m faz teste de resistência de Constituição CD 12 ou sofre 10 (3d6) necrótico." },
      { name: "Percepção Estranha", description: "Disputa Enganação contra Intuição para descobrir um segredo de uma criatura a até 9 m." },
    ],
    actions: [
      { name: "Garra", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 6 (1d6 + 3) cortante." },
    ],
  },
  {
    id: "observador", name: "Observador", type: "Aberração", size: "Grande", alignment: "Leal e mau",
    ac: 18, hp: 180, cr: "13", xp: 10000, speed: "0 m, voo 6 m (planar)",
    str: 10, dex: 14, con: 18, int: 17, wis: 15, cha: 17,
    savingThrows: "Int +8, Sab +7, Car +8", skills: "Percepção +12",
    conditionImmunities: "Caído",
    senses: "Visão no escuro 36 m, Percepção passiva 22", languages: "Dialeto Subterrâneo, Subcomum",
    traits: [
      { name: "Cone Antimagia", description: "O olho central anula magia num cone de 45 m, como campo antimagia, inclusive os próprios raios." },
      { name: "Raios Oculares", description: "Três raios ao acaso por turno, em alvos a até 36 m (CD 16). Role 1d10: 1 enfeitiçar; 2 paralisar; 3 amedrontar; 4 lentidão; 5 enfraquecer, 36 (8d8) necrótico; 6 telecinésia; 7 sono; 8 petrificar; 9 desintegrar, 45 (10d8) de energia; 10 morte, 55 (10d10) necrótico." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 14 (4d6) perfurante." },
    ],
  },
  {
    id: "espectador", name: "Espectador", type: "Aberração", size: "Médio", alignment: "Leal e neutro",
    ac: 14, hp: 39, cr: "3", xp: 700, speed: "0 m, voo 9 m (planar)",
    str: 8, dex: 14, con: 14, int: 13, wis: 14, cha: 11,
    skills: "Percepção +6",
    conditionImmunities: "Caído",
    senses: "Visão no escuro 36 m, Percepção passiva 16", languages: "Dialeto Subterrâneo, Subcomum, telepatia 36 m",
    traits: [
      { name: "Raios Oculares", description: "Até dois raios por turno, em alvos a até 27 m (CD 13): confusão, paralisia, medo ou ferimento, 16 (3d10) necrótico." },
      { name: "Refletir Magia", description: "Com a reação, ao passar num teste contra magia ou se ela errar, manda-a para outro alvo a até 9 m." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +1 para acertar, alcance 1,5 m, um alvo. Dano: 2 (1d6 – 1) perfurante." },
    ],
  },
  {
    id: "slaad-vermelho", name: "Slaad Vermelho", type: "Aberração", size: "Grande", alignment: "Caótico e neutro",
    ac: 14, hp: 93, cr: "5", xp: 1800, speed: "9 m",
    str: 16, dex: 12, con: 16, int: 6, wis: 6, cha: 7,
    skills: "Percepção +1",
    damageResistances: "Ácido, elétrico, fogo, frio, trovejante",
    senses: "Visão no escuro 18 m, Percepção passiva 11", languages: "Slaad, telepatia 18 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Regeneração", description: "Recupera 10 PV no início do turno, se tiver ao menos 1." },
      { name: "Ovo", description: "Quem as garras acertarem faz teste de resistência de Constituição CD 14 ou é infectado por um ovo de slaad, que nasce em três meses." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 8 (2d4 + 3) perfurante." },
      { name: "Garra", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 7 (1d8 + 3) perfurante." },
    ],
  },
  {
    id: "slaad-azul", name: "Slaad Azul", type: "Aberração", size: "Grande", alignment: "Caótico e neutro",
    ac: 15, hp: 123, cr: "7", xp: 2900, speed: "9 m",
    str: 20, dex: 15, con: 18, int: 7, wis: 7, cha: 9,
    skills: "Percepção +1",
    damageResistances: "Ácido, elétrico, fogo, frio, trovejante",
    senses: "Visão no escuro 18 m, Percepção passiva 11", languages: "Slaad, telepatia 18 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Regeneração", description: "Recupera 10 PV no início do turno, se tiver ao menos 1." },
      { name: "Febre do Caos", description: "Quem as garras acertarem faz teste de resistência de Constituição CD 15 ou adoece até virar um slaad." },
    ],
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +8 para acertar, alcance 1,5 m, um alvo. Dano: 12 (2d6 + 5) perfurante." },
      { name: "Garra", description: "Corpo a corpo: +8 para acertar, alcance 1,5 m, um alvo. Dano: 12 (2d6 + 5) cortante." },
    ],
  },
  {
    id: "slaad-morte", name: "Slaad da Morte", type: "Aberração", size: "Médio", alignment: "Caótico e mau",
    ac: 18, hp: 170, cr: "10", xp: 5900, speed: "9 m",
    str: 20, dex: 15, con: 19, int: 15, wis: 10, cha: 16,
    skills: "Arcanismo +6, Percepção +8",
    damageResistances: "Ácido, elétrico, fogo, frio, trovejante",
    senses: "Percepção às cegas 18 m, visão no escuro 18 m, Percepção passiva 18", languages: "Slaad, telepatia 18 m",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Regeneração", description: "Recupera 10 PV no início do turno, se tiver ao menos 1." },
      { name: "Metamorfo", description: "Vira um humanoide Pequeno ou Médio e volta, com uma ação." },
    ],
    actions: [
      { name: "Mordida (Forma de Slaad)", description: "Corpo a corpo: +9 para acertar, alcance 1,5 m, um alvo. Dano: 9 (1d8 + 5) perfurante mais 7 (2d6) necrótico." },
      { name: "Garra (Forma de Slaad)", description: "Corpo a corpo: +9 para acertar, alcance 1,5 m, um alvo. Dano: 10 (1d10 + 5) cortante mais 7 (2d6) necrótico." },
      { name: "Espada Grande", description: "Corpo a corpo: +9 para acertar, alcance 1,5 m, um alvo. Dano: 12 (2d6 + 5) cortante mais 7 (2d6) necrótico." },
    ],
  },
  {
    id: "espantalho", name: "Espantalho", type: "Constructo", size: "Médio", alignment: "Caótico e mau",
    ac: 11, hp: 36, cr: "1", xp: 200, speed: "9 m",
    str: 11, dex: 13, con: 11, int: 10, wis: 10, cha: 13,
    damageVulnerabilities: "Fogo", damageResistances: "Contundente, cortante e perfurante de armas não-mágicas", damageImmunities: "Veneno", conditionImmunities: "Amedrontado, enfeitiçado, envenenado, exausto, inconsciente, paralisado",
    senses: "Visão no escuro 18 m, Percepção passiva 10", languages: "Compreende o idioma do seu criador, mas não pode falar",
    traits: [
      { name: "Falsa Aparência", description: "Parado, parece um espantalho comum." },
      { name: "Olhar Aterrorizante", description: "Uma criatura a até 9 m faz teste de resistência de Sabedoria CD 11 ou fica amedrontada e paralisada até o próximo turno dele." },
    ],
    actions: [
      { name: "Garra", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 6 (2d4 + 1) cortante." },
    ],
  },
  {
    id: "horror-gancho", name: "Horror de Gancho", type: "Monstruosidade", size: "Grande", alignment: "Caótico e mau",
    ac: 15, hp: 75, cr: "3", xp: 700, speed: "9 m, escalar 9 m",
    str: 18, dex: 10, con: 15, int: 6, wis: 12, cha: 7,
    skills: "Percepção +3",
    senses: "Percepção às cegas 3 m, visão no escuro 18 m, Percepção passiva 13", languages: "Horror de Gancho",
    actions: [
      { name: "Gancho", description: "Corpo a corpo: +6 para acertar, alcance 3 m, um alvo. Dano: 11 (2d6 + 4) perfurante." },
    ],
  },
  {
    id: "horror-elmo", name: "Horror de Elmo", type: "Monstruosidade", size: "Médio", alignment: "Neutro e mau",
    ac: 20, hp: 60, cr: "4", xp: 1100, speed: "9 m, voo 9 m",
    str: 18, dex: 13, con: 16, int: 10, wis: 10, cha: 10,
    skills: "Percepção +4",
    damageResistances: "Contundente, cortante e perfurante de armas não-mágicas que não sejam de adamante", conditionImmunities: "Amedrontado, atordoado, cego, enfeitiçado, envenenado, exausto, paralisado, petrificado, surdo",
    senses: "Percepção às cegas 18 m (cego além desse raio), Percepção passiva 14", languages: "Compreende os idiomas do seu criador, mas não pode falar",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Imune a Três Magias", description: "Nasce imune a três magias escolhidas pelo criador, em geral bola de fogo, esquentar metal e relâmpago." },
    ],
    actions: [
      { name: "Espada Longa", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 8 (1d8 + 4) cortante." },
    ],
  },
  {
    id: "pantera-deslocadora", name: "Pantera Deslocadora", type: "Monstruosidade", size: "Grande", alignment: "Leal e mau",
    ac: 13, hp: 85, cr: "3", xp: 700, speed: "12 m",
    str: 18, dex: 15, con: 16, int: 6, wis: 12, cha: 8,
    senses: "Visão no escuro 18 m, Percepção passiva 11", languages: "–",
    traits: [
      { name: "Deslocamento", description: "Sua imagem aparece ao lado do corpo: ataques contra ela têm desvantagem, até ser acertada ou perder o movimento." },
      { name: "Evitação", description: "Quando sofreria metade do dano por passar num teste de resistência, não sofre nada; se falhar, sofre metade." },
    ],
    actions: [
      { name: "Tentáculo", description: "Corpo a corpo: +6 para acertar, alcance 3 m, um alvo. Dano: 7 (1d6 + 4) contundente mais 3 (1d6) perfurante." },
    ],
  },
  {
    id: "peryton", name: "Peryton", type: "Monstruosidade", size: "Médio", alignment: "Caótico e mau",
    ac: 13, hp: 33, cr: "2", xp: 450, speed: "6 m, voo 18 m",
    str: 16, dex: 12, con: 13, int: 9, wis: 12, cha: 10,
    skills: "Percepção +5",
    damageResistances: "Contundente, cortante e perfurante de armas não-mágicas",
    senses: "Percepção passiva 15", languages: "Compreende Comum e Élfico, mas não pode falar",
    traits: [
      { name: "Mergulho", description: "Voando, se descer 9 m em linha reta e acertar, causa 9 (2d8) de dano a mais." },
      { name: "Voo Rasante", description: "Não provoca ataques de oportunidade ao sair voando do alcance." },
    ],
    actions: [
      { name: "Chifre", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 7 (1d8 + 3) perfurante." },
      { name: "Garras", description: "Corpo a corpo: +5 para acertar, alcance 1,5 m, um alvo. Dano: 8 (2d4 + 3) perfurante." },
    ],
  },
  {
    id: "perfurador", name: "Perfurador", type: "Monstruosidade", size: "Pequeno", alignment: "Sem tendência",
    ac: 15, hp: 22, cr: "1/2", xp: 100, speed: "1,5 m, escalar 1,5 m",
    str: 10, dex: 13, con: 16, int: 1, wis: 7, cha: 3,
    skills: "Furtividade +5",
    senses: "Percepção às cegas 9 m, visão no escuro 18 m, Percepção passiva 8", languages: "–",
    traits: [
      { name: "Falsa Aparência", description: "Parado no teto, parece uma estalactite." },
      { name: "Queda Perfurante", description: "Cai sobre quem estiver embaixo: +3 para acertar, 3 (1d6) perfurante para cada 3 m de queda, até 21 (6d6). Se errar, sofre metade do dano da queda." },
    ],
  },
  {
    id: "verme-carnica", name: "Verme da Carniça", type: "Monstruosidade", size: "Grande", alignment: "Sem tendência",
    ac: 13, hp: 51, cr: "2", xp: 450, speed: "9 m, escalar 9 m",
    str: 14, dex: 13, con: 16, int: 1, wis: 12, cha: 5,
    skills: "Percepção +3",
    senses: "Visão no escuro 18 m, Percepção passiva 13", languages: "–",
    traits: [
      { name: "Tentáculos Paralisantes", description: "Quem for acertado faz teste de resistência de Constituição CD 13 ou fica envenenado e paralisado por 1 minuto." },
    ],
    actions: [
      { name: "Tentáculos", description: "Corpo a corpo: +4 para acertar, alcance 3 m, um alvo. Dano: 4 (1d4 + 2) veneno." },
      { name: "Mordida", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 7 (2d4 + 2) perfurante." },
    ],
  },
  {
    id: "yeti", name: "Yeti", type: "Monstruosidade", size: "Grande", alignment: "Caótico e mau",
    ac: 12, hp: 51, cr: "3", xp: 700, speed: "12 m, escalar 12 m",
    str: 18, dex: 13, con: 16, int: 8, wis: 12, cha: 7,
    skills: "Furtividade +3, Percepção +3",
    damageImmunities: "Frio",
    senses: "Visão no escuro 36 m, Percepção passiva 13", languages: "Yeti",
    traits: [
      { name: "Medo do Fogo", description: "Se sofrer dano de fogo, tem desvantagem em ataques e testes até o fim do próximo turno." },
      { name: "Olhar Gelado", description: "Uma criatura a até 9 m faz teste de resistência de Constituição CD 13 ou sofre 10 (3d6) de frio e fica paralisada por 1 minuto." },
    ],
    actions: [
      { name: "Garra", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 7 (1d6 + 4) cortante mais 3 (1d6) frio." },
    ],
  },
  {
    id: "yeti-abominavel", name: "Yeti Abominável", type: "Monstruosidade", size: "Enorme", alignment: "Caótico e mau",
    ac: 15, hp: 137, cr: "9", xp: 5000, speed: "12 m, escalar 12 m",
    str: 24, dex: 10, con: 22, int: 9, wis: 13, cha: 9,
    skills: "Furtividade +4, Percepção +5",
    damageImmunities: "Frio",
    senses: "Visão no escuro 36 m, Percepção passiva 15", languages: "Yeti",
    traits: [
      { name: "Sopro Gélido (Recarga 6)", description: "Cone de 9 m: teste de resistência de Constituição CD 18, 45 (10d8) de frio ou metade." },
      { name: "Olhar Gelado", description: "Uma criatura a até 9 m faz teste de resistência de Constituição CD 18 ou sofre 21 (6d6) de frio e fica paralisada por 1 minuto." },
    ],
    actions: [
      { name: "Garra", description: "Corpo a corpo: +11 para acertar, alcance 1,5 m, um alvo. Dano: 14 (2d6 + 7) cortante mais 7 (2d6) frio." },
    ],
  },
  {
    id: "alossauro", name: "Dinossauro – Alossauro", type: "Besta", size: "Grande", alignment: "Sem tendência",
    ac: 13, hp: 51, cr: "2", xp: 450, speed: "12 m",
    str: 19, dex: 13, con: 17, int: 2, wis: 12, cha: 5,
    skills: "Percepção +5",
    senses: "Percepção passiva 15", languages: "–",
    actions: [
      { name: "Mordida", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 15 (2d10 + 4) perfurante." },
      { name: "Garra", description: "Corpo a corpo: +6 para acertar, alcance 1,5 m, um alvo. Dano: 8 (1d8 + 4) cortante." },
    ],
  },
  {
    id: "pixie", name: "Pixie", type: "Fada", size: "Miúdo", alignment: "Neutro e bom",
    ac: 15, hp: 1, cr: "1/4", xp: 50, speed: "3 m, voo 9 m",
    str: 2, dex: 20, con: 8, int: 10, wis: 14, cha: 15,
    skills: "Furtividade +7, Percepção +4",
    senses: "Percepção passiva 14", languages: "Silvestre",
    traits: [
      { name: "Resistência a Magia", description: "Tem vantagem em testes de resistência contra magias e outros efeitos mágicos." },
      { name: "Invisibilidade", description: "Fica invisível com uma ação, enquanto se concentrar." },
      { name: "Conjuração Inata", description: "Com Carisma (CD 12): arte druídica à vontade; confusão, detectar pensamentos, dissipar magia, polimorfia, sono e voo, entre outras, 1/dia cada." },
    ],
  },
  {
    id: "monodrone", name: "Modron – Monodrone", type: "Constructo", size: "Miúdo", alignment: "Leal e neutro",
    ac: 15, hp: 5, cr: "1/8", xp: 25, speed: "9 m, voo 9 m",
    str: 10, dex: 13, con: 12, int: 4, wis: 10, cha: 5,
    senses: "Visão verdadeira 36 m, Percepção passiva 10", languages: "Modron",
    traits: [
      { name: "Mente Axiomática", description: "Não pode ser forçado a agir contra a própria natureza ou as ordens." },
      { name: "Desintegração", description: "Ao morrer, vira pó e deixa só as armas." },
    ],
    actions: [
      { name: "Adaga", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 3 (1d4 + 1) perfurante." },
      { name: "Azagaia", description: "Corpo a corpo ou à distância: +3 para acertar, alcance 1,5 m ou 9/36 m, um alvo. Dano: 4 (1d6 + 1) perfurante." },
    ],
  },
  {
    id: "quadrone", name: "Modron – Quadrone", type: "Constructo", size: "Médio", alignment: "Leal e neutro",
    ac: 15, hp: 22, cr: "1", xp: 200, speed: "9 m, voo 9 m",
    str: 12, dex: 14, con: 12, int: 10, wis: 10, cha: 11,
    skills: "Percepção +2",
    senses: "Visão verdadeira 36 m, Percepção passiva 14", languages: "Modron",
    traits: [
      { name: "Mente Axiomática", description: "Não pode ser forçado a agir contra a própria natureza ou as ordens." },
      { name: "Desintegração", description: "Ao morrer, vira pó e deixa só as armas." },
    ],
    actions: [
      { name: "Punho", description: "Corpo a corpo: +4 para acertar, alcance 1,5 m, um alvo. Dano: 4 (1d4 + 2) contundente." },
      { name: "Arco Curto", description: "À distância: +4 para acertar, alcance 1,5 m ou 24/96 m, um alvo. Dano: 5 (1d6 + 2) perfurante." },
    ],
  },
  {
    id: "esporo-gas", name: "Esporo de Gás", type: "Planta", size: "Grande", alignment: "Sem tendência",
    ac: 5, hp: 1, cr: "1/2", xp: 100, speed: "0 m, voo 3 m (planar)",
    str: 5, dex: 1, con: 3, int: 1, wis: 1, cha: 1,
    conditionImmunities: "Amedrontado, caído, cego, envenenado, paralisado, surdo",
    senses: "Percepção às cegas 9 m (cego além desse raio), Percepção passiva 5", languages: "–",
    traits: [
      { name: "Aparência Enganosa", description: "De longe, passa por um observador. Natureza CD 15 desfaz o engano." },
      { name: "Explosão Mortal", description: "Ao morrer, explode: quem estiver a até 6 m faz teste de resistência de Constituição CD 15, 10 (3d6) de veneno e infecção, ou metade do dano." },
    ],
    actions: [
      { name: "Toque", description: "Corpo a corpo: +0 para acertar, alcance 1,5 m, um alvo. Dano: 1 veneno." },
    ],
  },
  {
    id: "miconide-adulto", name: "Miconide Adulto", type: "Planta", size: "Pequeno", alignment: "Leal e neutro",
    ac: 12, hp: 22, cr: "1/2", xp: 100, speed: "6 m",
    str: 10, dex: 10, con: 12, int: 10, wis: 13, cha: 7,
    senses: "Visão no escuro 36 m, Percepção passiva 11", languages: "–",
    traits: [
      { name: "Esporos Pacificadores (3/dia)", description: "Uma criatura a até 1,5 m faz teste de resistência de Constituição CD 11 ou fica atordoada por 1 minuto." },
      { name: "Enfermidade Solar", description: "Uma hora sob luz do sol o mata." },
    ],
    actions: [
      { name: "Punho", description: "Corpo a corpo: +2 para acertar, alcance 1,5 m, um alvo. Dano: 5 (2d4) contundente mais 5 (2d4) veneno." },
    ],
  },
  {
    id: "miconide-soberano", name: "Miconide Soberano", type: "Planta", size: "Grande", alignment: "Leal e neutro",
    ac: 13, hp: 60, cr: "2", xp: 450, speed: "9 m",
    str: 12, dex: 10, con: 14, int: 13, wis: 15, cha: 10,
    senses: "Visão no escuro 36 m, Percepção passiva 12", languages: "–",
    traits: [
      { name: "Esporos Animadores (3/dia)", description: "Faz um cadáver a até 1,5 m se levantar como servo de esporos em 24 horas." },
      { name: "Esporos Alucinógenos", description: "Uma criatura a até 1,5 m faz teste de resistência de Constituição CD 12 ou fica envenenada e incapacitada por 1 minuto." },
    ],
    actions: [
      { name: "Punho", description: "Corpo a corpo: +3 para acertar, alcance 1,5 m, um alvo. Dano: 8 (3d4 + 1) contundente mais 7 (3d4) veneno." },
    ],
  },
];
