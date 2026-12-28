import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canUseSystemOf } from "@/lib/access/viewer";
import { quotaBlock } from "@/lib/access/quota";
import { jsonIn } from "@/lib/characterTransfer";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Sua sessão expirou. Entre de novo para continuar." }, { status: 401 });

  const { id } = await params;
  const original = await prisma.character.findUnique({
    where: { id },
    include: { ordemSheet: true },
  });
  if (!original) return NextResponse.json({ error: "Não encontramos esse agente. Ele pode ter sido excluído." }, { status: 404 });
  if (original.userId !== session.user.id || !(await canUseSystemOf(id, session.user.id)))
    return NextResponse.json({ error: "Esse agente pertence a outra pessoa." }, { status: 403 });

  const s = original.ordemSheet;
  const full = await quotaBlock(original.userId, original.systemId);
  if (full) return NextResponse.json({ error: full }, { status: 403 });

  const copy = await prisma.character.create({
    data: {
      userId: original.userId,
      systemId: original.systemId,
      name: `${original.name} (cópia)`,
      portraitUrl: original.portraitUrl,
      notes: original.notes,
      customItems: jsonIn(original.customItems),
      ...(s
        ? {
            ordemSheet: {
              create: {
                origin: s.origin,
                className: s.className,
                trail: s.trail,
                nex: s.nex,
                patente: s.patente,
                agi: s.agi, forca: s.forca, int: s.int, pre: s.pre, vig: s.vig,
                pvMax: s.pvMax, pvCurrent: s.pvCurrent, pvTemp: s.pvTemp,
                peMax: s.peMax, peCurrent: s.peCurrent, peTemp: s.peTemp,
                sanMax: s.sanMax, sanCurrent: s.sanCurrent, sanTemp: s.sanTemp,
                defense: s.defense, movement: s.movement,
                prestige: s.prestige, affinity: s.affinity,
                skills: jsonIn(s.skills), abilities: jsonIn(s.abilities), rituals: jsonIn(s.rituals),
                inventory: jsonIn(s.inventory), weapons: jsonIn(s.weapons), background: jsonIn(s.background),
                conditions: jsonIn(s.conditions), insanity: jsonIn(s.insanity), notes: s.notes,
              },
            },
          }
        : {}),
    },
  });

  return NextResponse.json({ ok: true, id: copy.id });
}
