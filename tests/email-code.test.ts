import { describe, expect, it } from "vitest";
import { emailDeAviso, emailDoCodigo } from "@/lib/email";
import { marcaDaSenha } from "@/lib/account";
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

describe("códigos por uso e marca da senha", () => {
  it("cada uso tem o próprio texto", () => {
    expect(emailDoCodigo("111111", 10, "senha").text).toContain("senha nova");
    expect(emailDoCodigo("111111", 10, "senha").text).not.toContain("ativar sua conta");
    expect(emailDoCodigo("111111", 10, "troca").text).toContain("novo e-mail");
  });

  it("o aviso de segurança não leva código e escapa o HTML", () => {
    const m = emailDeAviso("O e-mail da sua conta mudou", "Agora é <b>x@y.com</b>");
    expect(m.html).toContain("&lt;b&gt;");
    expect(m.text).toContain("Esqueci minha senha");
  });

  it("a marca muda quando a senha muda e não mostra o hash", () => {
    expect(marcaDaSenha("hash-a")).toBe(marcaDaSenha("hash-a"));
    expect(marcaDaSenha("hash-a")).not.toBe(marcaDaSenha("hash-b"));
    expect(marcaDaSenha(null)).not.toBe(marcaDaSenha("hash-a"));
    expect(marcaDaSenha("hash-a")).not.toContain("hash");
  });
});
