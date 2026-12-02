import type { IconName } from "@/components/ui/Icon";

// Brasão de cada origem, classe, atributo e elemento do assistente da Ordem:
// um ícone de linha que diz o que a opção é à primeira vista.

export const ORIGIN_GLYPH: Record<string, IconName> = {
  academico: "graduation",
  "agente-saude": "stethoscope",
  amnesico: "puzzle",
  artista: "palette",
  atleta: "trophy",
  chef: "chefHat",
  criminoso: "lock",
  "cultista-arrependido": "flame",
  desgarrado: "footprints",
  engenheiro: "cog",
  executivo: "briefcase",
  investigador: "search",
  lutador: "fist",
  magnata: "gem",
  mercenario: "coins",
  militar: "medal",
  operario: "hammer",
  policial: "siren",
  religioso: "cross",
  "servidor-publico": "landmark",
  "teorico-conspiracao": "network",
  ti: "terminal",
  "trabalhador-rural": "wheat",
  trambiqueiro: "mask",
  universitario: "book",
  vitima: "handHeart",
};

export const CLASS_GLYPH: Record<string, IconName> = {
  combatente: "sword",
  especialista: "wrench",
  ocultista: "eye",
};

export const ATTR_GLYPH: Record<string, IconName> = {
  agi: "wind",
  for: "biceps",
  int: "brain",
  pre: "crown",
  vig: "heartPulse",
};

export const ELEMENT_GLYPH: Record<string, IconName> = {
  conhecimento: "book",
  energia: "zap",
  morte: "skull",
  sangue: "droplets",
  medo: "ghost",
};
