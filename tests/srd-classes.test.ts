import { describe, expect, it } from "vitest";
import names from "./fixtures/srd51-names.json";
import { CLASSES, findSubclass } from "@/lib/dnd/classes";
import { RACES } from "@/lib/dnd/races";
import {
  BACKGROUNDS,
  CUSTOM_BACKGROUND_ID,
  backgroundLabel,
  resolveBackground,
  validateCustomBackground,
} from "@/lib/dnd/backgrounds";
import {
  FEATS,
  INVOCATIONS,
  buildLevelUpPlan,
  checkFeatPrereq,
  checkInvocationPrereq,
  checkMulticlassPrereqs,
  getMulticlassSlots,
  invocationsKnownAt,
  RACE_LEVEL_FEATURES,
} from "@/lib/dnd/leveling";
import { levelUpCharacterOnce, type SheetSnapshot } from "@/lib/dnd/characterService";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";

const SRD = names as unknown as Record<string, string[]>;
const scores = (o: Partial<Record<"str" | "dex" | "con" | "int" | "wis" | "cha", number>> = {}) =>
  ({ str: 10, dex: 10, con: 10, int: 10, wis: 10, cha: 10, ...o });

describe("catálogo 5e só com SRD 5.1", () => {
  it("toda classe e subclasse tem srdName do SRD", () => {
    expect(CLASSES).toHaveLength(12);
    for (const c of CLASSES) {
      expect(SRD.classes).toContain(c.srdName);
      expect(c.subclasses).toHaveLength(1);
      for (const s of c.subclasses) expect(SRD.subclasses).toContain(s.srdName);
    }
    expect(new Set(CLASSES.flatMap((c) => c.subclasses.map((s) => s.srdName))).size).toBe(12);
  });

  it("raças e sub-raças batem com o SRD", () => {
    expect(RACES.map((r) => r.srdName).sort()).toEqual([...SRD.races].sort());
    const subs = RACES.flatMap((r) => r.subraces.map((s) => s.srdName));
    expect(subs.sort()).toEqual([...SRD.subraces].sort());
  });

  it("antecedentes, talentos e invocações batem com o SRD", () => {
    expect(BACKGROUNDS.map((b) => b.srdName)).toEqual(SRD.backgrounds);
    for (const f of FEATS) expect(SRD.feats).toContain(f.srdName);
    expect(INVOCATIONS).toHaveLength(32);
    expect(INVOCATIONS.map((i) => i.srdName).sort()).toEqual([...SRD.invocations].sort());
    expect(new Set(INVOCATIONS.map((i) => i.id)).size).toBe(32);
  });

  it("toda classe tem progressão até o 20° nível", () => {
    for (const c of CLASSES) {
      const levels = new Set((c.progression ?? []).map((f) => f.level));
      expect(levels.has(1) || c.id === "paladino" || c.id === "patrulheiro").toBe(true);
      expect(levels.has(20)).toBe(true);
      expect(c.subclassLevel).toBeGreaterThanOrEqual(1);
    }
  });
});

describe("fichas antigas", () => {
  it("acha subclasse por id, nome atual ou nome antigo", () => {
    const barbaro = CLASSES.find((c) => c.id === "barbaro")!;
    expect(findSubclass(barbaro, "Caminho do Furioso")?.id).toBe("caminho-furioso");
    expect(findSubclass(barbaro, "caminho-furioso")?.id).toBe("caminho-furioso");
    expect(findSubclass(barbaro, "Caminho do Totem")).toBeUndefined();
  });

  it("subclasse que saiu do catálogo mantém o texto genérico", () => {
    const plan = buildLevelUpPlan("barbaro", "humano", 5, 12, 5, "Caminho do Totem")!;
    expect(plan.classFeatures.map((f) => f.name)).toContain("Característica do Caminho Primitivo");
  });

  it("antecedente antigo continua com nome", () => {
    expect(resolveBackground("soldado")).toBeUndefined();
    expect(backgroundLabel("soldado")).toBe("Soldado");
    expect(backgroundLabel("acolito")).toBe("Acólito");
    expect(backgroundLabel("Guarda de Caravana")).toBe("Guarda de Caravana");
  });

  it("drow saiu dos traços por nível", () => {
    expect(Object.keys(RACE_LEVEL_FEATURES)).not.toContain("elfo/drow");
  });
});

describe("subida de nível", () => {
  it("troca a característica genérica pela da subclasse", () => {
    const plan = buildLevelUpPlan("barbaro", "humano", 5, 12, 5, "Caminho do Berserker")!;
    expect(plan.classFeatures.map((f) => f.name)).toContain("Fúria Cega");
  });

  it("traço racial vem do nível do personagem, não da classe", () => {
    // Tiefling guerreiro 1 / mago 1 subindo mago para 2 → personagem nível 3.
    const plan = buildLevelUpPlan("mago", "tiefling", 1, 6, 2)!;
    expect(plan.raceFeatures.map((f) => f.name).join()).toContain("Repreensão Infernal");
  });

  const warlock = (over: Partial<SheetSnapshot> = {}): SheetSnapshot => ({
    level: 2, xp: 300, hpMax: 17, hpCurrent: 17,
    str: 10, dex: 14, con: 14, int: 10, wis: 12, cha: 16,
    race: "humano", classId: "bruxo", classLevel: 2, hitDie: 8,
    knownSpellNames: new Set(["explosão mágica"]),
    subclass: "O Corruptor", pactBoon: null, invocations: ["explosao-agonizante", "visao-do-diabo"], feats: [],
    ...over,
  });

  it("bruxo no 3° nível precisa escolher o pacto", () => {
    expect(levelUpCharacterOnce(warlock(), { hpMode: "average" }).ok).toBe(false);
    const r = levelUpCharacterOnce(warlock(), { hpMode: "average", pactBoon: "lamina" });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.newSheet.pactBoon).toBe("lamina");
  });

  it("invocações respeitam contagem e pré-requisitos", () => {
    const at4 = warlock({ level: 4, classLevel: 4, pactBoon: "lamina" });
    expect(invocationsKnownAt(5) - invocationsKnownAt(4)).toBe(1);
    expect(levelUpCharacterOnce(at4, { hpMode: "average" }).ok).toBe(false);
    expect(levelUpCharacterOnce(at4, { hpMode: "average", invocations: ["bebedor-de-vida"] }).ok).toBe(false);
    const ok = levelUpCharacterOnce(at4, { hpMode: "average", invocations: ["lamina-sedenta"] });
    expect(ok.ok).toBe(true);
    const agon = INVOCATIONS.find((i) => i.id === "explosao-agonizante")!;
    expect(checkInvocationPrereq(agon, { warlockLevel: 2, knowsEldritchBlast: false })).not.toBeNull();
  });

  it("Influência Sedutora dá as perícias", () => {
    const r = levelUpCharacterOnce(warlock({ level: 4, classLevel: 4, pactBoon: "tomo", invocations: [] }), {
      hpMode: "average", invocations: ["influencia-sedutora"], asi: { cha: 2 },
    });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.newSkills).toEqual(["Enganação", "Persuasão"]);
  });

  it("talento Agarrador no lugar da melhoria exige Força 13", () => {
    const grappler = FEATS.find((f) => f.srdName === "Grappler")!;
    expect(checkFeatPrereq(grappler, scores({ str: 12 }))).not.toBeNull();
    expect(checkFeatPrereq(grappler, scores({ str: 13 }))).toBeNull();
    const fighter: SheetSnapshot = {
      level: 3, xp: 900, hpMax: 28, hpCurrent: 28,
      str: 15, dex: 12, con: 14, int: 10, wis: 10, cha: 8,
      race: "humano", classId: "guerreiro", classLevel: 3, hitDie: 10,
      knownSpellNames: new Set(), subclass: "Campeão",
    };
    const r = levelUpCharacterOnce(fighter, { hpMode: "average", feat: grappler.id });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.newSheet.str).toBe(15);
      expect(r.newFeatures.some((f) => f.name === "Agarrador" && f.source === "Talento")).toBe(true);
      expect(levelUpCharacterOnce({ ...r.newSheet, level: 5, classLevel: 5 }, { hpMode: "average", feat: grappler.id }).ok).toBe(false);
    }
  });

  it("anão da colina e linhagem dracônica ganham +1 PV por nível", () => {
    const base: SheetSnapshot = {
      level: 1, xp: 0, hpMax: 9, hpCurrent: 9,
      str: 8, dex: 14, con: 14, int: 10, wis: 12, cha: 16,
      race: "anao/anao-colina", classId: "feiticeiro", classLevel: 1, hitDie: 6,
      knownSpellNames: new Set(), subclass: "Linhagem Dracônica",
    };
    const r = levelUpCharacterOnce(base, { hpMode: "average" });
    expect(r.ok && r.sheetUpdate.hpMax).toBe(9 + 4 + 2 + 1 + 1);
  });

  it("bárbaro 20 ganha +4 em FOR e CON até 24", () => {
    const b: SheetSnapshot = {
      level: 19, xp: 305000, hpMax: 200, hpCurrent: 200,
      str: 20, dex: 14, con: 18, int: 8, wis: 10, cha: 8,
      race: "humano", classId: "barbaro", classLevel: 19, hitDie: 12,
      knownSpellNames: new Set(), subclass: "Caminho do Berserker",
    };
    const r = levelUpCharacterOnce(b, { hpMode: "average" });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.newSheet.str).toBe(24);
      expect(r.newSheet.con).toBe(22);
    }
  });
});

describe("multiclasse", () => {
  it("exige o atributo da classe atual também", () => {
    expect(checkMulticlassPrereqs("mago", scores({ int: 13 }), ["guerreiro"])).not.toBeNull();
    expect(checkMulticlassPrereqs("mago", scores({ int: 13, str: 13 }), ["guerreiro"])).toBeNull();
  });

  it("Magia de Pacto fica fora da soma de conjurador", () => {
    // mago 3 + bruxo 2: tabela do mago 3 (4 de 1°, 2 de 2°) + 2 espaços de pacto de 1°.
    expect(getMulticlassSlots([{ classId: "mago", level: 3 }, { classId: "bruxo", level: 2 }])).toEqual({ "1": 6, "2": 2 });
    // só uma classe com Conjuração: vale a tabela dela.
    expect(getMulticlassSlots([{ classId: "guerreiro", level: 5 }, { classId: "paladino", level: 3 }])).toEqual({ "1": 3 });
  });
});

describe("antecedente personalizado", () => {
  const ok = { name: "Guarda", skills: ["Atletismo", "Percepção"], tools: ["Kit de jogos"], languages: 1, feature: "Rota", featureDesc: "Conhece a estrada." };
  it("valida perícias e o total de ferramentas + idiomas", () => {
    expect(validateCustomBackground(ok, ALL_SKILLS)).toBeNull();
    expect(validateCustomBackground({ ...ok, skills: ["Atletismo"] }, ALL_SKILLS)).not.toBeNull();
    expect(validateCustomBackground({ ...ok, languages: 2 }, ALL_SKILLS)).not.toBeNull();
    expect(resolveBackground(CUSTOM_BACKGROUND_ID, ok)?.name).toBe("Guarda");
  });
});
