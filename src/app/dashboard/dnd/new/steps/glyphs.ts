import {
  Pickaxe, MoonStar, Footprints, Castle, Flame, Cog, Feather, BicepsFlexed, Ghost,
  Axe, Music, Eye, Sun, Leaf, Sparkles, Sword, VenetianMask, BookOpen, HandFist, ShieldPlus, BowArrow,
  Church, Hammer, Drama, FlaskConical, Key, Mountain, Compass, Wheat, ShipWheel, Crown, Rat, Scroll, Medal,
  type LucideIcon,
} from "lucide-react";

// Um ícone por raça, classe e antecedente: a opção se reconhece antes de ser lida.

export const RACE_GLYPH: Record<string, LucideIcon> = {
  anao: Pickaxe,
  elfo: MoonStar,
  halfling: Footprints,
  humano: Castle,
  draconato: Flame,
  gnomo: Cog,
  "meio-elfo": Feather,
  "meio-orc": BicepsFlexed,
  tiefling: Ghost,
};

export const CLASS_GLYPH: Record<string, LucideIcon> = {
  barbaro: Axe,
  bardo: Music,
  bruxo: Eye,
  clerigo: Sun,
  druida: Leaf,
  feiticeiro: Sparkles,
  guerreiro: Sword,
  ladino: VenetianMask,
  mago: BookOpen,
  monge: HandFist,
  paladino: ShieldPlus,
  patrulheiro: BowArrow,
};

export const BACKGROUND_GLYPH: Record<string, LucideIcon> = {
  acolito: Church,
  personalizado: Feather,
  "artesao-de-guilda": Hammer,
  artista: Drama,
  charlatao: FlaskConical,
  criminoso: Key,
  eremita: Mountain,
  forasteiro: Compass,
  "heroi-do-povo": Wheat,
  marinheiro: ShipWheel,
  nobre: Crown,
  orfao: Rat,
  sabio: Scroll,
  soldado: Medal,
};
