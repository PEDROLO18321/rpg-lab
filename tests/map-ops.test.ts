// Mesa compartilhada: mudanças por peça, junção de duas pessoas mexendo ao
// mesmo tempo, iniciativa presa às peças do mapa e o limite de quem só vê.
import { describe, expect, it } from "vitest";
import { cleanBoard, type MapBoard } from "@/lib/map/board";
import { applyOps, diffBoard, onlyMoves, parseOps } from "@/lib/map/ops";
import { matchCombatants } from "@/components/map/InitiativePanel";

const peca = (id: string, x: number, extra: Record<string, unknown> = {}) =>
  ({ id, ref: `marker:${id}`, kind: "npc", name: id, detail: "", x, y: 0, size: 1, h: 1, turn: 0, tilt: 0, color: "#e8b84b", hp: null, hpMax: null, ...extra });

const mesa = (raw: Record<string, unknown> = {}): MapBoard =>
  cleanBoard({ cols: 10, rows: 10, tokens: [peca("a", 1), peca("b", 2)], ...raw });

describe("mudanças por peça", () => {
  it("diff e apply levam um tabuleiro ao outro", () => {
    const de = mesa();
    const para = cleanBoard({ ...de, terrain: "grama", tokens: [{ ...de.tokens[0], x: 5 }, peca("c", 7)], strokes: [{ id: "s", color: "#e8b84b", points: [0, 0, 1, 1] }] });
    const ops = diffBoard(de, para);
    expect(ops).toContainEqual({ list: "tokens", del: "b" });
    expect(ops).toContainEqual({ set: { terrain: "grama" } });
    expect(applyOps(de, ops)).toEqual(para);
  });

  it("sem mudança, nada a mandar", () => {
    expect(diffBoard(mesa(), mesa())).toEqual([]);
  });

  it("duas pessoas em peças diferentes não se apagam", () => {
    const base = mesa();
    const ana = diffBoard(base, cleanBoard({ ...base, tokens: [{ ...base.tokens[0], x: 6 }, base.tokens[1]] }));
    const beto = diffBoard(base, cleanBoard({ ...base, tokens: [base.tokens[0], { ...base.tokens[1], x: 8 }] }));
    const junto = applyOps(applyOps(base, ana), beto);
    expect(junto.tokens.map((t) => t.x)).toEqual([6, 8]);
  });

  it("desfazer só volta o que a pessoa mexeu", () => {
    const base = mesa();
    const depoisAna = cleanBoard({ ...base, tokens: [{ ...base.tokens[0], x: 6 }, base.tokens[1]] });
    const volta = diffBoard(depoisAna, base);
    const comBeto = cleanBoard({ ...depoisAna, tokens: [depoisAna.tokens[0], { ...depoisAna.tokens[1], x: 9 }] });
    expect(applyOps(comBeto, volta).tokens.map((t) => t.x)).toEqual([1, 9]);
  });

  it("pedido torto vira lista vazia ou só o que presta", () => {
    expect(parseOps("x")).toEqual([]);
    expect(parseOps([null, { list: "nada", del: "a" }, { list: "tokens", put: { semId: 1 } }, { list: "tokens", del: "a" }]))
      .toEqual([{ list: "tokens", del: "a" }]);
    expect(parseOps([{ set: { cols: 12, image: "x" } }])).toEqual([{ set: { cols: 12 } }]);
  });

  it("valores fora do limite são limpos ao aplicar", () => {
    const b = applyOps(mesa(), [{ list: "tokens", put: { ...mesa().tokens[0], x: 999 } }, { set: { cols: 5000 } }]);
    expect(b.cols).toBe(80);
    expect(b.tokens[0].x).toBeLessThanOrEqual(79);
  });
});

describe("quem só vê", () => {
  it("arrasta só o próprio personagem, e só a posição", () => {
    const b = mesa({ tokens: [peca("meu", 1, { ref: "hero:f1", kind: "hero" }), peca("npc", 2)] });
    const ops = parseOps([
      { list: "tokens", put: { ...b.tokens[0], x: 4, name: "Trocado", hp: 99 } },
      { list: "tokens", put: { ...b.tokens[1], x: 5 } },
      { list: "tokens", del: "npc" },
      { list: "strokes", put: { id: "s", color: "#e8b84b", points: [0, 0, 1, 1] } },
    ]);
    const ok = onlyMoves(ops, b, (ref) => ref === "hero:f1");
    expect(ok).toHaveLength(1);
    const depois = applyOps(b, ok);
    expect(depois.tokens[0]).toMatchObject({ x: 4, name: "meu", hp: null });
    expect(depois.tokens[1].x).toBe(2);
  });
});

describe("iniciativa", () => {
  it("só guarda peças que estão no mapa, sem repetir nem objeto", () => {
    const b = mesa({
      tokens: [peca("a", 1), peca("bau", 3, { kind: "object", ref: "object:bau" })],
      initiative: { round: 2, turn: "fantasma", list: [{ token: "a", value: 12 }, { token: "a", value: 3 }, { token: "fantasma", value: 20 }, { token: "bau", value: 5 }] },
    });
    expect(b.initiative).toEqual({ round: 2, turn: null, list: [{ token: "a", value: 12 }] });
  });

  it("tirar a peça do mapa tira da iniciativa e da vez", () => {
    const b = mesa({ initiative: { round: 1, turn: "b", list: [{ token: "a", value: 10 }, { token: "b", value: 5 }] } });
    const sem = applyOps(b, [{ list: "tokens", del: "b" }]);
    expect(sem.initiative).toEqual({ round: 1, turn: null, list: [{ token: "a", value: 10 }] });
  });

  it("puxar do Combate casa por ficha, linha e nome, e avisa quem não está no mapa", () => {
    const tokens = mesa({
      tokens: [peca("kael", 1, { ref: "hero:f9", kind: "hero", name: "Kael" }), peca("g", 2, { ref: "foe:c2", name: "Goblin 2" }), peca("o", 3, { name: "Ogro" })],
    }).tokens;
    const { found, missing } = matchCombatants([
      { id: "c3", name: "ogro", characterId: null, initiative: 4, order: 2 },
      { id: "c1", name: "Kael", characterId: "f9", initiative: 17, order: 0 },
      { id: "c2", name: "Goblin", characterId: null, init: 11, order: 1 },
      { id: "c4", name: "Dragão", characterId: null, initiative: 22, order: 3 },
    ], tokens);
    expect(found).toEqual([{ token: "kael", value: 17 }, { token: "g", value: 11 }, { token: "o", value: 4 }]);
    expect(missing).toEqual(["Dragão"]);
  });
});
