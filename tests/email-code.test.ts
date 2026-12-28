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

  it("o e-mail sai em inglês quando pedido", () => {
    const m = emailDoCodigo("012345", 10, "senha", "en");
    expect(m.subject).toBe("012345 is your Ficha Forge code");
    expect(m.text).toContain("10 minutes");
    expect(m.text).toContain("new password");
    expect(m.html).toContain('<html lang="en">');
    expect(m.text).not.toContain("código");
    expect(emailDoCodigo("012345", 10).subject).toBe("012345 é o seu código do Ficha Forge");
    expect(emailDeAviso("Your password was changed", "x", "en").text).toContain("Forgot your password?");
  });

  it("o e-mail sai em espanhol quando pedido", () => {
    const m = emailDoCodigo("012345", 10, "confirmar", "es");
    expect(m.subject).toBe("012345 es tu código de Ficha Forge");
    expect(m.text).toContain("10 minutos");
    expect(m.text).toContain("activar tu cuenta");
    expect(m.html).toContain('<html lang="es">');
    expect(emailDeAviso("Tu contraseña fue cambiada", "x", "es").text).toContain("¿Olvidaste tu contraseña?");
  });

  it("o e-mail sai em chinês quando pedido", () => {
    const m = emailDoCodigo("012345", 10, "troca", "zh");
    expect(m.subject).toBe("012345 是你的 Ficha Forge 验证码");
    expect(m.text).toContain("10 分钟");
    expect(m.text).toContain("新邮箱");
    expect(m.html).toContain('<html lang="zh-CN">');
    expect(m.html).toContain("Microsoft YaHei");
    expect(emailDoCodigo("012345", 10, "troca", "es").html).not.toContain("Microsoft YaHei");
    expect(emailDeAviso("你的密码已更改", "x", "zh").text).toContain("忘记密码？");
  });

  it("a marca muda quando a senha muda e não mostra o hash", () => {
    expect(marcaDaSenha("hash-a")).toBe(marcaDaSenha("hash-a"));
    expect(marcaDaSenha("hash-a")).not.toBe(marcaDaSenha("hash-b"));
    expect(marcaDaSenha(null)).not.toBe(marcaDaSenha("hash-a"));
    expect(marcaDaSenha("hash-a")).not.toContain("hash");
  });
});
