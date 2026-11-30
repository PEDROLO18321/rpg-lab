import { describe, it, expect } from "vitest";
import { CLASSES, CLASS_BY_ID, pvMax, pmMax, totalPericiasTreinadas } from "@/lib/tormenta/classes";
import {
  GODS, GOD_BY_ID, GRANTED_POWERS, poderesConcedidosIniciais, podeSerDevoto, poderesDoDeus,
  DRUID_GOD_IDS, PALADIN_GOD_IDS,
} from "@/lib/tormenta/gods";
import { GENERAL_POWERS, POWER_BY_ID, getAvailablePowers } from "@/lib/tormenta/powers/registry";
import { COMBAT_POWERS } from "@/lib/tormenta/powers/combat";
import { DESTINY_POWERS, MAGIC_POWERS, TORMENTA_POWERS, tormentaCharismaLoss } from "@/lib/tormenta/powers/destinyMagicTormenta";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import {
  buildLevelUpPlan, casterProgressionFor, canIncreaseAttribute, patamarDoNivel, nextAttributeIncreaseAmount,
  maxCircleAtLevel, spellGainAtLevel, type ChosenPower,
} from "@/lib/tormenta/leveling";

describe("JdA — classes", () => {
  it("tem as 14 classes do livro", () => {
    expect(CLASSES).toHaveLength(14);
    expect(CLASSES.map((c) => c.id).sort()).toEqual([
      "arcanista", "barbaro", "bardo", "bucaneiro", "cacador", "cavaleiro", "clerigo",
      "druida", "guerreiro", "inventor", "ladino", "lutador", "nobre", "paladino",
    ]);
  });

  it("cada classe tem tabela 1–20, poder de classe do 2º ao 20º nível e habilidades no 1º", () => {
    for (const c of CLASSES) {
      expect(c.levels, c.id).toHaveLength(20);
      c.levels.forEach((row, i) => expect(row.level).toBe(i + 1));
      for (const row of c.levels.slice(1)) expect(row.text.toLowerCase(), `${c.id} ${row.level}`).toContain(`poder de ${c.name.toLowerCase()}`);
      expect(c.level1Features.length, c.id).toBeGreaterThan(0);
      expect(c.powers.length, c.id).toBeGreaterThan(5);
    }
  });

  it("ids de perícia são válidos (fixas, 'a|b' e à escolha)", () => {
    for (const c of CLASSES) {
      for (const s of [...c.skillsFixed.flatMap((x) => x.split("|")), ...c.skillChoices]) {
        expect(SKILL_BY_ID[s], `${c.id}:${s}`).toBeDefined();
      }
    }
  });

  it("quantidade de perícias à escolha bate com o livro e soma Inteligência", () => {
    const esperado: Record<string, number> = {
      arcanista: 2, barbaro: 4, bardo: 6, bucaneiro: 4, cacador: 6, cavaleiro: 2, clerigo: 2,
      druida: 4, guerreiro: 2, inventor: 4, ladino: 8, lutador: 4, nobre: 4, paladino: 2,
    };
    for (const [id, n] of Object.entries(esperado)) expect(CLASS_BY_ID[id].skillChoiceCount, id).toBe(n);
    expect(totalPericiasTreinadas("ladino", 3)).toBe(11);
    expect(totalPericiasTreinadas("ladino", -1)).toBe(8);
  });

  it("pvMax/pmMax usam o valor direto do atributo (nível 1 e 5)", () => {
    // Arcanista: 8 PV + Con; +2+Con por nível. 6 PM por nível + atributo-chave.
    expect(pvMax("arcanista", 1, 0)).toBe(8);
    expect(pvMax("arcanista", 5, 1)).toBe(9 + 4 * 3);
    expect(pmMax("arcanista", 1, 3)).toBe(9);
    expect(pmMax("arcanista", 5, 3)).toBe(33);
    // Guerreiro: 20 PV + Con; +5+Con por nível. 3 PM por nível.
    expect(pvMax("guerreiro", 1, 2)).toBe(22);
    expect(pvMax("guerreiro", 5, 2)).toBe(22 + 4 * 7);
    expect(pmMax("guerreiro", 5)).toBe(15);
    // Bárbaro: 24 PV + Con; +6+Con por nível.
    expect(pvMax("barbaro", 1, 3)).toBe(27);
    expect(pvMax("barbaro", 5, 3)).toBe(27 + 4 * 9);
    expect(pmMax("barbaro", 5)).toBe(15);
  });

  it("PV: ganha no mínimo 1 por nível mesmo com Constituição muito negativa", () => {
    expect(pvMax("arcanista", 2, -3)).toBe(5 + 1);
    expect(pvMax("arcanista", 1, -10)).toBe(1);
  });

  it("conjuração: círculos e magias iniciais", () => {
    expect(CLASS_BY_ID.arcanista.spellcasting?.startingSpells).toBe(3);
    expect(CLASS_BY_ID.bardo.spellcasting?.startingSpells).toBe(2);
    expect(CLASS_BY_ID.clerigo.spellcasting?.startingSpells).toBe(3);
    expect(CLASS_BY_ID.druida.spellcasting?.startingSpells).toBe(2);
    expect(CLASS_BY_ID.bardo.spellcasting?.schoolChoiceCount).toBe(3);
    expect(CLASS_BY_ID.druida.spellcasting?.schoolChoiceCount).toBe(3);
    expect(CLASS_BY_ID.guerreiro.spellcasting).toBeNull();
    const arc = casterProgressionFor(CLASS_BY_ID.arcanista)!;
    expect([1, 4, 5, 8, 9, 13, 17].map((l) => maxCircleAtLevel(arc, l))).toEqual([1, 1, 2, 2, 3, 4, 5]);
    const bardo = casterProgressionFor(CLASS_BY_ID.bardo)!;
    expect([5, 6, 10, 14, 20].map((l) => maxCircleAtLevel(bardo, l))).toEqual([1, 2, 3, 4, 4]);
  });

  it("cadência de magias: Feiticeiro em níveis ímpares, Bardo em pares, Mago ganha extra por círculo", () => {
    const arc = casterProgressionFor(CLASS_BY_ID.arcanista)!;
    const bardo = casterProgressionFor(CLASS_BY_ID.bardo)!;
    expect(spellGainAtLevel("arcanista", "feiticeiro", 3, arc)).toBe(1);
    expect(spellGainAtLevel("arcanista", "feiticeiro", 4, arc)).toBe(0);
    expect(spellGainAtLevel("bardo", null, 3, bardo)).toBe(0);
    expect(spellGainAtLevel("bardo", null, 4, bardo)).toBe(1);
    expect(buildLevelUpPlan("arcanista", "mago", 4)!.spellsGained).toBe(2); // 1 normal + 1 do 2º círculo
    expect(buildLevelUpPlan("arcanista", "bruxo", 4)!.spellsGained).toBe(1);
    expect(buildLevelUpPlan("guerreiro", null, 4)!.spellsGained).toBe(0);
    expect(buildLevelUpPlan("guerreiro", null, 20)).toBeNull();
  });

  it("Arcanista tem 3 caminhos e as linhagens do Feiticeiro", () => {
    expect(CLASS_BY_ID.arcanista.paths?.map((p) => p.id)).toEqual(["bruxo", "feiticeiro", "mago"]);
    expect(CLASS_BY_ID.arcanista.paths?.find((p) => p.id === "feiticeiro")?.keyAttribute).toBe("car");
    expect(CLASS_BY_ID.arcanista.lineages).toHaveLength(3);
  });

  it("devoção de classe: clérigo, druida e paladino", () => {
    expect(CLASS_BY_ID.druida.godChoice?.allowedGodIds).toEqual(DRUID_GOD_IDS);
    expect(CLASS_BY_ID.paladino.godChoice?.allowedGodIds).toEqual(PALADIN_GOD_IDS);
    expect(CLASS_BY_ID.clerigo.godChoice?.allowNone).toBe(true);
  });
});

describe("JdA — deuses e poderes concedidos", () => {
  it("tem os 20 deuses do Panteão", () => {
    expect(GODS).toHaveLength(20);
    expect(new Set(GODS.map((g) => g.id)).size).toBe(20);
  });

  it("cada deus tem 4 poderes concedidos e todos existem em GRANTED_POWERS", () => {
    for (const g of GODS) {
      expect(g.grantedPowers, g.id).toHaveLength(4);
      for (const id of g.grantedPowers) expect(GRANTED_POWERS[id], `${g.id}:${id}`).toBeDefined();
      expect(poderesDoDeus(g.id)).toHaveLength(4);
    }
  });

  it("o vínculo deus<->poder é consistente nos dois sentidos", () => {
    for (const p of Object.values(GRANTED_POWERS)) {
      expect(p.gods?.length, p.id).toBeGreaterThan(0);
      for (const gid of p.gods ?? []) expect(GOD_BY_ID[gid].grantedPowers, `${gid} deve listar ${p.id}`).toContain(p.id);
    }
    for (const g of GODS) {
      for (const pid of g.grantedPowers) expect(GRANTED_POWERS[pid].gods, `${pid} deve citar ${g.id}`).toContain(g.id);
    }
  });

  it("há 72 poderes concedidos únicos; os compartilhados aparecem uma vez", () => {
    expect(Object.keys(GRANTED_POWERS)).toHaveLength(72);
    expect(GRANTED_POWERS["coragem-total"].gods?.slice().sort()).toEqual(["arsenal", "khalmyr", "lin-wu", "valkaria"]);
    expect(GRANTED_POWERS["ataque-piedoso"].gods?.slice().sort()).toEqual(["lena", "thyatis"]);
    expect(GRANTED_POWERS["almejar-o-impossivel"].gods?.slice().sort()).toEqual(["thwor", "valkaria"]);
  });

  it("poderes concedidos iniciais: 1 para devoto comum, 2 para clérigo/druida/paladino, 0 sem deus", () => {
    expect(poderesConcedidosIniciais("guerreiro")).toBe(1);
    expect(poderesConcedidosIniciais("ladino")).toBe(1);
    expect(poderesConcedidosIniciais("clerigo")).toBe(2);
    expect(poderesConcedidosIniciais("druida")).toBe(2);
    expect(poderesConcedidosIniciais("paladino")).toBe(2);
    expect(poderesConcedidosIniciais("clerigo", false)).toBe(0);
    expect(poderesConcedidosIniciais("paladino", false)).toBe(0);
  });

  it("podeSerDevoto segue as listas de Devotos do livro", () => {
    expect(podeSerDevoto("khalmyr", "humano", "ladino")).toBe(true);   // humano serve qualquer deus
    expect(podeSerDevoto("tenebra", "elfo", "clerigo")).toBe(true);    // clérigo serve qualquer deus
    expect(podeSerDevoto("khalmyr", "elfo", "ladino")).toBe(false);
    expect(podeSerDevoto("khalmyr", "elfo", "guerreiro")).toBe(true);  // classe listada
    expect(podeSerDevoto("khalmyr", "anao", "ladino")).toBe(true);     // raça listada
    expect(podeSerDevoto("aharadak", "elfo", "bardo")).toBe(true);     // qualquer um
    expect(podeSerDevoto("valkaria", "anao", "ladino")).toBe(true);
    expect(podeSerDevoto("wynna", "anao", "guerreiro")).toBe(false);
  });

  it("druida só serve Allihanna/Megalokk/Oceano; paladino só os 8 deuses permitidos", () => {
    for (const g of GODS) {
      expect(podeSerDevoto(g.id, "humano", "druida"), `druida ${g.id}`).toBe(DRUID_GOD_IDS.includes(g.id));
      expect(podeSerDevoto(g.id, "humano", "paladino"), `paladino ${g.id}`).toBe(PALADIN_GOD_IDS.includes(g.id));
    }
    expect(podeSerDevoto("inexistente", "humano", "clerigo")).toBe(false);
  });
});

describe("JdA — poderes gerais e registro", () => {
  it("contagem por grupo", () => {
    expect(COMBAT_POWERS).toHaveLength(40);
    expect(DESTINY_POWERS).toHaveLength(20);
    expect(MAGIC_POWERS).toHaveLength(8);
    expect(TORMENTA_POWERS).toHaveLength(22);
    expect(GENERAL_POWERS).toHaveLength(40 + 20 + 8 + 22 + 72);
  });

  it("ids de poder são únicos em todo o catálogo", () => {
    const all = [...GENERAL_POWERS, ...CLASSES.flatMap((c) => c.powers)];
    const ids = all.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("pré-requisitos estruturados apontam para poderes que existem", () => {
    for (const p of Object.values(POWER_BY_ID)) {
      for (const dep of p.req?.powers ?? []) expect(POWER_BY_ID[dep], `${p.id} -> ${dep}`).toBeDefined();
      for (const s of p.req?.skills ?? []) expect(SKILL_BY_ID[s], `${p.id}:${s}`).toBeDefined();
    }
  });

  it("amostras de pré-requisito estruturado", () => {
    expect(POWER_BY_ID["estilo-de-duas-armas"].req).toEqual({ attrs: { des: 2 }, skills: ["luta"] });
    expect(POWER_BY_ID["inexpugnavel"].req).toEqual({ level: 6, powers: ["encouracado"] });
    expect(POWER_BY_ID["guerreiro-golpe-pessoal"].req?.classLevel).toBe(5);
    expect(POWER_BY_ID["arcanista-fortalecimento-arcano"].req?.classLevel).toBe(5);
  });

  it("Aumento de Atributo fica de fora das listas de classe e entra em getAvailablePowers", () => {
    for (const c of CLASSES) expect(c.powers.some((p) => p.id.endsWith("aumento-de-atributo"))).toBe(false);
    expect(getAvailablePowers("guerreiro")[0].special).toBe("attribute-increase");
  });

  it("perda de Carisma pelos poderes da Tormenta: 1 pelo primeiro e +1 a cada dois outros", () => {
    expect([0, 1, 2, 3, 4, 5].map(tormentaCharismaLoss)).toEqual([0, 1, 1, 2, 2, 3]);
  });
});

describe("JdA — Aumento de Atributo (+1, uma vez por patamar)", () => {
  const inc = (level: number, attr: ChosenPower["attrKey"]): ChosenPower => ({
    level, id: "aumento-de-atributo", name: "Aumento de Atributo", category: "classe", description: "", attrKey: attr, attrAmount: 1,
  });

  it("patamares de jogo", () => {
    expect([1, 4, 5, 10, 11, 16, 17, 20].map(patamarDoNivel)).toEqual([1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it("sempre +1", () => {
    expect(nextAttributeIncreaseAmount([], "for")).toBe(1);
    expect(nextAttributeIncreaseAmount([inc(2, "for")], "for")).toBe(1);
  });

  it("bloqueia o mesmo atributo no mesmo patamar, libera em outro atributo ou patamar", () => {
    const feitos = [inc(2, "for")];
    expect(canIncreaseAttribute(feitos, "for", 3)).toBe(false);
    expect(canIncreaseAttribute(feitos, "des", 3)).toBe(true);
    expect(canIncreaseAttribute(feitos, "for", 5)).toBe(true);
  });
});
