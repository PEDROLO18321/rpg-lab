// O catálogo de magias da 5ª edição só pode ter conteúdo do SRD 5.1 (CC BY 4.0).
// Estes testes barram magia fora do SRD, magia faltando, id repetido e classe
// inexistente.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { SPELLS, spellClassKey } from "@/lib/dnd/spells";
import { CLASSES } from "@/lib/dnd/classes";

const SRD = JSON.parse(
  readFileSync(fileURLToPath(new URL("./fixtures/srd51-names.json", import.meta.url)), "utf-8"),
) as { spells: string[] };
const SRD_SPELLS = new Set(SRD.spells);

describe("magias da 5ª edição — SRD 5.1", () => {
  it("toda magia tem srdName presente na lista oficial", () => {
    const fora = SPELLS.filter((s) => !s.srdName || !SRD_SPELLS.has(s.srdName)).map((s) => s.id);
    expect(fora).toEqual([]);
  });

  it("tem as 319 magias do SRD, sem srdName repetido", () => {
    expect(SPELLS).toHaveLength(319);
    expect(new Set(SPELLS.map((s) => s.srdName)).size).toBe(SPELLS.length);
    expect(SRD_SPELLS.size).toBe(319);
  });

  it("ids únicos", () => {
    expect(new Set(SPELLS.map((s) => s.id)).size).toBe(SPELLS.length);
  });

  it("níveis de 0 a 9", () => {
    for (const s of SPELLS) {
      expect(Number.isInteger(s.level), s.id).toBe(true);
      expect(s.level, s.id).toBeGreaterThanOrEqual(0);
      expect(s.level, s.id).toBeLessThanOrEqual(9);
    }
  });

  it("classes só entre as 12 classes existentes", () => {
    expect(CLASSES).toHaveLength(12);
    const validas = new Set(CLASSES.map((c) => spellClassKey(c.id)));
    for (const s of SPELLS) {
      expect(s.classes.length, s.id).toBeGreaterThan(0);
      for (const c of s.classes) expect(validas.has(c), `${s.id}: ${c}`).toBe(true);
    }
  });
});
