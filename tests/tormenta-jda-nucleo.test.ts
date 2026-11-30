import { describe, it, expect } from "vitest";
import {
  POINT_BUY_COST, POINT_BUY_TOTAL, pointBuyCost, isPointBuyValid, skillBonus, trainingBonus,
  defense, SKILLS, rollToAttr, roll4d6DropLowest, rollSetValid, SKILL_BY_ID,
  type TormentaAttrs,
} from "@/lib/tormenta/data";
import { CONDITIONS, CONDITION_BY_ID } from "@/lib/tormenta/conditions";
import { resolveCondicoes, acumularBonus, deslocamentoFinal, modificadorDePericia } from "@/lib/tormenta/effects";

const attrs = (o: Partial<TormentaAttrs>): TormentaAttrs => ({ for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0, ...o });

describe("atributos JdA", () => {
  it("tabela de custo", () => {
    expect(POINT_BUY_COST).toEqual({ [-1]: -1, 0: 0, 1: 1, 2: 2, 3: 4, 4: 7 });
    expect(POINT_BUY_TOTAL).toBe(10);
  });
  it("custo total e validade", () => {
    expect(pointBuyCost(attrs({}))).toBe(0);
    expect(pointBuyCost(attrs({ for: 4, des: 3, con: -1 }))).toBe(7 + 4 - 1);
    expect(isPointBuyValid(attrs({ for: 4, des: 3 }))).toBe(false); // 11
    expect(isPointBuyValid(attrs({ for: 4, des: 2, car: 1 }))).toBe(true); // 10
    expect(isPointBuyValid(attrs({ for: 5 }))).toBe(false);
  });
  it("rolagem alternativa", () => {
    expect([7, 9, 11, 13, 15, 17, 18].map(rollToAttr)).toEqual([-2, -1, 0, 1, 2, 3, 4]);
    expect(roll4d6DropLowest([6, 5, 1, 4])).toBe(15);
    expect(rollSetValid([2, -1, 2, 4, 0, -1])).toBe(true);
    expect(rollSetValid([1, -1, 0, 0, 0, 0])).toBe(false);
  });
});

describe("perícias e defesa", () => {
  it("29 perícias", () => {
    expect(SKILLS).toHaveLength(29);
    expect(SKILL_BY_ID.atuacao.trainedOnly).toBe(true);
  });
  it("bônus de treino por nível", () => {
    expect([1, 6, 7, 14, 15, 20].map(trainingBonus)).toEqual([2, 2, 4, 4, 6, 6]);
  });
  it("exemplo do livro: 3º nível, For 4, treinado = +7", () => {
    expect(skillBonus(3, 4, false)).toBe(5);
    expect(skillBonus(3, 4, true)).toBe(7);
  });
  it("níveis 1/7/15", () => {
    expect(skillBonus(1, 2, true)).toBe(0 + 2 + 2);
    expect(skillBonus(7, 2, true, 1)).toBe(3 + 2 + 4 + 1);
    expect(skillBonus(15, -1, true)).toBe(7 - 1 + 6);
  });
  it("defesa", () => {
    expect(defense(2, 5, 2)).toBe(19);
    expect(defense(-1, 0, 0)).toBe(9);
  });
});

describe("condições", () => {
  it("ids únicos e referências válidas", () => {
    expect(new Set(CONDITIONS.map((c) => c.id)).size).toBe(CONDITIONS.length);
    for (const c of CONDITIONS) {
      c.impoe?.forEach((i) => expect(CONDITION_BY_ID[i], `${c.id}->${i}`).toBeDefined());
      if (c.repetida) expect(CONDITION_BY_ID[c.repetida]).toBeDefined();
    }
  });
  it("vulnerável + desprevenido = –5 na Defesa, não –7", () => {
    const r = resolveCondicoes(["vulneravel", "desprevenido"]);
    expect(r.modificadores.defesa).toBe(-5);
    expect(r.modificadores.reflexos).toBe(-5);
    expect(r.avisos.join(" ")).toMatch(/mais severo/);
  });
  it("fatigado ×2 → exausto", () => {
    const r = resolveCondicoes(["fatigado", "fatigado"]);
    expect(r.ativas).toContain("exausto");
    expect(r.ativas).not.toContain("fatigado");
    expect(r.avisos[0]).toBe("Fatigado duas vezes → Exausto.");
    expect(r.modificadores.fisicas).toBe(-5);
    expect(r.modificadores.defesa).toBe(-2);
    expect(r.deslocamento.fator).toBe(0.5);
  });
  it("exausto ×2 → inconsciente (indefeso, defesa –10)", () => {
    const r = resolveCondicoes(["exausto", "exausto"]);
    expect(r.ativas).toEqual(expect.arrayContaining(["inconsciente", "indefeso", "desprevenido"]));
    expect(r.ativas).not.toContain("exausto");
    expect(r.modificadores.defesa).toBe(-10);
    expect(r.restricoes).toContain("falha-reflexos");
  });
  it("demais cadeias de repetição", () => {
    expect(resolveCondicoes(["abalado", "abalado"]).ativas).toEqual(["apavorado"]);
    expect(resolveCondicoes(["fraco", "fraco"]).ativas).toEqual(["debilitado"]);
    // um 3º fraco é nova instância: o debilitado já cobre o mesmo efeito (–5 vence –2)
    const r3 = resolveCondicoes(["fraco", "fraco", "fraco"]);
    expect(r3.ativas).toEqual(["debilitado", "fraco"]);
    expect(r3.modificadores.fisicas).toBe(-5);
    expect(resolveCondicoes(["frustrado", "frustrado"]).ativas).toEqual(["esmorecido"]);
  });
  it("caído soma com desprevenido (defesas distintas)", () => {
    const r = resolveCondicoes(["caido", "desprevenido"]);
    expect(r.modificadores.defesa).toBe(-5);
    expect(r.modificadores.defesaCorpo).toBe(-5);
    expect(r.modificadores.defesaDistancia).toBe(5);
    expect(r.deslocamento.maximo).toBe(1.5);
  });
  it("deslocamento e perícia", () => {
    expect(deslocamentoFinal(9, resolveCondicoes(["lento"]).deslocamento)).toBe(4.5);
    expect(deslocamentoFinal(9, resolveCondicoes(["imovel", "lento"]).deslocamento)).toBe(0);
    expect(deslocamentoFinal(9, resolveCondicoes(["sobrecarregado"]).deslocamento)).toBe(6);
    const r = resolveCondicoes(["fatigado"]);
    expect(modificadorDePericia(r.modificadores, SKILL_BY_ID.atletismo)).toBe(-2);
    expect(modificadorDePericia(r.modificadores, SKILL_BY_ID.diplomacia)).toBe(0);
  });
});

describe("acúmulo por origem", () => {
  it("itens/magias não acumulam entre si, mas com outras origens", () => {
    expect(acumularBonus([
      { origem: "item", fonte: "A", valor: 1 }, { origem: "item", fonte: "B", valor: 1 },
    ])).toBe(1);
    expect(acumularBonus([
      { origem: "item", fonte: "A", valor: 1 }, { origem: "magia", fonte: "M", valor: 1 },
    ])).toBe(2);
  });
  it("habilidades acumulam, exceto a mesma", () => {
    expect(acumularBonus([
      { origem: "habilidade", fonte: "Pele de Ferro", valor: 2 },
      { origem: "habilidade", fonte: "Esquiva Sagaz", valor: 1 },
    ])).toBe(3);
    expect(acumularBonus([
      { origem: "habilidade", fonte: "X", valor: 2 }, { origem: "habilidade", fonte: "X", valor: 3 },
    ])).toBe(3);
  });
});
