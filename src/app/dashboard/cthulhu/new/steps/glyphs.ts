import type { IconName } from "@/components/ui/Icon";

// Brasão de cada ocupação, atributo e categoria de arma do assistente de Call of
// Cthulhu: um ícone de linha que diz o que a opção é à primeira vista.

export const OCCUPATION_GLYPH: Record<string, IconName> = {
  antiquario: "hourglass",
  "arqueólogo": "shovel",
  artista: "palette",
  autor: "pen",
  cientista: "flask",
  criminoso: "mask",
  detetive: "search",
  diletante: "wine",
  enfermeiro: "stethoscope",
  estudante: "graduation",
  investigador_policial: "siren",
  jornalista: "newspaper",
  advogado: "gavel",
  marinheiro: "anchor",
  mecanico: "wrench",
  medico: "cross",
  militar: "medal",
  ocultista: "eye",
  professor: "book",
  religioso: "temple",
};

export const ATTR_GLYPH: Record<string, IconName> = {
  for: "biceps",
  con: "heartPulse",
  tam: "scale",
  des: "feather",
  apa: "sparkles",
  int: "brain",
  pod: "flame",
  edu: "graduation",
  sorte: "star",
};

export const ERA_GLYPH: Record<string, IconName> = {
  "1920s": "radio",
  modern: "phone",
};

export const WEAPON_CATEGORY_GLYPH: Record<string, IconName> = {
  corpo: "blade",
  arremesso: "axe",
  pistola: "target",
  rifle: "bow",
  espingarda: "bomb",
};
