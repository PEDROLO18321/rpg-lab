import { prisma } from "@/lib/prisma";
import { parseJsonField } from "@/lib/characterTransfer";
import type { PlaySystem } from "@/components/play/theme";
import { OTHER_SUBRACE_NAMES, RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { RACE_BY_ID as TORMENTA_RACE } from "@/lib/tormenta/races";
import { CLASS_BY_ID as TORMENTA_CLASS } from "@/lib/tormenta/classes";
import { OCCUPATIONS } from "@/lib/cthulhu/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { CLASS_BY_ID as STARWARS_CLASS } from "@/lib/starwars/classes";
import { getRole } from "@/lib/cyberpunk/data";
import { SYSTEM_COPY, systemFromSlug } from "./systemCopy";

// Resumo de personagem de qualquer sistema, no formato que o Salão, a base e a
// lista leem. Os seis cartões antigos repetiam o mesmo select/mapeamento; aqui
// ele mora uma vez. Só colunas escalares entram no select: a ficha guarda listas
// inteiras em coluna Json que o cartão nunca mostra.

export interface Vital { label: string; current: number; max: number }

export interface CharacterSummary {
  id: string;
  system: PlaySystem;
  name: string;
  portraitUrl: string | null;
  /** ISO: Date não atravessa a fronteira servidor/cliente. */
  updatedAt: string;
  /** Linha logo abaixo do nome (raça · classe, ocupação · idade…). */
  line: string | null;
  /** Selo curto (Nível 5, NEX 35%, Anos 1920…). */
  tag: string | null;
  vitals: Vital[];
}

const CLASS_ORDEM: Record<string, string> = { combatente: "Combatente", especialista: "Especialista", ocultista: "Ocultista" };
const join = (parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(" · ") || null;

const SHEETS = {
  dndSheet: {
    select: {
      race: true, level: true, hpCurrent: true, hpMax: true,
      classes: { select: { className: true, level: true }, orderBy: { level: "desc" as const } },
    },
  },
  tormentaSheet: { select: { race: true, className: true, level: true, pvCurrent: true, pvMax: true } },
  cthulhuSheet: { select: { occupation: true, era: true, age: true, sanCurrent: true, sanMax: true } },
  ordemSheet: { select: { className: true, origin: true, nex: true, sanCurrent: true, sanMax: true } },
  starWarsSheet: { select: { species: true, classes: true, level: true, pvCurrent: true, pvMax: true } },
  cyberpunkSheet: { select: { role: true, roleRank: true, hpCurrent: true, hpMax: true, humanity: true, humanityMax: true } },
};

type Row = Awaited<ReturnType<typeof query>>[number];

function query(userId: string, systems: PlaySystem[], take: number | undefined) {
  return prisma.character.findMany({
    where: { userId, system: { slug: { in: systems.map((s) => SYSTEM_COPY[s].slug) } } },
    select: { id: true, name: true, portraitUrl: true, updatedAt: true, system: { select: { slug: true } }, ...SHEETS },
    orderBy: { updatedAt: "desc" },
    take,
  });
}

function describe(system: PlaySystem, c: Row): Pick<CharacterSummary, "line" | "tag" | "vitals"> {
  switch (system) {
    case "dnd":
    case "dnd5": {
      const s = c.dndSheet;
      const first = s?.classes?.[0];
      // A ficha guarda slugs ("anao/colina", "guerreiro"); o cartão mostra o nome.
      const [raceId, subId] = (s?.race ?? "").split("/");
      const race = RACES.find((r) => r.id === raceId);
      const sub = race?.subraces.find((x) => x.id === subId)?.name ?? OTHER_SUBRACE_NAMES[subId];
      const raceLabel = race ? (sub ? `${race.name} (${sub})` : race.name) : (s?.race ?? null);
      const cls = CLASSES.find((x) => x.id === first?.className)?.name ?? first?.className ?? null;
      return { line: join([raceLabel, cls]), tag: `Nível ${first?.level ?? s?.level ?? 1}`, vitals: [{ label: "PV", current: s?.hpCurrent ?? 0, max: s?.hpMax ?? 1 }] };
    }
    case "tormenta": {
      const s = c.tormentaSheet;
      return {
        line: join([s?.race ? TORMENTA_RACE[s.race]?.name : null, s?.className ? TORMENTA_CLASS[s.className]?.name : null]),
        tag: `Nível ${s?.level ?? 1}`,
        vitals: [{ label: "PV", current: s?.pvCurrent ?? 0, max: s?.pvMax ?? 1 }],
      };
    }
    case "cthulhu": {
      const s = c.cthulhuSheet;
      const occ = OCCUPATIONS.find((o) => o.id === s?.occupation)?.name ?? s?.occupation ?? null;
      return {
        line: join([occ, s?.age ? `${s.age} anos` : null]),
        tag: s?.era === "1920s" ? "Anos 1920" : s?.era === "modern" ? "Moderno" : null,
        vitals: [{ label: "Sanidade", current: s?.sanCurrent ?? 50, max: s?.sanMax ?? 99 }],
      };
    }
    case "ordem": {
      const s = c.ordemSheet;
      return {
        line: join([s?.className ? CLASS_ORDEM[s.className] ?? s.className : null, s?.origin ? ORIGIN_BY_ID[s.origin]?.name : null]),
        tag: `NEX ${s?.nex ?? 5}%`,
        vitals: [{ label: "Sanidade", current: s?.sanCurrent ?? 0, max: s?.sanMax ?? 1 }],
      };
    }
    case "starwars": {
      const s = c.starWarsSheet;
      const levels = parseJsonField<Record<string, number>>(s?.classes, {});
      const primary = Object.keys(levels)[0];
      return {
        line: join([s?.species ? SPECIES_BY_ID[s.species]?.name : null, primary ? STARWARS_CLASS[primary]?.name : "Sem classe"]),
        tag: `Nível ${s?.level ?? 1}`,
        vitals: [{ label: "PV", current: s?.pvCurrent ?? 0, max: s?.pvMax ?? 1 }],
      };
    }
    case "cyberpunk": {
      const s = c.cyberpunkSheet;
      return {
        line: s ? join([getRole(s.role)?.name ?? s.role]) : null,
        tag: s ? `Grau ${s.roleRank ?? 4}` : null,
        vitals: [
          { label: "HP", current: s?.hpCurrent ?? 0, max: s?.hpMax ?? 35 },
          { label: "Humanidade", current: s?.humanity ?? 0, max: s?.humanityMax ?? 50 },
        ],
      };
    }
  }
}

/** Personagens do usuário nestes sistemas, dos mais recentes para os mais antigos. */
export async function loadCharacterSummaries(userId: string, systems: PlaySystem[], take?: number): Promise<CharacterSummary[]> {
  const rows = await query(userId, systems, take);
  const out: CharacterSummary[] = [];
  for (const c of rows) {
    const system = systemFromSlug(c.system.slug);
    if (!system) continue;
    out.push({
      id: c.id, system, name: c.name, portraitUrl: c.portraitUrl, updatedAt: c.updatedAt.toISOString(),
      ...describe(system, c),
    });
  }
  return out;
}

/** "há 3 dias" a partir de um ISO; calculado no servidor, então não diverge na hidratação. */
export function timeAgo(iso: string, now = Date.now()): string {
  const min = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (min < 1) return "agora há pouco";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  if (d < 30) return `há ${d} ${d === 1 ? "dia" : "dias"}`;
  const m = Math.round(d / 30);
  return m < 12 ? `há ${m} ${m === 1 ? "mês" : "meses"}` : "há mais de um ano";
}
