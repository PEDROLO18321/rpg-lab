import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ImportError, toJsonFieldOrNull } from "@/lib/characterTransfer";
import { readCreation } from "@/lib/characterImport";
import { authedSystemContext } from "@/lib/apiAuth";
import { raceSize, raceSpeed } from "@/lib/tormenta/races";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { toRaceChoices, validateCreation, type TormentaCreationInput } from "@/lib/tormenta/creation";
import { ARMOR_BY_ID, DEFAULT_STARTING_KIT, STARTING_MONEY_DICE, WEAPON_BY_ID, computeTormentaDefense } from "@/lib/tormenta/items";

function rollDice(notation: string): number {
  const m = notation.match(/^(\d+)d(\d+)$/);
  if (!m) return 0;
  const count = Number(m[1]);
  const sides = Number(m[2]);
  let total = 0;
  for (let i = 0; i < count; i++) total += Math.floor(Math.random() * sides) + 1;
  return total;
}

export async function POST(req: NextRequest) {
  const ctx = await authedSystemContext("tormenta20");
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  try {
    const body = (await readCreation(req)) as TormentaCreationInput & { desc?: Record<string, unknown> };
    const { errors, resolved } = validateCreation(body);
    if (!resolved) {
      return NextResponse.json({ error: errors.join(" ") || "Dados inválidos." }, { status: 400 });
    }
    const { race, finalAttrs, trainedSkills, powers, spells, vitals } = resolved;
    const { charName, raceId, raceVariantId, classId, pathId, schoolsChosen, godId, originId, weaponId, armorId, shieldId, desc } = body;

    const weapon = weaponId ? WEAPON_BY_ID[weaponId] : undefined;
    const armor = armorId ? ARMOR_BY_ID[armorId] : undefined;
    const shield = shieldId ? ARMOR_BY_ID[shieldId] : undefined;
    if (!weapon || (armorId && armor?.category === "escudo") || (armorId && !armor) || (shieldId && shield?.category !== "escudo")) {
      return NextResponse.json({ error: "Equipamento inválido." }, { status: 400 });
    }

    const defense = computeTormentaDefense(finalAttrs.des, armorId ?? null, shieldId ?? null);
    const skillsData = Object.fromEntries(trainedSkills.map((id) => [id, true]));
    const origin = originId ? ORIGIN_BY_ID[originId] : undefined;

    const equipment = [
      ...(origin ? [origin.items] : []),
      ...DEFAULT_STARTING_KIT,
      ...(armorId ? [armorId] : []),
      ...(shieldId ? [shieldId] : []),
    ];

    // Escolhas que não têm coluna própria ficam junto do histórico (JSON).
    const criacao = {
      attrMethod: body.attrMethod === "rolagem" ? "rolagem" : "pontos",
      attrBases: body.attrBases,
      racialAttrChoices: body.racialAttrChoices ?? [],
      raceOption: body.raceOption ?? null,
      raceSize: raceSize(race, toRaceChoices(body)),
      raceTraitPicks: body.raceTraitPicks ?? {},
      originSkillChoices: body.originSkillChoices ?? [],
      originPowerChoices: body.originPowerChoices ?? [],
    };

    const character = await prisma.character.create({
      data: {
        userId: ctx.userId,
        systemId: ctx.systemId,
        name: charName!.trim(),
        notes: null,
        tormentaSheet: {
          create: {
            race: raceId!,
            raceVariant: raceVariantId || null,
            className: classId!,
            path: pathId || null,
            origin: originId || null,
            godId: godId || null,
            level: 1,
            xp: 0,
            forca: finalAttrs.for,
            des: finalAttrs.des,
            con: finalAttrs.con,
            int: finalAttrs.int,
            sab: finalAttrs.sab,
            car: finalAttrs.car,
            pvMax: vitals.pvMax,
            pvCurrent: vitals.pvMax,
            pmMax: vitals.pmMax,
            pmCurrent: vitals.pmMax,
            defense,
            movement: raceSpeed(race, toRaceChoices(body)),
            money: rollDice(STARTING_MONEY_DICE),
            skills: skillsData,
            schoolsChosen: toJsonFieldOrNull(schoolsChosen),
            spellsKnown: toJsonFieldOrNull(spells),
            powers: toJsonFieldOrNull(powers),
            weapons: weaponId ? [weaponId] : undefined,
            equipment: equipment,
            background: toJsonFieldOrNull({ ...(desc ?? {}), criacao }),
          },
        },
      },
      select: { id: true },
    });

    return NextResponse.json({ id: character.id }, { status: 201 });
  } catch (err) {
    if (err instanceof ImportError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[POST /api/tormenta/characters]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
