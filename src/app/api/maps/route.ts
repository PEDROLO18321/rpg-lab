import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createScene } from "@/lib/map/service";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const result = await createScene(session.user.id, (await req.json().catch(() => null)) ?? {});
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ scene: result.value }, { status: 201 });
}
