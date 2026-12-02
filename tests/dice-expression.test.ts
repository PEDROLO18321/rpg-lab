import { describe, it, expect } from "vitest";
import { parseDice, rollExpression, poolToTerms, rollTerms, formatTerms, describeTerms, explainRolled } from "@/lib/dice/expression";

// Sorteio previsível: devolve os valores da fila, em ordem.
const seq = (...vals: number[]) => {
  let i = 0;
  return () => vals[i++ % vals.length];
};

describe("parseDice", () => {
  it("lê dados, constantes e sinais", () => {
    expect(parseDice("2d6+1d8-3")).toEqual([
      { kind: "dice", sign: 1, count: 2, sides: 6 },
      { kind: "dice", sign: 1, count: 1, sides: 8 },
      { kind: "const", sign: -1, value: 3 },
    ]);
  });
  it("aceita d sem quantidade, d% e espaços", () => {
    expect(parseDice(" d20 + d% ")).toEqual([
      { kind: "dice", sign: 1, count: 1, sides: 20 },
      { kind: "dice", sign: 1, count: 1, sides: 100 },
    ]);
  });
  it("lê manter maiores/menores", () => {
    expect(parseDice("4d6kh3")[0]).toMatchObject({ count: 4, sides: 6, keep: { mode: "high", n: 3 } });
    expect(parseDice("2d20kl1")[0]).toMatchObject({ keep: { mode: "low", n: 1 } });
  });
  it("recusa o que não é rolagem", () => {
    expect(() => parseDice("")).toThrow();
    expect(() => parseDice("abc")).toThrow();
    expect(() => parseDice("5")).toThrow(/pelo menos um dado/);
    expect(() => parseDice("2d6 3")).toThrow();
    expect(() => parseDice("0d6")).toThrow();
    expect(() => parseDice("2d6kh3")).toThrow();
    expect(() => parseDice("101d6")).toThrow();
  });
});

describe("rollExpression", () => {
  it("soma dados e modificador", () => {
    const r = rollExpression("2d6+1d8-3", seq(4, 5, 7));
    expect(r.total).toBe(4 + 5 + 7 - 3);
    expect(r.terms[0].dice.map((d) => d.value)).toEqual([4, 5]);
  });
  it("4d6kh3 descarta o menor", () => {
    const r = rollExpression("4d6kh3", seq(1, 6, 3, 5));
    expect(r.total).toBe(14);
    expect(r.terms[0].dice.filter((d) => !d.kept).map((d) => d.value)).toEqual([1]);
  });
  it("marca crítico e falha só num d20 único", () => {
    expect(rollExpression("d20+5", seq(20)).crit).toBe(true);
    expect(rollExpression("d20", seq(1)).fumble).toBe(true);
    expect(rollExpression("2d20", seq(20, 20)).crit).toBe(false);
  });
  it("vantagem fica com o maior d20 e conta crítico por ele", () => {
    const r = rollTerms(poolToTerms({ 20: 1 }, 2, "advantage"), seq(3, 20));
    expect(r.total).toBe(22);
    expect(r.crit).toBe(true);
    const d = rollTerms(poolToTerms({ 20: 1 }, 0, "disadvantage"), seq(15, 4));
    expect(d.total).toBe(4);
  });
});

describe("explicação em português", () => {
  it("descreve cada termo", () => {
    expect(describeTerms(parseDice("2d6+3"))).toBe("2 d6, somados · +3 de modificador");
    expect(describeTerms(parseDice("4d6kh3"))).toBe("4 d6, fica com os 3 maiores");
    expect(describeTerms(parseDice("2d20kh1"))).toBe("vantagem: 2 d20, vale o maior");
    expect(describeTerms(parseDice("1d100"))).toBe("1 d% (1 a 100)");
  });
  it("explica o resultado com o descartado", () => {
    const r = rollExpression("4d6kh3", seq(6, 5, 6, 6));
    expect(explainRolled(r.terms[0])).toBe("6 + 6 + 6 = 18 (descartado: 5)");
  });
});

describe("poolToTerms / formatTerms", () => {
  it("monta a expressão em ordem de face", () => {
    expect(formatTerms(poolToTerms({ 8: 1, 6: 2, 100: 1 }, -1, "normal"))).toBe("2d6 + 1d8 + 1d% − 1");
  });
  it("vantagem só vale para um d20 sozinho na face", () => {
    expect(formatTerms(poolToTerms({ 20: 1 }, 0, "advantage"))).toBe("2d20kh1");
    expect(formatTerms(poolToTerms({ 20: 2 }, 0, "advantage"))).toBe("2d20");
  });
});
