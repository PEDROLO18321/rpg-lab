import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MONSTROS_PARTE_1 } from "@/lib/dnd/monsters/parte1";
import { CR_ORDER } from "@/lib/dnd/monsters";
import srd51 from "./fixtures/srd51-names.json";

const lista = readFileSync("basement/SRD/monstros-parte1.txt", "utf-8")
  .split("\n")
  .map((l) => l.trim())
  .filter(Boolean);

describe("SRD 5.1 – monstros, parte 1", () => {
  it("tem exatamente os 107 monstros da lista, na mesma ordem", () => {
    expect(lista).toHaveLength(107);
    expect(MONSTROS_PARTE_1.map((m) => m.srdName)).toEqual(lista);
  });

  it("todo srdName existe na lista oficial do SRD 5.1", () => {
    const oficiais = new Set(srd51.monsters);
    const fora = MONSTROS_PARTE_1.filter((m) => !m.srdName || !oficiais.has(m.srdName)).map((m) => m.srdName);
    expect(fora).toEqual([]);
  });

  it("ids são únicos", () => {
    const ids = MONSTROS_PARTE_1.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("todo ND existe em CR_ORDER", () => {
    const invalidos = MONSTROS_PARTE_1.filter((m) => !(m.cr in CR_ORDER)).map((m) => `${m.srdName}: ${m.cr}`);
    expect(invalidos).toEqual([]);
  });

  it("todo monstro tem os seis atributos e pelo menos uma ação", () => {
    // No SRD 5.1 o Frog não tem ações (só traços; por isso vale 0 XP).
    const semAcaoNoSrd = new Set(["Frog"]);
    for (const m of MONSTROS_PARTE_1) {
      for (const k of ["str", "dex", "con", "int", "wis", "cha"] as const) {
        expect(m[k], `${m.srdName}.${k}`).toBeTypeOf("number");
      }
      if (semAcaoNoSrd.has(m.srdName ?? "")) {
        expect(m.actions, `${m.srdName} não tem ações no SRD`).toBeUndefined();
        expect(m.traits?.length ?? 0).toBeGreaterThan(0);
      } else {
        expect(m.actions?.length ?? 0, `${m.srdName} sem ações`).toBeGreaterThan(0);
      }
    }
  });
});
