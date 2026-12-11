import { describe, it, expect } from "vitest";
import { RULES_REFERENCE } from "@/lib/dnd/rulesReference";
import { DND_CONDITIONS, EXHAUSTION_LEVELS } from "@/lib/dnd/conditions";
import names from "./fixtures/srd51-names.json";

// Termos proibidos pela basement/SRD/CONVENCOES.md (+ "Reflexo", termo de outro sistema).
const PROIBIDOS = [
  /D&D/i, /Dungeons\s*&\s*Dragons/i, /Dungeon Master/i, /Wizards/i,
  /Reinos Esquecidos/i, /Faer[uû]n/i, /Greyhawk/i, /Eberron/i, /Waterdeep/i, /Baldur/i,
  /Livro do Jogador/i, /Guia do Mestre/i, /Manual dos Monstros/i,
  /Melf/i, /Tasha/i, /Bigby/i, /Mordenkainen/i, /Otiluke/i, /Leomund/i,
  /\bReflexos?\b/i, /concussão/i,
];

const textos = RULES_REFERENCE.flatMap((s) => [
  s.title, s.note ?? "",
  ...s.blocks.flatMap((b) => [b.heading ?? "", b.intro ?? "", ...b.rows.flatMap((r) => [r.term, r.text])]),
]);

describe("referência de regras (SRD 5.1)", () => {
  it("tem ids únicos e nenhuma seção, bloco ou linha vazia", () => {
    expect(new Set(RULES_REFERENCE.map((s) => s.id)).size).toBe(RULES_REFERENCE.length);
    for (const s of RULES_REFERENCE) {
      expect(s.title.trim()).not.toBe("");
      expect(s.blocks.length).toBeGreaterThan(0);
      for (const b of s.blocks) {
        expect(b.rows.length).toBeGreaterThan(0);
        for (const r of b.rows) {
          expect(r.term.trim()).not.toBe("");
          expect(r.text.trim()).not.toBe("");
        }
      }
    }
  });

  it("cobre as seções do SRD pedidas para a mesa", () => {
    const ids = RULES_REFERENCE.map((s) => s.id);
    for (const id of ["testes", "combate", "dano", "movimento", "exploracao", "descanso", "condicoes", "venenos", "doencas", "loucura", "armadilhas", "objetos", "magia", "planos", "dinheiro"]) {
      expect(ids).toContain(id);
    }
  });

  it("não traz termos proibidos", () => {
    const achados = textos.flatMap((t) => PROIBIDOS.filter((re) => re.test(t)).map((re) => `${re} em: ${t}`));
    expect(achados).toEqual([]);
  });

  it("não traz regras de clima do livro do Mestre, que não estão no SRD", () => {
    expect(textos.filter((t) => /Frio Extremo|Calor Extremo|Vento Forte|Precipitação|Altitude/i.test(t))).toEqual([]);
  });

  it("lista os 14 venenos do SRD e as tabelas de loucura completas", () => {
    const venenos = RULES_REFERENCE.find((s) => s.id === "venenos")!;
    expect(venenos.blocks.find((b) => b.heading?.startsWith("Lista"))!.rows).toHaveLength(14);
    const loucura = RULES_REFERENCE.find((s) => s.id === "loucura")!;
    const tamanhos = loucura.blocks.filter((b) => b.heading?.includes("d100")).map((b) => b.rows.length);
    expect(tamanhos).toEqual([10, 12, 12]);
  });

  it("números-chave iguais ao SRD", () => {
    const tudo = textos.join(" ");
    expect(tudo).toContain("1d6 de dano contundente a cada 3 m, até 20d6");
    expect(tudo).toContain("+2 na CA e em testes de resistência de Destreza");
    expect(tudo).toContain("+5 na CA e em testes de resistência de Destreza");
    expect(tudo).toContain("Sabedoria (Medicina) CD 10");
  });
});

describe("condições (SRD 5.1, apêndice PH-A)", () => {
  it("14 condições + exaustão, todas com srdName oficial", () => {
    expect(DND_CONDITIONS).toHaveLength(14);
    const oficiais = new Set(names.conditions);
    for (const c of DND_CONDITIONS) expect(oficiais.has(c.srdName!), c.name).toBe(true);
    const cobertas = new Set([...DND_CONDITIONS.map((c) => c.srdName), "Exhaustion"]);
    expect(cobertas.size).toBe(names.conditions.length);
    expect(EXHAUSTION_LEVELS).toHaveLength(6);
  });
});
