// O Mapa não pode entregar nem aceitar conteúdo de Call of Cthulhu (Fan Material
// Policy da Chaosium). O bloqueio é no servidor; aqui o banco é simulado.
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  campaign: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn() },
  mapScene: { count: vi.fn(), findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
  mapShare: { findUnique: vi.fn() },
  character: { findMany: vi.fn() },
}));
vi.mock("@/lib/prisma", () => ({ prisma: db }));
vi.mock("@/lib/auth", () => ({ auth: vi.fn() }));

import { FEATURES } from "@/lib/access/features";
import { createScene, getTable, listTables, updateScene } from "@/lib/map/service";
import { sceneAccess } from "@/lib/map/share";

const TUDO = [...FEATURES];
const slug = (s: string) => ({ system: { slug: s } });

beforeEach(() => {
  vi.resetAllMocks();
  db.mapScene.count.mockResolvedValue(0);
  db.mapScene.findMany.mockResolvedValue([]);
  db.mapScene.updateMany.mockResolvedValue({ count: 0 });
  db.character.findMany.mockResolvedValue([
    { id: "f1", name: "Ana", portraitUrl: null, ...slug("cthulhu") },
    { id: "f2", name: "Beto", portraitUrl: null, ...slug("ordem") },
  ]);
});

describe("Mapa sem Call of Cthulhu", () => {
  it("a lista de mesas pula as campanhas de Cthulhu", async () => {
    db.campaign.findMany.mockResolvedValue([
      { id: "c1", name: "Farol", ...slug("cthulhu"), _count: { mapScenes: 3 } },
      { id: "c2", name: "Caso 1", ...slug("ordem"), _count: { mapScenes: 1 } },
    ]);
    expect((await listTables("u", TUDO)).campaigns.map((c) => c.id)).toEqual(["c2"]);
  });

  it("a mesa de uma campanha de Cthulhu não abre", async () => {
    db.campaign.findFirst.mockResolvedValue({ name: "Farol", systemId: "s", ...slug("cthulhu") });
    expect(await getTable("c1", "u", TUDO)).toBeNull();
  });

  it("a mesa livre não oferece fichas de Cthulhu", async () => {
    expect((await getTable("livre", "u", TUDO))!.sheets.map((s) => s.id)).toEqual(["f2"]);
  });

  it("não cria cena em campanha de Cthulhu", async () => {
    db.campaign.findUnique.mockResolvedValue({ id: "c1", ownerId: "u", ...slug("cthulhu") });
    expect(await createScene("u", { table: "c1" })).toMatchObject({ ok: false, status: 403 });
    expect(db.mapScene.create).not.toHaveBeenCalled();
  });

  it("cena antiga de Cthulhu não é lida nem alterada, e nada é apagado", async () => {
    db.mapScene.findUnique.mockResolvedValue({ ownerId: "u", campaignId: "c1", campaign: slug("cthulhu") });
    db.mapShare.findUnique.mockResolvedValue({ ownerId: "u", target: "table:c1", canEdit: true });
    expect(await sceneAccess("x", "u", TUDO)).toBeNull();
    expect(await sceneAccess("x", "outro", TUDO, "token")).toBeNull();
    await updateScene("x", "u", { name: "novo" });
    const filtro = { OR: [{ campaignId: null }, { campaign: { system: { slug: { notIn: ["cthulhu"] } } } }] };
    expect(db.mapScene.updateMany.mock.calls[0][0].where).toMatchObject(filtro);
  });
});
