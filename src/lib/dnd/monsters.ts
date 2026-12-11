import { MONSTROS_PARTE_1 } from "./monsters/parte1";
import { MONSTROS_PARTE_2 } from "./monsters/parte2";
import { MONSTROS_PARTE_3 } from "./monsters/parte3";

export type MonsterSize = "Miúdo" | "Pequeno" | "Médio" | "Grande" | "Enorme" | "Imenso";
export type MonsterType =
  | "Aberração" | "Besta" | "Celestial" | "Constructo" | "Corruptor"
  | "Dragão" | "Elemental" | "Fada" | "Gigante" | "Humanoide"
  | "Limo" | "Monstruosidade" | "Morto-vivo" | "Planta";

export interface MonsterTrait {
  name: string;
  description: string;
}

export interface MonsterAction {
  name: string;
  description: string;
}

export interface Monster {
  id: string;
  name: string;
  /** Nome oficial em inglês no SRD 5.1 — conferido por teste contra a lista do SRD. */
  srdName?: string;
  type: MonsterType;
  size: MonsterSize;
  alignment: string;
  ac: number;
  hp: number;
  cr: string;
  xp: number;
  speed: string;
  // Atributos (opcionais — preenchidos para os monstros com bloco completo)
  str?: number;
  dex?: number;
  con?: number;
  int?: number;
  wis?: number;
  cha?: number;
  savingThrows?: string;
  skills?: string;
  damageResistances?: string;
  damageImmunities?: string;
  damageVulnerabilities?: string;
  conditionImmunities?: string;
  senses?: string;
  languages?: string;
  traits?: MonsterTrait[];
  actions?: MonsterAction[];
  reactions?: MonsterAction[];
  /** Texto introdutório das ações lendárias (quantas por rodada, quando usa). */
  legendaryDescription?: string;
  legendaryActions?: MonsterAction[];
}

export const CR_ORDER: Record<string, number> = {
  "0": 0, "1/8": 0.125, "1/4": 0.25, "1/2": 0.5,
  "1": 1, "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8,
  "9": 9, "10": 10, "11": 11, "12": 12, "13": 13, "14": 14, "15": 15,
  "16": 16, "17": 17, "18": 18, "19": 19, "20": 20, "21": 21, "22": 22,
  "23": 23, "24": 24, "25": 25, "26": 26, "27": 27, "28": 28, "29": 29, "30": 30,
};

// Catálogo = os 322 monstros do SRD 5.1 (CC BY 4.0), em três arquivos por ordem
// alfabética do nome em inglês. Números conferidos contra o SRD por script; texto
// em português é tradução própria (ver basement/SRD/CONVENCOES.md).
export const MONSTERS: Monster[] = [...MONSTROS_PARTE_1, ...MONSTROS_PARTE_2, ...MONSTROS_PARTE_3];

export const MONSTER_TYPES: MonsterType[] = [
  "Aberração", "Besta", "Celestial", "Constructo", "Corruptor",
  "Dragão", "Elemental", "Fada", "Gigante", "Humanoide",
  "Limo", "Monstruosidade", "Morto-vivo", "Planta",
];
