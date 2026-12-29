import { describe, it, expect } from "vitest";
import { ALPHABET, friendChannel, normalizeCode, showCode } from "@/lib/friends/rules";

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
