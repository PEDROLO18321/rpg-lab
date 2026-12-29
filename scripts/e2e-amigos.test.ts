// ─── Teste ponta a ponta de amigos ───────────────────────────────────────────
// Pedido por código, aceite, link de amizade, chat entre amigos e os cartões de
// ficha e de convite de mesa.
//
// Fora da suíte normal: exige servidor no ar (porta 3100) e banco real.
//   npx vitest run scripts/e2e-amigos.test.ts --config vitest.e2e.config.mts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const BASE = "http://localhost:3100";
const SENHA = "senha-de-teste-123";
const MARCA = "e2e-amigos";

interface Item { channel: string; kind: string; title: string; last: { body: string } | null }
interface Msg { body: string; attachment: { kind: string; token: string; name: string; canEdit?: boolean } | null }

class Sessao {
  private cookies = new Map<string, string>();
  id = "";

  async fetch(path: string, init: RequestInit = {}) {
    const res = await fetch(`${BASE}${path}`, {
      ...init, redirect: "manual",
      headers: { ...(init.headers ?? {}), cookie: [...this.cookies].map(([k, v]) => `${k}=${v}`).join("; ") },
    });
    for (const raw of res.headers.getSetCookie?.() ?? []) {
      const [par] = raw.split(";");
      const i = par.indexOf("=");
      this.cookies.set(par.slice(0, i).trim(), par.slice(i + 1).trim());
    }
    return res;
  }

  async json(path: string, method: string, body?: unknown) {
    const res = await this.fetch(path, { method, headers: { "Content-Type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }

  async login(email: string) {
    const { csrfToken } = await (await this.fetch("/api/auth/csrf")).json();
    await this.fetch("/api/auth/callback/credentials", {
      method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ csrfToken, email, password: SENHA, callbackUrl: BASE }).toString(),
    });
    const sess = await (await this.fetch("/api/auth/session")).json();
    if (!sess?.user?.id) throw new Error(`login falhou para ${email}`);
    this.id = sess.user.id;
  }

  amigos(body?: Record<string, unknown>) {
    return body ? this.json("/api/friends", "POST", body) : this.json("/api/friends", "GET");
  }

  async chat(body: Record<string, unknown>) {
    const r = await this.json("/api/chat", "POST", { global: true, ...body });
    return { status: r.status, ...(r.data as { inbox: Item[]; open: string | null; messages?: Msg[]; requests: number; error?: string }) };
  }
}

const ana = new Sessao(), bia = new Sessao(), caio = new Sessao();
const canal = (a: Sessao, b: Sessao) => (a.id < b.id ? `friend:${a.id}:${b.id}` : `friend:${b.id}:${a.id}`);
let fichaAna = "", fichaBia = "", campanhaAna = "";

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  const password = await bcrypt.hash(SENHA, 4);
  for (const [s, nome] of [[ana, "Ana"], [bia, "Bia"], [caio, "Caio"]] as [Sessao, string][]) {
    const email = `${nome.toLowerCase()}.${MARCA}@example.com`;
    await prisma.user.create({ data: { name: nome, email, password } });
    await s.login(email);
  }
  const ordem = (await prisma.system.findUniqueOrThrow({ where: { slug: "ordem" }, select: { id: true } })).id;
  fichaAna = (await prisma.character.create({ data: { userId: ana.id, systemId: ordem, name: "Kael" } })).id;
  fichaBia = (await prisma.character.create({ data: { userId: bia.id, systemId: ordem, name: "Lira" } })).id;
  campanhaAna = (await prisma.campaign.create({ data: { ownerId: ana.id, systemId: ordem, name: `Caso ${MARCA}` } })).id;
}, 120_000);

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  await prisma.$disconnect();
});

describe("amigos", () => {
  it("cada conta ganha código e link na primeira visita", async () => {
    const r = await ana.amigos();
    expect(r.status).toBe(200);
    expect(r.data.code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(r.data).toMatchObject({ friends: [], incoming: [], outgoing: [] });
    expect((await ana.amigos()).data.code).toBe(r.data.code);
  });

  it("pedido por código: a outra pessoa vê e aceita", async () => {
    const { code } = (await ana.amigos()).data;
    expect((await bia.amigos({ action: "request", code: code.toLowerCase() })).data.status).toBe("outgoing");
    expect((await bia.amigos({ action: "request", code: "ZZZZ-ZZZZ" })).status).toBe(404);
    expect((await ana.amigos({ action: "request", code })).status).toBe(400);
    expect((await ana.amigos()).data.incoming.map((p: { name: string }) => p.name)).toEqual(["Bia"]);
    expect((await ana.chat({})).requests).toBe(1);
    // Antes de aceitar, ainda não tem conversa.
    expect((await bia.chat({})).inbox.some((i) => i.kind === "friend")).toBe(false);
    expect((await ana.amigos({ action: "accept", userId: bia.id })).data.status).toBe("friends");
    expect((await bia.json(`/api/friends/${ana.id}`, "GET")).data).toMatchObject({ name: "Ana", status: "friends" });
  });

  it("amigos conversam; quem não é amigo não abre a conversa", async () => {
    const c = canal(ana, bia);
    expect((await bia.chat({})).inbox.find((i) => i.channel === c)?.title).toBe("Ana");
    const env = await bia.chat({ open: c, send: "Bora jogar sexta?" });
    expect(env.messages?.map((m) => m.body)).toEqual(["Bora jogar sexta?"]);
    expect((await ana.chat({})).inbox.find((i) => i.channel === c)?.last?.body).toBe("Bora jogar sexta?");
    const intruso = await caio.chat({ open: c, send: "oi" });
    expect(intruso.status).toBe(404);
  });

  it("manda a própria ficha e um convite de mesa como cartão", async () => {
    const c = canal(ana, bia);
    const ficha = await ana.chat({ open: c, attach: { kind: "sheet", id: fichaAna } });
    expect(ficha.status).toBe(200);
    const cartao = ficha.messages!.at(-1)!;
    expect(cartao).toMatchObject({ body: "", attachment: { kind: "sheet", name: "Kael" } });
    // O cartão leva ao link de ficha de sempre.
    expect((await prisma.character.findUnique({ where: { id: fichaAna }, select: { shareToken: true } }))?.shareToken).toBe(cartao.attachment!.token);

    const mesa = await ana.chat({ open: c, attach: { kind: "table", id: campanhaAna, canEdit: true }, send: "Entra aí" });
    expect(mesa.messages!.at(-1)).toMatchObject({ body: "Entra aí", attachment: { kind: "table", name: `Caso ${MARCA}`, canEdit: true } });
    const token = mesa.messages!.at(-1)!.attachment!.token;
    expect((await prisma.mapShare.findUnique({ where: { token }, select: { ownerId: true } }))?.ownerId).toBe(ana.id);
    // Mesmo convite de novo: mesmo link, sem mudar a permissão de quem já entrou.
    const outra = await ana.chat({ open: c, attach: { kind: "table", id: campanhaAna, canEdit: false } });
    expect(outra.messages!.at(-1)!.attachment).toMatchObject({ token, canEdit: true });
    expect((await bia.chat({})).inbox.find((i) => i.channel === c)?.last?.body).toBe(`Convite para a mesa Caso ${MARCA}`);
  });

  it("não deixa anexar ficha nem mesa de outra pessoa", async () => {
    const c = canal(ana, bia);
    expect((await ana.chat({ open: c, attach: { kind: "sheet", id: fichaBia } })).status).toBe(404);
    expect((await bia.chat({ open: c, attach: { kind: "table", id: campanhaAna } })).status).toBe(404);
    expect((await bia.chat({ open: c, attach: { kind: "coisa", id: "x" } })).status).toBe(400);
  });

  it("link de amizade vira amizade na hora e para de valer quando trocado", async () => {
    const { token } = (await ana.amigos()).data;
    expect((await caio.amigos({ action: "link", token })).status).toBe(200);
    expect((await caio.json(`/api/friends/${ana.id}`, "GET")).data.status).toBe("friends");
    const novo = await ana.amigos({ action: "regenerate" });
    expect(novo.data.token).not.toBe(token);
    expect((await bia.amigos({ action: "link", token })).status).toBe(404);
    expect((await ana.amigos({ action: "link", token: novo.data.token })).status).toBe(400);
    // A página do link abre para quem está logado.
    const pagina = await bia.fetch(`/dashboard/amigos/link/${novo.data.token}`);
    expect(pagina.status).toBe(200);
    expect(await pagina.text()).toContain("quer ser seu amigo");
  });

  it("desfazer a amizade fecha a conversa, mas guarda as mensagens", async () => {
    const c = canal(ana, bia);
    await bia.amigos({ action: "remove", userId: ana.id });
    expect((await bia.chat({})).inbox.some((i) => i.channel === c)).toBe(false);
    expect((await bia.chat({ open: c, send: "volta" })).status).toBe(404);
    expect(await prisma.chatMessage.count({ where: { channel: c } })).toBe(4);
    expect((await ana.json(`/api/friends/${bia.id}`, "GET")).data.status).toBe("none");
  });
});
