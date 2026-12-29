// ─── Teste ponta a ponta da mesa compartilhada do Mapa ──────────────────────
// Link da mesa e da cena, quem edita e quem só vê, presença, junção de
// mudanças ao mesmo tempo, iniciativa e links desligados ou trocados.
//
// Fora da suíte normal: exige servidor no ar (porta 3100) e banco real.
//   npx vitest run scripts/e2e-mapa.test.ts --config vitest.e2e.config.mts
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

const BASE = "http://localhost:3100";
const SENHA = "senha-de-teste-123";
const MARCA = "e2e-mapa";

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

  sync(scene: string, share: string | null, body: Record<string, unknown>) {
    return this.json(`/api/maps/${scene}/sync${share ? `?share=${share}` : ""}`, "POST", { since: -1, presence: {}, ...body });
  }
}

const mestre = new Sessao(), editor = new Sessao(), leitor = new Sessao(), estranho = new Sessao();
let campanha = "", cena1 = "", cena2 = "", fichaLeitor = "", cenaCthulhu = "";
let linkMesa = "", linkCena = "";

const peca = (id: string, x: number, extra: Record<string, unknown> = {}) =>
  ({ id, ref: `marker:${id}`, kind: "npc", name: id, detail: "", x, y: 0, size: 1, h: 1, turn: 0, tilt: 0, color: "#e8b84b", hp: null, hpMax: null, ...extra });

async function sistema(slug: string) {
  const s = await prisma.system.findUnique({ where: { slug }, select: { id: true } });
  if (!s) throw new Error(`sistema ${slug} não existe no banco (rodou o seed?)`);
  return s.id;
}

beforeAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  const password = await bcrypt.hash(SENHA, 4);
  const pessoas: [Sessao, string][] = [[mestre, "Mestre"], [editor, "Edna"], [leitor, "Leo"], [estranho, "Estranho"]];
  for (const [s, nome] of pessoas) {
    const email = `${nome.toLowerCase()}.${MARCA}@example.com`;
    await prisma.user.create({ data: { name: nome, email, password } });
    await s.login(email);
  }
  const ordem = await sistema("ordem");
  campanha = (await prisma.campaign.create({ data: { ownerId: mestre.id, systemId: ordem, name: `Caso ${MARCA}` } })).id;
  fichaLeitor = (await prisma.character.create({ data: { userId: leitor.id, systemId: ordem, name: "Kael" } })).id;
  const cthulhu = await prisma.campaign.create({ data: { ownerId: mestre.id, systemId: await sistema("cthulhu"), name: `Farol ${MARCA}` } });
  cenaCthulhu = (await prisma.mapScene.create({ data: { ownerId: mestre.id, campaignId: cthulhu.id, name: "Antiga" } })).id;
}, 120_000);

afterAll(async () => {
  await prisma.user.deleteMany({ where: { email: { contains: MARCA } } });
  await prisma.$disconnect();
});

describe("mesa compartilhada", () => {
  it("o dono cria as cenas e os links", async () => {
    const a = await mestre.json("/api/maps", "POST", { table: campanha, name: "Porto" });
    const b = await mestre.json("/api/maps", "POST", { table: campanha, name: "Galpão" });
    expect([a.status, b.status]).toEqual([201, 201]);
    cena1 = a.data.scene.id;
    cena2 = b.data.scene.id;

    const mesa = await mestre.json("/api/maps/share", "POST", { scope: "table", table: campanha, canEdit: true });
    const cena = await mestre.json("/api/maps/share", "POST", { scope: "scene", table: campanha, scene: cena1, canEdit: false });
    expect([mesa.status, cena.status]).toEqual([200, 200]);
    linkMesa = mesa.data.token;
    linkCena = cena.data.token;
    const lidos = await mestre.json(`/api/maps/share?table=${campanha}&scene=${cena1}`, "GET");
    expect(lidos.data).toEqual({ table: { token: linkMesa, canEdit: true }, scene: { token: linkCena, canEdit: false } });
  });

  it("ninguém de fora cria link nem abre cena alheia", async () => {
    expect((await estranho.json("/api/maps/share", "POST", { scope: "table", table: campanha })).status).toBe(404);
    expect((await estranho.json(`/api/maps/${cena1}`, "GET")).status).toBe(404);
    expect((await estranho.json(`/api/maps/${cena1}?share=nao-existe`, "GET")).status).toBe(404);
    expect((await estranho.sync(cena1, null, {})).status).toBe(404);
  });

  it("quem edita põe peças, mas não muda o tamanho da cena", async () => {
    const r = await editor.sync(cena1, linkMesa, {
      ops: [{ list: "tokens", put: peca("npc1", 2) }, { set: { cols: 50 } }],
      presence: { x: 3, y: 4, action: "move", tokenId: "npc1", drag: { x: 2, y: 0 } },
    });
    expect(r.status).toBe(200);
    expect(r.data.board.tokens.map((t: { id: string }) => t.id)).toEqual(["npc1"]);
    expect(r.data.board.cols).toBe(24);
    expect(r.data.table.scenes.map((s: { name: string }) => s.name)).toEqual(["Porto", "Galpão"]);
  });

  it("o dono vê quem está na mesa e o que está fazendo", async () => {
    const r = await mestre.sync(cena1, null, {});
    expect(r.data.presence).toEqual([expect.objectContaining({ name: "Edna", owner: false, action: "move", tokenId: "npc1", drag: { x: 2, y: 0 }, x: 3, y: 4 })]);
    expect(r.data.table).toBeUndefined();
    // E quem entrou pelo link da mesa sabe em que cena o dono está.
    expect((await editor.sync(cena2, linkMesa, {})).data.table.ownerScene).toBe(cena1);
  });

  it("duas pessoas mexendo ao mesmo tempo não se apagam", async () => {
    await mestre.sync(cena1, null, { ops: [{ list: "tokens", put: { ...peca("npc2", 5) } }] });
    const [a, b] = await Promise.all([
      mestre.sync(cena1, null, { ops: [{ list: "tokens", put: peca("npc1", 9) }] }),
      editor.sync(cena1, linkMesa, { ops: [{ list: "tokens", put: peca("npc2", 7) }] }),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    const fim = (await mestre.sync(cena1, null, {})).data.board.tokens;
    expect(Object.fromEntries(fim.map((t: { id: string; x: number }) => [t.id, t.x]))).toEqual({ npc1: 9, npc2: 7 });
  });

  it("quem só vê move o próprio personagem, e só ele", async () => {
    await mestre.sync(cena1, null, { ops: [{ list: "tokens", put: peca("kael", 1, { ref: `hero:${fichaLeitor}`, kind: "hero", name: "Kael" }) }] });
    expect((await leitor.sync(cena2, linkCena, {})).status).toBe(404);

    const r = await leitor.sync(cena1, linkCena, {
      ops: [
        { list: "tokens", put: peca("kael", 4, { ref: `hero:${fichaLeitor}`, kind: "hero", name: "Trocado" }) },
        { list: "tokens", put: peca("npc1", 0) },
        { list: "tokens", del: "npc2" },
        { list: "tokens", put: peca("novo", 3) },
      ],
    });
    expect(r.status).toBe(200);
    const pecas = Object.fromEntries(r.data.board.tokens.map((t: { id: string; x: number; name: string }) => [t.id, `${t.name}@${t.x}`]));
    expect(pecas).toEqual({ npc1: "npc1@9", npc2: "npc2@7", kael: "Kael@4" });
    expect(r.data.mine).toEqual([`hero:${fichaLeitor}`]);
    expect(r.data.players).toEqual({ [`hero:${fichaLeitor}`]: "Leo" });
    expect(r.data.table).toBeUndefined();
  });

  it("a iniciativa só aceita peças do mapa", async () => {
    const r = await editor.sync(cena1, linkMesa, {
      ops: [{ initiative: { round: 1, turn: "kael", list: [{ token: "kael", value: 15 }, { token: "fantasma", value: 20 }, { token: "npc1", value: 8 }] } }],
    });
    expect(r.data.board.initiative).toEqual({ round: 1, turn: "kael", list: [{ token: "kael", value: 15 }, { token: "npc1", value: 8 }] });
    // Quem só vê não mexe na ordem.
    const l = await leitor.sync(cena1, linkCena, { ops: [{ initiative: { round: 5, turn: null, list: [] } }] });
    expect(l.data.board.initiative.round).toBe(1);
  });

  it("a página do link abre para o convidado e manda o dono para a própria mesa", async () => {
    const convidado = await editor.fetch(`/dashboard/mapa/link/${linkMesa}`);
    expect(convidado.status).toBe(200);
    expect(await convidado.text()).toContain(`Caso ${MARCA}`);
    // Com a página já em envio, o Next redireciona pelo navegador (meta refresh) em vez do 307.
    const dono = await mestre.fetch(`/dashboard/mapa/link/${linkMesa}`);
    const destino = dono.status === 307 ? dono.headers.get("location") : (await dono.text()).match(/__next-page-redirect[^>]*url=([^"]+)/)?.[1];
    expect(destino).toContain(`/dashboard/mapa/${campanha}`);
    const morto = await editor.fetch("/dashboard/mapa/link/nao-existe");
    expect(await morto.text()).toContain("Este link não abre mais");
  });

  it("trocar o link derruba o antigo; desligar fecha a porta", async () => {
    const novo = await mestre.json("/api/maps/share", "POST", { scope: "table", table: campanha, canEdit: true, regenerate: true });
    expect(novo.data.token).not.toBe(linkMesa);
    expect((await editor.sync(cena1, linkMesa, {})).status).toBe(404);
    expect((await editor.sync(cena1, novo.data.token, {})).status).toBe(200);

    expect((await mestre.json("/api/maps/share", "DELETE", { scope: "scene", table: campanha, scene: cena1 })).status).toBe(200);
    expect((await leitor.sync(cena1, linkCena, {})).status).toBe(404);
  });

  it("cena de Cthulhu não abre nem pelo link", async () => {
    const link = await mestre.json("/api/maps/share", "POST", { scope: "scene", table: "", scene: cenaCthulhu, canEdit: true });
    expect((await editor.sync(cenaCthulhu, link.data.token, {})).status).toBe(404);
    expect((await mestre.sync(cenaCthulhu, null, {})).status).toBe(404);
  });
});
