import type { IconName } from "@/components/ui/Icon";

// Brasão de cada papel, método e atributo do assistente de Cyberpunk RED: um
// ícone de linha que diz o que a opção é à primeira vista.

export const ROLE_GLYPH: Record<string, IconName> = {
  rockerboy: "guitar",
  solo: "target",
  netrunner: "terminal",
  tech: "wrench",
  medtech: "stethoscope",
  media: "camera",
  exec: "briefcase",
  lawman: "siren",
  fixer: "handshake",
  nomad: "car",
};

export const METHOD_GLYPH: Record<string, IconName> = {
  streetrat: "rat",
  edgerunner: "dice",
  complete: "layers",
};

export const STAT_GLYPH: Record<string, IconName> = {
  int: "brain",
  ref: "zap",
  dex: "hand",
  tech: "cog",
  cool: "snowflake",
  will: "flame",
  luck: "sparkles",
  move: "footprints",
  body: "biceps",
  emp: "handHeart",
};

// Equipamento: por grupo do catálogo, para o item não ser só texto.
export const ITEM_GLYPH: Record<string, IconName> = {
  "Corpo a corpo": "blade",
  "Longo alcance": "target",
  "Exóticas": "bomb",
  "Black Chrome": "skull",
  "Equipamento": "briefcase",
  "Munição": "layers",
  "Granadas": "radiation",
};
