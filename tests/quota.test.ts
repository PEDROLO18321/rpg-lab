import { describe, expect, it } from "vitest";
import { computeQuota } from "@/lib/access/quota";

describe("limite de personagens", () => {
  it("conta nova: 1 grátis em cada sistema", () => {
    const q = computeQuota({}, 0, false);
    for (const s of Object.values(q.systems)) expect(s).toMatchObject({ used: 0, limit: 1, canCreate: true });
  });

  it("com 1 personagem, sem espaço extra, não cria mais", () => {
    const q = computeQuota({ dnd: 1, cthulhu: 1, cyberpunk: 1 }, 0, false);
    expect(q.systems.dnd.canCreate).toBe(false);
    expect(q.systems.cthulhu.canCreate).toBe(false);
    expect(q.systems.cyberpunk.canCreate).toBe(false);
    expect(q.systems.ordem.canCreate).toBe(true);
  });

  it("espaços extras valem só nos sistemas pagos e são divididos entre eles", () => {
    const q = computeQuota({ dnd: 2, ordem: 1, cthulhu: 1 }, 2, false);
    expect(q.extra).toEqual({ total: 2, used: 1 });
    expect(q.systems.dnd).toMatchObject({ limit: 3, canCreate: true });
    expect(q.systems.ordem).toMatchObject({ limit: 2, canCreate: true });
    expect(q.systems.tormenta).toMatchObject({ limit: 2, canCreate: true });
    expect(q.systems.cthulhu).toMatchObject({ limit: 1, canCreate: false });
    expect(q.systems.starwars.limit).toBe(1);
  });

  it("quem já passou do limite mantém tudo e ainda usa o grátis dos outros sistemas", () => {
    const q = computeQuota({ dnd: 5 }, 0, false);
    expect(q.systems.dnd).toMatchObject({ used: 5, canCreate: false });
    expect(q.systems.tormenta.canCreate).toBe(true);
    expect(q.extra.used).toBe(0);
  });

  it("conta principal não tem limite", () => {
    const q = computeQuota({ dnd: 40, cthulhu: 9 }, 0, true);
    expect(q.unlimited).toBe(true);
    for (const s of Object.values(q.systems)) expect(s).toMatchObject({ limit: null, canCreate: true });
  });
});
