import type { IconName } from "@/components/ui/Icon";
import type { AttrKey, Path } from "@/lib/starwars/data";

// Brasão de cada espécie, planeta, classe e Caminho do assistente de Star Wars:
// um ícone de linha que diz o que a opção é à primeira vista. Dentro de cada
// passo nenhum ícone se repete.

export const SPECIES_GLYPH: Record<string, IconName> = {
  anzat: "worm",
  arkanian: "microscope",
  besalisk: "anvil",
  bothan: "scanEye",
  cathar: "cat",
  cerean: "brain",
  chagrian: "handshake",
  devaronian: "horns",
  duros: "compass",
  echani: "fist",
  falleen: "flower",
  gendai: "sprout",
  humano: "user",
  iktotchi: "hourglass",
  kel_dor: "wind",
  kiffar: "palette",
  mirialan: "sparkles",
  miraluka: "eyeOff",
  mon_calamari: "fish",
  nautolan: "waves",
  nikto: "bone",
  pantoran: "landmark",
  quarren: "shell",
  rattataki: "skull",
  rodian: "target",
  shistavanen: "pawPrint",
  sullustan: "mountain",
  togruta: "users",
  twilek: "drama",
  umbaran: "ghost",
  voss: "telescope",
  weequay: "sun",
  wookiee: "trees",
  zabrak: "blade",
  zeltron: "heartPulse",
};

export const PLANET_GLYPH: Record<string, IconName> = {
  coruscant: "building",
  alderaan: "handHeart",
  corellia: "ship",
  chandrila: "landmark",
  anaxes: "medal",
  naboo: "crown",
  cato_neimoidia: "coins",
  rendili: "anchor",
  bothawui: "eye",
  kashyyyk: "trees",
  dantooine: "wheat",
  ithor: "leaf",
  malastare: "car",
  tatooine: "sun",
  mandalore: "shield",
  mon_cala: "droplets",
  ryloth: "pickaxe",
  rodia: "bow",
  geonosis: "factory",
  felucia: "flower",
  christophsis: "gem",
  ord_mantell: "briefcase",
  lothal: "radio",
  jedha: "temple",
  ilum: "snowflake",
  onderon: "castle",
  dxun: "bug",
  ossus: "library",
};

export const CLASS_GLYPH: Record<string, IconName> = {
  acolito_sith: "flame",
  andarilho_forca: "footprints",
  cientista: "flask",
  diplomata: "handshake",
  engenheiro: "wrench",
  espiao: "ear",
  explorador: "compass",
  mandaloriano: "shield",
  medico: "stethoscope",
  padawan_jedi: "blade",
  piloto: "plane",
  pirata_espacial: "skull",
  soldado_republica: "medal",
};

export const PATH_GLYPH: Record<Path, IconName> = {
  luz: "sun",
  neutro: "scale",
  sombrio: "moon",
};

export const ATTR_GLYPH: Record<AttrKey, IconName> = {
  agi: "wind",
  int: "brain",
  forca: "biceps",
  vig: "heartPulse",
  pre: "megaphone",
  sen: "sparkles",
};
