import { describe, expect, it } from "vitest";
import { cleanCustomItems, cleanRolls, exprError, ITEM_LIMITS } from "@/lib/items/custom";
import { critMultiplier, weaponDamage } from "@/lib/ordem/modifications";
import { WEAPON_BY_ID } from "@/lib/ordem/items";

describe("rolagens de item", () => {
  it("aceita expressões da mesa de dados e recusa o resto", () => {
    expect(exprError("2d6+3")).toBeNull();
    expect(exprError("1d8 + 1d6")).toBeNull();
    expect(exprError("abc")).toMatch(/Não entendi/);
    expect(exprError("3")).toMatch(/pelo menos um dado/);
  });

  it("limpa rolagens: descarta inválidas, corta textos, limita a quantidade", () => {
    const rolls = cleanRolls([
      { id: "a", label: "Dano", expr: "2d6+3" },
      { id: "b", label: "Quebrada", expr: "dois d6" },
      { id: "a", label: "", expr: "1d4" },
      ...Array.from({ length: 10 }, (_, i) => ({ id: `x${i}`, label: "Extra", expr: "1d6" })),
    ]);
    expect(rolls).toHaveLength(ITEM_LIMITS.rolls);
    expect(rolls[0]).toEqual({ id: "a", label: "Dano", expr: "2d6+3" });
    expect(rolls[1].label).toBe("Rolagem");
    expect(rolls[1].id).not.toBe("a");
    expect(cleanRolls("lixo")).toEqual([]);
  });

  it("limpa itens personalizados", () => {
    const [item, ...rest] = cleanCustomItems([
      { id: "i1", name: "  Lâmina rúnica ", kind: "arma", quantity: 2.7, description: "x".repeat(5000), rolls: [{ id: "r", label: "Dano", expr: "1d8+2" }] },
      { name: "" },
      { name: "Poção", kind: "inventado", quantity: -3 },
      null,
    ]);
    expect(item.name).toBe("Lâmina rúnica");
    expect(item.quantity).toBe(2);
    expect(item.description).toHaveLength(ITEM_LIMITS.description);
    expect(item.rolls).toEqual([{ id: "r", label: "Dano", expr: "1d8+2" }]);
    expect(rest).toHaveLength(1);
    expect(rest[0]).toMatchObject({ name: "Poção", kind: "outro", quantity: 0, rolls: [] });
  });
});

describe("Ordem: dano com modificações e maldições", () => {
  const montante = WEAPON_BY_ID["montante"]; // 2d6, crít 19 (×2)
  const pistola = WEAPON_BY_ID["pistola"]; // 1d12, crít 18 (×2)
  const espada = WEAPON_BY_ID["espada"]; // 1d8/1d10

  it("sem nada, é o dano da arma", () => {
    expect(weaponDamage(montante, [], [])).toMatchObject({ expr: "2d6", critExpr: "4d6", critMult: 2, attackBonus: 0 });
    expect(weaponDamage(espada, [], []).expr).toBe("1d8");
  });

  it("Cruel soma +2, que o crítico não multiplica", () => {
    expect(weaponDamage(montante, ["cruel"], [])).toMatchObject({ expr: "2d6 + 2", critExpr: "4d6 + 2" });
  });

  it("Calibre Grosso dá mais um dado da arma; Explosiva +2d6 fora do crítico", () => {
    const d = weaponDamage(pistola, ["calibre-grosso", "explosiva"], []);
    expect(d.expr).toBe("2d12 + 2d6");
    expect(d.critExpr).toBe("4d12 + 2d6");
  });

  it("Lancinante multiplica no crítico; Erosiva não", () => {
    const d = weaponDamage(montante, [], ["lancinante", "erosiva"]);
    expect(d.expr).toBe("2d6 + 2d8");
    expect(d.critExpr).toBe("4d6 + 3d8");
  });

  it("Dum Dum aumenta o multiplicador; Certeira entra no ataque", () => {
    const d = weaponDamage(pistola, ["dum-dum", "certeira"], []);
    expect(d.critMult).toBe(3);
    expect(d.critExpr).toBe("3d12");
    expect(d.attackBonus).toBe(2);
  });

  it("lê o multiplicador do campo crit", () => {
    expect(critMultiplier("19")).toBe(2);
    expect(critMultiplier("x3")).toBe(3);
    expect(critMultiplier("19/x3", 1)).toBe(4);
  });
});
