// ─── CYBERPUNK RED — modelos de ameaça do Mestre ─────────────────────────────
// Modelos ORIGINAIS do Ficha Forge, não as fichas do livro. A Homebrew Content
// Policy da R. Talsorian proíbe, em apps, fichas completas de monstros, NPCs e
// defesas tiradas dos produtos deles "in any form". Por isso nomes, atributos
// e níveis de perícia aqui são nossos; o PV segue a fórmula de personagem
// (`hpMax`), e armas e armaduras vêm das tabelas de equipamento, que a
// política permite preencher. Para as fichas oficiais, use o livro básico.
// `skillBases` já traz ATRIBUTO + nível somados (é só rolar + 1d10). Sem I/O.

import { SKILLS_MAP, skillBaseKey, type Stats } from "./data";
import { hpMax, seriousThreshold } from "./rules";

export type ThreatTier = "mook" | "lieutenant" | "miniboss" | "boss";

export const THREAT_LABEL: Record<ThreatTier, string> = {
  mook: "Capanga",
  lieutenant: "Tenente",
  miniboss: "Chefe Menor",
  boss: "Chefe",
};

export interface BestiaryWeapon { name: string; damage: string; poor?: boolean }

export interface BestiaryEntry {
  key: string;
  name: string;
  tier: ThreatTier;
  /** Sem SORTE: modelos de ameaça não usam. */
  stats: Omit<Stats, "luck">;
  hp: number;
  seriousThreshold: number;
  deathSave: number;
  spHead: number;
  spBody: number;
  armorName: string;
  /** Penalidade a REF/DES/MOV da armadura (todas aqui são sem penalidade). */
  armorPenalty: number;
  weapons: BestiaryWeapon[];
  /** Habilidade de papel própria, quando houver (ex.: Interface 5). */
  roleAbility?: { name: string; rank: number };
  skillBases: Record<string, number>;
  gear: string[];
  cyberware: string[];
  /** Programas do ciberdeck (só netrunner). */
  programs?: string[];
}

type St = Omit<Stats, "luck">;
const st = (int: number, ref: number, dex: number, tech: number, cool: number, will: number, move: number, body: number, emp: number): St =>
  ({ int, ref, dex, tech, cool, will, move, body, emp });

/** Monta o modelo: soma atributo + nível em cada perícia e deriva PV, limiar e salvaguarda. */
function modelo(e: {
  key: string; name: string; tier: ThreatTier; stats: St;
  armor: { name: string; sp: number };
  weapons: BestiaryWeapon[];
  levels: Record<string, number>;
  gear?: string[]; cyberware?: string[]; programs?: string[];
  roleAbility?: { name: string; rank: number };
}): BestiaryEntry {
  const hp = hpMax(e.stats.body, e.stats.will);
  const skillBases: Record<string, number> = {};
  for (const [k, lvl] of Object.entries(e.levels)) {
    const stat = SKILLS_MAP[skillBaseKey(k)].stat as keyof St;
    skillBases[k] = e.stats[stat] + lvl;
  }
  return {
    key: e.key, name: e.name, tier: e.tier, stats: e.stats,
    hp, seriousThreshold: seriousThreshold(hp), deathSave: e.stats.body,
    spHead: e.armor.sp, spBody: e.armor.sp, armorName: e.armor.name, armorPenalty: 0,
    weapons: e.weapons, roleAbility: e.roleAbility, skillBases,
    gear: e.gear ?? [], cyberware: e.cyberware ?? [], programs: e.programs,
  };
}

// Armaduras sem penalidade, da tabela de equipamento.
const COURO = { name: "Couro", sp: 4 };
const KEVLAR = { name: "Kevlar", sp: 7 };
const ARMORJACK_LEVE = { name: "Armorjack Leve", sp: 11 };

const RUA = { "language:streetslang": 3, "localExpert:yourHome": 3 };

export const BESTIARY: BestiaryEntry[] = [
  modelo({
    key: "capangaRua", name: "Capanga de rua", tier: "mook",
    stats: st(3, 5, 5, 2, 4, 3, 5, 5, 3), armor: COURO,
    weapons: [{ name: "Pistola Pesada", damage: "3d6" }, { name: "Arma Branca Média", damage: "2d6" }],
    levels: { ...RUA, handgun: 4, meleeWeapon: 4, brawling: 4, athletics: 3, evasion: 3, perception: 2, stealth: 3, streetwise: 3, conversation: 2 },
    gear: ["Munição de pistola pesada ×20", "Celular descartável"],
  }),
  modelo({
    key: "segurancaParticular", name: "Segurança particular", tier: "mook",
    stats: st(4, 6, 5, 3, 5, 4, 5, 6, 4), armor: KEVLAR,
    weapons: [{ name: "Pistola Muito Pesada", damage: "4d6" }, { name: "Arma Branca Média", damage: "2d6" }],
    levels: { ...RUA, handgun: 5, brawling: 4, perception: 5, humanPerception: 4, athletics: 3, evasion: 4, firstAid: 2, concentration: 3 },
    gear: ["Munição de pistola muito pesada ×16", "Comunicador de rádio", "Algemas"],
  }),
  modelo({
    key: "tenenteGangue", name: "Tenente de gangue", tier: "lieutenant",
    stats: st(4, 7, 6, 3, 6, 5, 6, 6, 3), armor: ARMORJACK_LEVE,
    weapons: [{ name: "Submetralhadora", damage: "2d6" }, { name: "Arma Branca Pesada", damage: "3d6" }],
    levels: { ...RUA, handgun: 6, autofire: 4, meleeWeapon: 5, brawling: 4, evasion: 5, interrogation: 4, streetwise: 5, tactics: 3, perception: 4 },
    gear: ["Munição de pistola média ×60", "Celular descartável"],
    cyberware: ["Ciberolho"],
  }),
  modelo({
    key: "agenteCorporativo", name: "Agente de segurança corporativa", tier: "lieutenant",
    stats: st(5, 7, 6, 4, 6, 5, 5, 6, 4), armor: ARMORJACK_LEVE,
    weapons: [{ name: "Fuzil de Assalto", damage: "5d6" }, { name: "Pistola Pesada", damage: "3d6" }],
    levels: { ...RUA, shoulderArms: 6, autofire: 5, handgun: 5, tactics: 4, perception: 5, evasion: 4, firstAid: 3, electronicsSecurity: 3 },
    gear: ["Munição de fuzil ×50", "Comunicador de rádio", "Granada de fumaça"],
    cyberware: ["Ligação neural"],
  }),
  modelo({
    key: "mercenarioVeterano", name: "Mercenário veterano", tier: "miniboss",
    stats: st(5, 8, 7, 4, 7, 6, 6, 7, 3), armor: ARMORJACK_LEVE,
    weapons: [{ name: "Fuzil de Assalto", damage: "5d6" }, { name: "Pistola Muito Pesada", damage: "4d6" }],
    levels: { ...RUA, shoulderArms: 7, autofire: 6, handgun: 6, brawling: 5, evasion: 6, tactics: 5, perception: 6, athletics: 5, stealth: 4, resistTorture: 4 },
    gear: ["Munição de fuzil ×75", "Granada de fragmentação ×2"],
    cyberware: ["Ciberolho", "Ligação neural"],
  }),
  modelo({
    key: "netrunnerHostil", name: "Netrunner hostil", tier: "miniboss",
    stats: st(8, 6, 5, 6, 5, 6, 5, 4, 4), armor: COURO,
    weapons: [{ name: "Pistola Pesada", damage: "3d6" }],
    levels: { ...RUA, basicTech: 5, cybertech: 4, electronicsSecurity: 6, cryptography: 4, education: 4, handgun: 3, evasion: 3, perception: 5, stealth: 4 },
    roleAbility: { name: "Interface", rank: 5 },
    gear: ["Ciberdeck", "Óculos de virtualidade"],
    cyberware: ["Ligação neural", "Plugues de interface"],
    programs: ["sword", "vrizzbolt", "armor", "eraser"],
  }),
  modelo({
    key: "chefeCrime", name: "Chefe do crime", tier: "boss",
    stats: st(7, 6, 6, 4, 8, 7, 5, 6, 5), armor: ARMORJACK_LEVE,
    weapons: [{ name: "Pistola Muito Pesada", damage: "4d6" }],
    levels: { ...RUA, handgun: 6, persuasion: 7, bribery: 6, humanPerception: 6, interrogation: 6, streetwise: 7, tactics: 5, evasion: 4, brawling: 4 },
    gear: ["Agente", "Guarda-costas (use o modelo de Segurança particular)"],
  }),
  modelo({
    key: "operadorElite", name: "Operador de elite", tier: "boss",
    stats: st(6, 8, 8, 5, 8, 7, 7, 8, 3), armor: ARMORJACK_LEVE,
    weapons: [{ name: "Rifle de Precisão", damage: "5d6" }, { name: "Arma Branca Pesada", damage: "3d6" }],
    levels: { ...RUA, shoulderArms: 8, handgun: 6, meleeWeapon: 7, evasion: 7, athletics: 6, stealth: 6, tactics: 6, perception: 7, resistTorture: 6 },
    gear: ["Munição de fuzil ×20", "Granada de luz"],
    cyberware: ["Ciberolho", "Ligação neural", "Reflexos aprimorados"],
  }),
];

export const BESTIARY_MAP: Record<string, BestiaryEntry> = Object.fromEntries(BESTIARY.map((b) => [b.key, b]));

export function getBestiaryEntry(key: string): BestiaryEntry | undefined {
  return BESTIARY_MAP[key];
}

/** Valores de CyberpunkNpc a partir de um modelo de ameaça (SORTE fixa em 0). */
export function bestiaryToNpcDraft(e: BestiaryEntry) {
  return {
    name: e.name, role: e.roleAbility ? e.roleAbility.name : "", threat: e.tier,
    hp: e.hp, hpMax: e.hp, spHead: e.spHead, spBody: e.spBody,
    ...e.stats, luck: 0,
    skills: e.skillBases, weapons: e.weapons, cyberware: e.cyberware,
  };
}
