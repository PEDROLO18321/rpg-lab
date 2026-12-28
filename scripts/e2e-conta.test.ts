/* eslint-disable @typescript-eslint/no-explicit-any -- script e2e: respostas JSON sem tipo */
// ─── Teste ponta a ponta da conta: cadastro com código, senha nova, Minha conta ─
// Precisa do servidor no ar com o envio de e-mail apontado para o servidor falso
// deste teste (nada sai da máquina). Sem E2E_SMTP_PORT, o arquivo é pulado.
//
//   EMAIL_HOST=127.0.0.1 EMAIL_PORT=2526 EMAIL_USER=e2e@rpglab.test EMAIL_PASSWORD=x npx next start -p 3100
//   E2E_SMTP_PORT=2526 npx vitest run --config vitest.e2e.config.mts scripts/e2e-conta.test.ts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { prisma } from "@/lib/prisma";
import { codigoDe, smtpFalso } from "./smtp-falso";

const BASE = "http://localhost:3100";
const PORTA = Number(process.env.E2E_SMTP_PORT ?? 0);
const MARCA = "e2e-conta";
const EMAIL = `jogador.${MARCA}@example.com`;
const EMAIL_NOVO = `novo.${MARCA}@example.com`;
const OUTRO = `outro.${MARCA}@example.com`;
const SENHA = "senha-inicial-123";
const SENHA2 = "senha-trocada-456";
const SENHA3 = "senha-final-789";

class Sessao {
  private cookies = new Map<string, string>();
  async fetch(path: string, init: RequestInit = {}) {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      redirect: "manual",
      headers: { ...(init.headers ?? {}), cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ") },
    });
    for (const raw of res.headers.getSetCookie?.() ?? []) {
      const [pair] = raw.split(";");
      const i = pair.indexOf("=");
      const v = pair.slice(i + 1).trim();
      if (v) this.cookies.set(pair.slice(0, i).trim(), v); else this.cookies.delete(pair.slice(0, i).trim());
    }
    return res;
  }
  async json(path: string, method = "GET", data?: unknown) {
    const res = await this.fetch(path, data === undefined ? { method } : { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    return { status: res.status, body: (await res.json().catch(() => ({}))) as any };
  }
  /** Login pelas credenciais, com CSRF como o navegador. Devolve o id ou null. */
  async login(email: string, password: string, code?: string): Promise<string | null> {
    const { csrfToken } = await (await this.fetch("/api/auth/csrf")).json();
    const form = new URLSearchParams({ csrfToken, email, password, callbackUrl: BASE, ...(code ? { code } : {}) });
    await this.fetch("/api/auth/callback/credentials", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: form.toString() });
    return this.quem();
  }
  async quem(): Promise<string | null> {
    return (await this.json("/api/auth/session")).body?.user?.id ?? null;
  }
}

const limpa = async () => {
  const emails = [EMAIL, EMAIL_NOVO, OUTRO];
  await prisma.user.deleteMany({ where: { email: { in: emails } } });
  await prisma.verificationToken.deleteMany({ where: { OR: emails.map((e) => ({ identifier: { endsWith: `:${e}` } })) } });
};

describe.skipIf(!PORTA)("conta: código por e-mail, senha nova e Minha conta", () => {
  const smtp = smtpFalso(PORTA || 2526);
  const a = new Sessao();
  let userId = "";

  beforeAll(async () => {
    await smtp.abre();
    await limpa();
    const h = await (await fetch(`${BASE}/api/health`)).json();
    if (!h.email) throw new Error("o servidor não está com o envio de e-mail ligado (EMAIL_USER/EMAIL_PASSWORD)");
  });
  afterAll(async () => {
    await limpa();
    await smtp.fecha();
  });

  it("cadastro cria a conta, mas não abre sessão sem o código", async () => {
    const r = await a.json("/api/auth/register", "POST", { name: "Jogador Conta", email: EMAIL, password: SENHA });
    expect(r.status).toBe(201);
    const n = smtp.caixa.length;
    expect(await a.login(EMAIL, SENHA)).toBeNull();
    const carta = await smtp.espera(EMAIL, n);
    expect(carta.assunto).toMatch(/^\d{6} é o seu código do Ficha Forge$/);
    expect(carta.corpo).toContain("ativar");
    // Sem sessão, a área logada manda para o login.
    const dash = await a.fetch("/dashboard");
    expect(dash.status).toBeGreaterThanOrEqual(300);
    expect(dash.headers.get("location") ?? "").toContain("/login");
    expect((await prisma.user.findUnique({ where: { email: EMAIL } }))?.emailVerified).toBeNull();
  });

  it("reenviar: antes de um minuto não sai outro; depois sai um novo e o antigo para de valer", async () => {
    const antigo = codigoDe(smtp.caixa.filter((c) => c.para === EMAIL).at(-1)!);
    const n = smtp.caixa.length;
    expect(await a.login(EMAIL, SENHA)).toBeNull(); // pedir de novo na hora
    await new Promise((r) => setTimeout(r, 2_000));
    expect(smtp.caixa.slice(n).some((c) => c.para === EMAIL)).toBe(false);

    await new Promise((r) => setTimeout(r, 60_000));
    expect(await a.login(EMAIL, SENHA)).toBeNull(); // o botão "Pedir outro código" faz isto
    const novo = codigoDe(await smtp.espera(EMAIL, n));
    expect(novo).toMatch(/^\d{6}$/);
    if (novo !== antigo) expect(await a.login(EMAIL, SENHA, antigo)).toBeNull();
  }, 90_000);

  it("código errado não entra; o certo entra e confirma o e-mail", async () => {
    const certo = codigoDe(smtp.caixa.filter((c) => c.para === EMAIL).at(-1)!);
    const errado = certo === "000000" ? "111111" : "000000";
    expect(await a.login(EMAIL, SENHA, errado)).toBeNull();
    userId = (await a.login(EMAIL, SENHA, certo))!;
    expect(userId).toBeTruthy();
    expect((await prisma.user.findUnique({ where: { email: EMAIL } }))?.emailVerified).not.toBeNull();
    expect((await a.fetch("/dashboard")).status).toBe(200);
  });

  it("logado, as telas de entrar e criar conta levam ao início", async () => {
    for (const p of ["/login", "/register", "/esqueci-senha"]) {
      const r = await a.fetch(p);
      expect(r.status, p).toBeGreaterThanOrEqual(300);
      expect(new URL(r.headers.get("location") ?? "", BASE).pathname, p).toBe("/");
    }
  });

  it("esqueci minha senha: não conta quem tem conta, troca a senha e derruba as sessões", async () => {
    const n = smtp.caixa.length;
    const fantasma = await a.json("/api/auth/senha/codigo", "POST", { email: `ninguem.${MARCA}@example.com` });
    expect(fantasma.status).toBe(200);
    expect((await a.json("/api/auth/senha/codigo", "POST", { email: EMAIL })).status).toBe(200);
    const carta = await smtp.espera(EMAIL, n);
    expect(carta.corpo).toContain("senha nova");
    expect(smtp.caixa.slice(n).some((c) => c.para.startsWith("ninguem."))).toBe(false);

    const codigo = codigoDe(carta);
    expect((await a.json("/api/auth/senha/nova", "POST", { email: EMAIL, code: codigo === "000000" ? "111111" : "000000", password: SENHA2 })).status).toBe(400);
    expect((await a.json("/api/auth/senha/nova", "POST", { email: EMAIL, code: codigo, password: "curta" })).status).toBe(400);
    expect((await a.json("/api/auth/senha/nova", "POST", { email: EMAIL, code: codigo, password: SENHA2 })).status).toBe(200);
    // O mesmo código não serve duas vezes.
    expect((await a.json("/api/auth/senha/nova", "POST", { email: EMAIL, code: codigo, password: SENHA3 })).status).toBe(400);

    expect(await a.quem()).toBeNull(); // a sessão aberta antes caiu
    const b = new Sessao();
    expect(await b.login(EMAIL, SENHA)).toBeNull();
    expect(await a.login(EMAIL, SENHA2)).toBe(userId);
    await smtp.espera(EMAIL, n + 1); // aviso de senha trocada
    expect(smtp.caixa.slice(n + 1).some((c) => c.para === EMAIL && c.assunto.includes("Sua senha foi trocada"))).toBe(true);
  });

  it("Minha conta: nome e senha", async () => {
    expect((await a.fetch("/dashboard/conta")).status).toBe(200);
    expect((await a.json("/api/conta", "PATCH", { name: "  " })).status).toBe(400);
    expect((await a.json("/api/conta", "PATCH", { name: "Novo Nome" })).status).toBe(200);
    expect((await prisma.user.findUnique({ where: { id: userId } }))?.name).toBe("Novo Nome");

    expect((await a.json("/api/conta/senha", "POST", { atual: "errada-123", nova: SENHA3 })).status).toBe(400);
    expect((await a.json("/api/conta/senha", "POST", { atual: SENHA2, nova: SENHA3 })).status).toBe(200);
    expect(await a.quem()).toBeNull();
    expect(await a.login(EMAIL, SENHA3)).toBe(userId);
  });

  it("Minha conta: troca de e-mail só vale com o código mandado ao endereço novo", async () => {
    await prisma.user.create({ data: { name: "Outro", email: OUTRO, emailVerified: new Date() } });
    expect((await a.json("/api/conta/email", "POST", { email: EMAIL_NOVO, password: "errada-123" })).status).toBe(400);
    expect((await a.json("/api/conta/email", "POST", { email: OUTRO, password: SENHA3 })).status).toBe(409);

    const n = smtp.caixa.length;
    expect((await a.json("/api/conta/email", "POST", { email: EMAIL_NOVO, password: SENHA3 })).status).toBe(200);
    const codigo = codigoDe(await smtp.espera(EMAIL_NOVO, n));
    // Outra conta não consegue usar este código.
    const c = new Sessao();
    await prisma.user.update({ where: { email: OUTRO }, data: { password: (await prisma.user.findUnique({ where: { id: userId } }))!.password } });
    await c.login(OUTRO, SENHA3);
    expect((await c.json("/api/conta/email", "PUT", { email: EMAIL_NOVO, code: codigo })).status).toBe(400);

    expect((await a.json("/api/conta/email", "PUT", { email: EMAIL_NOVO, code: codigo })).status).toBe(200);
    expect((await prisma.user.findUnique({ where: { id: userId } }))?.email).toBe(EMAIL_NOVO);
    await smtp.espera(EMAIL, n + 1); // aviso no endereço antigo
    const b = new Sessao();
    expect(await b.login(EMAIL_NOVO, SENHA3)).toBe(userId);
  });

  it("excluir a conta pede EXCLUIR e a senha, apaga tudo e encerra a sessão", async () => {
    expect((await a.json("/api/conta", "DELETE", { confirm: "excluir", password: SENHA3 })).status).toBe(400);
    expect((await a.json("/api/conta", "DELETE", { confirm: "EXCLUIR", password: "errada-123" })).status).toBe(400);
    expect((await a.json("/api/conta", "DELETE", { confirm: "EXCLUIR", password: SENHA3 })).status).toBe(200);
    expect(await prisma.user.findUnique({ where: { id: userId } })).toBeNull();
    expect(await a.quem()).toBeNull();
    expect(await new Sessao().login(EMAIL_NOVO, SENHA3)).toBeNull();
  });
});
