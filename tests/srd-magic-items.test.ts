import { describe, it, expect } from "vitest";
import {
  MAGIC_ITEMS, MAGIC_CATEGORIES, MAGIC_RARITIES, hasRarity, magicItemText, searchMagicItems,
} from "@/lib/dnd/magicItems";
import { ITEM_LIMITS, cleanRolls, exprError } from "@/lib/items/custom";
import names from "./fixtures/srd51-names.json";

describe("itens mágicos (SRD 5.1)", () => {
  it("são os 237 do SRD, cada um com srdName oficial e sem repetir", () => {
    expect(MAGIC_ITEMS).toHaveLength(237);
    const srd = MAGIC_ITEMS.map((m) => m.srdName);
    expect(new Set(srd).size).toBe(237);
    expect([...srd].sort()).toEqual([...names.magicItems].sort());
  });

  it("têm id único em kebab-case e nome em português dentro do limite", () => {
    const ids = MAGIC_ITEMS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MAGIC_ITEMS) {
      expect(m.id, m.srdName).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(m.name.length, m.srdName).toBeLessThanOrEqual(ITEM_LIMITS.name);
      expect(m.description.length, m.srdName).toBeGreaterThan(30);
    }
  });

  it("categoria, raridade e sintonização são valores conhecidos", () => {
    for (const m of MAGIC_ITEMS) {
      expect(MAGIC_CATEGORIES, m.srdName).toContain(m.category);
      expect(MAGIC_RARITIES, m.srdName).toContain(m.rarity);
      // "varia" sempre diz quais raridades; as outras nunca.
      if (m.rarity === "varia") expect(m.rarities?.length, m.srdName).toBeGreaterThan(1);
      else expect(m.rarities, m.srdName).toBeUndefined();
      if (m.attunementNote) expect(m.attunement, m.srdName).toBe(true);
    }
  });

  it("rolagens são válidas e cleanRolls não descarta nenhuma", () => {
    for (const m of MAGIC_ITEMS) {
      if (!m.rolls) continue;
      expect(m.rolls.length, m.srdName).toBeGreaterThan(0);
      for (const r of m.rolls) {
        expect(exprError(r.expr), `${m.srdName}: ${r.expr}`).toBeNull();
        expect(r.label.length, m.srdName).toBeLessThanOrEqual(ITEM_LIMITS.label);
      }
      expect(cleanRolls(m.rolls), m.srdName).toEqual(m.rolls);
    }
  });

  it("o texto levado para a ficha cabe na descrição do item personalizado", () => {
    for (const m of MAGIC_ITEMS) {
      expect(magicItemText(m).length, m.srdName).toBeLessThanOrEqual(ITEM_LIMITS.description);
    }
  });

  it("não cita marcas, cenários nem livros", () => {
    const proibido = /D&D|Dungeons|Dungeon Master|Wizards|Reinos Esquecidos|Faer[uû]n|Greyhawk|Livro do Jogador|Guia do Mestre|Manual dos Monstros|Tiamat/;
    for (const m of MAGIC_ITEMS) expect(`${m.name} ${m.description}`, m.srdName).not.toMatch(proibido);
  });

  it("usa medidas métricas", () => {
    for (const m of MAGIC_ITEMS) expect(m.description, m.srdName).not.toMatch(/\d\s*(pés|pé|libras?|milhas?|polegadas?|ft|lb)\b/i);
  });

  it("busca por nome sem acento, em português ou inglês, e filtra", () => {
    expect(searchMagicItems({ query: "pocao de cura" }).map((m) => m.srdName)).toContain("Potion of Healing");
    expect(searchMagicItems({ query: "bag of holding" })).toHaveLength(1);
    const aneis = searchMagicItems({ category: "Anel" });
    expect(aneis.length).toBe(MAGIC_ITEMS.filter((m) => m.category === "Anel").length);
    // Arma +1/+2/+3 entra em incomum, raro e muito raro.
    const arma = MAGIC_ITEMS.find((m) => m.srdName === "Weapon, +1, +2, or +3")!;
    expect(hasRarity(arma, "raro")).toBe(true);
    expect(searchMagicItems({ rarity: "incomum" })).toContain(arma);
    expect(searchMagicItems({ rarity: "lendário" })).not.toContain(arma);
  });
});
