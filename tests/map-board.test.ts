import { describe, expect, it } from "vitest";
import { addWalls, circleArea, cleanBoard, distanceLabel, freeSpot, MAX_TOKENS, squareArea, uniqueName, wallAreas, type MapToken } from "@/lib/map/board";
import { angleOf, artSides, MAX_SIDE, turnTo } from "@/lib/map/objects";

const token = (data: Partial<MapToken> = {}) => ({
  id: "a", kind: "npc", ref: "npc:1", name: "Goblin", detail: "", x: 0, y: 0, size: 1, h: 1, turn: 0, tilt: 0, color: "#60a5fa", hp: 7, hpMax: 7, ...data,
});

describe("cleanBoard", () => {
  it("completa um tabuleiro vazio", () => {
    expect(cleanBoard(null)).toEqual({ cols: 24, rows: 16, terrain: "masmorra", grid: true, tokens: [], strokes: [], shapes: [], floors: [], walls: [], initiative: { round: 1, turn: null, list: [] } });
  });

  it("não muda um tabuleiro válido", () => {
    const board = {
      cols: 30, rows: 20, terrain: "grama", grid: false, strokes: [{ id: "s", color: "#f87171", points: [1, 2, 3.5, 4] }],
      tokens: [token(), token({ kind: "object", ref: "object:parede-pedra", size: 1, h: 5, turn: 1, tilt: -30, hp: null, hpMax: null })],
      shapes: [{ id: "c", kind: "circle", color: "#60a5fa", filled: false, x: 1.5, y: 2, w: 4, h: 4 }],
      floors: [{ id: "f", terrain: "neve", x: 1, y: 2, w: 3, h: 4 }],
      walls: [{ id: "w", style: "porta", x: 1, y: 2, w: 3, h: 0 }],
      initiative: { round: 3, turn: "a", list: [{ token: "a", value: 14 }] },
    };
    expect(cleanBoard(board)).toEqual(board);
  });

  it("recusa valores inventados e põe a peça dentro do mapa", () => {
    const b = cleanBoard({
      cols: 9999, rows: "x", terrain: "constructor",
      tokens: [token({ x: 900, y: -4, size: 40, color: "url(//x)", kind: "admin" as never, hp: Infinity })],
    });
    expect(b).toMatchObject({ cols: 80, rows: 16, terrain: "masmorra" });
    expect(b.tokens[0]).toMatchObject({ x: 74, y: 0, size: 6, color: "#e8b84b", kind: "marker" });
  });

  it("limita a quantidade de peças", () => {
    expect(cleanBoard({ tokens: Array(MAX_TOKENS + 50).fill(token()) }).tokens).toHaveLength(MAX_TOKENS);
  });
});

describe("objetos de cenário", () => {
  const wall = token({ kind: "object", ref: "object:parede-pedra", size: 4, h: 1 });

  it("abre mapas gravados antes dos objetos", () => {
    const { h, turn, ...old } = token({ size: 3 });
    expect([h, turn]).toEqual([1, 0]);
    expect(cleanBoard({ tokens: [old] })).toMatchObject({ tokens: [{ size: 3, h: 3, turn: 0 }], shapes: [] });
  });

  it("limita o lado e segura dentro do mapa", () => {
    const [big] = cleanBoard({ tokens: [{ ...wall, size: 99, h: 2, x: 23, y: 15 }] }).tokens;
    expect(big).toMatchObject({ size: MAX_SIDE, h: 2, x: 24 - MAX_SIDE, y: 14 });
  });

  it("não aceita objeto que não existe", () => {
    expect(cleanBoard({ tokens: [{ ...wall, ref: "object:constructor" }] }).tokens[0]).toMatchObject({ kind: "marker", h: 4 });
  });

  it("gira sem perder a medida do desenho", () => {
    const at = { ...wall, x: 5, y: 5 };
    const turned = turnTo(at, 90);
    expect(turned).toEqual({ x: 6, y: 4, size: 1, h: 4, turn: 1, tilt: 0 });
    expect(artSides(turned)).toEqual({ w: 4, h: 1 });
    expect(turnTo(turnTo(turnTo(turned, 180), 270), 360)).toEqual({ x: 5, y: 5, size: 4, h: 1, turn: 0, tilt: 0 });
  });

  it("aceita qualquer ângulo, para os dois lados", () => {
    for (const angle of [0, 15, 45, 60, 135, 200, 315, 345]) expect(angleOf(turnTo(wall, angle))).toBe(angle);
    expect(angleOf(turnTo(wall, -15))).toBe(345);
    expect(angleOf(turnTo(wall, 375))).toBe(15);
  });

  it("acha lugar livre contando largura e altura", () => {
    const board = cleanBoard({ tokens: [{ ...wall, x: 5, y: 5 }] });
    expect(freeSpot(board, { x: 5, y: 6 }, 4, 1)).toEqual({ x: 5, y: 6 });
    expect(freeSpot(board, { x: 8, y: 4 }, 1, 2)).not.toEqual({ x: 8, y: 4 });
  });
});

describe("pisos e paredes", () => {
  const sides = { cols: 24, rows: 16 };

  it("um toque ergue a borda mais perto", () => {
    expect(wallAreas({ x: 3.1, y: 2.4 }, { x: 3.1, y: 2.4 }, sides, false)).toEqual([{ x: 3, y: 2, w: 0, h: 1 }]);
    expect(wallAreas({ x: 3.5, y: 2.9 }, { x: 3.5, y: 2.9 }, sides, false)).toEqual([{ x: 3, y: 3, w: 1, h: 0 }]);
  });

  it("reto vira parede, na diagonal fecha sala, e porta é sempre reta", () => {
    expect(wallAreas({ x: 8, y: 3.2 }, { x: 2.1, y: 2.8 }, sides, false)).toEqual([{ x: 2, y: 3, w: 6, h: 0 }]);
    expect(wallAreas({ x: 1, y: 1 }, { x: 4, y: 3 }, sides, false)).toHaveLength(4);
    expect(wallAreas({ x: 1, y: 1 }, { x: 4, y: 3 }, sides, true)).toEqual([{ x: 1, y: 1, w: 3, h: 0 }]);
  });

  it("refazer a parede troca o material, e a porta fica junto dela", () => {
    const area = [{ x: 1, y: 1, w: 3, h: 0 }];
    const board = addWalls(addWalls(addWalls(cleanBoard({}), area, "pedra"), area, "madeira"), area, "porta");
    expect(board.walls.map((w) => w.style)).toEqual(["madeira", "porta"]);
  });

  it("corta o que passa do mapa e descarta parede torta", () => {
    const b = cleanBoard({
      floors: [{ terrain: "x", x: 20, y: 0, w: 50, h: 2 }, { x: 99, y: 0, w: 2, h: 2 }],
      walls: [{ x: 0, y: 0, w: 2, h: 2 }, { x: 0, y: 0, w: 0, h: 0 }, { x: 0, y: 16, w: 99, h: 0, style: "ouro" }],
    });
    expect(b.floors).toEqual([{ id: "", terrain: "masmorra", x: 20, y: 0, w: 4, h: 2 }]);
    expect(b.walls).toEqual([{ id: "", style: "pedra", x: 0, y: 16, w: 24, h: 0 }]);
  });
});

describe("quadrados e círculos", () => {
  const sides = { cols: 24, rows: 16 };

  it("um toque pinta um quadrado; arrastar pinta todos no caminho, para qualquer lado", () => {
    expect(squareArea({ x: 3.4, y: 2.9 }, { x: 3.4, y: 2.9 }, sides)).toEqual({ x: 3, y: 2, w: 1, h: 1 });
    expect(squareArea({ x: 5.1, y: 4.2 }, { x: 3.9, y: 2.5 }, sides)).toEqual({ x: 3, y: 2, w: 3, h: 3 });
    expect(squareArea({ x: 22, y: 14 }, { x: 99, y: 99 }, sides)).toEqual({ x: 22, y: 14, w: 2, h: 2 });
  });

  it("o círculo cresce do centro em meios quadrados", () => {
    expect(circleArea({ x: 5.1, y: 5 }, { x: 8.1, y: 5 }, sides)).toEqual({ x: 2, y: 2, w: 6, h: 6 });
    expect(circleArea({ x: 5, y: 5 }, { x: 5, y: 5 }, sides)).toEqual({ x: 4.5, y: 4.5, w: 1, h: 1 });
  });
});

describe("peças na mesa", () => {
  it("acha o quadrado livre ao lado e respeita o tamanho", () => {
    const board = cleanBoard({ tokens: [token({ x: 5, y: 5 })] });
    const small = freeSpot(board, { x: 5, y: 5 }, 1);
    expect(small).not.toEqual({ x: 5, y: 5 });
    expect(Math.max(Math.abs(small.x - 5), Math.abs(small.y - 5))).toBe(1);
    const big = freeSpot(board, { x: 4, y: 4 }, 2);
    expect(big.x <= 5 && 5 < big.x + 2 && big.y <= 5 && 5 < big.y + 2).toBe(false);
  });

  it("numera nomes repetidos", () => {
    expect(uniqueName(cleanBoard({ tokens: [token()] }), "Goblin")).toBe("Goblin 2");
    expect(uniqueName(cleanBoard({ tokens: [token(), token({ name: "Goblin 2" })] }), "Goblin 2")).toBe("Goblin 3");
    expect(uniqueName(cleanBoard({}), "Goblin")).toBe("Goblin");
  });

  it("mede em quadrados e metros", () => {
    expect(distanceLabel({ x: 0, y: 0 }, { x: 4, y: 0 }, 1.5)).toBe("4 quadrados · 6 m");
    expect(distanceLabel({ x: 0, y: 0 }, { x: 0, y: 1 }, 1.5)).toBe("1 quadrado · 1,5 m");
  });
});
