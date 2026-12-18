import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authedSystemContext, dndEdition } from "@/lib/apiAuth";
import { ImportError } from "@/lib/characterTransfer";
import { readCreation } from "@/lib/characterImport";
import { shortList, type ForgePreview } from "@/lib/forgePreview";
import { backgroundLabel } from "@/lib/dnd/backgrounds";
import type { DndBook } from "@/lib/dnd/book";
import { bookFor } from "@/lib/dnd/bookFor";
import { MAX_LEVEL } from "@/lib/dnd/leveling";
import { createCharacter } from "@/lib/dnd/characterService";
import { generateLevel1Build, buildAutoLevelPlan } from "@/lib/dnd/autoGenerate";

/** A ficha como ficou no banco, em nomes, para a animação do sorteio. */
async function previewOf(id: string, charName: string, book: DndBook): Promise<ForgePreview | null> {
  const s = await prisma.dndSheet.findUnique({ where: { id }, include: { classes: true, skills: true, equipment: true, spells: { orderBy: { level: "asc" } } } });
  if (!s) return null;
  const [main] = s.classes;
  const [raceId, subraceId] = (s.race ?? "").split("/");
  const race = book.races.find((r) => r.id === raceId), subrace = race?.subraces.find((r) => r.id === subraceId);
  return {
    name: charName,
    attrs: [s.str, s.dex, s.con, s.int, s.wis, s.cha],
    rows: {
      race: [(subrace ?? race)?.name ?? s.race ?? ""],
      class: [[book.classes.find((c) => c.id === main?.className)?.name, main?.subclass].filter(Boolean).join(" · "), backgroundLabel(s.background), shortList(s.skills.map((k) => k.skillName), "Nenhuma")],
      derived: [`PV ${s.hpMax} · CA ${s.armorClass}`],
      gear: [shortList(s.equipment.map((e) => e.itemName), "Nenhum"), shortList(s.spells.map((e) => e.spellName), "Não conjura")],
      level: [String(s.level)],
    },
  };
}

export async function POST(req: NextRequest) {
  const edition = dndEdition(req);
  const ctx = await authedSystemContext(edition);
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  try {
    const body = await readCreation(req);
    const { level, charName, classId } = body;

    const lvl = Number(level);
    if (!Number.isInteger(lvl) || lvl < 1 || lvl > MAX_LEVEL) {
      return NextResponse.json({ error: `Nível deve ser entre 1 e ${MAX_LEVEL}.` }, { status: 400 });
    }

    const book = bookFor(edition);
    const build = generateLevel1Build({ level: lvl, charName, classId }, book);
    const created = await createCharacter({ ...build, userId: ctx.userId, systemId: ctx.systemId }, book);
    if (!created.ok) {
      return NextResponse.json({ error: created.error }, { status: created.status });
    }

    if (lvl > 1) {
      const plan = buildAutoLevelPlan(created.snapshot, lvl, book);
      await prisma.$transaction([
        prisma.dndSheet.update({ where: { id: created.id }, data: plan.sheetUpdate }),
        prisma.dndClass.updateMany({ where: { sheetId: created.id }, data: { level: plan.classLevel } }),
        // Perícias ganhas ao subir (ex.: Influência Sedutora do bruxo).
        ...[...new Set(plan.allNewSkills)].map((skillName) => prisma.dndSkill.upsert({
          where:  { sheetId_skillName: { sheetId: created.id, skillName } },
          update: { proficient: true },
          create: { sheetId: created.id, skillName, proficient: true },
        })),
        ...(plan.allNewFeatures.length > 0
          ? [prisma.dndFeature.createMany({
              data: plan.allNewFeatures.map((f) => ({ sheetId: created.id, ...f })),
            })]
          : []),
        ...(plan.allNewSpellRows.length > 0
          ? [prisma.dndSpell.createMany({
              data: plan.allNewSpellRows.map((sp) => ({
                sheetId: created.id,
                spellName:   sp.name,
                level:       sp.level,
                school:      sp.school,
                prepared:    sp.level === 0,
                description: sp.description,
                castingTime: sp.castingTime,
                range:       sp.range,
                duration:    sp.duration,
              })),
            })]
          : []),
      ]);
    }

    return NextResponse.json({ id: created.id, preview: await previewOf(created.id, build.charName, book) }, { status: 201 });
  } catch (err) {
    if (err instanceof ImportError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[POST /api/dnd/characters/auto]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
