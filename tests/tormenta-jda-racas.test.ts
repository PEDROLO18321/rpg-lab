import { describe, it, expect } from "vitest";
import { RACES, RACE_BY_ID, applyRaceAttrs, validateRaceChoices, getRaceTraits, raceSize, raceSpeed } from "@/lib/tormenta/races";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import type { TormentaAttrs } from "@/lib/tormenta/data";

// No modelo JdA o valor do atributo é usado direto; todos começam em 0.
const ZERO: TormentaAttrs = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };

describe("Tormenta 20 JdA — contagem de raças", () => {
  it("separa raças por fonte", () => {
    const jda = RACES.filter((r) => r.source === "JdA");
    const ameacas = RACES.filter((r) => r.source === "Ameaças");
    // JdA traz 17 raças; o Golem do básico é substituído pelo do Ameaças.
    expect(jda).toHaveLength(16);
    expect(jda.filter((r) => r.rarity === "comum")).toHaveLength(8);
    expect(jda.filter((r) => r.rarity === "rara")).toHaveLength(8);
    expect(ameacas).toHaveLength(26);
    expect(RACES).toHaveLength(42);
  });

  it("ids únicos e dicionário consistente", () => {
    expect(new Set(RACES.map((r) => r.id)).size).toBe(RACES.length);
    expect(Object.keys(RACE_BY_ID)).toHaveLength(RACES.length);
  });

  it("toda raça tem fonte, tamanho, deslocamento e habilidades", () => {
    for (const r of RACES) {
      expect(["JdA", "Ameaças"]).toContain(r.source);
      expect(r.speed).toBeGreaterThan(0);
      expect(r.traits.length).toBeGreaterThan(0);
    }
  });

  it("perícias citadas nos efeitos existem", () => {
    for (const r of RACES) {
      const all = [...r.traits, ...(r.variants ?? []).flatMap((v) => v.traits)];
      for (const t of all) for (const e of [...(t.effects ?? [])]) {
        if (e.kind === "skillBonus") for (const s of e.skills) expect(SKILL_BY_ID[s], `${r.id}:${s}`).toBeDefined();
      }
    }
  });
});

describe("Golem (Ameaças substitui o básico)", () => {
  const golem = RACE_BY_ID["golem"];

  it("vem do Ameaças, marca a substituição e não tem origem", () => {
    expect(golem.source).toBe("Ameaças");
    expect(golem.replacesBasic).toBe(true);
    expect(golem.noOrigin).toBe(true);
    expect(RACES.filter((r) => r.id === "golem")).toHaveLength(1);
  });

  it("tem os 9 chassis e 4 fontes de energia", () => {
    expect(golem.variants!.map((v) => v.id).sort()).toEqual(["barro", "bronze", "carne", "espelhos", "ferro", "gelo", "mashin", "pedra", "sucata"]);
    const fonte = golem.traits.find((t) => t.name === "Fonte de Energia")!;
    expect(fonte.options!.map((o) => o.name)).toEqual(["Alquímica", "Elemental", "Sagrada", "Vapor"]);
  });

  it("chassi de ferro reproduz o golem do básico: For +2, Con +1, Car −1", () => {
    expect(applyRaceAttrs(ZERO, golem, { variantId: "ferro" })).toEqual({ for: 2, des: 0, con: 1, int: 0, sab: 0, car: -1 });
    expect(raceSpeed(golem, { variantId: "ferro" })).toBe(6);
  });

  it("chassi de espelhos soma sobre a base (cumulativo)", () => {
    expect(applyRaceAttrs(ZERO, golem, { variantId: "espelhos" })).toEqual({ for: 1, des: 0, con: -1, int: 0, sab: 1, car: 1 });
  });

  it("tamanho muda Destreza; Mashin é sempre Médio", () => {
    expect(applyRaceAttrs(ZERO, golem, { variantId: "pedra", size: "Pequeno" }).des).toBe(1);
    expect(applyRaceAttrs(ZERO, golem, { variantId: "pedra", size: "Grande" }).des).toBe(-1);
    const mashin = applyRaceAttrs(ZERO, golem, { variantId: "mashin", size: "Pequeno", picks: ["int", "sab"] });
    expect(mashin).toEqual({ for: 1, des: 0, con: 0, int: 1, sab: 1, car: -1 });
    expect(raceSize(golem, { variantId: "mashin", size: "Pequeno" })).toBe("Médio");
  });

  it("exige escolher o chassi", () => {
    expect(validateRaceChoices(golem, {})).not.toEqual([]);
    expect(validateRaceChoices(golem, { variantId: "ferro" })).toEqual([]);
  });
});

describe("applyRaceAttrs", () => {
  const base: TormentaAttrs = { for: 1, des: 2, con: 0, int: -1, sab: 3, car: 1 };

  it("raça fixa (Anão: Con +2, Sab +1, Des −1) soma sobre a base", () => {
    expect(applyRaceAttrs(base, RACE_BY_ID["anao"])).toEqual({ for: 1, des: 1, con: 2, int: -1, sab: 4, car: 1 });
  });

  it("não altera o objeto base", () => {
    const copia = { ...base };
    applyRaceAttrs(base, RACE_BY_ID["anao"]);
    expect(base).toEqual(copia);
  });

  it("escolha (Humano: +1 em três atributos diferentes)", () => {
    const r = applyRaceAttrs(ZERO, RACE_BY_ID["humano"], { picks: ["for", "int", "car"] });
    expect(r).toEqual({ for: 1, des: 0, con: 0, int: 1, sab: 0, car: 1 });
  });

  it("ignora repetidos e excedente no Humano", () => {
    const r = applyRaceAttrs(ZERO, RACE_BY_ID["humano"], { picks: ["for", "for", "des", "con", "int"] });
    expect(r).toEqual({ for: 1, des: 1, con: 1, int: 0, sab: 0, car: 0 });
    expect(validateRaceChoices(RACE_BY_ID["humano"], { picks: ["for", "for", "des"] })).not.toEqual([]);
    expect(validateRaceChoices(RACE_BY_ID["humano"], { picks: ["for", "des", "con"] })).toEqual([]);
  });

  it("escolha com exclusão (Lefou: exceto Carisma, Car −1)", () => {
    const lefou = RACE_BY_ID["lefou"];
    // Tentar pôr +1 em Carisma é ignorado; o −1 fixo permanece.
    expect(applyRaceAttrs(ZERO, lefou, { picks: ["car", "for", "des", "con"] })).toEqual({ for: 1, des: 1, con: 1, int: 0, sab: 0, car: -1 });
    expect(validateRaceChoices(lefou, { picks: ["car", "for", "des"] })).not.toEqual([]);
    expect(validateRaceChoices(lefou, { picks: ["for", "des", "con"] })).toEqual([]);
  });

  it("Osteon: exceto Constituição, Con −1", () => {
    const r = applyRaceAttrs(ZERO, RACE_BY_ID["osteon"], { picks: ["con", "for", "int", "sab"] });
    expect(r).toEqual({ for: 1, des: 0, con: -1, int: 1, sab: 1, car: 0 });
  });

  it("variante de Suraggel (Aggelus x Sulfure)", () => {
    expect(applyRaceAttrs(ZERO, RACE_BY_ID["suraggel"], { variantId: "aggelus" })).toEqual({ for: 0, des: 0, con: 0, int: 0, sab: 2, car: 1 });
    expect(applyRaceAttrs(ZERO, RACE_BY_ID["suraggel"], { variantId: "sulfure" })).toEqual({ for: 0, des: 2, con: 0, int: 1, sab: 0, car: 0 });
  });

  it("Kallyanach: +2 em um OU +1 em dois", () => {
    const k = RACE_BY_ID["kallyanach"];
    expect(applyRaceAttrs(ZERO, k, { option: 0, picks: ["car", "con"] })).toEqual({ for: 0, des: 0, con: 0, int: 0, sab: 0, car: 2 });
    expect(applyRaceAttrs(ZERO, k, { option: 1, picks: ["car", "con", "for"] })).toEqual({ for: 0, des: 0, con: 1, int: 0, sab: 0, car: 1 });
  });

  it("Moreau: herança fixa + dois à escolha; Nagah por sexo", () => {
    expect(applyRaceAttrs(ZERO, RACE_BY_ID["moreau"], { variantId: "lobo", picks: ["des", "con"] })).toEqual({ for: 0, des: 1, con: 1, int: 0, sab: 0, car: 1 });
    expect(applyRaceAttrs(ZERO, RACE_BY_ID["nagah"], { variantId: "femea" })).toEqual({ for: 0, des: 0, con: 0, int: 1, sab: 1, car: 1 });
    expect(raceSize(RACE_BY_ID["moreau"], { variantId: "urso" })).toBe("Grande");
  });

  it("Medusa e Sílfide (valores fixos do JdA)", () => {
    expect(applyRaceAttrs(ZERO, RACE_BY_ID["medusa"])).toEqual({ for: 0, des: 2, con: 0, int: 0, sab: 0, car: 1 });
    expect(applyRaceAttrs(ZERO, RACE_BY_ID["silfide"])).toEqual({ for: -2, des: 1, con: 0, int: 0, sab: 0, car: 2 });
    expect(RACE_BY_ID["silfide"].size).toBe("Minúsculo");
  });
});

describe("variantes de raça do Ameaças", () => {
  it("Trog Anão troca Reptiliano e reduz Destreza", () => {
    const trog = RACE_BY_ID["trog"];
    const nomes = getRaceTraits(trog, "trog-anao").map((t) => t.name);
    expect(nomes).toContain("Quase Anão");
    expect(nomes).not.toContain("Reptiliano");
    expect(applyRaceAttrs(ZERO, trog, { variantId: "trog-anao" }).des).toBe(-1);
    expect(validateRaceChoices(trog, {})).toEqual([]); // variante opcional
  });

  it("Osteon Soterrado troca Armadura Óssea e Memória Póstuma", () => {
    const nomes = getRaceTraits(RACE_BY_ID["osteon"], "soterrado").map((t) => t.name);
    expect(nomes).toEqual(expect.arrayContaining(["Abraço Gélido", "Esquife de Gelo", "Natureza Esquelética"]));
    expect(nomes).not.toContain("Armadura Óssea");
  });
});

describe("Origens do JdA", () => {
  it("são 35, ids únicos, todas do JdA", () => {
    expect(ORIGINS).toHaveLength(35);
    expect(new Set(ORIGINS.map((o) => o.id)).size).toBe(35);
    expect(Object.keys(ORIGIN_BY_ID)).toHaveLength(35);
    expect(ORIGINS.every((o) => o.source === "JdA")).toBe(true);
  });

  it("perícias da origem existem e há poder único", () => {
    for (const o of ORIGINS) {
      for (const s of o.skillPool) expect(SKILL_BY_ID[s], `${o.id}:${s}`).toBeDefined();
      expect(o.uniquePower.name).toBeTruthy();
      expect(o.items).toBeTruthy();
      expect(o.powerName).toBe(o.uniquePower.name);
    }
  });

  it("escolhe dois benefícios, exceto Amnésico (mestre escolhe)", () => {
    expect(ORIGINS.filter((o) => o.benefitCount === 2)).toHaveLength(34);
    expect(ORIGIN_BY_ID["amnesico"].mestreEscolhe).toBe(true);
    expect(ORIGIN_BY_ID["amnesico"].benefitCount).toBe(0);
  });

  it("confere benefícios de algumas origens", () => {
    expect(ORIGIN_BY_ID["acolito"].skillPool).toEqual(["cura", "religiao", "vontade"]);
    expect(ORIGIN_BY_ID["acolito"].powers).toEqual(["Medicina", "Vontade de Ferro"]);
    expect(ORIGIN_BY_ID["acolito"].uniquePower.name).toBe("Membro da Igreja");
    expect(ORIGIN_BY_ID["soldado"].skillPool).toEqual(["fortitude", "guerra", "luta", "pontaria"]);
    expect(ORIGIN_BY_ID["soldado"].anyCombatPower).toBe(true);
    expect(ORIGIN_BY_ID["assistente-de-laboratorio"].skillPool).toEqual(["oficio", "misticismo"]);
    expect(ORIGIN_BY_ID["assistente-de-laboratorio"].anyTormentaPower).toBe(true);
  });
});
