import {
  Backpack, Bomb, Brain, Briefcase, Camera, Car, Cpu, Crosshair, Dices, Dumbbell, Flame, Footprints, Guitar,
  Hand, HeartHandshake, Handshake, Layers, Radiation, Rat, Siren, Skull, Snowflake, Sparkles, Stethoscope,
  Swords, Terminal, Wrench, Zap, Cog, User, type LucideIcon,
} from "lucide-react";

// Ícone de linha para cada papel, método, atributo e grupo de item da Forja.
// Referência por chave de regra: o texto nunca depende do ícone.

export const ROLE_ICON: Record<string, LucideIcon> = {
  rockerboy: Guitar,
  solo: Crosshair,
  netrunner: Terminal,
  tech: Wrench,
  medtech: Stethoscope,
  media: Camera,
  exec: Briefcase,
  lawman: Siren,
  fixer: Handshake,
  nomad: Car,
};

export const METHOD_ICON: Record<string, LucideIcon> = {
  streetrat: Rat,
  edgerunner: Dices,
  complete: Layers,
};

export const STAT_ICON: Record<string, LucideIcon> = {
  int: Brain,
  ref: Zap,
  dex: Hand,
  tech: Cog,
  cool: Snowflake,
  will: Flame,
  luck: Sparkles,
  move: Footprints,
  body: Dumbbell,
  emp: HeartHandshake,
};

export const ITEM_ICON: Record<string, LucideIcon> = {
  "Corpo a corpo": Swords,
  "Longo alcance": Crosshair,
  "Exóticas": Bomb,
  "Black Chrome": Skull,
  "Equipamento": Backpack,
  "Munição": Layers,
  "Granadas": Radiation,
};

export const FALLBACK_ICON: LucideIcon = Cpu;
export const FALLBACK_ROLE_ICON: LucideIcon = User;
