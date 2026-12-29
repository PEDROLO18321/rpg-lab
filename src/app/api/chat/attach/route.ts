// O que dá para anexar no chat: as fichas e as mesas (com Mapa) desta conta.
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/access/viewer";
import { attachables } from "@/lib/chat/attach";

export async function GET() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await attachables(viewer.id, viewer.allowed));
}
