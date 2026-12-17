// ─── Ficha: busca tolerante e pré-requisitos ──────────────────
// Funções puras que dependem dos catálogos grandes (magias e poderes). Ficam
// fora de play.ts para a ficha não arrastar esses catálogos quando só precisa
// das regras de mesa.
//
// Fichas antigas guardam magias como "arcana-<slug>"/"divina-<slug>" e poderes
// com ids da edição anterior. A busca aqui tenta id, depois slug do nome, e a
// tela cai no texto salvo quando nada bate — a ficha nunca some.

import { ATTR_LABEL, SKILL_BY_ID, type TormentaAttrs } from "./data";
import { SPELLS, SPELL_BY_ID, spellInTradition, maxSpellCircle, CLASS_SPELL_ACCESS, type Spell } from "./spells";
import { POWER_BY_ID } from "./powers/registry";
import { GRANTED_POWERS, GOD_BY_ID } from "./gods";
import { slug, type Power } from "./powers/types";
import type { ChosenPower } from "./leveling";
import { ARMORS, ARMOR_BY_ID } from "./items";

const LEGACY_PREFIX = /^(arcana|divina|universal)-/;

const SPELL_BY_SLUG = new Map(SPELLS.map((s) => [slug(s.name), s]));

/** Magia pelo id atual, pelo id antigo ("arcana-bola-de-fogo") ou pelo nome. */
export function findSpell(id: string): Spell | null {
  const bare = id.replace(LEGACY_PREFIX, "");
  return SPELL_BY_ID[id] ?? SPELL_BY_ID[bare] ?? SPELL_BY_SLUG.get(slug(bare)) ?? null;
}

/** Nome legível de um id de magia que não existe mais no catálogo. */
export function legacySpellName(id: string): string {
  const s = id.replace(LEGACY_PREFIX, "").replace("-de-tormenta", "-de-ruina").replace(/-/g, " ");
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const ALL_POWERS: Power[] = [...Object.values(POWER_BY_ID), ...Object.values(GRANTED_POWERS)];
const POWER_BY_SLUG = new Map<string, Power>();
for (const p of ALL_POWERS) if (!POWER_BY_SLUG.has(slug(p.name))) POWER_BY_SLUG.set(slug(p.name), p);

/** Poder do catálogo para um poder salvo na ficha (id atual, id antigo ou nome). */
export function findPower(c: { id: string; name?: string; classId?: string }): Power | null {
  const byId = POWER_BY_ID[c.id] ?? GRANTED_POWERS[c.id];
  if (byId) return byId;
  const s = slug(c.name ?? c.id);
  return (c.classId ? POWER_BY_ID[`${c.classId}-${s}`] : undefined) ?? POWER_BY_SLUG.get(s) ?? null;
}

/** Nomes dos deuses que concedem o poder (vazio se não for concedido). */
export function grantingGods(power: Power | null): string[] {
  return (power?.gods ?? []).map((g) => GOD_BY_ID[g]?.name ?? g);
}

export interface ReqContext {
  attrs: TormentaAttrs;
  trained: Record<string, boolean>;
  /** Nível que o personagem terá ao receber o poder. */
  level: number;
  owned: ChosenPower[];
  godId: string | null;
}

/**
 * Pré-requisitos não cumpridos (vazio = pode escolher). `req.other` (raça,
 * caminho, exigências descritivas) não é verificável e fica a cargo da mesa.
 */
export function unmetRequirements(power: Power, ctx: ReqContext): string[] {
  const out: string[] = [];
  const req = power.req;
  if (req?.attrs) {
    for (const [k, min] of Object.entries(req.attrs) as [keyof TormentaAttrs, number][]) {
      if (ctx.attrs[k] < min) out.push(`${ATTR_LABEL[k]} ${min}`);
    }
  }
  for (const s of req?.skills ?? []) {
    if (!ctx.trained[s]) out.push(`treinado em ${SKILL_BY_ID[s]?.name ?? s}`);
  }
  const minLevel = Math.max(req?.level ?? 0, req?.classLevel ?? 0);
  if (minLevel > ctx.level) out.push(`${minLevel}º nível`);
  for (const pid of req?.powers ?? []) {
    const has = ctx.owned.some((o) => o.id === pid || findPower(o)?.id === pid);
    if (!has) out.push(POWER_BY_ID[pid]?.name ?? GRANTED_POWERS[pid]?.name ?? pid);
  }
  if (power.category === "concedido" && power.gods?.length) {
    if (!ctx.godId || !power.gods.includes(ctx.godId)) {
      out.push(`devoto de ${grantingGods(power).join(", ")}`);
    }
  }
  return out;
}

/**
 * Magias que a classe pode aprender ao chegar em `toLevel`: tradição da classe
 * (universais entram nas duas), até o maior círculo do nível, nas escolas
 * escolhidas (Bardo/Druida) e ainda não conhecidas.
 */
export function learnableSpells(classId: string, toLevel: number, schoolsChosen: string[], known: string[]): Spell[] {
  const acc = CLASS_SPELL_ACCESS[classId];
  if (!acc) return [];
  const max = maxSpellCircle(classId, toLevel);
  const knownIds = new Set(known.map((k) => findSpell(k)?.id ?? k));
  return SPELLS.filter((s) =>
    spellInTradition(s, acc.tradicao) &&
    s.circle <= max &&
    (acc.escolasEscolhidas === 0 || schoolsChosen.includes(s.school)) &&
    !knownIds.has(s.id),
  );
}

/**
 * Armadura e escudo carregados. O inventário guarda ids (criação) ou nomes
 * (itens adicionados no modo Jogar); aceita os dois.
 */
export function equippedArmor(equipment: string[]): { armorId: string | null; shieldId: string | null } {
  const found = equipment
    .map((e) => ARMOR_BY_ID[e] ?? ARMORS.find((a) => a.name === e))
    .filter((a) => a != null);
  return {
    armorId: found.find((a) => a.category === "leve" || a.category === "pesada")?.id ?? null,
    shieldId: found.find((a) => a.category === "escudo")?.id ?? null,
  };
}
