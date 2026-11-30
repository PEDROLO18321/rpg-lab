// ─── Regras de mesa do Tormenta 20 (modo Jogar) ──────────────────────────────
// Fonte: Livro Básico — Capítulo 5 (Combate, pág. 216-217), Recuperando PV e PM
// (pág. 108) e Apêndice (Condições, pág. 392-393).
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import { modificadorDePericia } from "@/lib/tormenta/effects";
import { SPELLS } from "@/lib/tormenta/spells";
import { POWER_BY_ID } from "@/lib/tormenta/powers/registry";
import { findSpell, legacySpellName, findPower, learnableSpells, unmetRequirements } from "@/lib/tormenta/sheetRules";
import {
  condicoesNaFicha, defesaSobCondicoes, periciaSobCondicoes, deslocamentoSobCondicoes, explicarOrigens,
} from "@/lib/tormenta/play";
import { describe, it, expect } from "vitest";
import {
  parseCritical, parseDamageDice, criticalDamageDice, attackSkillId, isRanged,
  damageUsesStrength, restRecovery, deathThreshold, isDead, spendFromPool,
  recoverToMax, spellPmCost,
} from "@/lib/tormenta/play";
import { WEAPON_BY_ID, WEAPONS } from "@/lib/tormenta/items";
import { SKILLS, SPELL_PM_COST } from "@/lib/tormenta/data";
import { CONDITIONS, CONDITION_BY_ID, ALQUEBRADO_ID } from "@/lib/tormenta/conditions";

describe("crítico", () => {
  it("usa margem 20 quando a coluna traz só o multiplicador", () => {
    expect(parseCritical("x3")).toEqual({ threat: 20, multiplier: 3 });
  });

  it("usa multiplicador x2 quando a coluna traz só a margem", () => {
    expect(parseCritical("19")).toEqual({ threat: 19, multiplier: 2 });
  });

  it("lê margem e multiplicador juntos (mosquete: 19/x3)", () => {
    expect(parseCritical("19/x3")).toEqual({ threat: 19, multiplier: 3 });
  });

  it("recusa arma sem dano (rede)", () => {
    expect(parseCritical("—")).toBeNull();
  });

  it("toda arma do catálogo tem margem entre 18 e 20 e multiplicador de x2 a x4", () => {
    for (const w of WEAPONS) {
      const crit = parseCritical(w.critical);
      if (!crit) continue;
      expect(crit.threat).toBeGreaterThanOrEqual(17); // Presa de serpente (JdA): 17
      expect(crit.threat).toBeLessThanOrEqual(20);
      expect(crit.multiplier).toBeGreaterThanOrEqual(2);
      expect(crit.multiplier).toBeLessThanOrEqual(4);
    }
  });

  it("multiplica os dados, não o bônus (montante 2d6 com x2 vira 4d6)", () => {
    const base = parseDamageDice("2d6")!;
    expect(criticalDamageDice(base, 2)).toEqual({ count: 4, sides: 6 });
  });
});

describe("dano da arma", () => {
  it("lê a notação da tabela de armas", () => {
    expect(parseDamageDice("1d8")).toEqual({ count: 1, sides: 8 });
    expect(parseDamageDice("2d4")).toEqual({ count: 2, sides: 4 });
  });

  it("usa a primeira face de arma dupla ou adaptável", () => {
    expect(parseDamageDice("1d6/1d6")).toEqual({ count: 1, sides: 6 });
    expect(parseDamageDice("1d10/1d12")).toEqual({ count: 1, sides: 10 });
  });

  it("devolve nulo para arma que não causa dano", () => {
    expect(parseDamageDice("—")).toBeNull();
  });

  it("soma Força no corpo a corpo e no arremesso, mas não no disparo", () => {
    expect(damageUsesStrength(WEAPON_BY_ID["espada-longa"])).toBe(true);
    expect(damageUsesStrength(WEAPON_BY_ID["azagaia"])).toBe(true);   // arremessável
    expect(damageUsesStrength(WEAPON_BY_ID["funda"])).toBe(true);     // exceção na coluna Especial
    expect(damageUsesStrength(WEAPON_BY_ID["arco-longo"])).toBe(true); // JdA: arco longo aplica Força
    expect(damageUsesStrength(WEAPON_BY_ID["arco-curto"] ?? WEAPON_BY_ID["besta-leve"])).toBe(false);
    expect(damageUsesStrength(WEAPON_BY_ID["besta-pesada"])).toBe(false);
    expect(damageUsesStrength(WEAPON_BY_ID["mosquete"])).toBe(false);
  });
});

describe("teste de ataque", () => {
  it("é Luta no corpo a corpo e Pontaria à distância", () => {
    expect(attackSkillId(WEAPON_BY_ID["maca"])).toBe("luta");
    expect(attackSkillId(WEAPON_BY_ID["arco-curto"])).toBe("pontaria");
    expect(isRanged(WEAPON_BY_ID["arco-curto"])).toBe(true);
  });

  it("as duas perícias de ataque existem e usam Força e Destreza", () => {
    expect(SKILLS.find((s) => s.id === "luta")?.attr).toBe("for");
    expect(SKILLS.find((s) => s.id === "pontaria")?.attr).toBe("des");
  });
});

describe("descanso (pág. 108)", () => {
  it("recupera o nível em condição normal", () => {
    expect(restRecovery(5, "normal")).toBe(5);
  });

  it("recupera metade do nível em condição ruim — o exemplo do livro (bardo de 5º: 2)", () => {
    expect(restRecovery(5, "ruim")).toBe(2);
  });

  it("dobra em condição confortável e triplica na luxuosa", () => {
    expect(restRecovery(5, "confortavel")).toBe(10);
    expect(restRecovery(5, "luxuosa")).toBe(15);
  });

  it("nunca recupera acima do máximo", () => {
    expect(recoverToMax(28, 10, 30)).toBe(30);
  });
});

describe("ferimentos e morte (pág. 217)", () => {
  it("morre em –10 quando metade dos PV é menor que 10 (Oberon, 12 PV)", () => {
    expect(deathThreshold(12)).toBe(-10);
    expect(isDead(-10, 12)).toBe(true);
    expect(isDead(-9, 12)).toBe(false);
  });

  it("morre em –15 quando os PV sobem para 30", () => {
    expect(deathThreshold(30)).toBe(-15);
    expect(isDead(-14, 30)).toBe(false);
    expect(isDead(-15, 30)).toBe(true);
  });
});

describe("pontos temporários (pág. 108)", () => {
  it("gasta os temporários antes dos atuais", () => {
    expect(spendFromPool({ current: 20, temp: 5 }, 3, 0)).toEqual({ current: 20, temp: 2 });
  });

  it("transborda para os pontos atuais quando os temporários acabam", () => {
    expect(spendFromPool({ current: 20, temp: 5 }, 8, 0)).toEqual({ current: 17, temp: 0 });
  });

  it("PM não fica negativo, mas PV desce até o limiar de morte", () => {
    expect(spendFromPool({ current: 2, temp: 0 }, 10, 0)).toEqual({ current: 0, temp: 0 });
    expect(spendFromPool({ current: 2, temp: 0 }, 30, deathThreshold(12))).toEqual({ current: -10, temp: 0 });
  });
});

describe("custo de magia", () => {
  it("segue a tabela de custo por círculo", () => {
    expect(spellPmCost(1, false)).toBe(SPELL_PM_COST[1]);
    expect(spellPmCost(5, false)).toBe(SPELL_PM_COST[5]);
  });

  it("alquebrado aumenta o custo em +1", () => {
    expect(spellPmCost(1, true)).toBe(SPELL_PM_COST[1] + 1);
    expect(spellPmCost(3, true)).toBe(SPELL_PM_COST[3] + 1);
  });
});

describe("condições (Apêndice)", () => {
  it("traz as 35 condições do JdA (com Enfeitiçado e Sobrecarregado), sem id repetido", () => {
    expect(CONDITIONS).toHaveLength(35);
    expect(new Set(CONDITIONS.map((c) => c.id)).size).toBe(35);
  });

  it("indexa por id e classifica as condições de categoria", () => {
    expect(CONDITION_BY_ID[ALQUEBRADO_ID].name).toBe("Alquebrado");
    expect(CONDITION_BY_ID["abalado"].category).toBe("medo");
    expect(CONDITION_BY_ID["atordoado"].category).toBe("mental");
    expect(CONDITION_BY_ID["imovel"].category).toBe("paralisia");
    expect(CONDITION_BY_ID["cego"].category).toBe("sentidos");
    expect(CONDITION_BY_ID["exausto"].category).toBe("fadiga");
  });

  it("toda condição tem descrição", () => {
    for (const c of CONDITIONS) expect(c.desc.length).toBeGreaterThan(10);
  });
});

describe("condições aplicadas na ficha (JdA)", () => {
  it("vulnerável + desprevenido: Defesa −5, vulnerável ignorado e explicado", () => {
    const { r } = condicoesNaFicha(["vulneravel", "desprevenido"]);
    const d = defesaSobCondicoes(17, r);
    expect(d.efetivo).toBe(12);
    const txt = explicarOrigens(d.origens);
    expect(txt).toContain("Desprevenido −5");
    expect(txt).toContain("Vulnerável −2 ignorado");
    expect(txt).toContain("acúmulo de efeitos");
  });

  it("perícia efetiva bate com modificadorDePericia e lista a origem", () => {
    const { r } = condicoesNaFicha(["abalado", "fraco"]);
    const v = periciaSobCondicoes(SKILL_BY_ID["atletismo"], 7, r);
    expect(v.efetivo).toBe(7 + modificadorDePericia(r.modificadores, SKILL_BY_ID["atletismo"]));
    expect(v.efetivo).toBeLessThan(7);
    expect(v.origens.map((o) => o.condicao).sort()).toEqual(["abalado", "fraco"]);
    // Mental não sofre o fraco
    expect(periciaSobCondicoes(SKILL_BY_ID["vontade"], 5, r).origens.map((o) => o.condicao)).toEqual(["abalado"]);
  });

  it("fatigado duas vezes vira exausto, com aviso e condições derivadas", () => {
    const { r, derivadas } = condicoesNaFicha(["fatigado", "fatigado"]);
    expect(r.ativas).toContain("exausto");
    expect(r.avisos.join(" ")).toMatch(/Fatigado duas vezes/);
    expect(derivadas.map((d) => d.id)).toContain("exausto");
    expect(derivadas.find((d) => d.id === "vulneravel")?.origem).toMatch(/imposta por/);
  });

  it("alquebrado aumenta o custo de magia via modificadores", () => {
    const { r } = condicoesNaFicha(["alquebrado"]);
    expect(spellPmCost(1, r.modificadores.custoPM)).toBe(SPELL_PM_COST[1] + 1);
  });

  it("deslocamento efetivo usa deslocamentoFinal", () => {
    const { r } = condicoesNaFicha(["lento"]);
    const d = deslocamentoSobCondicoes(9, r);
    expect(d.efetivo).toBeLessThan(9);
    expect(d.origens.join(" ")).toContain("Lento");
  });
});

describe("fichas antigas e subir de nível", () => {
  it("acha magia pelo id antigo arcana-<slug>", () => {
    const sp = SPELLS[0];
    expect(findSpell(`arcana-${sp.id}`)?.id).toBe(sp.id);
    expect(findSpell("arcana-magia-que-nao-existe")).toBeNull();
    expect(legacySpellName("divina-luz-antiga")).toBe("Luz antiga");
  });

  it("acha poder pelo nome quando o id mudou", () => {
    const p = Object.values(POWER_BY_ID).find((x) => x.category === "combate")!;
    expect(findPower({ id: "id-velho", name: p.name })?.id).toBe(p.id);
  });

  it("magias aprendíveis incluem universais e respeitam o círculo", () => {
    const list = learnableSpells("arcanista", 1, [], []);
    expect(list.every((s) => s.circle === 1)).toBe(true);
    expect(list.some((s) => s.tradition === "universal")).toBe(true);
    expect(list.some((s) => s.tradition === "divina")).toBe(false);
    expect(learnableSpells("arcanista", 5, [], []).some((s) => s.circle === 2)).toBe(true);
  });

  it("pré-requisito de atributo bloqueia o poder", () => {
    const p = Object.values(POWER_BY_ID).find((x) => x.req?.attrs && Object.keys(x.req.attrs).length)!;
    const zero = { for: 0, des: 0, con: 0, int: 0, sab: 0, car: 0 };
    const ctx = { attrs: zero, trained: {}, level: 20, owned: [], godId: null };
    expect(unmetRequirements(p, ctx).length).toBeGreaterThan(0);
    const max = { for: 9, des: 9, con: 9, int: 9, sab: 9, car: 9 };
    expect(unmetRequirements(p, { ...ctx, attrs: max }).some((m) => /^(Força|Destreza|Constituição|Inteligência|Sabedoria|Carisma) /.test(m))).toBe(false);
  });
});
