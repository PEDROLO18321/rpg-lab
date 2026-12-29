// ─── Teste ponta a ponta de amigos ───────────────────────────────────────────
// Pedido por código, aceite, link de amizade, chat entre amigos, os cartões de
// ficha e de convite de mesa, apelido, online, amigos em comum, bloqueio e denúncia.
//
// Fora da suíte normal: exige servidor no ar (porta 3100) e banco real.
//   npx vitest run scripts/e2e-amigos.test.ts --config vitest.e2e.config.mts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const BASE = "http://localhost:3100";
const SENHA = "senha-de-teste-123";
const MARCA = "e2e-amigos";

interface Item { channel: string; kind: string; title: string; online?: boolean; last: { body: string } | null }
interface Msg { id: string; authorId: string; body: string; attachment: { kind: string; token: string; name: string; canEdit?: boolean } | null }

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

describe("apelido, online e amigos em comum", () => {
  it("toda conta ganha apelido sozinha e pode trocar por um que ninguém usa", async () => {
    expect((await ana.amigos()).data.handle).toMatch(/^ana(\d{4})?$/);
    const meu = `bia_${Date.now().toString(36).slice(-6)}`;
    expect((await bia.amigos({ action: "handle", handle: `@${meu.toUpperCase()}` })).data.handle).toBe(meu);
    expect((await caio.amigos({ action: "handle", handle: meu })).status).toBe(400);
    expect((await caio.amigos({ action: "handle", handle: "a" })).status).toBe(400);
    expect((await caio.amigos({ action: "handle", handle: "publicus_real" })).status).toBe(400);
    expect((await ana.json(`/api/friends/${bia.id}`, "GET")).data.handle).toBe(meu);
  });

  it("amigo vê quem está online; quem não é amigo não vê", async () => {
    await caio.chat({});
    const lista = (await ana.amigos()).data.friends as { id: string; online: boolean }[];
    expect(lista.find((f) => f.id === caio.id)?.online).toBe(true);
    expect((await ana.chat({})).inbox.find((i) => i.channel === canal(ana, caio))?.online).toBe(true);
    expect((await bia.json(`/api/friends/${caio.id}`, "GET")).data.online).toBeNull();
  });

  it("mostra amigos em comum a todos e a lista inteira só aos amigos", async () => {
    const { code } = (await caio.amigos()).data;
    await bia.amigos({ action: "request", code });
    await caio.amigos({ action: "accept", userId: bia.id });
    // Bia não é amiga da Ana, mas as duas têm o Caio.
    const visto = (await bia.json(`/api/friends/${ana.id}`, "GET")).data;
    expect(visto).toMatchObject({ status: "none", mutualCount: 1, friends: null });
    expect(visto.mutual.map((p: { name: string }) => p.name)).toEqual(["Caio"]);
    const amigo = (await caio.json(`/api/friends/${ana.id}`, "GET")).data;
    expect(amigo.friends.map((p: { name: string }) => p.name)).toEqual(["Caio"]);
  });
});

describe("bloqueio e denúncia", () => {
  it("denuncia uma mensagem da campanha e uma pessoa; só a conta principal resolve", async () => {
    await prisma.campaignCharacter.create({ data: { campaignId: campanhaAna, characterId: fichaBia } });
    const c = `campaign:${campanhaAna}`;
    const msg = (await bia.chat({ open: c, send: "mensagem feia" })).messages!.at(-1)!;
    expect((await ana.chat({ open: c, report: { messageId: msg.id, reason: "ofensa", note: "não gostei" } })).status).toBe(200);
    // Não dá para denunciar a própria mensagem nem mensagem de outro canal.
    expect((await bia.chat({ open: c, report: { messageId: msg.id, reason: "spam" } })).status).toBe(404);
    expect((await ana.chat({ open: canal(ana, caio), report: { messageId: msg.id, reason: "spam" } })).status).toBe(404);
    expect((await ana.amigos({ action: "report", userId: bia.id, reason: "assedio" })).status).toBe(200);
    expect((await ana.amigos({ action: "report", userId: bia.id, reason: "qualquer" })).status).toBe(400);
    const salvas = await prisma.report.findMany({ where: { reporterId: ana.id }, orderBy: { createdAt: "asc" } });
    expect(salvas.map((r) => [r.reason, r.excerpt.startsWith("mensagem feia") || r.excerpt.startsWith("Bia")])).toEqual([["ofensa", true], ["assedio", true]]);
    expect((await ana.json("/api/permissoes/denuncias", "POST", { id: salvas[0].id, action: "done" })).status).toBe(403);
  });

  it("bloquear desfaz a amizade, impede pedido, fecha o privado e esconde as mensagens", async () => {
    const c = `campaign:${campanhaAna}`;
    const dm = `dm:${ana.id}:${bia.id}`;
    expect((await ana.chat({})).inbox.some((i) => i.channel === dm)).toBe(true);
    expect((await caio.amigos({ action: "block", userId: bia.id })).data.status).toBe("blocked");
    expect((await caio.amigos()).data.friends.some((f: { id: string }) => f.id === bia.id)).toBe(false);
    expect((await caio.amigos()).data.blocked.map((p: { name: string }) => p.name)).toEqual(["Bia"]);

    expect((await ana.amigos({ action: "block", userId: bia.id })).data.status).toBe("blocked");
    expect((await bia.amigos({ action: "request", userId: ana.id })).status).toBe(403);
    expect((await ana.amigos({ action: "request", userId: bia.id })).status).toBe(409);
    expect((await bia.json(`/api/friends/${ana.id}`, "GET")).status).toBe(404);
    expect((await ana.json(`/api/friends/${bia.id}`, "GET")).data.status).toBe("blocked");
    // Privado de mesa some para os dois; na campanha, a Ana não vê mais a Bia.
    expect((await ana.chat({})).inbox.some((i) => i.channel === dm)).toBe(false);
    expect((await bia.chat({})).inbox.some((i) => i.kind === "dm")).toBe(false);
    await bia.chat({ open: c, send: "ainda aqui" });
    const visto = await ana.chat({ open: c });
    expect(visto.messages!.some((m) => m.authorId === bia.id)).toBe(false);
    expect(visto.inbox.find((i) => i.channel === c)?.last?.body).not.toBe("ainda aqui");
    // A Bia continua vendo a própria mensagem.
    expect((await bia.chat({ open: c })).messages!.at(-1)?.body).toBe("ainda aqui");
  });

  it("desbloquear devolve tudo, menos a amizade", async () => {
    expect((await ana.amigos({ action: "unblock", userId: bia.id })).data.status).toBe("none");
    expect((await ana.chat({ open: `campaign:${campanhaAna}` })).messages!.some((m) => m.body === "ainda aqui")).toBe(true);
    expect((await bia.amigos({ action: "request", userId: ana.id })).data.status).toBe("outgoing");
  });
});

describe("bloquear deixando pedir amizade", () => {
  it("quem foi bloqueado assim abre o perfil e pede; aceitar desfaz o bloqueio", async () => {
    const r = await caio.amigos({ action: "block", userId: ana.id, allowRequests: true });
    expect(r.data).toMatchObject({ status: "blocked", blockAllowsRequests: true });
    expect((await caio.amigos()).data.blocked.find((p: { id: string }) => p.id === ana.id)?.allowRequests).toBe(true);
    // Sem privado nem mensagem para quem bloqueou, mas o perfil abre e o pedido vai.
    expect((await ana.json(`/api/friends/${caio.id}`, "GET")).status).toBe(200);
    expect((await ana.amigos({ action: "request", userId: caio.id })).data.status).toBe("outgoing");
    expect((await caio.amigos()).data.incoming.map((p: { name: string }) => p.name)).toContain("Ana");
    expect((await caio.json(`/api/friends/${ana.id}`, "GET")).data).toMatchObject({ status: "incoming", blockAllowsRequests: true });
    expect((await caio.amigos({ action: "accept", userId: ana.id })).data.status).toBe("friends");
    expect(await prisma.block.count({ where: { blockerId: caio.id, blockedId: ana.id } })).toBe(0);
    expect((await caio.json(`/api/friends/${ana.id}`, "GET")).data).toMatchObject({ status: "friends", blockAllowsRequests: null });
  });

  it("sem marcar a opção, o pedido não vai e o perfil some", async () => {
    expect((await caio.amigos({ action: "block", userId: ana.id })).data.blockAllowsRequests).toBe(false);
    expect((await ana.amigos({ action: "request", userId: caio.id })).status).toBe(403);
    expect((await ana.json(`/api/friends/${caio.id}`, "GET")).status).toBe(404);
    expect((await caio.amigos({ action: "unblock", userId: ana.id })).data.status).toBe("none");
    expect(await prisma.block.count({ where: { blockerId: caio.id, blockedId: ana.id } })).toBe(0);
  });
});
