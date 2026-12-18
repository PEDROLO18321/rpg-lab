import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ImportError, toJsonFieldOrNull } from "@/lib/characterTransfer";
import { readCreation } from "@/lib/characterImport";
import { authedSystemContext } from "@/lib/apiAuth";
import { ATTR_KEYS, type StarWarsAttrs, type AttrKey } from "@/lib/starwars/data";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { finalAttrs as computeFinalAttrs, computeVitals, trainedSkillCount, effectivePlanetSkill } from "@/lib/starwars/creation";
import { getClassAbilities } from "@/lib/starwars/powers/registry";
import type { ChosenPower } from "@/lib/starwars/powers/types";

export async function POST(req: NextRequest) {
  const ctx = await authedSystemContext("starwars");
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  try {
    const body = await readCreation(req);
    const {
      charName,
      speciesId, humanChoice,
      planetId, planetSkillChoice, pathId, classId, classAbilityChoice,
      attrBases, skillChoices,
      desc,
    } = body;

    if (!charName?.trim() || !speciesId || !planetId || !pathId || !classId) {
      return NextResponse.json({ error: "Dados incompletos." }, { status: 400 });
    }

    const species = SPECIES_BY_ID[speciesId];
    const planet = PLANET_BY_ID[planetId];
    const cls = CLASS_BY_ID[classId];
    if (!species || !planet || !cls) {
      return NextResponse.json({ error: "Espécie, planeta ou classe inválida." }, { status: 400 });
    }

    const base = ATTR_KEYS.reduce((acc, k) => ({ ...acc, [k]: attrBases?.[k] ?? 0 }), {} as StarWarsAttrs);
    const attrs = computeFinalAttrs(base, speciesId, humanChoice as { plus2: AttrKey[]; plus1: AttrKey[]; minus1: AttrKey[] } | undefined);

    const vitals = computeVitals(classId, speciesId, attrs.vig, attrs.sen, attrs.pre);
    const skillCount = trainedSkillCount(classId, attrs.int);

    const chosenPlanetSkill = effectivePlanetSkill(planetId, planetSkillChoice);
    if (planet.naturalAbility.skills.length > 1 && !planet.naturalAbility.skills.includes(chosenPlanetSkill ?? "")) {
      return NextResponse.json({ error: "Escolha uma perícia válida para a Habilidade Natal do planeta." }, { status: 400 });
    }

    const firstAbilities = getClassAbilities(classId).filter((a) => a.level === 1);
    let classPowers: ChosenPower[] = [];
    if (firstAbilities.length > 1) {
      const chosen = firstAbilities.find((a) => a.name === classAbilityChoice);
      if (!chosen) return NextResponse.json({ error: "Escolha uma habilidade de nível 1 válida para a classe." }, { status: 400 });
      classPowers = [{ level: 1, id: chosen.name, name: chosen.name, source: "classe", classId }];
    } else if (firstAbilities.length === 1) {
      classPowers = [{ level: 1, id: firstAbilities[0].name, name: firstAbilities[0].name, source: "classe", classId }];
    }

    const trainedFromChoices = new Set<string>((skillChoices ?? []).filter((id: string) => id !== chosenPlanetSkill));
    const skillsData: Record<string, string> = {};
    for (const id of species.initialSkills) skillsData[id] = "iniciante";
    if (chosenPlanetSkill) skillsData[chosenPlanetSkill] = "iniciante"; // Habilidade Natal do planeta também treina, como a espécie; o +5 extra é aplicado em tempo de exibição.
    for (const id of Array.from(trainedFromChoices).slice(0, skillCount)) skillsData[id] = "iniciante";

    const character = await prisma.character.create({
      data: {
        userId: ctx.userId,
        systemId: ctx.systemId,
        name: charName.trim(),
        notes: null,
        starWarsSheet: {
          create: {
            species: speciesId,
            planet: planetId,
            planetSkillChoice: chosenPlanetSkill,
            path: pathId,
            classes: { [classId]: 1 },
            level: 1,
            xp: 0,
            humanAttrChoice: toJsonFieldOrNull(humanChoice),
            agi: attrs.agi,
            int: attrs.int,
            forca: attrs.forca,
            vig: attrs.vig,
            pre: attrs.pre,
            sen: attrs.sen,
            pvMax: vitals.pvMax,
            pvClassSum: vitals.pvMax,
            pvLevelGain: 0,
            pvCurrent: vitals.pvMax,
            peMax: vitals.peMax,
            peCurrent: vitals.peMax,
            ppMax: vitals.ppMax,
            ppCurrent: vitals.ppMax,
            skills: skillsData,
            classPowers: toJsonFieldOrNull(classPowers),
            generalPowers: [],
            background: toJsonFieldOrNull(desc),
          },
        },
      },
      select: { id: true },
    });

    return NextResponse.json({ id: character.id }, { status: 201 });
  } catch (err) {
    if (err instanceof ImportError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[POST /api/starwars/characters]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
