import type { PlaySystem } from "@/components/play/theme";
import { SYSTEM_ORDER } from "@/components/ui/systemArt";

// Fichas de vitrine da landing. Cada sistema tem o seu formato: rótulos de
// defesa, barras (vida + sanidade/PM/humanidade), atributos e perícias como o
// próprio sistema escreve. O sorteio só roda em handler de clique.

export interface HeroStat { abbr: string; score: string; mod?: string }
export interface HeroSkill { name: string; mod: string; prof: boolean }
export interface HeroBar { label: string; value: number; max: number; color: string }

export interface HeroSheet {
  system: PlaySystem;
  sysLabel: string;
  name: string;
  subtitle: string;
  defLabel: string;
  def: string;
  bars: HeroBar[];
  stats: HeroStat[];
  skills: HeroSkill[];
  badge: string;
  /** Dado da rolagem no balão ("d20", "d100"...). */
  die: string;
}

const pick = <T,>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
const int = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const sign = (n: number) => (n >= 0 ? `+${n}` : String(n));
const hpColor = (v: number, max: number) => (v / max > 0.6 ? "#22c55e" : v / max > 0.3 ? "#f59e0b" : "#ef4444");
function pickN<T>(a: readonly T[], n: number): T[] {
  const c = [...a];
  const out: T[] = [];
  while (out.length < n && c.length) out.push(c.splice(Math.floor(Math.random() * c.length), 1)[0]);
  return out;
}
function hp(max: number): HeroBar {
  const v = int(Math.ceil(max * 0.25), max);
  return { label: "Pontos de vida", value: v, max, color: hpColor(v, max) };
}

function dnd(): HeroSheet {
  const cls = pick([
    { c: "Guerreiro", sub: "Campeão", skills: ["Atletismo", "Intimidação", "Percepção"] },
    { c: "Mago", sub: "Escola da Evocação", skills: ["Arcanismo", "História", "Investigação"] },
    { c: "Ladino", sub: "Arquétipo Ladrão", skills: ["Furtividade", "Prestidigitação", "Enganação"] },
    { c: "Clérigo", sub: "Domínio da Vida", skills: ["Medicina", "Religião", "Intuição"] },
    { c: "Bardo", sub: "Colégio do Saber", skills: ["Atuação", "Persuasão", "Enganação"] },
    { c: "Patrulheiro", sub: "Caçador", skills: ["Sobrevivência", "Natureza", "Percepção"] },
    { c: "Paladino", sub: "Juramento de Devoção", skills: ["Religião", "Atletismo", "Persuasão"] },
  ]);
  const lvl = int(1, 12);
  const prof = 2 + Math.floor((lvl - 1) / 4);
  const stats = pickN(["FOR", "DES", "CON", "INT", "SAB", "CAR"], 3).map((abbr, i) => {
    const s = i === 0 ? int(16, 20) : int(10, 16);
    return { abbr, score: String(s), mod: sign(Math.floor((s - 10) / 2)) };
  });
  return {
    system: "dnd", sysLabel: "5ª Edição (SRD)", die: "d20",
    name: pick(["Thorin Ferreiro", "Lyraniel Starblade", "Katara da Luz", "Vex Sombrático", "Bram Alegrote", "Hrunk Trovão", "Sylva Verdeflor", "Edda Martelo-Rubro"]),
    subtitle: `${cls.c} · Nível ${lvl} · ${pick(["Anão", "Elfo", "Humano", "Halfling", "Meio-Orc", "Tiefling", "Draconato", "Gnomo"])}`,
    defLabel: "CA", def: String(int(12, 19)),
    bars: [hp(lvl * int(6, 10) + 4)],
    stats,
    skills: cls.skills.map((name, i) => ({ name, mod: sign(int(1, 4) + (i < 2 ? prof : 0)), prof: i < 2 })),
    badge: cls.sub,
  };
}

function tormenta(): HeroSheet {
  const cls = pick([
    { c: "Guerreiro", skills: ["Luta", "Fortitude", "Intimidação"] },
    { c: "Arcanista", skills: ["Misticismo", "Conhecimento", "Vontade"] },
    { c: "Bucaneiro", skills: ["Acrobacia", "Reflexos", "Enganação"] },
    { c: "Clérigo", skills: ["Religião", "Cura", "Vontade"] },
    { c: "Inventor", skills: ["Ofício", "Conhecimento", "Pontaria"] },
    { c: "Caçador", skills: ["Sobrevivência", "Pontaria", "Percepção"] },
    { c: "Cavaleiro", skills: ["Luta", "Cavalgar", "Diplomacia"] },
  ]);
  const lvl = int(1, 12);
  const pv = lvl * int(4, 6) + 16;
  const pm = lvl * int(3, 6);
  return {
    system: "tormenta", sysLabel: "Tormenta 20", die: "d20",
    name: pick(["Kaela Ventoforte", "Bror Pedrapeito", "Lirian da Torre", "Zaghar Cascobravo", "Nimue Cardo", "Tobias Areia-Rubra"]),
    subtitle: `${cls.c} · Nível ${lvl} · ${pick(["Humano", "Anão", "Elfo", "Qareen", "Minotauro", "Goblin", "Lefou", "Hynne", "Dahllan"])}`,
    defLabel: "Defesa", def: String(int(14, 26)),
    bars: [hp(pv), { label: "Pontos de mana", value: int(Math.ceil(pm / 3), pm), max: pm, color: "#60a5fa" }],
    stats: pickN(["FOR", "DES", "CON", "INT", "SAB", "CAR"], 3).map((abbr, i) => ({ abbr, score: sign(i === 0 ? int(3, 5) : int(-1, 3)) })),
    skills: cls.skills.map((name, i) => ({ name, mod: sign(int(2, 6) + (i < 2 ? 2 + Math.floor(lvl / 2) : Math.floor(lvl / 2))), prof: i < 2 })),
    badge: `Devoto de ${pick(["Khalmyr", "Valkaria", "Tanna-Toh", "Lena", "Azgher", "Wynna", "Allihanna", "Nimb"])}`,
  };
}

function ordem(): HeroSheet {
  const cls = pick([
    { c: "Combatente", trilha: pick(["Aniquilador", "Comandante de Campo", "Guerreiro", "Operações Especiais"]), skills: ["Luta", "Pontaria", "Fortitude"] },
    { c: "Especialista", trilha: pick(["Atirador de Elite", "Infiltrador", "Médico de Campo", "Técnico"]), skills: ["Investigação", "Tecnologia", "Percepção"] },
    { c: "Ocultista", trilha: pick(["Conduíte", "Flagelador", "Graduado", "Intuitivo"]), skills: ["Ocultismo", "Vontade", "Religião"] },
  ]);
  const nex = pick([5, 10, 25, 35, 50, 65]);
  const pv = 12 + Math.round(nex / 5) * int(3, 4);
  const san = 12 + Math.round(nex / 5) * int(2, 4);
  return {
    system: "ordem", sysLabel: "Ordem Paranormal", die: "d20",
    name: pick(["Helena Duarte", "Caio Menezes", "Íris Valadão", "Renato Siqueira", "Bianca Lourenço", "Otávio Pires"]),
    subtitle: `${cls.c} · NEX ${nex}% · ${pick(["Acadêmico", "Agente de Saúde", "Militar", "Investigador", "Policial", "T.I.", "Cientista Forense"])}`,
    defLabel: "Defesa", def: String(int(11, 19)),
    bars: [hp(pv), { label: "Sanidade", value: int(Math.ceil(san / 3), san), max: san, color: "#e4eaf6" }],
    stats: pickN(["AGI", "FOR", "INT", "PRE", "VIG"], 3).map((abbr, i) => ({ abbr, score: String(i === 0 ? int(3, 5) : int(0, 3)) })),
    skills: cls.skills.map((name, i) => ({ name, mod: sign(i < 2 ? pick([5, 10, 15]) : 0), prof: i < 2 })),
    badge: cls.trilha,
  };
}

function cthulhu(): HeroSheet {
  const occ = pick([
    { o: "Antiquário", skills: ["Avaliação", "História", "Biblioteconomia"] },
    { o: "Detetive Particular", skills: ["Encontrar", "Disfarce", "Psicologia"] },
    { o: "Jornalista", skills: ["Persuasão", "Biblioteconomia", "Psicologia"] },
    { o: "Médico", skills: ["Medicina", "Primeiros Socorros", "Ciência"] },
    { o: "Professor", skills: ["Biblioteconomia", "Língua", "Psicologia"] },
    { o: "Arqueólogo", skills: ["Arqueologia", "Navegação", "Encontrar"] },
  ]);
  const pv = int(9, 15);
  const san = int(35, 80);
  return {
    system: "cthulhu", sysLabel: "Call of Cthulhu 7e", die: "d100",
    name: pick(["Edith Morrow", "Walter Grayson", "Amelia Hart", "Silas Crane", "Harriet Vance", "Jonah Pell"]),
    subtitle: `${occ.o} · ${int(24, 61)} anos · ${pick(["1920s", "Era Moderna"])}`,
    defLabel: "Sorte", def: String(int(25, 85)),
    bars: [hp(pv), { label: "Sanidade", value: san, max: 99, color: "#a3b86c" }],
    stats: pickN(["FOR", "CON", "TAM", "DES", "APA", "INT", "POD", "EDU"], 3).map((abbr) => {
      const s = int(35, 85);
      return { abbr, score: String(s), mod: `${Math.floor(s / 2)} · ${Math.floor(s / 5)}` };
    }),
    skills: occ.skills.map((name, i) => ({ name, mod: `${i < 2 ? int(50, 80) : int(20, 45)}%`, prof: i < 2 })),
    badge: "Investigador",
  };
}

function starwars(): HeroSheet {
  const cls = pick([
    { c: "Piloto", skills: ["Pilotagem", "Reflexos", "Percepção"] },
    { c: "Diplomata", skills: ["Diplomacia", "Intuição", "Enganação"] },
    { c: "Mandaloriano", skills: ["Luta", "Pontaria", "Fortitude"] },
    { c: "Explorador", skills: ["Sobrevivência", "Percepção", "Atletismo"] },
    { c: "Engenheiro", skills: ["Mecânica", "Computadores", "Pilotagem"] },
    { c: "Pirata Espacial", skills: ["Pontaria", "Enganação", "Pilotagem"] },
    { c: "Padawan Jedi", skills: ["Luta", "Vontade", "Acrobacia"] },
  ]);
  const lvl = int(1, 10);
  return {
    system: "starwars", sysLabel: "Star Wars · Além da Fronteira", die: "d20",
    name: pick(["Kael Voss", "Ryn Tadesh", "Mira Solune", "Dax Orren", "Tessa Quell", "Jorin Halk"]),
    subtitle: `${cls.c} · Nível ${lvl} · ${pick(["Humano", "Bothan", "Cathar", "Duros", "Falleen", "Iktotchi", "Cerean"])}`,
    defLabel: "Defesa", def: String(int(12, 22)),
    bars: [hp(lvl * int(5, 8) + 12)],
    stats: pickN(["AGI", "INT", "FOR", "VIG", "PRE", "SEN"], 3).map((abbr, i) => ({ abbr, score: sign(i === 0 ? int(2, 4) : int(-1, 2)) })),
    skills: cls.skills.map((name, i) => ({ name, mod: sign(int(1, 4) + (i < 2 ? 5 : 0)), prof: i < 2 })),
    badge: pick(["O Lado da Luz", "O Equilíbrio", "O Lado Negro"]),
  };
}

function cyberpunk(): HeroSheet {
  const role = pick([
    { r: "Solo", ab: "Consciência de Combate", skills: ["Armas Curtas", "Esquiva", "Percepção"] },
    { r: "Netrunner", ab: "Interface", skills: ["Eletrônica", "Programação", "Furtividade"] },
    { r: "Techie", ab: "Criador", skills: ["Tecnologia Básica", "Eletrônica", "Armas Pesadas"] },
    { r: "Medtech", ab: "Medicina", skills: ["Primeiros Socorros", "Paramédico", "Percepção"] },
    { r: "Fixer", ab: "Operador", skills: ["Negociação", "Conversação", "Etiqueta de Rua"] },
    { r: "Nômade", ab: "Moto", skills: ["Dirigir Veículo", "Armas Longas", "Sobrevivência"] },
  ]);
  const emp = int(4, 8);
  const hum = emp * 10 - int(0, 18);
  return {
    system: "cyberpunk", sysLabel: "Cyberpunk RED", die: "d10",
    name: pick(["Vex 'Nyx' Moreau", "Kenji 'Static' Ruiz", "Lola 'Patch' Okafor", "Dante 'Torque' Ilic", "Mei 'Ghost' Tanaka"]),
    subtitle: `${role.r} · Grau ${int(4, 7)} · ${pick(["Watson", "Heywood", "Pacifica", "Santo Domingo", "Westbrook"])}`,
    defLabel: "SP", def: String(pick([7, 11, 12, 13])),
    bars: [hp(int(30, 55)), { label: "Humanidade", value: hum, max: emp * 10, color: "#e879f9" }],
    stats: pickN(["INT", "REF", "DES", "TEC", "CAR", "VON", "SOR", "MOV", "COR", "EMP"], 3).map((abbr, i) => ({ abbr, score: String(i === 0 ? int(6, 8) : int(3, 7)) })),
    skills: role.skills.map((name, i) => ({ name, mod: sign(i < 2 ? int(10, 14) : int(6, 9)), prof: i < 2 })),
    badge: `${role.ab} ${int(4, 7)}`,
  };
}

const MAKERS: Record<PlaySystem, () => HeroSheet> = { dnd, tormenta, ordem, cthulhu, starwars, cyberpunk };

/** Ficha aleatória, de preferência de outro sistema que o atual. */
export function randomHeroSheet(current?: PlaySystem): HeroSheet {
  const options = SYSTEM_ORDER.filter((s) => s !== current);
  return MAKERS[pick(options)]();
}

/** Valores falsos para as tiras do caça-níquel (mesmo formato do campo real). */
export function fillerFor(value: string): string[] {
  const out: string[] = [];
  const num = value.match(/^([+-]?)(\d+)(%?)$/);
  for (let i = 0; i < 7; i++) {
    if (num) {
      const n = int(0, Math.max(20, Number(num[2]) * 2));
      out.push(num[1] || num[3] ? (num[3] ? `${n}%` : sign(n)) : String(n));
    } else {
      out.push(value.split("").sort(() => Math.random() - 0.5).join(""));
    }
  }
  return out;
}

/** Ficha fixa da primeira pintura: o servidor e o cliente precisam gerar o mesmo HTML. */
export const FIRST_SHEET: HeroSheet = {
  system: "dnd", sysLabel: "5ª Edição (SRD)", die: "d20",
  name: "Thorin Ferreiro", subtitle: "Guerreiro · Nível 8 · Anão", defLabel: "CA", def: "18",
  bars: [{ label: "Pontos de vida", value: 72, max: 86, color: "#22c55e" }],
  stats: [{ abbr: "FOR", score: "20", mod: "+5" }, { abbr: "DES", score: "14", mod: "+2" }, { abbr: "CON", score: "18", mod: "+4" }],
  skills: [{ name: "Atletismo", mod: "+9", prof: true }, { name: "Percepção", mod: "+4", prof: false }, { name: "Intimidação", mod: "+7", prof: true }],
  badge: "Campeão",
};
