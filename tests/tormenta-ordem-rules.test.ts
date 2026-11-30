import { describe, it, expect } from "vitest";
import { attrMod, type TormentaAttrs } from "@/lib/tormenta/data";
import {
  computeVitals, resolveKeyAttribute, resolveClassFixedSkills, finalAttrsFor,
  attrsValid, attrPointsRemaining, validateCreation, grantedPowerCount,
  availableStartingSpells, startingSpellCount, ZERO_ATTRS, type TormentaCreationInput,
} from "@/lib/tormenta/creation";
import { MAX_LEVEL, XP_THRESHOLDS as T20_XP } from "@/lib/tormenta/leveling";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { GOD_BY_ID } from "@/lib/tormenta/gods";
import { MAX_NEX, nextNexValue, buildNexPlan, emptyProgression, normalizeProgression } from "@/lib/ordem/leveling";

describe("Tormenta 20 (JdA) — atributo é o próprio bônus", () => {
  it("attrMod é identidade (sem tabela de modificador)", () => {
    for (const v of [-2, -1, 0, 1, 2, 3, 4]) expect(attrMod(v)).toBe(v);
  });

  it("compra por pontos: 10 pontos, faixa -1 a 4, custo não linear", () => {
    expect(attrPointsRemaining(ZERO_ATTRS)).toBe(10);
    const a: TormentaAttrs = { for: 4, des: 2, con: 1, int: 0, sab: 0, car: -1 }; // 7+2+1-1 = 9
    expect(attrPointsRemaining(a)).toBe(1);
    expect(attrsValid(a)).toBe(true);
    expect(attrsValid({ ...a, des: 3 })).toBe(false);  // 11 pontos
    expect(attrsValid({ ...ZERO_ATTRS, for: 5 })).toBe(false);
    expect(attrsValid({ ...ZERO_ATTRS, for: -2 })).toBe(false);
  });
});

describe("Tormenta 20 — vitais no 1º nível", () => {
  it("PV = PV inicial da classe + Constituição (valor)", () => {
    const guerreiro = CLASS_BY_ID["guerreiro"];
    expect(computeVitals("guerreiro", 2, 0).pvMax).toBe(guerreiro.pvBase + 2);
  });

  it("PV nunca fica abaixo de 1, mesmo com Constituição negativa", () => {
    expect(computeVitals("guerreiro", -99, 0).pvMax).toBe(1);
  });

  it("PM nunca fica negativo", () => {
    expect(computeVitals("arcanista", 0, -99).pmMax).toBe(0);
  });

  it("classe desconhecida devolve vitais mínimos em vez de quebrar", () => {
    expect(computeVitals("inexistente", 3, 3)).toEqual({ pvMax: 1, pmMax: 0 });
  });
});

describe("Tormenta 20 — atributo-chave de conjuração", () => {
  it("segue o caminho escolhido pelo Arcanista", () => {
    expect(resolveKeyAttribute("arcanista", "feiticeiro")).toBe("car");
    expect(resolveKeyAttribute("arcanista", "mago")).toBe("int");
    expect(resolveKeyAttribute("arcanista", "bruxo")).toBe("int");
  });

  it("Paladino usa Carisma (poder Abençoado, sem ser conjurador pleno)", () => {
    expect(resolveKeyAttribute("paladino")).toBe("car");
  });

  it("classe sem conjuração não tem atributo-chave", () => {
    expect(resolveKeyAttribute("guerreiro")).toBeNull();
  });
});

describe("Tormenta 20 — raça soma nos atributos finais", () => {
  it("aplica as escolhas do Humano sobre a base", () => {
    const humano = RACE_BY_ID["humano"];
    const choice = humano.attrChoiceBonus!;
    const final = finalAttrsFor(ZERO_ATTRS, "humano", { racialAttrChoices: ["for", "des", "con"] });
    const total = Object.values(final).reduce((s, v) => s + v, 0);
    expect(total).toBe(choice.count * choice.amount);
  });

  it("ignora escolhas além do limite da raça", () => {
    const choice = RACE_BY_ID["humano"].attrChoiceBonus!;
    const final = finalAttrsFor(ZERO_ATTRS, "humano", { racialAttrChoices: ["for", "des", "con", "int", "sab", "car"] });
    expect(Object.values(final).reduce((s, v) => s + v, 0)).toBe(choice.count * choice.amount);
  });

  it("bônus fixo da raça entra no valor final", () => {
    const anao = RACE_BY_ID["anao"];
    const final = finalAttrsFor(ZERO_ATTRS, "anao", {});
    for (const [k, v] of Object.entries(anao.attrBonus)) expect(final[k as keyof TormentaAttrs]).toBe(v);
  });

  it("raça inexistente devolve a base", () => {
    expect(finalAttrsFor(ZERO_ATTRS, "dragao", {})).toEqual(ZERO_ATTRS);
  });
});

describe("Tormenta 20 — deuses, magias e validação da criação", () => {
  it("1 poder concedido para devoto comum, 2 para clérigo/druida/paladino, 0 sem deus", () => {
    expect(grantedPowerCount("guerreiro", "khalmyr")).toBe(1);
    expect(grantedPowerCount("clerigo", "khalmyr")).toBe(2);
    expect(grantedPowerCount("paladino", null)).toBe(0);
  });

  it("Bardo vê todas as magias de 1º círculo das 3 escolas escolhidas", () => {
    const schools = ["Encantamento", "Ilusão", "Evocação"];
    const spells = availableStartingSpells("bardo", schools);
    expect(spells.length).toBeGreaterThan(0);
    expect(spells.every((s) => schools.includes(s.school) && s.circle === 1)).toBe(true);
    expect(availableStartingSpells("bardo", ["Encantamento"])).toEqual([]);
  });

  it("Mago conhece uma magia a mais", () => {
    expect(startingSpellCount("arcanista", "mago")).toBe(startingSpellCount("arcanista", "bruxo") + 1);
  });

  const base: TormentaCreationInput = {
    charName: "Teste", raceId: "humano", racialAttrChoices: ["for", "con", "des"],
    classId: "guerreiro", originId: "acolito", originSkillChoices: ["cura", "religiao"],
    classSkillChoices: CLASS_BY_ID["guerreiro"].skillChoices.filter((s) => !["cura", "religiao"].includes(s)).slice(0, CLASS_BY_ID["guerreiro"].skillChoiceCount),
    classFixedChoice: Object.fromEntries(CLASS_BY_ID["guerreiro"].skillsFixed.filter((f) => f.includes("|")).map((f) => [f, f.split("|")[0]])),
    intBonusSkillChoices: [], attrMethod: "pontos",
    attrBases: { for: 3, des: 2, con: 2, int: 0, sab: 0, car: 0 },
  };

  it("aceita uma criação válida", () => {
    expect(validateCreation(base).errors).toEqual([]);
  });

  it("recusa compra de pontos acima de 10", () => {
    expect(validateCreation({ ...base, attrBases: { ...base.attrBases, for: 4, des: 3 } }).errors.length).toBeGreaterThan(0);
  });

  it("recusa escolha racial inválida", () => {
    expect(validateCreation({ ...base, racialAttrChoices: ["for", "for", "con"] }).errors.length).toBeGreaterThan(0);
  });

  it("exige o número certo de poderes concedidos, do próprio deus", () => {
    const god = GOD_BY_ID["khalmyr"];
    expect(validateCreation({ ...base, godId: "khalmyr", grantedPowerChoices: [] }).errors.length).toBeGreaterThan(0);
    expect(validateCreation({ ...base, godId: "khalmyr", grantedPowerChoices: god.grantedPowers.slice(0, 2) }).errors.length).toBeGreaterThan(0);
    const ok = validateCreation({ ...base, godId: "khalmyr", grantedPowerChoices: [god.grantedPowers[0]] });
    expect(ok.errors).toEqual([]);
    expect(ok.resolved!.powers.map((p) => p.id)).toContain(god.grantedPowers[0]);
  });

  it("grava os atributos finais (base + raça)", () => {
    expect(validateCreation(base).resolved!.finalAttrs).toEqual({ for: 4, des: 3, con: 3, int: 0, sab: 0, car: 0 });
  });
});

describe("Tormenta 20 — perícias fixas de classe", () => {
  it("não devolve duplicatas", () => {
    for (const id of Object.keys(CLASS_BY_ID)) {
      const skills = resolveClassFixedSkills(id, {});
      expect(new Set(skills).size).toBe(skills.length);
    }
  });
});

describe("Tormenta 20 — XP", () => {
  it("é monotônico até o nível máximo", () => {
    expect(MAX_LEVEL).toBe(20);
    for (let l = 3; l <= MAX_LEVEL; l++) {
      expect(T20_XP[l]).toBeGreaterThan(T20_XP[l - 1]);
    }
  });
});

describe("Ordem Paranormal — progressão de NEX", () => {
  it("avança pelos valores oficiais e para em 99%", () => {
    expect(nextNexValue(5)).toBe(10);
    expect(nextNexValue(95)).toBe(MAX_NEX);
    expect(nextNexValue(MAX_NEX)).toBeNull();
  });

  it("nunca retrocede", () => {
    let nex = 5;
    for (let i = 0; i < 50; i++) {
      const next = nextNexValue(nex);
      if (next === null) break;
      expect(next).toBeGreaterThan(nex);
      nex = next;
    }
    expect(nex).toBe(MAX_NEX);
  });

  it("NEX 10% exige escolher a trilha", () => {
    expect(buildNexPlan("combatente", 5, 1)?.needsTrail).toBe(true);
  });

  it("NEX 20% concede aumento de atributo", () => {
    expect(buildNexPlan("combatente", 15, 1)?.attrIncreases).toBeGreaterThan(0);
  });

  it("NEX 35% melhora perícias para veterano", () => {
    const plan = buildNexPlan("especialista", 30, 1);
    expect(plan?.trainingTarget).toBe("veterano");
    expect(plan?.trainingCount).toBeGreaterThan(0);
  });

  it("Intelecto aumenta o número de perícias melhoradas", () => {
    const semInt = buildNexPlan("especialista", 30, 0)!.trainingCount;
    const comInt = buildNexPlan("especialista", 30, 3)!.trainingCount;
    expect(comInt).toBeGreaterThan(semInt);
  });

  it("não há plano além do NEX máximo", () => {
    expect(buildNexPlan("ocultista", MAX_NEX, 1)).toBeNull();
  });
});

describe("Ordem Paranormal — progressão persistida", () => {
  it("normaliza entrada inválida para o estado vazio", () => {
    expect(normalizeProgression(null)).toEqual(emptyProgression());
    expect(normalizeProgression("lixo")).toEqual(emptyProgression());
    expect(normalizeProgression(42)).toEqual(emptyProgression());
  });

  it("preserva uma progressão já no formato correto", () => {
    const p = { trailId: "aniquilador", classPowers: ["x"], paranormalPowers: [], features: [] };
    expect(normalizeProgression(p)).toMatchObject({ trailId: "aniquilador", classPowers: ["x"] });
  });
});
