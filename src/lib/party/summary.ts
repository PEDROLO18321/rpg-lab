// ─── Ficha de jogador na visão do mestre (somente leitura) ───────────────────
// O mestre vê fichas de seis sistemas na mesma aba. Em vez de renderizar seis
// fichas completas, cada sistema é reduzido aqui a uma forma comum — vitais,
// atributos, estatísticas, perícias — e a UI é uma só. Nada aqui escreve.
import { parseJsonField } from "@/lib/characterTransfer";
import type { SystemKey } from "@/lib/campaign/registry";

import { RACES as DND_RACES, ABILITY_LABELS } from "@/lib/dnd/races";
import { CLASS_LABELS as DND_CLASS_LABELS } from "@/lib/dnd/classes";

import {
  ATTR_KEYS as T20_KEYS, ATTR_LABEL as T20_LABEL,
  SKILL_BY_ID as T20_SKILL, skillBonus as t20SkillBonus, type AttrKey as T20AttrKey,
} from "@/lib/tormenta/data";
import { CONDITION_BY_ID as T20_COND } from "@/lib/tormenta/conditions";
import { WEAPON_BY_ID as T20_WEAPON, ARMOR_BY_ID as T20_ARMOR, ARMORS as T20_ARMORS, GEAR_BY_ID as T20_GEAR } from "@/lib/tormenta/items";
import { GOD_BY_ID as T20_GOD } from "@/lib/tormenta/gods";
import { findPower, findSpell, grantingGods, legacySpellName } from "@/lib/tormenta/sheetRules";
import { condicoesNaFicha, defesaSobCondicoes, deslocamentoSobCondicoes } from "@/lib/tormenta/play";
import { RACE_BY_ID as T20_RACE } from "@/lib/tormenta/races";
import { CLASS_BY_ID as T20_CLASS } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID as T20_ORIGIN } from "@/lib/tormenta/origins";

import {
  ATTR_LABELS as COC_LABEL, SKILLS as COC_SKILLS, OCCUPATIONS as COC_OCC,
} from "@/lib/cthulhu/data";
import { CTHULHU_STATE_BY_ID } from "@/lib/cthulhu/states";

import { STATS as CP_STATS, getRole as cpRole, getSkillDef as cpSkill, skillBaseKey } from "@/lib/cyberpunk/data";
import { woundState } from "@/lib/cyberpunk/rules";

import {
  ATTR_KEYS as ORD_KEYS, ATTR_LABEL as ORD_LABEL, SKILL_BY_ID as ORD_SKILL,
  CLASS_BY_ID as ORD_CLASS, TRAIN_LABEL,
} from "@/lib/ordem/data";
import { ORIGIN_BY_ID as ORD_ORIGIN } from "@/lib/ordem/origins";

import {
  ATTR_KEYS as SW_KEYS, ATTR_LABEL as SW_LABEL,
  SKILL_GRADE_LABEL, PATH_LABEL,
} from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { CLASS_BY_ID as SW_CLASS } from "@/lib/starwars/classes";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { SKILL_BY_ID as SW_SKILL } from "@/lib/starwars/skills";

export interface PartyVital { label: string; current: number; max: number; temp: number }
export interface PartyAttr { label: string; value: number; detail?: string }
export interface PartyStat { label: string; value: string }
export interface PartySkill { name: string; detail: string }
/** Lista nomeada (poderes, magias, armas...) — o mestre lê, não calcula. */
export interface PartyListItem { name: string; detail?: string }
export interface PartyList { title: string; items: PartyListItem[] }

export interface PartySheet {
  id: string;
  name: string;
  portraitUrl: string | null;
  system: SystemKey;
  ownerName: string;
  /** Conta do jogador, para o nome abrir o perfil. */
  ownerId: string;
  linkedAt: string;
  /** Linha de identidade: "Anão · Guerreiro 3 · Nível 3". */
  subtitle: string;
  vitals: PartyVital[];
  attrs: PartyAttr[];
  stats: PartyStat[];
  skills: PartySkill[];
  /** Listas extras do sistema; vazias quando o sistema não as tem. */
  lists: PartyList[];
  conditions: string[];
  notes: string | null;
  /** Valores com que o personagem entra na iniciativa (colunas do combatente do sistema). */
  combatant: Record<string, number>;
}

/** Parte da ficha que depende do sistema; o resto vem do Character. */
type SystemPart = Omit<
  PartySheet,
  "id" | "name" | "portraitUrl" | "system" | "ownerName" | "ownerId" | "linkedAt" | "lists"
> & { lists?: PartyList[] };

// As colunas variam por sistema e o acesso é guiado pelo mapa BUILDERS. Como
// nada aqui escreve no banco, a tipagem frouxa não abre brecha de segurança.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

const vital = (label: string, current: unknown, max: unknown, temp: unknown = 0): PartyVital => ({
  label,
  current: Number(current) || 0,
  max: Number(max) || 0,
  temp: Number(temp) || 0,
});

const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

/** Junta as partes não vazias da linha de identidade. */
const line = (...parts: (string | null | undefined | false)[]) =>
  parts.filter(Boolean).join(" · ");

/** Nomes de condição vêm como string[] em coluna Json. */
const conditionsOf = (raw: unknown): string[] => {
  const list = parseJsonField<unknown[]>(raw, []);
  return Array.isArray(list) ? list.filter((c): c is string => typeof c === "string") : [];
};

// ── D&D 5e ───────────────────────────────────────────────────────────────────

function fromDnd(s: Row): SystemPart {
  const classes: Row[] = s.classes ?? [];
  const classLine = classes
    .map((c) => `${DND_CLASS_LABELS[c.className] ?? c.className} ${c.level}`)
    .join(" / ");
  const race = DND_RACES.find((r) => r.id === s.race)?.name ?? s.race;

  const attrs: PartyAttr[] = (["str", "dex", "con", "int", "wis", "cha"] as const).map((k) => ({
    label: ABILITY_LABELS[k],
    value: s[k],
    detail: signed(Math.floor((s[k] - 10) / 2)),
  }));

  const skills: PartySkill[] = (s.skills ?? [])
    .filter((sk: Row) => sk.proficient || sk.expertise)
    .map((sk: Row) => ({
      name: sk.skillName,
      detail: sk.expertise ? "Especialista" : "Proficiente",
    }));

  return {
    subtitle: line(race, classLine, `Nível ${s.level}`, s.background, s.alignment),
    vitals: [vital("PV", s.hpCurrent, s.hpMax, s.hpTemp)],
    combatant: { hp: s.hpCurrent, maxHp: s.hpMax, tempHp: s.hpTemp, ac: s.armorClass },
    attrs,
    stats: [
      { label: "CA", value: String(s.armorClass) },
      { label: "Iniciativa", value: signed(s.initiative) },
      { label: "Deslocamento", value: `${s.speed} pés` },
      { label: "Dados de Vida", value: s.hitDice ? `${s.hitDice} (${s.hitDiceUsed} usados)` : "—" },
      { label: "Inspiração", value: s.inspiration ? "Sim" : "Não" },
      { label: "XP", value: String(s.xp) },
    ],
    skills,
    conditions: conditionsOf(s.conditions),
    notes: null,
  };
}

// ── Tormenta 20 ──────────────────────────────────────────────────────────────

const strings = (raw: unknown): string[] => {
  const list = parseJsonField<unknown[]>(raw, []);
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === "string") : [];
};

function fromTormenta(s: Row): SystemPart {
  // JdA: o valor do atributo é o que se soma no teste — não há modificador.
  const val = (k: T20AttrKey): number => Number(k === "for" ? s.forca : s[k]) || 0;
  const attrs: PartyAttr[] = T20_KEYS.map((k) => ({ label: T20_LABEL[k], value: val(k) }));
  const level = Number(s.level) || 1;

  const trained = parseJsonField<Record<string, boolean>>(s.skills, {});
  const skills: PartySkill[] = Object.entries(trained)
    .filter(([, on]) => on)
    .map(([id]) => {
      const sk = T20_SKILL[id];
      return { name: sk?.name ?? id, detail: sk ? `Treinada ${signed(t20SkillBonus(level, val(sk.attr), true))}` : "Treinada" };
    });

  const bg = parseJsonField<Row>(s.background, {});

  // Poderes: nome salvo na ficha; o catálogo só completa deus/categoria (ids antigos caem no nome).
  const godName = s.godId ? T20_GOD[s.godId]?.name : undefined;
  const powers = parseJsonField<Row[]>(s.powers, []);
  const powerItems: PartyListItem[] = (Array.isArray(powers) ? powers : [])
    .filter((p) => p && typeof p.name === "string")
    .sort((a, b) => (Number(a.level) || 0) - (Number(b.level) || 0))
    .map((p) => {
      const cat = findPower({ id: String(p.id ?? ""), name: p.name, classId: p.classId });
      const concedido = p.category === "concedido" || cat?.category === "concedido";
      const gods = grantingGods(cat);
      const deus = concedido ? (godName && (gods.length === 0 || gods.includes(godName)) ? godName : gods.join("/")) : "";
      const attr = p.attrKey ? ` (${T20_LABEL[p.attrKey as T20AttrKey] ?? p.attrKey} +${p.attrAmount ?? 1})` : "";
      return {
        name: `${p.name}${attr}`,
        detail: line(concedido ? `Concedido${deus ? ` · ${deus}` : ""}` : null, p.level ? `nível ${p.level}` : null, p.fixed ? "automático" : null),
      };
    });

  const spellItems: PartyListItem[] = strings(s.spellsKnown).map((id) => {
    const sp = findSpell(id);
    return sp
      ? { name: sp.name, detail: `${sp.circle}º círculo · ${sp.school}` }
      : { name: legacySpellName(id), detail: "versão antiga" };
  });

  const weaponItems: PartyListItem[] = strings(s.weapons).map((id) => {
    const w = T20_WEAPON[id];
    return w ? { name: w.name, detail: `${w.damage} · ${w.critical}` } : { name: id };
  });

  const gearItems: PartyListItem[] = strings(s.equipment).map((e) => {
    const a = T20_ARMOR[e] ?? T20_ARMORS.find((x) => x.name === e);
    if (a) return { name: a.name, detail: `Defesa +${a.defenseBonus}` };
    return { name: T20_GEAR[e]?.name ?? e };
  });

  // Condições mudam a ficha: Defesa e deslocamento já com o acúmulo aplicado.
  const condIds = strings(s.conditions);
  const { r } = condicoesNaFicha(condIds);
  const defesa = defesaSobCondicoes(Number(s.defense) || 0, r);
  const desloc = deslocamentoSobCondicoes(Number(s.movement) || 0, r);
  const conditionNames = [...new Set(r.ativas)].map((id) => T20_COND[id]?.name ?? id);

  return {
    subtitle: line(
      T20_RACE[s.race]?.name ?? s.race,
      T20_CLASS[s.className]?.name ?? s.className,
      s.path,
      `Nível ${s.level}`,
      T20_ORIGIN[s.origin]?.name,
    ),
    vitals: [
      vital("PV", s.pvCurrent, s.pvMax, s.pvTemp),
      vital("PM", s.pmCurrent, s.pmMax, s.pmTemp),
    ],
    combatant: { pv: s.pvCurrent, maxPv: s.pvMax, pm: s.pmCurrent, maxPm: s.pmMax, defense: s.defense },
    attrs,
    stats: [
      { label: "Defesa", value: defesa.efetivo !== defesa.base ? `${defesa.efetivo} (base ${defesa.base})` : String(defesa.base) },
      { label: "Deslocamento", value: desloc.efetivo !== desloc.base ? `${desloc.efetivo} m (base ${desloc.base})` : `${desloc.base} m` },
      { label: "Dinheiro", value: `T$ ${s.money}` },
      { label: "XP", value: String(s.xp) },
    ],
    skills,
    lists: [
      { title: "Poderes", items: powerItems },
      { title: "Magias", items: spellItems },
      { title: "Armas", items: weaponItems },
      { title: "Equipamento", items: gearItems },
    ].filter((l) => l.items.length > 0),
    conditions: [...conditionNames, ...r.avisos],
    notes: [bg.objective, s.notes].filter(Boolean).join("\n\n") || null,
  };
}

// ── Call of Cthulhu 7e ───────────────────────────────────────────────────────

const COC_ERA: Record<string, string> = { "1920s": "Anos 1920", modern: "Era Moderna" };

function fromCthulhu(s: Row): SystemPart {
  const attrs: PartyAttr[] = (["for", "con", "tam", "des", "apa", "int", "pod", "edu"] as const)
    .map((k) => {
      const col = `atrib${k.charAt(0).toUpperCase()}${k.slice(1)}`;
      const value = s[col];
      // Cthulhu rola contra metade e um quinto do valor: o mestre precisa dos dois.
      return { label: COC_LABEL[k], value, detail: `${Math.floor(value / 2)}/${Math.floor(value / 5)}` };
    });

  // Só perícias acima do valor base interessam ao mestre.
  const values = parseJsonField<Record<string, number>>(s.skills, {});
  const skills: PartySkill[] = COC_SKILLS
    .filter((sk) => (values[sk.id] ?? sk.base) > sk.base)
    .map((sk) => ({ name: sk.name, detail: `${values[sk.id]}%` }));

  const insanity = parseJsonField<Row>(s.insanityData, {});

  return {
    subtitle: line(
      COC_OCC.find((o) => o.id === s.occupation)?.name ?? s.occupation,
      s.age ? `${s.age} anos` : null,
      COC_ERA[s.era] ?? s.era,
    ),
    vitals: [
      vital("PV", s.pvCurrent, s.pvMax, s.pvTemp),
      vital("Sanidade", s.sanCurrent, s.sanMax, s.sanTemp),
    ],
    combatant: {
      dex: s.atribDes, hp: s.pvCurrent, maxHp: s.pvMax, san: s.sanCurrent, maxSan: s.sanMax,
      mp: s.pmCurrent, maxMp: Math.floor(s.atribPod / 5),
    },
    attrs,
    stats: [
      { label: "Sorte", value: String(s.luck) },
      { label: "Movimento", value: String(s.mov) },
      { label: "Pontos de Magia", value: String(s.pmCurrent) },
      { label: "Estado mental", value: insanity.status ? String(insanity.status) : "Estável" },
    ],
    skills,
    conditions: [
      ...(Array.isArray(insanity.states) ? insanity.states.map((id: string) => CTHULHU_STATE_BY_ID[id]?.name ?? id) : []),
      ...(Array.isArray(insanity.phobias) ? insanity.phobias.map(String) : []),
      ...(Array.isArray(insanity.manias) ? insanity.manias.map(String) : []),
    ],
    notes: s.notes ?? null,
  };
}

// ── Ordem Paranormal ─────────────────────────────────────────────────────────

function fromOrdem(s: Row): SystemPart {
  const attrs: PartyAttr[] = ORD_KEYS.map((k) => ({
    label: ORD_LABEL[k],
    value: k === "for" ? s.forca : s[k],
  }));

  const degrees = parseJsonField<Record<string, string>>(s.skills, {});
  const skills: PartySkill[] = Object.entries(degrees)
    .filter(([, grade]) => Boolean(grade))
    .map(([id, grade]) => ({
      name: ORD_SKILL[id]?.name ?? id,
      detail: TRAIN_LABEL[grade as keyof typeof TRAIN_LABEL] ?? grade,
    }));

  const bg = parseJsonField<Row>(s.background, {});
  const insanity = parseJsonField<Row>(s.insanity, {});

  return {
    subtitle: line(
      ORD_CLASS[s.className as keyof typeof ORD_CLASS]?.name ?? s.className,
      s.trail,
      ORD_ORIGIN[s.origin]?.name,
      `NEX ${s.nex}%`,
      s.patente,
    ),
    vitals: [
      vital("PV", s.pvCurrent, s.pvMax, s.pvTemp),
      vital("PE", s.peCurrent, s.peMax, s.peTemp),
      vital("Sanidade", s.sanCurrent, s.sanMax, s.sanTemp),
    ],
    combatant: {
      pv: s.pvCurrent, maxPv: s.pvMax, pe: s.peCurrent, maxPe: s.peMax, san: s.sanCurrent, maxSan: s.sanMax,
    },
    attrs,
    stats: [
      { label: "Defesa", value: String(s.defense) },
      { label: "Deslocamento", value: `${s.movement} m` },
      { label: "Prestígio", value: String(s.prestige) },
      { label: "Afinidade", value: s.affinity ?? "—" },
    ],
    skills,
    conditions: [
      ...conditionsOf(s.conditions),
      ...(Array.isArray(insanity.traumas) ? insanity.traumas.map(String) : []),
    ],
    notes: [bg.objective, s.notes].filter(Boolean).join("\n\n") || null,
  };
}

// ── Star Wars (autoral) ──────────────────────────────────────────────────────

function fromStarWars(s: Row): SystemPart {
  const attrs: PartyAttr[] = SW_KEYS.map((k) => ({ label: SW_LABEL[k], value: s[k] }));

  const classes = parseJsonField<Record<string, number>>(s.classes, {});
  const classLine = Object.entries(classes)
    .map(([id, lvl]) => `${SW_CLASS[id]?.name ?? id} ${lvl}`)
    .join(" / ");

  const grades = parseJsonField<Record<string, string>>(s.skills, {});
  const skills: PartySkill[] = Object.entries(grades)
    .filter(([, g]) => g && g !== "inexperiente")
    .map(([id, g]) => ({
      name: SW_SKILL[id]?.name ?? id,
      detail: SKILL_GRADE_LABEL[g as keyof typeof SKILL_GRADE_LABEL] ?? g,
    }));

  const bg = parseJsonField<Row>(s.background, {});

  return {
    subtitle: line(
      SPECIES_BY_ID[s.species]?.name ?? s.species,
      PLANET_BY_ID[s.planet]?.name,
      classLine,
      `Nível ${s.level}`,
      PATH_LABEL[s.path as keyof typeof PATH_LABEL],
    ),
    vitals: [
      vital("PV", s.pvCurrent, s.pvMax, s.pvTemp),
      vital("PE", s.peCurrent, s.peMax, s.peTemp),
      vital("PP", s.ppCurrent, s.ppMax, s.ppTemp),
    ],
    combatant: { pv: s.pvCurrent, maxPv: s.pvMax, pe: s.peCurrent, maxPe: s.peMax },
    attrs,
    stats: [
      { label: "Organização", value: bg.organization ? String(bg.organization) : "—" },
      { label: "Forma de sabre", value: s.sabreForm ?? "—" },
      { label: "XP", value: String(s.xp) },
    ],
    skills,
    conditions: conditionsOf(s.conditions),
    notes: [bg.objective, s.notes].filter(Boolean).join("\n\n") || null,
  };
}

// ── Cyberpunk RED ────────────────────────────────────────────────────────────

const CP_WOUND = { ok: "Ileso", leve: "Levemente ferido", grave: "Gravemente ferido", mortal: "Mortalmente ferido" } as const;

function fromCyberpunk(s: Row): SystemPart {
  const attrs: PartyAttr[] = CP_STATS.map((st) => ({ label: st.short, value: Number(s[st.key]) || 0 }));

  // Só o que passa do básico interessa ao mestre: básicas começam em 2 para todos.
  const levels = parseJsonField<Record<string, number>>(s.skills, {});
  const skills: PartySkill[] = Object.entries(levels)
    .flatMap(([key, lvl]) => {
      const def = cpSkill(key);
      if (!def || !(lvl > (def.basic ? 2 : 0))) return [];
      const spec = key.includes(":") ? key.slice(skillBaseKey(key).length + 1) : null;
      const base = (Number(s[def.stat]) || 0) + lvl;
      return [{ name: spec ? `${def.name} (${spec})` : def.name, detail: `Nv ${lvl} · base ${base}` }];
    });

  const armor = parseJsonField<Row>(s.armor, {});
  const injuries = parseJsonField<Row[]>(s.criticalInjuries, []);
  const wound = woundState(Number(s.hpCurrent) || 0, Number(s.hpMax) || 0);

  return {
    subtitle: line(cpRole(s.role)?.name ?? s.role, `Grau ${s.roleRank}`),
    vitals: [
      vital("PV", s.hpCurrent, s.hpMax),
      vital("Humanidade", s.humanity, s.humanityMax),
    ],
    combatant: {
      hp: s.hpCurrent, maxHp: s.hpMax,
      spHead: Number(armor.head?.sp) || 0, spBody: Number(armor.body?.sp) || 0,
    },
    attrs,
    stats: [
      { label: "PA cabeça", value: String(Number(armor.head?.sp) || 0) },
      { label: "PA corpo", value: String(Number(armor.body?.sp) || 0) },
      { label: "Sorte", value: `${s.luckCurrent}/${s.luck}` },
      { label: "Eurodólares", value: `${s.eurobucks} eb` },
      { label: "Estado", value: CP_WOUND[wound.state] },
    ],
    skills,
    conditions: Array.isArray(injuries)
      ? injuries.map((i) => (typeof i?.name === "string" ? i.name : null)).filter((n): n is string => !!n)
      : [],
    notes: s.notes ?? null,
  };
}

// ── Despacho ─────────────────────────────────────────────────────────────────

interface Builder {
  relation: string;
  build: (s: Row) => SystemPart;
  /** Sub-relações da ficha. Só D&D guarda classes e perícias em tabela. */
  include?: Row;
}

const DND: Builder = {
  relation: "dndSheet",
  build: fromDnd,
  include: { classes: { orderBy: { level: "desc" } }, skills: true },
};

const BUILDERS: Record<SystemKey, Builder> = {
  dnd: DND,
  dnd5: DND,
  tormenta: { relation: "tormentaSheet", build: fromTormenta },
  cthulhu: { relation: "cthulhuSheet", build: fromCthulhu },
  ordem: { relation: "ordemSheet", build: fromOrdem },
  starwars: { relation: "starWarsSheet", build: fromStarWars },
  cyberpunk: { relation: "cyberpunkSheet", build: fromCyberpunk },
};

/** Tabela da ficha no banco. Vem do mapa acima, nunca do pedido. */
export const sheetTable = (system: SystemKey) =>
  BUILDERS[system].relation.replace(/^./, (c) => c.toUpperCase());

/** `include` do Character que traz a ficha daquele sistema e o dono. */
export function partyInclude(system: SystemKey): Row {
  const { relation, include } = BUILDERS[system];
  return {
    user: { select: { name: true, email: true } },
    [relation]: include ? { include } : true,
  };
}

/**
 * Converte um Character (com a ficha do sistema incluída) na forma comum.
 * Devolve null quando a ficha daquele sistema não existe — personagem incompleto.
 */
export function toPartySheet(system: SystemKey, character: Row, linkedAt: Date): PartySheet | null {
  const { relation, build } = BUILDERS[system];
  const sheet = character[relation];
  if (!sheet) return null;

  return {
    id: character.id,
    name: character.name,
    portraitUrl: character.portraitUrl ?? null,
    system,
    ownerName: character.user?.name ?? character.user?.email ?? "Jogador",
    ownerId: character.userId,
    linkedAt: linkedAt.toISOString(),
    lists: [],
    ...build(sheet),
  };
}
