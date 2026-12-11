import { describe, it, expect } from "vitest";
import { CR_ORDER } from "@/lib/dnd/monsters";
import { MONSTROS_PARTE_3 } from "@/lib/dnd/monsters/parte3";
import names from "./fixtures/srd51-names.json";

// A parte 3 cobre a lista oficial (em ordem alfabética) de "Owl" até o fim.
const LISTA = names.monsters.slice(names.monsters.indexOf("Owl"));

// O SRD não dá nenhuma ação ao cavalo-marinho (só o traço Respiração Aquática).
const SEM_ACAO = new Set(["Sea Horse"]);

describe("monstros do SRD 5.1 — parte 3", () => {
  it("são os 108 da lista, cada um com srdName oficial", () => {
    expect(LISTA).toHaveLength(108);
    const srd = MONSTROS_PARTE_3.map((m) => m.srdName);
    expect(srd).toEqual(LISTA);
    for (const s of srd) expect(names.monsters).toContain(s);
  });

  it("não repetem id", () => {
    const ids = MONSTROS_PARTE_3.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("usam um ND que existe em CR_ORDER", () => {
    for (const m of MONSTROS_PARTE_3) expect(CR_ORDER, m.srdName).toHaveProperty([m.cr]);
  });

  it("têm os seis atributos e pelo menos uma ação", () => {
    for (const m of MONSTROS_PARTE_3) {
      for (const k of ["str", "dex", "con", "int", "wis", "cha"] as const) {
        expect(typeof m[k], `${m.srdName}.${k}`).toBe("number");
      }
      if (!SEM_ACAO.has(m.srdName!)) expect(m.actions?.length ?? 0, m.srdName).toBeGreaterThan(0);
    }
  });
});
