// Magias e itens do Tormenta 20 — Jogo do Ano + Ameaças de Arton.
// Contagens conferidas contra as listas arcana/divina do livro (págs. 174–177):
// uma magia "universal" aparece nas duas listas, então entra nas duas contagens.
import { describe, it, expect } from "vitest";

import {
  SPELLS,
  MAGIC_SCHOOLS,
  spellsBy,
  spellInTradition,
  maxSpellCircle,
  CLASS_SPELL_ACCESS,
} from "@/lib/tormenta/spells";
import {
  WEAPONS,
  ARMORS,
  GEAR,
  WEAPON_BY_ID,
  ARMOR_BY_ID,
  computeTormentaDefense,
} from "@/lib/tormenta/items";

const circles = [1, 2, 3, 4, 5] as const;

describe("magias — integridade", () => {
  it("ids são únicos", () => {
    const ids = SPELLS.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("toda magia tem escola válida, círculo 1–5 e dados básicos", () => {
    for (const s of SPELLS) {
      expect(MAGIC_SCHOOLS, s.name).toContain(s.school);
      expect([1, 2, 3, 4, 5], s.name).toContain(s.circle);
      expect(s.execution, s.name).not.toBe("");
      expect(s.duration, s.name).not.toBe("");
      expect(s.description, s.name).not.toBe("");
    }
  });

  it("total: 198 magias do JdA + 7 do Ameaças", () => {
    expect(SPELLS.filter((s) => s.source === "JdA")).toHaveLength(198);
    expect(SPELLS.filter((s) => s.source === "Ameaças")).toHaveLength(7);
  });
});

describe("magias — contagem por tradição e círculo (JdA)", () => {
  const jda = SPELLS.filter((s) => s.source === "JdA");
  const count = (t: "arcana" | "divina" | "universal", c: number) =>
    jda.filter((s) => s.tradition === t && s.circle === c).length;

  it("exclusivas arcanas por círculo", () => {
    expect(circles.map((c) => count("arcana", c))).toEqual([24, 24, 17, 16, 14]);
  });
  it("exclusivas divinas por círculo", () => {
    expect(circles.map((c) => count("divina", c))).toEqual([22, 20, 16, 10, 6]);
  });
  it("universais (nas duas listas) por círculo", () => {
    expect(circles.map((c) => count("universal", c))).toEqual([8, 4, 7, 4, 6]);
  });
  it("lista arcana completa = 124 e divina = 103", () => {
    const arc = circles.map((c) => spellsBy({ tradicao: "arcana", circuloMax: 5, circulo: c, }).filter((s) => s.source === "JdA").length);
    const div = circles.map((c) => spellsBy({ tradicao: "divina", circuloMax: 5, circulo: c }).filter((s) => s.source === "JdA").length);
    expect(arc).toEqual([32, 28, 24, 20, 20]);
    expect(div).toEqual([30, 24, 23, 14, 12]);
  });
});

describe("magias — Ameaças de Arton", () => {
  it("traz as sete magias novas", () => {
    const am = SPELLS.filter((s) => s.source === "Ameaças").map((s) => s.name).sort();
    expect(am).toEqual([
      "Açoite Flamejante",
      "Dardo Gélido",
      "Invocar Fagulha Elemental",
      "Jato Corrosivo",
      "Katana Celestial",
      "Momento de Tormenta",
      "Transformação em Dragão",
    ]);
  });
  it("Katana Celestial é divina; Momento de Tormenta é universal", () => {
    expect(SPELLS.find((s) => s.id === "katana-celestial")?.tradition).toBe("divina");
    expect(SPELLS.find((s) => s.id === "momento-de-tormenta")?.tradition).toBe("universal");
  });
  it("Conjurar Mortos-Vivos recebeu os aprimoramentos novos", () => {
    const m = SPELLS.find((s) => s.id === "conjurar-mortos-vivos")!;
    expect(m.enhancements.some((e) => e.source === "Ameaças")).toBe(true);
  });
});

describe("spellsBy — busca por escola", () => {
  it("Bardo (ilusão, encantamento, adivinhação) no 1º círculo vê TODAS as arcanas de 1º dessas escolas", () => {
    const escolas = ["Ilusão", "Encantamento", "Adivinhação"] as const;
    const r = spellsBy({ tradicao: "arcana", escolas: [...escolas], circuloMax: 1 });
    const nomes = r.map((s) => s.name);
    // Ilusão 1º arcana: as quatro do livro
    for (const n of ["Criar Ilusão", "Disfarce Ilusório", "Imagem Espelhada", "Leque Cromático"]) {
      expect(nomes).toContain(n);
    }
    // Encantamento e Adivinhação (incluindo universais Aviso, Compreensão, Visão Mística)
    for (const n of ["Adaga Mental", "Enfeitiçar", "Hipnotismo", "Sono", "Aviso", "Compreensão", "Concentração de Combate", "Visão Mística"]) {
      expect(nomes).toContain(n);
    }
    expect(r).toHaveLength(12);
    expect(r.every((s) => s.circle === 1 && escolas.includes(s.school as never))).toBe(true);
  });

  it("não vaza magia divina exclusiva na lista arcana", () => {
    const r = spellsBy({ tradicao: "arcana", circuloMax: 5 });
    expect(r.some((s) => s.tradition === "divina")).toBe(false);
    expect(spellsBy({ tradicao: "divina", circuloMax: 5 }).some((s) => s.tradition === "arcana")).toBe(false);
  });

  it("respeita circuloMax e filtro de círculo exato", () => {
    expect(spellsBy({ tradicao: "divina", circuloMax: 2 }).every((s) => s.circle <= 2)).toBe(true);
    expect(spellsBy({ tradicao: "divina", circuloMax: 5, circulo: 5 }).every((s) => s.circle === 5)).toBe(true);
  });

  it("universal entra nas duas tradições", () => {
    const luz = SPELLS.find((s) => s.id === "luz")!;
    expect(spellInTradition(luz, "arcana")).toBe(true);
    expect(spellInTradition(luz, "divina")).toBe(true);
  });
});

describe("regras de classe conjuradora", () => {
  it("Bardo: arcana, 3 escolas; Druida: divina, 3 escolas", () => {
    expect(CLASS_SPELL_ACCESS.bardo).toMatchObject({ tradicao: "arcana", escolasEscolhidas: 3 });
    expect(CLASS_SPELL_ACCESS.druida).toMatchObject({ tradicao: "divina", escolasEscolhidas: 3 });
  });
  it("círculo máximo por nível", () => {
    expect([1, 5, 9, 13, 17].map((n) => maxSpellCircle("arcanista", n))).toEqual([1, 2, 3, 4, 5]);
    expect([1, 5, 6, 10, 14, 20].map((n) => maxSpellCircle("bardo", n))).toEqual([1, 1, 2, 3, 4, 4]);
    expect(maxSpellCircle("guerreiro", 20)).toBe(0);
  });
});

describe("itens — JdA e Ameaças", () => {
  it("ids únicos em armas, armaduras e equipamento", () => {
    for (const lista of [WEAPONS, ARMORS, GEAR]) {
      const ids = lista.map((i) => i.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it("armas JdA: 13 simples, 18 marciais, 7 exóticas, 2 de fogo", () => {
    const jda = WEAPONS.filter((w) => w.source === "JdA");
    const por = (c: string) => jda.filter((w) => w.category === c).length;
    expect([por("simples"), por("marcial"), por("exotica"), por("fogo")]).toEqual([13, 18, 7, 2]);
  });

  it("estatísticas conferidas na Tabela 3-3", () => {
    expect(WEAPON_BY_ID["espada-longa"]).toMatchObject({ damage: "1d8", critical: "19", price: 15 });
    expect(WEAPON_BY_ID["cimitarra"]).toMatchObject({ damage: "1d6", critical: "18" });
    expect(WEAPON_BY_ID["marreta"]).toMatchObject({ damage: "3d4", price: 20, spaces: 2 });
    expect(WEAPON_BY_ID["pistola"]).toMatchObject({ damage: "2d6", critical: "19/x3", price: 250 });
  });

  it("armaduras da Tabela 3-5", () => {
    expect(ARMOR_BY_ID["couraca"]).toMatchObject({ defenseBonus: 5, armorPenalty: -4, price: 500, category: "leve" });
    expect(ARMOR_BY_ID["armadura-completa"]).toMatchObject({ defenseBonus: 10, armorPenalty: -5, price: 3000 });
    expect(ARMOR_BY_ID["escudo-pesado"]).toMatchObject({ defenseBonus: 2, spaces: 2 });
  });

  it("Defesa: armadura pesada ignora Destreza", () => {
    expect(computeTormentaDefense(3, "couro", "escudo-leve")).toBe(10 + 3 + 2 + 1);
    expect(computeTormentaDefense(3, "cota-malha", null)).toBe(10 + 6);
  });
});
