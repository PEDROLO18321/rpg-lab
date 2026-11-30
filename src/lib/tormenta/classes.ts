// ─── TORMENTA 20 (JdA) — Classes (cap. 1, pág. 36–84) ────────────────────────
// 14 classes do Livro Básico Jogo do Ano. Funções puras, sem I/O. Textos
// parafraseados; só mecânica (ver ATTRIBUTION.md).
//
// Modelo JdA: atributos são usados DIRETAMENTE (sem modificador). Por isso
// PV = base + Con e PM = por nível + atributo-chave recebem o valor do atributo.
// As tabelas nível a nível, as habilidades e a lista de poderes de cada classe
// moram em powers/classGroup{A,B,C}.ts e são reexportadas aqui por classe.

import type { AttrKey } from "./data";
import type { Power } from "./powers/types";
import {
  ARCANISTA_FEATURES, ARCANISTA_LEVELS, ARCANISTA_LINEAGES, ARCANISTA_PATH_RULES, ARCANISTA_POWERS,
  BARBARO_FEATURES, BARBARO_LEVELS, BARBARO_POWERS,
  BARDO_FEATURES, BARDO_LEVELS, BARDO_POWERS,
  BUCANEIRO_FEATURES, BUCANEIRO_LEVELS, BUCANEIRO_POWERS,
  CACADOR_FEATURES, CACADOR_LEVELS, CACADOR_POWERS,
  type ClassFeature as ClassFeatureRow, type ClassLevelRow, type Lineage,
} from "./powers/classGroupA";
import {
  CAVALEIRO_FEATURES, CAVALEIRO_LEVELS, CAVALEIRO_POWERS,
  CLERIGO_FEATURES, CLERIGO_LEVELS, CLERIGO_POWERS,
  DRUIDA_FEATURES, DRUIDA_LEVELS, DRUIDA_POWERS,
  GUERREIRO_FEATURES, GUERREIRO_LEVELS, GUERREIRO_POWERS,
  INVENTOR_FEATURES, INVENTOR_LEVELS, INVENTOR_POWERS,
} from "./powers/classGroupB";
import {
  LADINO_FEATURES, LADINO_LEVELS, LADINO_POWERS,
  LUTADOR_FEATURES, LUTADOR_LEVELS, LUTADOR_POWERS,
  NOBRE_FEATURES, NOBRE_LEVELS, NOBRE_POWERS,
  PALADINO_FEATURES, PALADINO_LEVELS, PALADINO_POWERS,
} from "./powers/classGroupC";

export interface ClassFeature {
  name: string;
  description: string;
  level?: number;
}

export interface ClassPath {
  id: string;
  name: string;
  keyAttribute: AttrKey;
  description: string;
  // Magias aprendidas ao longo da carreira (regras do Caminho).
  learnsOnlyOddLevels?: boolean; // Feiticeiro: 1 magia só em níveis ímpares (3º, 5º…)
  extraStartingSpells?: number;  // Mago: +1 magia inicial (4 no total)
  extraSpellPerNewCircle?: boolean; // Mago: +1 magia ao alcançar cada novo círculo
}

export interface SpellcastingInfo {
  tradition: "arcana" | "divina";
  keyAttribute: AttrKey | null; // null quando depende do Caminho (Arcanista)
  startingSpells: number;
  schoolChoiceCount?: number;   // Bardo/Druida: escolhem N escolas (permanente)
  maxCircle: 4 | 5;             // Bardo/Druida nunca passam do 4º círculo
  circleLevel: Record<number, number>; // círculo -> nível de classe em que é liberado
  learnsEvenLevelsOnly: boolean; // Bardo/Druida: 1 magia por nível PAR (em vez de todo nível)
}

export interface GodChoice {
  allowedGodIds: string[]; // vazio = qualquer deus maior
  allowNone: boolean;      // Paladino do bem / Clérigo do Panteão
}

export interface TormentaClass {
  id: string;
  name: string;
  icon: string;
  description: string;
  flavor: string;
  pvBase: number;     // PV no 1º nível, antes de somar Constituição
  pvPerLevel: number; // PV por nível adicional, antes de somar Constituição
  pmPerLevel: number; // PM por nível (soma-se o atributo-chave, se conjurador)
  skillsFixed: string[];   // ids de perícia; "a|b" = escolher uma entre as duas
  skillChoices: string[];  // pool de perícias à escolha
  skillChoiceCount: number; // perícias da lista de classe (some Inteligência para o total)
  proficiencies: string[];
  level1Features: ClassFeature[];
  features: ClassFeatureRow[]; // habilidades de classe de todos os níveis
  levels: ClassLevelRow[];     // tabela de progressão 1–20 (nome das habilidades)
  powers: Power[];             // lista de poderes de classe (sem Aumento de Atributo)
  paths?: ClassPath[];         // Arcanista: Bruxo / Feiticeiro / Mago
  lineages?: Lineage[];        // Arcanista/Feiticeiro
  spellcasting: SpellcastingInfo | null;
  godChoice?: GodChoice;       // Clérigo / Druida / Paladino
  source: "JdA";
  page: number;
}

// Círculos de conjuradores completos (Arcanista, Clérigo): 2º no 5º nível, a cada 4 níveis.
const FULL_CIRCLES: Record<number, number> = { 1: 1, 2: 5, 3: 9, 4: 13, 5: 17 };
// Conjuradores por escola (Bardo, Druida): 2º no 6º, 3º no 10º, 4º no 14º.
const SCHOOL_CIRCLES: Record<number, number> = { 1: 1, 2: 6, 3: 10, 4: 14 };

const lvl1 = (f: ClassFeatureRow[]): ClassFeature[] => f.filter((x) => x.level === 1);

export const CLASSES: TormentaClass[] = [
  {
    id: "arcanista", name: "Arcanista", icon: "🧙",
    description: "Conjurador arcano que domina a magia por estudo, foco ou dom de sangue.",
    flavor: "Frágil no início, mas capaz de dobrar a realidade e liderar conforme ganha experiência.",
    pvBase: 8, pvPerLevel: 2, pmPerLevel: 6,
    skillsFixed: ["misticismo", "vontade"],
    skillChoices: ["conhecimento", "diplomacia", "enganacao", "guerra", "iniciativa", "intimidacao", "intuicao", "investigacao", "nobreza", "oficio", "percepcao"],
    skillChoiceCount: 2, proficiencies: [],
    level1Features: lvl1(ARCANISTA_FEATURES), features: ARCANISTA_FEATURES, levels: ARCANISTA_LEVELS, powers: ARCANISTA_POWERS,
    paths: [
      { id: "bruxo", name: "Bruxo", keyAttribute: "int", description: ARCANISTA_PATH_RULES.bruxo },
      { id: "feiticeiro", name: "Feiticeiro", keyAttribute: "car", description: ARCANISTA_PATH_RULES.feiticeiro, learnsOnlyOddLevels: true },
      { id: "mago", name: "Mago", keyAttribute: "int", description: ARCANISTA_PATH_RULES.mago, extraStartingSpells: 1, extraSpellPerNewCircle: true },
    ],
    lineages: ARCANISTA_LINEAGES,
    spellcasting: { tradition: "arcana", keyAttribute: null, startingSpells: 3, maxCircle: 5, circleLevel: FULL_CIRCLES, learnsEvenLevelsOnly: false },
    source: "JdA", page: 36,
  },
  {
    id: "barbaro", name: "Bárbaro", icon: "🪓",
    description: "Combatente primitivo que luta por instinto e entra em fúria.",
    flavor: "Troca calma por força bruta e resistência animalesca em combate.",
    pvBase: 24, pvPerLevel: 6, pmPerLevel: 3,
    skillsFixed: ["fortitude", "luta"],
    skillChoices: ["adestramento", "atletismo", "cavalgar", "iniciativa", "intimidacao", "oficio", "percepcao", "pontaria", "sobrevivencia", "vontade"],
    skillChoiceCount: 4, proficiencies: ["Armas marciais", "Escudos"],
    level1Features: lvl1(BARBARO_FEATURES), features: BARBARO_FEATURES, levels: BARBARO_LEVELS, powers: BARBARO_POWERS,
    spellcasting: null, source: "JdA", page: 40,
  },
  {
    id: "bardo", name: "Bardo", icon: "🎻",
    description: "Artista versátil que inspira aliados e lança magias por meio da sua arte.",
    flavor: "Face do grupo: negocia, inspira e resolve com a solução certa para cada ocasião.",
    pvBase: 12, pvPerLevel: 3, pmPerLevel: 4,
    skillsFixed: ["atuacao", "reflexos"],
    skillChoices: ["acrobacia", "cavalgar", "conhecimento", "diplomacia", "enganacao", "furtividade", "iniciativa", "intuicao", "investigacao", "jogatina", "ladinagem", "luta", "misticismo", "nobreza", "percepcao", "pontaria", "vontade"],
    skillChoiceCount: 6, proficiencies: ["Armas marciais"],
    level1Features: lvl1(BARDO_FEATURES), features: BARDO_FEATURES, levels: BARDO_LEVELS, powers: BARDO_POWERS,
    spellcasting: { tradition: "arcana", keyAttribute: "car", startingSpells: 2, schoolChoiceCount: 3, maxCircle: 4, circleLevel: SCHOOL_CIRCLES, learnsEvenLevelsOnly: true },
    source: "JdA", page: 43,
  },
  {
    id: "bucaneiro", name: "Bucaneiro", icon: "🏴‍☠️",
    description: "Aventureiro dos mares, ousado e esquivo, que luta com audácia.",
    flavor: "Confia na leal tripulação, na esperteza e na sorte para sair de qualquer enrascada.",
    pvBase: 16, pvPerLevel: 4, pmPerLevel: 3,
    skillsFixed: ["luta|pontaria", "reflexos"],
    skillChoices: ["acrobacia", "atletismo", "atuacao", "enganacao", "fortitude", "furtividade", "iniciativa", "intimidacao", "jogatina", "luta", "oficio", "percepcao", "pilotagem", "pontaria"],
    skillChoiceCount: 4, proficiencies: ["Armas marciais"],
    level1Features: lvl1(BUCANEIRO_FEATURES), features: BUCANEIRO_FEATURES, levels: BUCANEIRO_LEVELS, powers: BUCANEIRO_POWERS,
    spellcasting: null, source: "JdA", page: 46,
  },
  {
    id: "cacador", name: "Caçador", icon: "🏹",
    description: "Especialista em sobrevivência nos ermos e em abater presas.",
    flavor: "Estuda, persegue e elimina a presa com paciência e astúcia.",
    pvBase: 16, pvPerLevel: 4, pmPerLevel: 4,
    skillsFixed: ["luta|pontaria", "sobrevivencia"],
    skillChoices: ["adestramento", "atletismo", "cavalgar", "cura", "fortitude", "furtividade", "iniciativa", "investigacao", "luta", "oficio", "percepcao", "pontaria", "reflexos"],
    skillChoiceCount: 6, proficiencies: ["Armas marciais", "Escudos"],
    level1Features: lvl1(CACADOR_FEATURES), features: CACADOR_FEATURES, levels: CACADOR_LEVELS, powers: CACADOR_POWERS,
    spellcasting: null, source: "JdA", page: 49,
  },
  {
    id: "cavaleiro", name: "Cavaleiro", icon: "🛡️",
    description: "Combatente honrado que suporta golpes para proteger os outros.",
    flavor: "Herdeiro da tradição da cavalaria, guiado por juramentos e código de conduta.",
    pvBase: 20, pvPerLevel: 5, pmPerLevel: 3,
    skillsFixed: ["fortitude", "luta"],
    skillChoices: ["adestramento", "atletismo", "cavalgar", "diplomacia", "guerra", "iniciativa", "intimidacao", "nobreza", "percepcao", "vontade"],
    skillChoiceCount: 2, proficiencies: ["Armas marciais", "Armaduras pesadas", "Escudos"],
    level1Features: lvl1(CAVALEIRO_FEATURES), features: CAVALEIRO_FEATURES, levels: CAVALEIRO_LEVELS, powers: CAVALEIRO_POWERS,
    spellcasting: null, source: "JdA", page: 52,
  },
  {
    id: "clerigo", name: "Clérigo", icon: "⚕️",
    description: "Sacerdote devoto que realiza milagres com magias divinas.",
    flavor: "Agente terreno de um deus maior, treinado também em armaduras e escudos.",
    pvBase: 16, pvPerLevel: 4, pmPerLevel: 5,
    skillsFixed: ["religiao", "vontade"],
    skillChoices: ["conhecimento", "cura", "diplomacia", "fortitude", "iniciativa", "intuicao", "luta", "misticismo", "nobreza", "oficio", "percepcao"],
    skillChoiceCount: 2, proficiencies: ["Armaduras pesadas", "Escudos"],
    level1Features: lvl1(CLERIGO_FEATURES), features: CLERIGO_FEATURES, levels: CLERIGO_LEVELS, powers: CLERIGO_POWERS,
    spellcasting: { tradition: "divina", keyAttribute: "sab", startingSpells: 3, maxCircle: 5, circleLevel: FULL_CIRCLES, learnsEvenLevelsOnly: false },
    godChoice: { allowedGodIds: [], allowNone: true },
    source: "JdA", page: 56,
  },
  {
    id: "druida", name: "Druida", icon: "🌿",
    description: "Guardião do mundo selvagem, devoto de Allihanna, Megalokk ou Oceano.",
    flavor: "Vive entre animais e plantas e pode assumir formas selvagens.",
    pvBase: 16, pvPerLevel: 4, pmPerLevel: 4,
    skillsFixed: ["sobrevivencia", "vontade"],
    skillChoices: ["adestramento", "atletismo", "cavalgar", "conhecimento", "cura", "fortitude", "iniciativa", "intuicao", "luta", "misticismo", "oficio", "percepcao", "religiao"],
    skillChoiceCount: 4, proficiencies: ["Escudos"],
    level1Features: lvl1(DRUIDA_FEATURES), features: DRUIDA_FEATURES, levels: DRUIDA_LEVELS, powers: DRUIDA_POWERS,
    spellcasting: { tradition: "divina", keyAttribute: "sab", startingSpells: 2, schoolChoiceCount: 3, maxCircle: 4, circleLevel: SCHOOL_CIRCLES, learnsEvenLevelsOnly: true },
    godChoice: { allowedGodIds: ["allihanna", "megalokk", "oceano"], allowNone: false },
    source: "JdA", page: 60,
  },
  {
    id: "guerreiro", name: "Guerreiro", icon: "⚔️",
    description: "Especialista em técnicas de combate com armas.",
    flavor: "Versátil e disciplinado: usa qualquer arma e estratégia para vencer a luta.",
    pvBase: 20, pvPerLevel: 5, pmPerLevel: 3,
    skillsFixed: ["luta|pontaria", "fortitude"],
    skillChoices: ["adestramento", "atletismo", "cavalgar", "guerra", "iniciativa", "intimidacao", "luta", "oficio", "percepcao", "pontaria", "reflexos"],
    skillChoiceCount: 2, proficiencies: ["Armas marciais", "Armaduras pesadas", "Escudos"],
    level1Features: lvl1(GUERREIRO_FEATURES), features: GUERREIRO_FEATURES, levels: GUERREIRO_LEVELS, powers: GUERREIRO_POWERS,
    spellcasting: null, source: "JdA", page: 64,
  },
  {
    id: "inventor", name: "Inventor", icon: "⚙️",
    description: "Engenhoqueiro, alquimista ou ferreiro que resolve problemas com invenções.",
    flavor: "Inconformado com o que existe, aplica ciência para criar itens e engenhocas.",
    pvBase: 12, pvPerLevel: 3, pmPerLevel: 4,
    skillsFixed: ["oficio", "vontade"],
    skillChoices: ["conhecimento", "cura", "diplomacia", "fortitude", "iniciativa", "investigacao", "luta", "misticismo", "oficio", "pilotagem", "percepcao", "pontaria"],
    skillChoiceCount: 4, proficiencies: [],
    level1Features: lvl1(INVENTOR_FEATURES), features: INVENTOR_FEATURES, levels: INVENTOR_LEVELS, powers: INVENTOR_POWERS,
    spellcasting: null, source: "JdA", page: 67,
  },
  {
    id: "ladino", name: "Ladino", icon: "🗡️",
    description: "Aventureiro furtivo, esperto e versátil, que explora pontos fracos.",
    flavor: "Arrombamento, infiltração e golpes certeiros em quem está distraído.",
    pvBase: 12, pvPerLevel: 3, pmPerLevel: 4,
    skillsFixed: ["ladinagem", "reflexos"],
    skillChoices: ["acrobacia", "atletismo", "atuacao", "cavalgar", "conhecimento", "diplomacia", "enganacao", "furtividade", "iniciativa", "intimidacao", "intuicao", "investigacao", "jogatina", "luta", "oficio", "percepcao", "pilotagem", "pontaria"],
    skillChoiceCount: 8, proficiencies: [],
    level1Features: lvl1(LADINO_FEATURES), features: LADINO_FEATURES, levels: LADINO_LEVELS, powers: LADINO_POWERS,
    spellcasting: null, source: "JdA", page: 72,
  },
  {
    id: "lutador", name: "Lutador", icon: "🥊",
    description: "Especialista em combate desarmado, resistente e perseverante.",
    flavor: "Enfrenta o perigo com as próprias mãos, treinando à exaustão.",
    pvBase: 20, pvPerLevel: 5, pmPerLevel: 3,
    skillsFixed: ["fortitude", "luta"],
    skillChoices: ["acrobacia", "adestramento", "atletismo", "enganacao", "furtividade", "iniciativa", "intimidacao", "oficio", "percepcao", "pontaria", "reflexos"],
    skillChoiceCount: 4, proficiencies: [],
    level1Features: lvl1(LUTADOR_FEATURES), features: LUTADOR_FEATURES, levels: LUTADOR_LEVELS, powers: LUTADOR_POWERS,
    spellcasting: null, source: "JdA", page: 75,
  },
  {
    id: "nobre", name: "Nobre", icon: "👑",
    description: "Líder cuja influência, recursos e palavras são suas armas.",
    flavor: "Organiza os outros, abre portas fechadas e inspira aliados.",
    pvBase: 16, pvPerLevel: 4, pmPerLevel: 4,
    skillsFixed: ["diplomacia|intimidacao", "vontade"],
    skillChoices: ["adestramento", "atuacao", "cavalgar", "conhecimento", "diplomacia", "enganacao", "fortitude", "guerra", "iniciativa", "intimidacao", "intuicao", "investigacao", "jogatina", "luta", "nobreza", "oficio", "percepcao", "pontaria"],
    skillChoiceCount: 4, proficiencies: ["Armas marciais", "Armaduras pesadas", "Escudos"],
    level1Features: lvl1(NOBRE_FEATURES), features: NOBRE_FEATURES, levels: NOBRE_LEVELS, powers: NOBRE_POWERS,
    spellcasting: null, source: "JdA", page: 78,
  },
  {
    id: "paladino", name: "Paladino", icon: "🕊️",
    description: "Soldado do bem e da justiça, campeão dos deuses bondosos.",
    flavor: "Segue um código rígido, cura pelas mãos e desfere golpes divinos.",
    pvBase: 20, pvPerLevel: 5, pmPerLevel: 3,
    skillsFixed: ["luta", "vontade"],
    skillChoices: ["adestramento", "atletismo", "cavalgar", "cura", "diplomacia", "fortitude", "guerra", "iniciativa", "intuicao", "nobreza", "percepcao", "religiao"],
    skillChoiceCount: 2, proficiencies: ["Armas marciais", "Armaduras pesadas", "Escudos"],
    level1Features: lvl1(PALADINO_FEATURES), features: PALADINO_FEATURES, levels: PALADINO_LEVELS, powers: PALADINO_POWERS,
    spellcasting: null,
    godChoice: { allowedGodIds: ["azgher", "khalmyr", "lena", "lin-wu", "marah", "tanna-toh", "thyatis", "valkaria"], allowNone: true },
    source: "JdA", page: 81,
  },
];

export const CLASS_BY_ID: Record<string, TormentaClass> = Object.fromEntries(
  CLASSES.map((c) => [c.id, c]),
);

type ClassRef = TormentaClass | string;
const resolve = (c: ClassRef): TormentaClass | undefined => (typeof c === "string" ? CLASS_BY_ID[c] : c);

// PV máximo: no 1º nível, PV inicial + Con; em cada nível seguinte, PV/nível + Con
// (mínimo 1 por nível — "sempre ganha pelo menos 1 PV ao subir de nível", pág. 34).
// `con` é o VALOR do atributo (JdA não usa modificador).
export function pvMax(classe: ClassRef, nivel: number, con: number): number {
  const cls = resolve(classe);
  if (!cls || nivel < 1) return 1;
  let total = Math.max(1, cls.pvBase + con);
  for (let l = 2; l <= nivel; l++) total += Math.max(1, cls.pvPerLevel + con);
  return total;
}

// PM máximo: PM por nível x nível + atributo-chave (valor direto; 0 para
// não conjuradores). Bônus pontuais (Paladino: + Carisma no 1º nível; poderes
// como Poder Mágico e Vontade de Ferro) entram em `extra`, calculados pela ficha.
export function pmMax(classe: ClassRef, nivel: number, atributoChave = 0, extra = 0): number {
  const cls = resolve(classe);
  if (!cls || nivel < 1) return 0;
  return Math.max(0, cls.pmPerLevel * nivel + atributoChave + extra);
}

// Total de perícias treinadas na criação: as da classe + Inteligência (mín. 0).
export function totalPericiasTreinadas(classe: ClassRef, inteligencia: number): number {
  const cls = resolve(classe);
  if (!cls) return 0;
  return cls.skillChoiceCount + Math.max(0, inteligencia);
}
