// Última mudança feita pelo outro lado (mestre ou jogador) numa ficha compartilhada.
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { openableBy } from "@/lib/party/access";

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const character = await prisma.character.findFirst({
    where: { id, ...openableBy(session.user.id) },
    select: { userId: true, playerEditedAt: true, masterEditedAt: true },
  });
  if (!character) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    at: character.userId === session.user.id ? character.masterEditedAt : character.playerEditedAt,
  });
}
