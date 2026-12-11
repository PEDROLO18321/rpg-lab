import type { IconName } from "@/components/ui/Icon";

// Brasão de cada raça, classe e antecedente do assistente de D&D: um ícone de
// linha que diz o que a opção é à primeira vista.

export const RACE_GLYPH: Record<string, IconName> = {
  anao: "pickaxe",
  elfo: "moonStar",
  halfling: "footprints",
  humano: "castle",
  draconato: "flame",
  gnomo: "cog",
  "meio-elfo": "feather",
  "meio-orc": "biceps",
  tiefling: "horns",
};

export const CLASS_GLYPH: Record<string, IconName> = {
  barbaro: "axe",
  bardo: "music",
  bruxo: "eye",
  clerigo: "sun",
  druida: "leaf",
  feiticeiro: "sparkles",
  guerreiro: "sword",
  ladino: "mask",
  mago: "spellbook",
  monge: "fist",
  paladino: "holyShield",
  patrulheiro: "bow",
};

export const BACKGROUND_GLYPH: Record<string, IconName> = {
  acolito: "temple",
  personalizado: "feather",
  "artesao-de-guilda": "hammer",
  artista: "drama",
  charlatao: "potion",
  criminoso: "key",
  eremita: "mountain",
  forasteiro: "compass",
  "heroi-do-povo": "wheat",
  marinheiro: "shipWheel",
  nobre: "crown",
  orfao: "rat",
  sabio: "scroll",
  soldado: "medal",
};
