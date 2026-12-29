// Uma volta da sincronia da cena (lib/map/sync.ts): mudanças e presença vão,
// tabuleiro novo e quem está na mesa voltam.
import { NextRequest, NextResponse } from "next/server";
import { syncScene } from "@/lib/map/sync";
import { guardScene } from "../../guard";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, { params }: Params) {
  const g = await guardScene(req, (await params).id);
  if (!g.ok) return g.response;
  const body = (await req.json().catch(() => null)) ?? {};
  try {
    return NextResponse.json(await syncScene(g.access, g.userId, body));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 409 });
  }
}
