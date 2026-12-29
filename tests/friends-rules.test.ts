import { describe, it, expect } from "vitest";
import { ALPHABET, ONLINE_MS, cleanNote, friendChannel, handleProblem, isOnline, isReportReason, normalizeCode, normalizeHandle, showCode, suggestHandle } from "@/lib/friends/rules";

describe("amigos: código e canal", () => {
  it("mostra o código em dois blocos e aceita digitado de qualquer jeito", () => {
    expect(showCode("ABCD2345")).toBe("ABCD-2345");
    expect(normalizeCode(" abcd-2345 ")).toBe("ABCD2345");
  });
  it("o código não usa letras que se confundem", () => {
    for (const c of "01OIL") expect(ALPHABET).not.toContain(c);
  });
  it("o canal é o mesmo dos dois lados", () => {
    expect(friendChannel("b", "a")).toBe("friend:a:b");
    expect(friendChannel("a", "b")).toBe("friend:a:b");
  });
});

describe("amigos: apelido", () => {
  it("guarda sem @ e minúsculo", () => {
    expect(normalizeHandle("  @@Pedro_9 ")).toBe("pedro_9");
  });
  it("recusa tamanho, caractere e palavra reservada", () => {
    expect(handleProblem("ab")).toBe("length");
    expect(handleProblem("a".repeat(21))).toBe("length");
    expect(handleProblem("pedro.silva")).toBe("chars");
    expect(handleProblem("joão")).toBe("chars");
    expect(handleProblem("o_publicus")).toBe("reserved");
    expect(handleProblem("admin_do_site")).toBe("reserved");
    expect(handleProblem("pedro_9")).toBeNull();
  });
  it("sugere a partir do nome, sem acento, e nunca a partir do e-mail", () => {
    expect(suggestHandle("João da Silva")).toBe("joao_da_silva");
    expect(suggestHandle("  ")).toBe("jogador");
    expect(suggestHandle(null)).toBe("jogador");
    expect(suggestHandle("Lá")).toBe("jogador");
    expect(suggestHandle("Admin")).toBe("jogador");
    expect(suggestHandle("Um nome bem comprido demais").length).toBeLessThanOrEqual(15);
  });
});

describe("amigos: online e denúncia", () => {
  it("online até 2 minutos sem consulta", () => {
    const now = 1_000_000_000;
    expect(isOnline(new Date(now - 10_000), now)).toBe(true);
    expect(isOnline(new Date(now - ONLINE_MS - 1), now)).toBe(false);
    expect(isOnline(null, now)).toBe(false);
  });
  it("aceita só os motivos conhecidos e corta o comentário", () => {
    expect(isReportReason("spam")).toBe(true);
    expect(isReportReason("qualquer")).toBe(false);
    expect(cleanNote("  oi  ")).toBe("oi");
    expect(cleanNote("x".repeat(600))).toHaveLength(500);
    expect(cleanNote(42)).toBe("");
  });
});
