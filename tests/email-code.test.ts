import { describe, expect, it } from "vitest";
import { emailDoCodigo } from "@/lib/email";
import { embaralha, novoCodigo } from "@/lib/emailCode";

describe("código de confirmação do e-mail", () => {
  it("tem sempre seis dígitos, com zeros à esquerda", () => {
    for (let i = 0; i < 2000; i++) expect(novoCodigo()).toMatch(/^\d{6}$/);
  });

  it("o mesmo código não serve para outro e-mail", () => {
    expect(embaralha("a@x.com", "123456")).toBe(embaralha("a@x.com", "123456"));
    expect(embaralha("a@x.com", "123456")).not.toBe(embaralha("b@x.com", "123456"));
    expect(embaralha("a@x.com", "123456")).not.toContain("123456");
  });

  it("o e-mail leva o código e os avisos, em texto e em HTML", () => {
    const m = emailDoCodigo("012345", 10);
    for (const corpo of [m.text, m.html]) {
      expect(corpo).toContain("012345");
      expect(corpo).toContain("10 minutos");
      expect(corpo).toContain("ignore este e-mail");
    }
  });
});
