// Sub-raças da edição completa (dnd5), somadas às do SRD em ./index.ts. Texto próprio.
import type { Subrace } from "../races";
import type { LevelFeature } from "../leveling";

export const EXTRA_SUBRACES: Record<string, Subrace[]> = {
  anao: [{
    id: "anao-montanha", name: "Anão da Montanha", bonus: { str: 2 },
    description: "Criado entre picos e fortalezas, mais alto e mais forte que os primos das colinas.",
    traits: ["Treino com Armaduras (proficiência com armaduras leves e médias)"],
  }],
  elfo: [
    {
      id: "elfo-floresta", name: "Elfo da Floresta", bonus: { wis: 1 }, speed: 10.5,
      description: "Rápido e discreto, vive na mata e quase nunca é visto por quem passa.",
      traits: [
        "Treinamento Élfico com Armas (proficiência com espada longa, espada curta, arco curto e arco longo)",
        "Pés Ligeiros (deslocamento 10,5 m)",
        "Máscara da Natureza (pode se esconder só com folhagem, chuva, neve, névoa ou algo natural parecido)",
      ],
    },
    {
      id: "drow", name: "Elfo Negro (Drow)", bonus: { cha: 1 },
      description: "De um povo que se exilou nas profundezas, com magia própria e olhos feitos para o escuro.",
      traits: [
        "Visão no Escuro Superior (36 m)",
        "Sensibilidade à Luz Solar (desvantagem em ataques e em Percepção pela visão sob luz direta do sol)",
        "Magia Drow (truque luzes dançantes; fogo de fada no 3° nível e escuridão no 5°, uma vez por descanso longo cada, com Carisma)",
        "Treinamento Drow com Armas (proficiência com rapieira, espada curta e besta de mão)",
      ],
    },
  ],
  halfling: [{
    id: "halfling-robusto", name: "Halfling Robusto", bonus: { con: 1 },
    description: "Mais parrudo que o comum; dizem que há sangue anão na família.",
    traits: ["Resiliência dos Robustos (vantagem em resistências contra veneno e resistência a dano de veneno)"],
  }],
  gnomo: [{
    id: "gnomo-floresta", name: "Gnomo da Floresta", bonus: { dex: 1 },
    description: "Reservado e ágil, usa pequenas ilusões para não ser incomodado.",
    traits: [
      "Ilusionista Nato (truque ilusão menor, com Inteligência)",
      "Falar com Bichos Pequenos (troca ideias simples com feras Pequenas ou menores)",
    ],
  }],
};

/** Magias que a sub-raça ganha em níveis de personagem (chave "raça/sub-raça"). */
export const EXTRA_RACE_FEATURES: Record<string, Record<number, LevelFeature[]>> = {
  "elfo/drow": {
    3: [{ name: "Magia Drow: Fogo de Fada", description: "Uma vez por descanso longo, conjure fogo de fada, usando Carisma." }],
    5: [{ name: "Magia Drow: Escuridão", description: "Uma vez por descanso longo, conjure escuridão, usando Carisma." }],
  },
};
