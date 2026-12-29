// ─── Teste ponta a ponta do chat da mesa ─────────────────────────────────────
// Chat geral da cena, da campanha e privado com o mestre: quem vê cada conversa,
// envio, não lidas, páginas antigas e o link desligado tirando o convidado.
//
// Fora da suíte normal: exige servidor no ar (porta 3100) e banco real.
//   npx vitest run scripts/e2e-chat.test.ts --config vitest.e2e.config.mts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const BASE = "http://localhost:3100";
const SENHA = "senha-de-teste-123";
const MARCA = "e2e-chat";

interface Item { channel: string; kind: string; title: string; master?: boolean; unread: number; last: { body: string; author: string } | null }
interface Msg { id: string; body: string; author: string; at: string }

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

  async chat(body: Record<string, unknown>) {
    const r = await this.json("/api/chat", "POST", body);
    return { status: r.status, ...(r.data as { inbox: Item[]; open: string | null; messages?: Msg[]; more: boolean; error?: string }) };
  }
}

const mestre = new Sessao(), ana = new Sessao(), bia = new Sessao(), estranho = new Sessao();
let campanha = "", cena = "", link = "";
const geral = () => `campaign:${campanha}`;
const privado = (p: Sessao) => `dm:${mestre.id}:${p.id}`;
const canais = (inbox: Item[]) => inbox.map((i) => i.channel).sort();

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  const password = await bcrypt.hash(SENHA, 4);
  const pessoas: [Sessao, string][] = [[mestre, "Mestre"], [ana, "Ana"], [bia, "Bia"], [estranho, "Estranho"]];
  for (const [s, nome] of pessoas) {
    const email = `${nome.toLowerCase()}.${MARCA}@example.com`;
    await prisma.user.create({ data: { name: nome, email, password } });
    await s.login(email);
  }
  const ordem = (await prisma.system.findUniqueOrThrow({ where: { slug: "ordem" }, select: { id: true } })).id;
  campanha = (await prisma.campaign.create({ data: { ownerId: mestre.id, systemId: ordem, name: `Caso ${MARCA}` } })).id;
  // Bia está na campanha pela ficha vinculada, sem nunca abrir o link do Mapa.
  const ficha = await prisma.character.create({ data: { userId: bia.id, systemId: ordem, name: "Kael" } });
  await prisma.campaignCharacter.create({ data: { campaignId: campanha, characterId: ficha.id } });
}, 120_000);

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  await prisma.$disconnect();
});

describe("chat da mesa", () => {
  it("quem abre o link da mesa vira convidado", async () => {
    cena = (await mestre.json("/api/maps", "POST", { table: campanha, name: "Porto" })).data.scene.id;
    link = (await mestre.json("/api/maps/share", "POST", { scope: "table", table: campanha, canEdit: false })).data.token;
    const pagina = await ana.fetch(`/dashboard/mapa/link/${link}`);
    expect(pagina.status).toBe(200);
    await pagina.text(); // a página chega aos poucos: espera terminar
    expect(await prisma.mapGuest.count({ where: { userId: ana.id } })).toBe(1);
  });

  it("o mestre vê a campanha e um privado com cada jogador", async () => {
    const r = await mestre.chat({ campaigns: [campanha] });
    expect(canais(r.inbox)).toEqual([geral(), privado(ana), privado(bia)].sort());
    expect(r.inbox.find((i) => i.channel === privado(ana))?.title).toBe("Ana");
    // No Mapa, a cena entra junto.
    expect(canais((await mestre.chat({ scene: cena })).inbox)).toEqual([`scene:${cena}`, geral(), privado(ana), privado(bia)].sort());
  });

  it("cada jogador vê a cena (com o link), a campanha e o privado com o mestre", async () => {
    const a = await ana.chat({ scene: cena, share: link });
    expect(canais(a.inbox)).toEqual([`scene:${cena}`, geral(), privado(ana)].sort());
    expect(a.inbox.find((i) => i.kind === "dm")).toMatchObject({ title: "Mestre", master: true });
    expect(canais((await bia.chat({ campaigns: [campanha] })).inbox)).toEqual([geral(), privado(bia)].sort());
    // Sem o link, a cena não abre para a Bia.
    expect((await bia.chat({ scene: cena })).inbox).toEqual([]);
  });

  it("ninguém de fora vê nem escreve", async () => {
    expect((await estranho.chat({ campaigns: [campanha], scene: cena })).inbox).toEqual([]);
    const r = await estranho.chat({ campaigns: [campanha], open: geral(), send: "oi" });
    expect(r.status).toBe(404);
    expect(await prisma.chatMessage.count({ where: { authorId: estranho.id } })).toBe(0);
    // Nem quem é da mesa lê o privado dos outros.
    expect((await bia.chat({ campaigns: [campanha], open: privado(ana) })).open).toBeNull();
  });

  it("mensagem da campanha chega a todos e conta como não lida", async () => {
    const env = await ana.chat({ campaigns: [campanha], open: geral(), send: "  Cheguei!\n\n\n\nBora?  " });
    expect(env.status).toBe(200);
    expect(env.messages?.map((m) => m.body)).toEqual(["Cheguei!\n\nBora?"]);

    const m = await mestre.chat({ campaigns: [campanha] });
    expect(m.inbox.find((i) => i.channel === geral())).toMatchObject({ unread: 1, last: { author: "Ana", body: "Cheguei!\n\nBora?" } });
    const aberto = await mestre.chat({ campaigns: [campanha], open: geral() });
    expect(aberto.messages?.map((x) => x.author)).toEqual(["Ana"]);
    expect(aberto.inbox.find((i) => i.channel === geral())?.unread).toBe(0);
    // A própria mensagem não conta como não lida para quem mandou.
    expect((await ana.chat({ campaigns: [campanha] })).inbox.find((i) => i.channel === geral())?.unread).toBe(0);
    expect((await bia.chat({ campaigns: [campanha] })).inbox.find((i) => i.channel === geral())?.unread).toBe(1);
  });

  it("o privado fica só entre o jogador e o mestre", async () => {
    await ana.chat({ campaigns: [campanha], open: privado(ana), send: "Posso trair o grupo?" });
    const m = await mestre.chat({ campaigns: [campanha], open: privado(ana) });
    expect(m.messages?.map((x) => x.body)).toEqual(["Posso trair o grupo?"]);
    await mestre.chat({ campaigns: [campanha], open: privado(ana), send: "Pode, em segredo." });
    const b = await bia.chat({ campaigns: [campanha] });
    expect(b.inbox.find((i) => i.channel === privado(bia))?.last).toBeNull();
  });

  it("chat da cena e novas mensagens sem repetir as já vistas", async () => {
    const primeira = await ana.chat({ scene: cena, share: link, open: `scene:${cena}`, send: "Olha o baú" });
    const visto = primeira.messages!.at(-1)!.at;
    await mestre.chat({ scene: cena, open: `scene:${cena}`, send: "É uma armadilha" });
    const novas = await ana.chat({ scene: cena, share: link, open: `scene:${cena}`, after: visto });
    expect(novas.messages?.map((x) => x.body)).toContain("É uma armadilha");
  });

  it("recusa mensagem vazia ou longa demais", async () => {
    expect((await ana.chat({ campaigns: [campanha], open: geral(), send: "   " })).status).toBe(400);
    expect((await ana.chat({ campaigns: [campanha], open: geral(), send: "a".repeat(1001) })).status).toBe(400);
  });

  it("mostra as últimas 200 e busca as anteriores", async () => {
    const canal = `scene:${cena}`;
    const base = Date.now() - 1_000_000;
    await prisma.chatMessage.createMany({
      data: Array.from({ length: 205 }, (_, i) => ({ channel: canal, authorId: mestre.id, body: `antiga ${i}`, createdAt: new Date(base + i * 1000) })),
    });
    const r = await mestre.chat({ scene: cena, open: canal });
    expect(r.messages?.length).toBe(200);
    expect(r.more).toBe(true);
    const antes = await mestre.chat({ scene: cena, open: canal, before: r.messages![0].at });
    expect(antes.messages?.map((x) => x.body)).toEqual([0, 1, 2, 3, 4, 5, 6].map((i) => `antiga ${i}`));
    expect(antes.more).toBe(false);
  });

  it("desligar o link tira o convidado da campanha e do privado, mas não quem tem ficha", async () => {
    await mestre.json("/api/maps/share", "DELETE", { scope: "table", table: campanha });
    expect((await ana.chat({ campaigns: [campanha] })).inbox).toEqual([]);
    expect(canais((await bia.chat({ campaigns: [campanha] })).inbox)).toEqual([geral(), privado(bia)].sort());
    expect(canais((await mestre.chat({ campaigns: [campanha] })).inbox)).toEqual([geral(), privado(bia)].sort());
    // As mensagens continuam guardadas.
    expect(await prisma.chatMessage.count({ where: { authorId: ana.id } })).toBe(3);
  });
});
