import { describe, expect, it } from "vitest";
import { MONSTERS } from "@/lib/dnd/monsters";
import names from "./fixtures/srd51-names.json";

// O catálogo junta três arquivos escritos em separado; este teste garante que,
// juntos, eles formam exatamente o bestiário do SRD 5.1 — nada a mais, nada a menos.
describe("bestiário 5E = SRD 5.1", () => {
  it("tem os 322 monstros do SRD, sem sobrar nem faltar", () => {
    const srd = MONSTERS.map((m) => m.srdName).sort();
    expect(srd).toEqual([...names.monsters].sort());
  });

  it("ids únicos entre as três partes", () => {
    const ids = MONSTERS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("nomes em português únicos (a busca do Mestre usa o nome)", () => {
    const nomes = MONSTERS.map((m) => m.name.toLowerCase());
    const repetidos = nomes.filter((n, i) => nomes.indexOf(n) !== i);
    expect(repetidos).toEqual([]);
  });
});
