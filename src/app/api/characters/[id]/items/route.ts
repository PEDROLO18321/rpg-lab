// Itens personalizados da ficha (todos os sistemas). A lista inteira vai e volta:
// é curta (ITEM_LIMITS.items) e quem grava é sempre o dono ou o mestre editor.
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canEditSheet } from "@/lib/party/access";
import { cleanCustomItems } from "@/lib/items/custom";
import { LIMITS, toJsonFieldOrNull } from "@/lib/characterTransfer";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const character = await prisma.character.findUnique({ where: { id }, select: { userId: true } });
  if (!character) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!(await canEditSheet(id, character.userId, session.user.id)))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const raw = await req.text();
  if (raw.length > LIMITS.json) return NextResponse.json({ error: "Lista de itens grande demais." }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "JSON inválido." }, { status: 400 });
  }
  const items = cleanCustomItems((body as { items?: unknown } | null)?.items);

  await prisma.character.update({ where: { id }, data: { customItems: toJsonFieldOrNull(items) } });
  return NextResponse.json({ items });
}
