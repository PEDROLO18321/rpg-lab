import { describe, it, expect } from "vitest";
import { BESTIARY, buscar, familias } from "@/lib/tormenta/bestiary";

describe("bestiário Tormenta20 (JdA + Ameaças)", () => {
  it("tem criaturas das duas fontes", () => {
    const jda = BESTIARY.filter((c) => c.source === "JdA").length;
    const ame = BESTIARY.filter((c) => c.source === "Ameaças").length;
    expect(BESTIARY.length).toBeGreaterThan(0);
    expect(jda).toBeGreaterThan(70);
    expect(ame).toBeGreaterThan(400);
  });

  it("ids únicos", () => {
    const ids = BESTIARY.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("todo registro tem nd, defesa, pv e os seis atributos", () => {
    for (const c of BESTIARY) {
      expect(Number.isFinite(c.nd), c.nome).toBe(true);
      expect(Number.isInteger(c.defesa), c.nome).toBe(true);
      expect(Number.isInteger(c.pv) && c.pv > 0, c.nome).toBe(true);
      expect(Number.isInteger(c.fort) && Number.isInteger(c.ref) && Number.isInteger(c.von), c.nome).toBe(true);
      expect(c.nome.length, c.id).toBeGreaterThan(0);
      for (const k of ["for", "des", "con", "int", "sab", "car"] as const) {
        const v = c.atributos[k];
        expect(v === null || Number.isInteger(v), `${c.nome} ${k}`).toBe(true);
      }
      expect(["JdA", "Ameaças"]).toContain(c.source);
    }
  });

  it("Gárgula do JdA bate com o livro", () => {
    const g = BESTIARY.find((c) => c.nome === "Gárgula" && c.source === "JdA")!;
    expect(g).toBeDefined();
    expect(g.nd).toBe(2);
    expect(g.tipo).toBe("Construto");
    expect(g.tamanho).toBe("Médio");
    expect(g.iniciativa).toBe(3);
    expect(g.percepcao).toBe(3);
    expect(g.defesa).toBe(19);
    expect([g.fort, g.ref, g.von]).toEqual([13, 7, 2]);
    expect(g.pv).toBe(65);
    expect(g.deslocamento).toBe("12m (8q), voo 18m (12q)");
    expect(g.atributos).toEqual({ for: 6, des: 2, con: 4, int: -2, sab: 1, car: -2 });
    expect(g.tesouro).toBe("Padrão");
    expect(g.habilidades.map((h) => h.nome)).toContain("Imobilidade");
  });

  it("ND fracionário e papéis", () => {
    expect(BESTIARY.some((c) => c.nd === 0.25 && c.ndTexto === "1/4")).toBe(true);
    expect(BESTIARY.some((c) => c.nd === 0.5)).toBe(true);
    expect(BESTIARY.some((c) => c.papel === "solo")).toBe(true);
    expect(BESTIARY.some((c) => c.papel === "lacaio")).toBe(true);
  });

  it("buscar filtra por texto sem acento, ND e tipo", () => {
    expect(buscar({ texto: "gargula" }).length).toBeGreaterThanOrEqual(1);
    const baixos = buscar({ ndMax: 1 });
    expect(baixos.length).toBeGreaterThan(0);
    expect(baixos.every((c) => c.nd <= 1)).toBe(true);
    const mortos = buscar({ tipo: "Morto-vivo" });
    expect(mortos.length).toBeGreaterThan(0);
    expect(mortos.every((c) => c.tipo === "Morto-vivo")).toBe(true);
    // resultado ordenado por ND
    const nds = buscar({}).map((c) => c.nd);
    expect([...nds].sort((a, b) => a - b)).toEqual(nds);
  });

  it("familias lista seções sem repetição", () => {
    const f = familias();
    expect(f.length).toBeGreaterThan(10);
    expect(new Set(f).size).toBe(f.length);
    expect(f).toContain("Duyshidakk");
  });
});
