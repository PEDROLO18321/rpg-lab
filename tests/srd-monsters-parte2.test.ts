import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CR_ORDER } from "@/lib/dnd/monsters";
import { MONSTROS_PARTE_2 } from "@/lib/dnd/monsters/parte2";
import srd from "./fixtures/srd51-names.json";

const lista = readFileSync("basement/SRD/monstros-parte2.txt", "utf-8")
  .split(/\r?\n/)
  .map((l) => l.trim())
  .filter(Boolean);

describe("SRD 5.1 — monstros, parte 2", () => {
  it("tem exatamente os 107 monstros da lista, todos com nome oficial do SRD", () => {
    const nomes = MONSTROS_PARTE_2.map((m) => m.srdName);
    expect(nomes).toHaveLength(107);
    expect([...nomes].sort()).toEqual([...lista].sort());
    const oficiais = new Set(srd.monsters);
    for (const n of nomes) expect(oficiais.has(n!), n).toBe(true);
  });

  it("ids são únicos", () => {
    const ids = MONSTROS_PARTE_2.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("ND existe em CR_ORDER", () => {
    for (const m of MONSTROS_PARTE_2) expect(m.cr in CR_ORDER, `${m.srdName}: ${m.cr}`).toBe(true);
  });

  it("todo monstro tem os seis atributos e pelo menos uma ação", () => {
    for (const m of MONSTROS_PARTE_2) {
      for (const v of [m.str, m.dex, m.con, m.int, m.wis, m.cha]) {
        expect(typeof v, m.srdName).toBe("number");
      }
      expect(m.actions?.length ?? 0, m.srdName).toBeGreaterThan(0);
    }
  });
});
