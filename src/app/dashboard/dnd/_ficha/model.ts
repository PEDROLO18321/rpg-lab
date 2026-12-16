// O que a ficha da 5ª Edição mostra, sem saber de onde veio: a Forja monta este
// modelo a cada escolha (draftSheet) e a ficha salva monta o dela em SheetView.

import type { AbilityKey } from "@/lib/dnd/races";
import { SRD_BOOK, type DndBook } from "@/lib/dnd/book";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import { extractStartingCurrency, resolveEquipment } from "@/lib/dnd/equipmentParser";
import { computeArmorAC, WEAPONS } from "@/lib/dnd/items";
import { SPELLS } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { WizardData } from "../new/CharacterWizard";
import { ABILITIES, ALIGNMENT_LABELS, SAVE_ABILITY, mod, signed } from "../[id]/sheetShared";

export type Coin = "pp" | "gp" | "ep" | "sp" | "cp";
export interface Trait { name: string; text?: string }
export interface Attack { id: string; name: string; hit: string; damage: string; type: string }

export interface SheetModel {
  name: string;
  portraitUrl?: string | null;
  race: string;
  className: string;
  subclass: string;
  background: string;
  alignment: string;
  level: string;
  /** null enquanto os atributos não foram distribuídos. */
  scores: Record<AbilityKey, number> | null;
  /** Bônus da raça já escolhida, mostrado enquanto não há valor. */
  racial: Partial<Record<AbilityKey, number>>;
  prof: number;
  saves: string[];
  skills: Set<string>;
  expertise: Set<string>;
  hp: string;
  ac: string;
  speed: string;
  hitDie: string;
  attacks: Attack[];
  spells: { ability: string; dc: string; hit: string; slots: string; cantrips: string[]; known: string[] } | null;
  traits: { label: string; items: Trait[] }[];
  gear: { id: string; name: string; qty: number; on?: boolean }[];
  coins: Partial<Record<Coin, number>>;
  proficiencies: { label: string; items: string[] }[];
  looks: [string, string][];
  persona: [string, string][];
  backstory: string;
}

/** "Nome — efeito" ou "Nome (detalhe)" viram título e descrição. */
export function splitTrait(t: string): Trait {
  const cut = t.indexOf(" — ");
  if (cut > 0) return { name: t.slice(0, cut), text: t.slice(cut + 3) };
  const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { name: m[1], text: m[2] } : { name: t };
}

/** Características da classe que já valem no nível dado. */
export function featuresUpTo(features: string[], level: number): Trait[] {
  return features
    .filter((f) => { const m = f.match(/\((\d+)°\)/); return !m || parseInt(m[1]) <= level; })
    .map(splitTrait);
}

export const metersLabel = (n: number) => `${n.toLocaleString("pt-BR")} m`;

type Looks = { age?: string; height?: string; weight?: string; eyes?: string; skin?: string; hair?: string };
type Persona = { personalityTrait?: string; ideal?: string; bond?: string; flaw?: string };
const filled = (rows: [string, string | undefined][]) => rows.filter((r): r is [string, string] => !!r[1]?.trim());

export const looksOf = (d: Looks) => filled([
  ["Idade", d.age], ["Altura", d.height], ["Peso", d.weight], ["Olhos", d.eyes], ["Pele", d.skin], ["Cabelo", d.hair],
]);
export const personaOf = (d: Persona) => filled([
  ["Traço de personalidade", d.personalityTrait], ["Ideal", d.ideal], ["Vínculo", d.bond], ["Fraqueza", d.flaw],
]);

// "duas machadinhas" e "par de espadas curtas" também são armas do catálogo.
const pieces = (item: string) => item.split(/,\s*|\s+e\s+/);
const bare = (s: string) => s.toLowerCase()
  .replace(/^(\d+|uma?|duas|dois|três|cinco|par de)\s+/, "")
  .replace(/s(?=\s|$)/g, "");

/** Uma linha de ataque por arma diferente da mochila. */
export function attacksOf(items: string[], scores: Record<AbilityKey, number>, prof: number): Attack[] {
  const found = new Map<string, Attack>();
  for (const piece of items.flatMap(pieces)) {
    const w = WEAPONS.find((x) => bare(x.name) === bare(piece));
    if (!w || found.has(w.name)) continue;
    const str = mod(scores.str), dex = mod(scores.dex);
    const m = w.finesse ? Math.max(str, dex) : w.ranged ? dex : str;
    const rolls = w.damage.includes("d");
    found.set(w.name, {
      id: w.name, name: w.name, hit: signed(m + prof),
      damage: rolls ? `${w.damage}${m === 0 ? "" : signed(m)}` : "—",
      type: rolls ? w.damageType : "",
    });
  }
  return [...found.values()];
}

const LEVEL1_PROF = 2;

/** Ficha de nível 1 com o que já foi escolhido na Forja; as contas são as do servidor. */
export function draftSheet(data: Partial<WizardData>, attrsStarted: boolean, book: DndBook = SRD_BOOK): SheetModel {
  const race = book.races.find((r) => r.id === data.raceId);
  const subrace = race?.subraces.find((s) => s.id === data.subraceId);
  const cls = book.classes.find((c) => c.id === data.classId);
  const subclass = cls?.subclasses.find((s) => s.id === data.subclassId);
  const bg = resolveBackground(data.backgroundId, data.customBackground, book.backgrounds);
  const desc = data.desc ?? {};

  const racial: Partial<Record<AbilityKey, number>> = {};
  for (const src of [race?.baseBonus, subrace?.bonus, data.racialAbilityBonuses]) {
    for (const [k, v] of Object.entries(src ?? {}) as [AbilityKey, number][]) racial[k] = (racial[k] ?? 0) + v;
  }
  const scores = attrsStarted || data.abilityBases
    ? Object.fromEntries(ABILITIES.map((k) => [k, (data.abilityBases?.[k] ?? 8) + (racial[k] ?? 0)])) as Record<AbilityKey, number>
    : null;

  const clsGear = cls?.startingEquipment ?? [];
  const bgGear = bg?.startingEquipment ?? [];
  const items = resolveEquipment(clsGear, bgGear, data.equipmentChoices ?? {});

  let hp = "", ac = "";
  if (scores) {
    const con = mod(scores.con), dex = mod(scores.dex);
    const draconic = subclass?.id === "linhagem-draconica";
    if (cls) hp = String(cls.hitDie + con + (subrace?.id === "anao-colina" ? 1 : 0) + (draconic ? 1 : 0));
    const bareAC = cls?.id === "barbaro" ? 10 + dex + con
                 : cls?.id === "monge" ? 10 + dex + mod(scores.wis)
                 : draconic ? 13 + dex : 10 + dex;
    ac = String(computeArmorAC(items.flatMap(pieces), dex, Math.max(10 + dex, bareAC)));
  }

  const casting = cls ? SPELLCASTING[cls.id] : undefined;
  const castMod = casting && scores ? mod(scores[SAVE_ABILITY[casting.ability]]) : null;
  const spellNames = (ids?: string[]) => (ids ?? []).flatMap((id) => [...SPELLS, ...book.extraSpells].find((s) => s.id === id)?.name ?? []);

  const traits: SheetModel["traits"] = [];
  if (race) traits.push({ label: subrace?.name ?? race.name, items: [...race.traits, ...(subrace?.traits ?? [])].map(splitTrait) });
  if (cls) traits.push({
    label: cls.name,
    items: [
      ...featuresUpTo(cls.keyFeatures, 1),
      ...(subclass?.levelFeatures ?? []).filter((f) => f.level === 1).map((f) => ({ name: f.name, text: f.description })),
    ],
  });
  if (bg?.feature) traits.push({ label: bg.name || "Antecedente", items: [{ name: bg.feature, text: bg.featureDesc }] });

  return {
    name: data.charName?.trim() ?? "",
    race: subrace ? `${race!.name} (${subrace.name})` : race?.name ?? "",
    className: cls?.name ?? "",
    subclass: subclass?.name ?? "",
    background: bg?.name ?? "",
    alignment: ALIGNMENT_LABELS[desc.alignment ?? ""] ?? "",
    level: "1",
    scores, racial,
    prof: LEVEL1_PROF,
    saves: cls?.savingThrows ?? [],
    skills: new Set([...(data.selectedSkills ?? []), ...(bg?.skills ?? []), ...(data.selectedRacialSkills ?? []), ...(race?.fixedSkills ?? [])]),
    expertise: new Set(),
    hp, ac,
    speed: race ? metersLabel(subrace?.speed ?? race.speed) : "",
    hitDie: cls ? `d${cls.hitDie}` : "",
    attacks: scores ? attacksOf(items, scores, LEVEL1_PROF) : [],
    spells: casting ? {
      ability: casting.ability,
      dc: castMod === null ? "" : String(8 + LEVEL1_PROF + castMod),
      hit: castMod === null ? "" : signed(LEVEL1_PROF + castMod),
      slots: `1º nível: ${casting.spellSlots1st}`,
      cantrips: spellNames(data.selectedCantrips),
      known: spellNames(data.selectedSpells),
    } : null,
    traits,
    gear: items.map((name, i) => ({ id: `${i}-${name}`, name, qty: 1 })),
    coins: extractStartingCurrency(clsGear, bgGear),
    proficiencies: [
      { label: "Armaduras", items: cls?.armorProficiencies ?? [] },
      { label: "Armas", items: cls?.weaponProficiencies ?? [] },
      { label: "Ferramentas", items: [...(cls?.toolProficiencies ?? []), ...(bg?.toolProficiencies ?? [])] },
      // "+ 1 idioma à escolha" é um aviso da raça, não um idioma.
      { label: "Idiomas", items: [...(race?.languages ?? []).filter((l) => !l.startsWith("+")), ...(data.selectedLanguages ?? [])] },
    ],
    looks: looksOf(desc),
    persona: personaOf(desc),
    backstory: desc.backstory?.trim() ?? "",
  };
}
