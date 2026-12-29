import { describe, it, expect } from "vitest";
import { cleanBody, MAX_BODY, parseContext } from "@/lib/chat/rules";

describe("chat: texto da mensagem", () => {
  it("apara as pontas, junta quebras de linha demais e normaliza CRLF", () => {
    expect(cleanBody("  oi\r\n\r\n\r\n\r\ntudo bem?  ")).toBe("oi\n\ntudo bem?");
  });
  it("recusa vazio, só espaços, longo demais e o que não é texto", () => {
    expect(cleanBody("   \n ")).toBeNull();
    expect(cleanBody("a".repeat(MAX_BODY + 1))).toBeNull();
    expect(cleanBody("a".repeat(MAX_BODY))).toHaveLength(MAX_BODY);
    expect(cleanBody(42)).toBeNull();
  });
});

describe("chat: contexto do pedido", () => {
  it("aceita ids e o token do link, descarta o resto", () => {
    expect(parseContext({ scene: "abc", share: "1f0e-22", campaigns: ["c1", 3, "x y", "c2"] }))
      .toEqual({ scene: "abc", share: "1f0e-22", campaigns: ["c1", "c2"], global: false });
    expect(parseContext({ scene: "a:b", campaigns: "c1" })).toEqual({ scene: null, share: null, campaigns: [], global: false });
    expect(parseContext({ global: true }).global).toBe(true);
    expect(parseContext({ global: "true" }).global).toBe(false);
  });
  it("limita a quantidade de campanhas", () => {
    expect(parseContext({ campaigns: Array.from({ length: 30 }, (_, i) => `c${i}`) }).campaigns).toHaveLength(10);
  });
});
