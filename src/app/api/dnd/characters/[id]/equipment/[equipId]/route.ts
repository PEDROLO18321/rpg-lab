import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canEditSheet } from "@/lib/party/access";
import { LIMITS } from "@/lib/characterTransfer";
import { comGuardas, numIn, textIn } from "@/lib/sheetPatch";

async function authorize(charId: string, equipId: string, userId: string) {
  const item = await prisma.dndEquipment.findUnique({
    where: { id: equipId },
    include: { sheet: { include: { character: { select: { userId: true, id: true } } } } },
  });
  if (!item) return null;
  if (item.sheet.character.id !== charId) return null;
  if (!(await canEditSheet(charId, item.sheet.character.userId, userId))) return null;
  return item;
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; equipId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, equipId } = await params;
  const item = await authorize(id, equipId, session.user.id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return comGuardas(async () => {
    const body = (await req.json().catch(() => null)) ?? {};
    const updated = await prisma.dndEquipment.update({
      where: { id: equipId },
      data: {
        quantity: numIn(body.quantity, 0, 99_999, "quantidade"),
        equipped: typeof body.equipped === "boolean" ? body.equipped : undefined,
        itemName: textIn(body.itemName, LIMITS.item, "nome do item")?.trim() || undefined,
      },
    });
    return NextResponse.json(updated);
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string; equipId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id, equipId } = await params;
  const item = await authorize(id, equipId, session.user.id);
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await prisma.dndEquipment.delete({ where: { id: equipId } });
  return NextResponse.json({ ok: true });
}
