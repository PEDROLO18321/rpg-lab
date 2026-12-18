import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canEditSheet } from "@/lib/party/access";
import { LIMITS } from "@/lib/characterTransfer";
import { comGuardas, numIn, textIn } from "@/lib/sheetPatch";

async function getSheet(charId: string, userId: string) {
  const character = await prisma.character.findUnique({
    where: { id: charId },
    select: { userId: true, dndSheet: { select: { id: true } } },
  });
  if (!character?.dndSheet || !(await canEditSheet(charId, character.userId, userId))) return null;
  return character.dndSheet.id;
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const sheetId = await getSheet(id, session.user.id);
  if (!sheetId) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return comGuardas(async () => {
    const body = (await req.json().catch(() => null)) ?? {};
    const itemName = textIn(body.itemName, LIMITS.item, "nome do item")?.trim();
    if (!itemName) return NextResponse.json({ error: "Nome obrigatório." }, { status: 400 });

    const item = await prisma.dndEquipment.create({
      data: { sheetId, itemName, quantity: numIn(body.quantity, 0, 99_999, "quantidade") ?? 1, equipped: body.equipped === true },
    });
    return NextResponse.json(item, { status: 201 });
  });
}
