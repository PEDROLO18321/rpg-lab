import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { openableBy } from "@/lib/party/access";
import type { PlaySystem } from "@/components/play/theme";
import { SheetFrame } from "@/components/party/SheetFrame";
import { SheetClient } from "./SheetClient";

type Edition = Extract<PlaySystem, "dnd" | "dnd5">;

async function fetchCharacter(id: string, userId: string, edition: Edition) {
  return prisma.character.findFirst({
    where: { id, system: { slug: edition }, ...openableBy(userId) },
    select: {
      id: true,
      name: true,
      notes: true,
      portraitUrl: true,
      customItems: true,
      dndSheet: {
        select: {
          id: true,
          race: true,
          background: true,
          alignment: true,
          level: true,
          xp: true,
          str: true, dex: true, con: true, int: true, wis: true, cha: true,
          hpMax: true, hpCurrent: true, hpTemp: true,
          hitDice: true, hitDiceUsed: true,
          deathSavesSuccess: true, deathSavesFailure: true,
          armorClass: true, initiative: true, speed: true,
          inspiration: true,
          cp: true, sp: true, ep: true, gp: true, pp: true,
          conditions: true,
          spellSlotsUsed: true,
          spellAbility: true,
          classes:   { select: { id: true, className: true, subclass: true, level: true } },
          skills:    { select: { id: true, skillName: true, proficient: true, expertise: true } },
          spells:    { select: { id: true, spellName: true, level: true, school: true, prepared: true, castingTime: true, range: true, duration: true, description: true } },
          equipment: { select: { id: true, itemName: true, quantity: true, equipped: true, weight: true, description: true } },
          features:  { select: { id: true, name: true, source: true, description: true } },
        },
      },
    },
  });
}

/** Página da ficha, comum às duas edições. */
export async function DndSheetPage({ params, edition }: { params: Promise<{ id: string }>; edition: Edition }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const character = await fetchCharacter(id, session.user.id, edition);
  if (!character || !character.dndSheet) notFound();

  return (
    <SheetFrame characterId={id} system={edition} viewer={session.user}>
      <SheetClient
        characterId={character.id}
        characterName={character.name}
        sheet={character.dndSheet}
        notes={character.notes}
        portraitUrl={character.portraitUrl}
        customItems={character.customItems}
        userName={session.user.name ?? session.user.email ?? "Usuário"}
      />
    </SheetFrame>
  );
}
