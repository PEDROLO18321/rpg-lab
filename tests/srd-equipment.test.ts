import { describe, it, expect } from "vitest";
import {
  ALL_PHB_ITEMS, ARMORS, PICKER_GROUPS, SHIELD, WEAPONS,
  FOOD_DRINK_LODGING, LIFESTYLE_EXPENSES, SERVICES, computeArmorAC,
} from "@/lib/dnd/items";
import { ALL_WEAPONS, ARTISAN_TOOLS, INSTRUMENTS } from "@/lib/dnd/equipmentData";
import names from "./fixtures/srd51-names.json";

const COST = /^(\d{1,3}(\.\d{3})*|varia|—) ?(pc|pp|pe|po|pl)?/;

describe("armas (SRD 5.1)", () => {
  it("são as 37 do SRD, cada uma com srdName oficial e sem repetir", () => {
    expect(WEAPONS).toHaveLength(37);
    const srd = WEAPONS.map((w) => w.srdName);
    expect(new Set(srd).size).toBe(37);
    expect([...srd].sort()).toEqual([...names.weapons].sort());
  });

  it("têm custo, peso e dano no formato esperado", () => {
    for (const w of WEAPONS) {
      expect(w.cost, w.name).toMatch(/^\d+ (pc|pp|po)$/);
      expect(w.weight, w.name).toBeTruthy();
      expect(w.damage, w.name).toMatch(/^(\d+d\d+|\d+)$/);
      expect(w.damageType, w.name).not.toBe("concussão");
      if (w.ranged || w.range) expect(w.range, w.name).toMatch(/^[\d,]+\/[\d,]+$/);
    }
  });

  it("listas do assistente de criação só citam armas do catálogo", () => {
    const nomes = new Set(WEAPONS.map((w) => w.name));
    for (const n of ALL_WEAPONS) expect(nomes.has(n), n).toBe(true);
    expect(ALL_WEAPONS).toHaveLength(37);
  });
});

describe("armaduras (SRD 5.1)", () => {
  it("12 armaduras + escudo com srdName oficial", () => {
    expect(ARMORS).toHaveLength(12);
    const oficiais = new Set(names.armor);
    for (const a of ARMORS) expect(oficiais.has(a.srdName!), a.name).toBe(true);
    expect(oficiais.has(SHIELD.srdName)).toBe(true);
  });

  it("CA da tabela do SRD", () => {
    expect(computeArmorAC(["Placas"], 4, 10)).toBe(18);
    expect(computeArmorAC(["Meia-Armadura", "Escudo"], 3, 10)).toBe(19);
    expect(computeArmorAC(["Acolchoada"], 3, 10)).toBe(14);
  });
});

describe("catálogo do seletor de itens", () => {
  it("nomes únicos (a lista usa o nome como chave)", () => {
    const n = ALL_PHB_ITEMS.map((i) => i.name.toLowerCase());
    expect(new Set(n).size).toBe(n.length);
  });

  it("todo item tem grupo conhecido, custo e srdName", () => {
    const grupos = new Set<string>(PICKER_GROUPS);
    for (const i of ALL_PHB_ITEMS) {
      expect(grupos.has(i.group), i.name).toBe(true);
      expect(i.cost, i.name).toMatch(COST);
      expect(i.srdName, i.name).toBeTruthy();
    }
    for (const g of PICKER_GROUPS) if (g !== "Tudo") expect(ALL_PHB_ITEMS.some((i) => i.group === g), g).toBe(true);
  });

  it("cobre equipamento de aventura, pacotes, ferramentas, montarias e bens de troca", () => {
    const conta = (g: string) => ALL_PHB_ITEMS.filter((i) => i.group === g).length;
    expect(conta("Pacote")).toBe(7);
    expect(conta("Instrumento")).toBe(10);
    expect(conta("Montaria e Veículo")).toBe(28);
    expect(conta("Bens de Troca")).toBe(23);
    expect(conta("Equipamento")).toBeGreaterThanOrEqual(100);
  });

  it("correções de preço e nome", () => {
    const by = (n: string) => ALL_PHB_ITEMS.find((i) => i.name === n);
    expect(by("Apito de Advertência")?.cost).toBe("5 pc");
    expect(by("Besta Leve")?.cost).toBe("25 po");
    expect(ALL_PHB_ITEMS.some((i) => i.name === "Beste Leve")).toBe(false);
  });

  it("ferramentas e instrumentos do assistente existem no catálogo (sem diferenciar maiúsculas)", () => {
    const nomes = new Set(ALL_PHB_ITEMS.map((i) => i.name.toLowerCase()));
    for (const t of [...ARTISAN_TOOLS, ...INSTRUMENTS]) expect(nomes.has(t.toLowerCase()), t).toBe(true);
  });
});

describe("despesas (SRD 5.1)", () => {
  it("estilo de vida, comida e hospedagem e serviços completos", () => {
    expect(LIFESTYLE_EXPENSES).toHaveLength(7);
    expect(FOOD_DRINK_LODGING).toHaveLength(20);
    expect(SERVICES).toHaveLength(7);
  });
});
