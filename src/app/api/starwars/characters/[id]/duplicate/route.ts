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
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const original = await prisma.character.findUnique({ where: { id }, include: { starWarsSheet: true } });
  if (!original) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (original.userId !== session.user.id || !(await canUseSystemOf(id, session.user.id))) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const s = original.starWarsSheet;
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
            starWarsSheet: {
              create: {
                species: s.species, planet: s.planet, planetSkillChoice: s.planetSkillChoice, path: s.path, classes: jsonIn(s.classes),
                level: s.level, xp: s.xp, humanAttrChoice: jsonIn(s.humanAttrChoice),
                agi: s.agi, int: s.int, forca: s.forca, vig: s.vig, pre: s.pre, sen: s.sen,
                pvMax: s.pvMax, pvClassSum: s.pvClassSum, pvLevelGain: s.pvLevelGain, pvCurrent: s.pvCurrent, pvTemp: s.pvTemp,
                peMax: s.peMax, peCurrent: s.peCurrent, peTemp: s.peTemp,
                ppMax: s.ppMax, ppCurrent: s.ppCurrent, ppTemp: s.ppTemp,
                sabreForm: s.sabreForm,
                skills: jsonIn(s.skills), classPowers: jsonIn(s.classPowers), generalPowers: jsonIn(s.generalPowers),
                weapons: jsonIn(s.weapons), equipment: jsonIn(s.equipment), conditions: jsonIn(s.conditions),
                background: jsonIn(s.background), notes: s.notes,
              },
            },
          }
        : {}),
    },
  });

  return NextResponse.json({ ok: true, id: copy.id });
}
