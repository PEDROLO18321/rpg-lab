// O que muda de um sistema para outro na aba de NPCs. A tela é uma só; cada
// sistema entrega os campos, o sorteio, o catálogo e o que vai para a iniciativa.
import { parseJsonField } from "@/lib/characterTransfer";
import type { NpcItem } from "@/lib/campaign/client";
import type { PlaySystem } from "@/components/play/theme";

/** NPC como vem do banco: os campos variam conforme o sistema. */
export type NpcData = Record<string, unknown>;
/** Ataque do NPC. A coluna do teste muda de nome (`bonus`, `skill`, `test`). */
export type NpcAttack = Record<string, string>;
export interface NpcSkill { skillId: string; value: number }

export interface NpcField {
  key: string;
  label: string;
  /** Sugestões: dá para escolher uma ou escrever outra. */
  options?: string[];
  /** Escolha fechada, do valor gravado para o texto mostrado. */
  choices?: Record<string, string>;
}

export interface CatalogEntry {
  name: string;
  type: string;
  detail: string;
  /** Só armas: o item entra no NPC como ataque, com o dano preenchido. */
  attack?: { test: string; damage: string; description: string };
}

export interface NpcConfig {
  system: PlaySystem;
  /** Textos curtos, ao lado de Nome e Idade. */
  identity: NpcField[];
  /** Textos longos. */
  story: NpcField[];
  vitals: { key: string; label: string }[];
  attrs: { key: string; label: string }[];
  attrDetail?: (value: number) => string;
  attackKey: string;
  test: { key: string; label: string; placeholder: string };
  badge?: (npc: NpcData) => string | null | undefined;
  /** Valores iniciais diferentes de vazio. */
  defaults?: NpcData;
  random: () => NpcData;
  /** Campos calculados a partir dos outros na hora de salvar. */
  derived?: (form: NpcData) => NpcData;
  initiative: (npc: NpcData) => number;
  combatant: (npc: NpcData) => Record<string, unknown>;
  catalog: CatalogEntry[];
  skills?: { options: { id: string; name: string }[]; grades: { label: string; value: number }[] };
  /** Personagens prontos que preenchem a ficha inteira. */
  presets?: { title: string; entries: (CatalogEntry & { npc: () => NpcData })[] };
}

/** A aba serve às seis campanhas; isto é o que ela usa de cada uma. */
export interface NpcApi {
  campaign: {
    npcs: { id: string; name: string }[];
    combatants: { id: string; characterId: string | null; order: number }[];
  };
  addChild: (resource: "npcs" | "combatants", data: Record<string, unknown>) => Promise<unknown>;
  editChild: (resource: "npcs" | "combatants", id: string, data: Record<string, unknown>) => Promise<void>;
  removeChild: (resource: "npcs", id: string) => Promise<void>;
}

export const text = (v: unknown) => (typeof v === "string" ? v : "");
export const num = (v: unknown) => (typeof v === "number" ? v : null);

/** Lista gravada no NPC. Bestiários e geradores podem salvar sem ela. */
export function list<T>(v: unknown): T[] {
  const parsed = parseJsonField<unknown>(v, []);
  return Array.isArray(parsed) ? (parsed as T[]).filter(Boolean) : [];
}

export function blankNpc(config: NpcConfig): NpcData {
  const form: NpcData = { name: "", age: null, notes: "", [config.attackKey]: [], items: [] as NpcItem[] };
  for (const f of [...config.identity, ...config.story]) form[f.key] = "";
  for (const f of [...config.vitals, ...config.attrs]) form[f.key] = null;
  if (config.skills) form.skills = [];
  return { ...form, ...config.defaults };
}

/** Só os campos da ficha, para não regravar id, datas e o que a tela não edita. */
export function npcToForm(config: NpcConfig, npc: NpcData): NpcData {
  const form = blankNpc(config);
  for (const key of Object.keys(form)) {
    form[key] = Array.isArray(form[key]) ? list(npc[key]) : npc[key] ?? form[key];
  }
  return form;
}

/** Toque num dado do formulário de ataque: soma mais um ao que já está escrito. */
export function addDie(damage: string, sides: number): string {
  const same = new RegExp(`(\\d*)d${sides}(?!\\d)`, "i");
  if (same.test(damage)) return damage.replace(same, (_, n) => `${(Number(n) || 1) + 1}d${sides}`);
  const rest = damage.trim();
  return `1d${sides}${rest && !/^[+-]/.test(rest) ? "+" : ""}${rest}`;
}

export function pick<T>(arr: readonly T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }
export function between(min: number, max: number) { return Math.floor(Math.random() * (max - min + 1)) + min; }
export const joinText = (...parts: (string | 0 | null | undefined | false)[]) => parts.filter(Boolean).join(" · ");
