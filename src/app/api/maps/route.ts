import { NextRequest, NextResponse } from "next/server";
import { createScene } from "@/lib/map/service";
import { guardMap } from "./guard";

export async function POST(req: NextRequest) {
  const g = await guardMap();
  if (!g.ok) return g.response;

  const result = await createScene(g.userId, (await req.json().catch(() => null)) ?? {});
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ scene: result.value }, { status: 201 });
}
