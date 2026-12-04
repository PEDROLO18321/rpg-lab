import { randomUUID } from "node:crypto";
import type { ReactNode } from "react";
import { prisma } from "@/lib/prisma";
import { CAMPAIGN_PATH } from "@/lib/party/paths";
import { FreshSheet } from "./FreshSheet";
import { SheetAccess } from "./SheetAccess";

/** Moldura das seis fichas: diz se quem abriu é o jogador ou o mestre editor. */
export async function SheetFrame({ characterId, system, viewer, children }: {
  characterId: string;
  system: string;
  viewer: { id?: string; name?: string | null; email?: string | null };
  children: ReactNode;
}) {
  const character = await prisma.character.findUniqueOrThrow({
    where: { id: characterId },
    select: {
      userId: true, playerEditedAt: true, masterEditedAt: true,
      user: { select: { name: true } },
      campaignCharacters: { where: { canEdit: true }, select: { campaign: { select: { id: true, name: true, ownerId: true } } } },
    },
  });
  const isOwner = character.userId === viewer.id;
  const campaign = character.campaignCharacters.find((l) => l.campaign.ownerId === viewer.id)?.campaign;
  const seen = isOwner ? character.masterEditedAt : character.playerEditedAt;

  return (
    <FreshSheet version={randomUUID()}>
      <SheetAccess
        characterId={characterId}
        seen={seen?.toISOString() ?? null}
        shared={character.campaignCharacters.length > 0}
        editor={isOwner || !campaign ? null : {
          viewerName: viewer.name ?? viewer.email ?? "Mestre",
          ownerName: character.user.name ?? "Jogador",
          campaignName: campaign.name,
          campaignHref: `${CAMPAIGN_PATH[system]}/${campaign.id}`,
        }}
      >
        {children}
      </SheetAccess>
    </FreshSheet>
  );
}
