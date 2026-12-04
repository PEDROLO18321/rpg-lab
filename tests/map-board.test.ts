import { describe, expect, it } from "vitest";
import { cleanBoard, distanceLabel, freeSpot, MAX_TOKENS, uniqueName, type MapToken } from "@/lib/map/board";

const token = (data: Partial<MapToken> = {}) => ({
  id: "a", kind: "npc", ref: "npc:1", name: "Goblin", detail: "", x: 0, y: 0, size: 1, color: "#60a5fa", hp: 7, hpMax: 7, ...data,
});

describe("cleanBoard", () => {
  it("completa um tabuleiro vazio", () => {
    expect(cleanBoard(null)).toEqual({ cols: 24, rows: 16, terrain: "masmorra", grid: true, tokens: [], strokes: [] });
  });

  it("não muda um tabuleiro válido", () => {
    const board = { cols: 30, rows: 20, terrain: "grama", grid: false, tokens: [token()], strokes: [{ id: "s", color: "#f87171", points: [1, 2, 3.5, 4] }] };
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
