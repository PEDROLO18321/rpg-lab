import { describe, expect, it } from "vitest";
import { aplicar, expirar, lerCondicao, remover, situacao } from "@/lib/tormenta/rodadas";

describe("Tormenta — rodadas e condições com duração", () => {
  it("lê e grava duração", () => {
    expect(lerCondicao("abalado")).toEqual({ id: "abalado", ate: null });
    expect(lerCondicao("lento|4")).toEqual({ id: "lento", ate: 4 });
    expect(aplicar([], "lento", 2, 3)).toEqual(["lento|4"]);
    expect(aplicar([], "abalado", 2, null)).toEqual(["abalado"]);
  });

  it("expira no fim da rodada certa e mantém as de cena", () => {
    const l = ["lento|2", "abalado", "cego|3"];
    expect(expirar(l, 2)).toEqual({ restantes: ["abalado", "cego|3"], expiradas: ["lento"] });
    expect(expirar(l, 1).expiradas).toEqual([]);
  });

  it("remove só uma ocorrência", () => {
    expect(remover(["fatigado", "fatigado|5"], "fatigado")).toEqual(["fatigado"]);
  });

  it("acúmulo: vulnerável + desprevenido dá −5 na Defesa, não −7", () => {
    const s = situacao(["vulneravel", "desprevenido|3"], 19);
    expect(s.modDefesa).toBe(-5);
    expect(s.defesaEfetiva).toBe(14);
  });

  it("fatigado duas vezes vira exausto, com aviso", () => {
    const s = situacao(["fatigado", "fatigado"], 10);
    expect(s.ativas).toContain("exausto");
    expect(s.avisos.join(" ")).toMatch(/xausto/);
  });
});
