import { describe, expect, it } from "vitest";
import { allowedFeatures, FEATURES, isFeature } from "@/lib/access/features";
import { SYSTEM_ORDER } from "@/components/ui/systemArt";

const user = (permissions: unknown, email = "ana@example.com") => ({ email, permissions });
const DEFAULT = FEATURES.filter((f) => f !== "dnd5" && f !== "tormenta");

describe("permissões por conta", () => {
  it("conta nova usa tudo, menos o que está fechado", () => {
    expect(allowedFeatures(user({}))).toEqual(DEFAULT);
    expect(allowedFeatures(user(null))).toEqual(DEFAULT);
  });

  it("o que foi salvo vence o padrão, recurso por recurso", () => {
    const allowed = allowedFeatures(user({ mapa: false, cthulhu: false, dnd5: true }));
    expect(allowed).not.toContain("mapa");
    expect(allowed).not.toContain("cthulhu");
    expect(allowed).toContain("dnd5");
    expect(allowed).toContain("oraculo");
  });

  it("valor estranho no banco não libera nada", () => {
    expect(allowedFeatures(user({ dnd5: "true", xyz: true }))).toEqual(DEFAULT);
  });

  it("a conta principal tem tudo, mesmo com bloqueio gravado; um e-mail parecido, não", () => {
    expect(allowedFeatures(user({ mapa: false }, "publicus"))).toEqual(FEATURES);
    expect(allowedFeatures(user({}, "publicus@example.com"))).toEqual(DEFAULT);
  });

  it("só aceita recursos conhecidos, e a edição fechada fica fora das telas públicas", () => {
    expect(isFeature("mapa")).toBe(true);
    expect(isFeature("__proto__")).toBe(false);
    expect(SYSTEM_ORDER).not.toContain("dnd5");
    expect(SYSTEM_ORDER).not.toContain("tormenta");
  });
});
