import { describe, expect, it } from "vitest";
import { SRD_BOOK } from "@/lib/dnd/book";
import { COMPLETE_BOOK } from "@/lib/dnd/complete";
import { buildAutoLevelPlan, generateLevel1Build } from "@/lib/dnd/autoGenerate";
import { levelUpCharacterOnce, type SheetSnapshot } from "@/lib/dnd/characterService";
import { casterId, getMaxSlots, getMulticlassSlots, needsSubclass, spellsKnownAt } from "@/lib/dnd/leveling";
import { MONSTERS, CR_ORDER, MONSTER_TYPES } from "@/lib/dnd/monsters";
import { SPELLS } from "@/lib/dnd/spells";
import { resolveBackground } from "@/lib/dnd/backgrounds";

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);
const unique = (xs: string[]) => new Set(xs).size === xs.length;

const start = (classId: string, over: Partial<SheetSnapshot> = {}): SheetSnapshot => ({
  level: 1, xp: 0, hpMax: 12, hpCurrent: 12, str: 14, dex: 14, con: 14, int: 14, wis: 14, cha: 14,
  race: "humano", classId, classLevel: 1, hitDie: 10, knownSpellNames: new Set(), subclass: null, feats: [], invocations: [], ...over,
});

describe("livro completo (dnd5)", () => {
  it("deixa o SRD como estava", () => {
    expect(SRD_BOOK.classes.every((c) => c.subclasses.length === 1)).toBe(true);
    expect(SRD_BOOK.backgrounds).toHaveLength(1);
    expect(SRD_BOOK.feats).toHaveLength(1);
    expect([...SRD_BOOK.extraSpells, ...SRD_BOOK.extraMonsters]).toHaveLength(0);
    expect(resolveBackground("soldado")).toBeUndefined();
    expect(resolveBackground("soldado", null, COMPLETE_BOOK.backgrounds)?.name).toBe("Soldado");
  });

  it("soma o conteúdo sem repetir id nem nome", () => {
    const subs = COMPLETE_BOOK.classes.flatMap((c) => c.subclasses);
    const subraces = COMPLETE_BOOK.races.flatMap((r) => r.subraces);
    expect([subs.length, subraces.length, COMPLETE_BOOK.backgrounds.length, COMPLETE_BOOK.feats.length])
      .toEqual([12 + 29, SRD_BOOK.races.flatMap((r) => r.subraces).length + 5, 13, 42]);
    const spells = [...SPELLS, ...COMPLETE_BOOK.extraSpells], monsters = [...MONSTERS, ...COMPLETE_BOOK.extraMonsters];
    for (const list of [subs, subraces, COMPLETE_BOOK.backgrounds, COMPLETE_BOOK.feats, spells, monsters]) {
      expect(unique(ids(list))).toBe(true);
      expect(unique(list.map((x) => x.name.toLowerCase()))).toBe(true);
    }
  });

  it("usa classes e tipos que o app conhece", () => {
    const known = new Set(SPELLS.flatMap((s) => s.classes));
    for (const s of COMPLETE_BOOK.extraSpells) expect(s.classes.every((c) => known.has(c)), s.id).toBe(true);
    for (const m of COMPLETE_BOOK.extraMonsters) {
      expect(m.cr in CR_ORDER && MONSTER_TYPES.includes(m.type), m.id).toBe(true);
      expect((m.actions?.length ?? 0) + (m.traits?.length ?? 0), m.id).toBeGreaterThan(0);
    }
  });

  it("leva toda subclasse até o nível 20", () => {
    for (const c of COMPLETE_BOOK.classes) for (const s of c.subclasses) {
      const plan = buildAutoLevelPlan(start(c.id, { subclass: s.name, hitDie: c.hitDie }), 20, COMPLETE_BOOK);
      expect(plan.classLevel, s.id).toBe(20);
      for (const f of s.levelFeatures!.filter((x) => x.level > 1)) expect(plan.allNewFeatures.map((x) => x.name), s.id).toContain(f.name);
    }
  });

  it("sorteia fichas só com opções do livro", () => {
    for (let i = 0; i < 200; i++) {
      const b = generateLevel1Build({ level: 1 }, SRD_BOOK);
      expect(["acolito", "personalizado"]).toContain(b.backgroundId);
      expect(SRD_BOOK.classes.some((c) => c.subclasses.some((s) => s.id === b.subclassId))).toBe(true);
    }
  });

  it("Cavaleiro Arcano e Trapaceiro Arcano conjuram como 1/3", () => {
    const ek = casterId("guerreiro", "Cavaleiro Arcano");
    expect(casterId("guerreiro", "Campeão")).toBe("guerreiro");
    expect(getMaxSlots(ek, 2)).toEqual({});
    expect(getMaxSlots(ek, 7)).toEqual({ "1": 4, "2": 2 });
    expect(spellsKnownAt(ek, 20)).toBe(13);
    expect(getMulticlassSlots([{ classId: ek, level: 6 }, { classId: "mago", level: 1 }])).toEqual({ "1": 4, "2": 2 });
    const plan = buildAutoLevelPlan(start("ladino", { subclass: "Trapaceiro Arcano", hitDie: 8 }), 3, COMPLETE_BOOK);
    expect(plan.allNewSpellRows.map((s) => s.level).sort()).toEqual([0, 0, 0, 1, 1, 1]);
  });

  it("talento soma atributo e PV", () => {
    const at3 = start("guerreiro", { level: 3, classLevel: 3, subclass: "Campeão", con: 15, hpMax: 30, hpCurrent: 30 });
    const up = (s: SheetSnapshot, o: object) => levelUpCharacterOnce(s, { hpMode: "average", ...o }, COMPLETE_BOOK);
    const tough = up(at3, { feat: "vigoroso" });
    if (!tough.ok) throw new Error(tough.error);
    expect(tough.summary.hpGain).toBe(6 + 2 + 8);
    const next = up(tough.newSheet, {});
    expect(next.ok && next.summary.hpGain).toBe(6 + 2 + 2);
    expect(up(at3, { feat: "resiliente" }).ok).toBe(false);
    const res = up(at3, { feat: "resiliente", asi: { con: 1 } });
    expect(res.ok && res.newSheet.con).toBe(16);
    expect(levelUpCharacterOnce(at3, { hpMode: "average", feat: "vigoroso" }).ok).toBe(false);
  });

  it("pede a subclasse só quando há mais de uma", () => {
    const find = (b: typeof SRD_BOOK) => b.classes.find((c) => c.id === "guerreiro")!;
    expect(needsSubclass(find(SRD_BOOK), 3, null)).toBe(false);
    expect(needsSubclass(find(COMPLETE_BOOK), 3, null)).toBe(true);
    expect(needsSubclass(find(COMPLETE_BOOK), 3, "Campeão")).toBe(false);
  });
});
