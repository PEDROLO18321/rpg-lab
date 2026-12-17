// O que a ficha de Fantasia Épica mostra, sem saber de onde veio: a Forja monta este
// modelo a cada escolha (draft.ts) e a ficha salva monta o dela em savedSheet.
// Nada aqui importa os catálogos grandes (raças, classes, poderes, magias).

import { ATTR_ABBR, SKILLS, SKILL_BY_ID, skillBonus, type TormentaAttrs } from "@/lib/tormenta/data";
import { ARMORS, ARMOR_BY_ID, GEAR, GEAR_BY_ID, WEAPON_BY_ID, type Armor } from "@/lib/tormenta/items";
import { attackSkillId, damageUsesStrength } from "@/lib/tormenta/play";
import type { Trait } from "@/components/ficha/paper";

export interface TormentaModel {
  name: string;
  portraitUrl?: string | null;
  race: string;
  origin: string;
  className: string;
  god: string;
  level: number;
  /** null enquanto os atributos não foram distribuídos. */
  attrs: TormentaAttrs | null;
  /** Bônus da raça já escolhida, mostrado enquanto não há valor. */
  racial: Partial<TormentaAttrs>;
  pv: string;
  pm: string;
  defense: string;
  size: string;
  movement: string;
  trained: Set<string>;
  weaponIds: string[];
  /** Ids (criação) e nomes (modo Jogar) misturados, como a ficha guarda. */
  equipment: string[];
  money: string;
  proficiencies: string[];
  raceTraits: Trait[];
  classTraits: Trait[];
  spells: { name: string; circle: number; school: string }[];
  /** 10 + metade do nível + atributo-chave; vazio para quem não conjura. */
  spellDc: string;
  story: [string, string][];
}

export const signed = (n: number) => (n >= 0 ? `+${n}` : `−${Math.abs(n)}`);

const armorOf = (e: string): Armor | undefined => ARMOR_BY_ID[e] ?? ARMORS.find((a) => a.name === e);
const gearOf = (e: string) => GEAR_BY_ID[e] ?? GEAR.find((g) => g.name === e);

export const itemName = (e: string) => armorOf(e)?.name ?? gearOf(e)?.name ?? e;

/** Armadura e escudo vestidos: o primeiro de cada que a mochila tiver. */
export function wornArmor(equipment: string[]): { armor?: Armor; shield?: Armor } {
  const found = equipment.map(armorOf).filter((a) => a !== undefined);
  return { armor: found.find((a) => a.category !== "escudo"), shield: found.find((a) => a.category === "escudo") };
}

/** Uma linha por arma: teste (metade do nível + atributo + treino), dano, crítico, tipo e alcance. */
export function attackLines(m: TormentaModel) {
  return m.weaponIds.flatMap((id, i) => {
    const w = WEAPON_BY_ID[id];
    if (!w) return [];
    const skill = SKILL_BY_ID[attackSkillId(w)];
    const str = damageUsesStrength(w) ? m.attrs?.for ?? 0 : 0;
    return [{
      id: `${id}-${i}`,
      name: w.name,
      hit: m.attrs ? signed(skillBonus(m.level, m.attrs[skill.attr], m.trained.has(skill.id))) : "",
      damage: `${w.damage}${str ? signed(str) : ""}`,
      critical: w.critical,
      type: w.damageType ?? "",
      range: w.range ?? "",
    }];
  });
}

export function skillLines(m: TormentaModel) {
  const half = Math.floor(m.level / 2);
  return SKILLS.map((s) => {
    const on = m.trained.has(s.id);
    const attr = m.attrs?.[s.attr];
    const total = attr === undefined ? null : skillBonus(m.level, attr, on);
    return {
      id: s.id,
      on,
      name: `${s.name}${s.trainedOnly ? " *" : ""}${s.armorPenalty ? " +" : ""}`,
      cells: [
        total === null ? "" : signed(total),
        String(half),
        attr === undefined ? ATTR_ABBR[s.attr] : `${ATTR_ABBR[s.attr]} ${attr}`.replace("-", "−"),
        total === null ? (on ? "sim" : "0") : String(total - half - attr!),
      ],
    };
  });
}

/** Espaços ocupados e limite (10 + 2 por ponto de Força). Só conta item do catálogo. */
export function loadOf(m: TormentaModel): string {
  const used = [
    ...m.weaponIds.map((id) => WEAPON_BY_ID[id]?.spaces ?? 0),
    ...m.equipment.map((e) => armorOf(e)?.spaces ?? gearOf(e)?.spaces ?? 0),
  ].reduce((a, b) => a + b, 0);
  return m.attrs ? `${used.toLocaleString("pt-BR")} de ${Math.max(0, 10 + 2 * m.attrs.for)}` : "";
}

const STORY = [["appearance", "Aparência"], ["personality", "Personalidade"], ["history", "História"], ["objective", "Objetivo"]] as const;
export type Story = Partial<Record<(typeof STORY)[number][0], string>>;
export const STORY_FIELDS = STORY;
export const storyOf = (d: Story): [string, string][] =>
  STORY.flatMap(([k, l]): [string, string][] => (d[k]?.trim() ? [[l, d[k]!.trim()]] : []));
