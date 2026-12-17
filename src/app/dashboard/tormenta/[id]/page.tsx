import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { openableBy } from "@/lib/party/access";
import { SheetFrame } from "@/components/party/SheetFrame";
import { SheetClient } from "./SheetClient";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { GOD_BY_ID } from "@/lib/tormenta/gods";
import { findSpell, legacySpellName } from "@/lib/tormenta/sheetRules";
import { resolveKeyAttribute } from "@/lib/tormenta/creation";
import { parseJsonField } from "@/lib/characterTransfer";
import { classTraitsOf, raceTraitsOf } from "../_ficha/traits";

export default async function TormentaSheetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;

  const character = await prisma.character.findFirst({
    where: { id, ...openableBy(session.user.id) },
    omit: { shareToken: true }, // vai inteiro para o navegador, e o mestre editor não pode ver o link
    include: { tormentaSheet: true, user: { select: { name: true } } },
  });

  if (!character || !character.tormentaSheet) notFound();

  // Raça, classe, origem, divindade e magias são resolvidas aqui, no servidor.
  // A tela só precisa do nome de cada uma, e importá-las no cliente levava
  // ~86 KB de catálogo para o navegador para exibir meia dúzia de strings.
  // Esses valores só mudam ao subir de nível, que recarrega a página.
  const sheet = character.tormentaSheet;
  const cls = sheet.className ? CLASS_BY_ID[sheet.className] : null;
  const spellIds = parseJsonField<string[]>(sheet.spellsKnown, []);

  const criacao = parseJsonField<{ criacao?: { raceSize?: string; raceTraitPicks?: Record<string, string[]>; originPowerChoices?: string[] } }>(sheet.background, {}).criacao ?? {};
  const race = sheet.race ? RACE_BY_ID[sheet.race] : undefined;
  const variant = race?.variants?.find((v) => v.id === sheet.raceVariant);

  const labels = {
    race: race ? (variant ? `${race.name} (${variant.name})` : race.name) : null,
    className: cls?.name ?? null,
    origin: sheet.origin ? ORIGIN_BY_ID[sheet.origin]?.name ?? null : null,
    god: sheet.godId ? GOD_BY_ID[sheet.godId]?.name ?? null : null,
    size: criacao.raceSize ?? variant?.size ?? race?.size ?? null,
    proficiencies: cls?.proficiencies ?? [],
    raceTraits: raceTraitsOf(sheet.race, sheet.raceVariant, criacao.raceTraitPicks),
    classTraits: classTraitsOf(sheet.className, sheet.path, sheet.level),
    originPowers: criacao.originPowerChoices ?? [],
    keyAttr: cls?.spellcasting ? resolveKeyAttribute(cls.id, sheet.path) : null,
    // Fichas antigas guardam "arcana-<slug>"; o que não for encontrado no
    // catálogo atual ainda aparece pelo nome salvo, sem escola/círculo.
    spells: spellIds.map((id) => {
      const sp = findSpell(id);
      return sp
        ? { id: sp.id, name: sp.name, school: sp.school, circle: sp.circle, description: sp.description }
        : { id, name: legacySpellName(id), school: "", circle: 0, description: "Magia de uma versão anterior das regras — confira no livro." };
    }),
  };

  return (
    <SheetFrame characterId={id} system="tormenta" viewer={session.user}>
      <SheetClient character={character as never} labels={labels} />
    </SheetFrame>
  );
}
