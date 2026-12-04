import { describe, expect, it, vi } from "vitest";
import { addDie, npcToForm, type NpcConfig } from "@/components/npc/model";
import { placeInInitiative, type InitiativeApi } from "@/components/party/initiative";

describe("addDie", () => {
  it("começa, repete e mistura dados", () => {
    expect(addDie("", 6)).toBe("1d6");
    expect(addDie("1d6", 6)).toBe("2d6");
    expect(addDie("2d6+3", 6)).toBe("3d6+3");
    expect(addDie("1d6+2", 4)).toBe("1d4+1d6+2");
    expect(addDie("+3", 8)).toBe("1d8+3");
  });

  it("não confunde d1 com d10 nem d2 com d20", () => {
    expect(addDie("1d20", 2)).toBe("1d2+1d20");
    expect(addDie("1D10", 10)).toBe("2d10");
  });
});

describe("npcToForm", () => {
  it("leva só os campos da ficha e completa o que falta", () => {
    const config = {
      identity: [{ key: "role", label: "" }], story: [], vitals: [{ key: "pv", label: "" }], attrs: [], attackKey: "attacks",
    } as unknown as NpcConfig;
    expect(npcToForm(config, { id: "x", campaignId: "c", name: "Ana", pv: 0, attacks: null })).toEqual({
      name: "Ana", age: null, notes: "", role: "", pv: 0, attacks: [], items: [],
    });
  });
});

describe("placeInInitiative", () => {
  it("troca o valor, reordena e só grava quem mudou", async () => {
    const editChild = vi.fn(async () => {});
    const combatants = [
      { id: "a", characterId: null, order: 0, init: 20 },
      { id: "b", characterId: null, order: 1, init: 15 },
      { id: "c", characterId: null, order: 2, init: 10 },
      { id: "d", characterId: null, order: 3, init: 5 },
    ];
    await placeInInitiative({ campaign: { combatants }, editChild, addChild: vi.fn() } as InitiativeApi, "init", "c", 17);
    expect(editChild.mock.calls).toEqual([
      ["combatants", "c", { init: 17, order: 1 }],
      ["combatants", "b", { order: 2 }],
    ]);
  });
});
