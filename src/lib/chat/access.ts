// Quem lê e escreve em cada chat. A lista de conversas (lib/chat/service.ts)
// só monta canais que passam por estas regras, e a rota só abre canal da lista.
//   scene:<id>             quem abre a cena: o dono ou quem tem o link (lib/map/share.ts)
//   campaign:<id>          o mestre, quem tem ficha vinculada e quem entrou por um link da campanha
//   dm:<mestre>:<jogador>  os dois, enquanto o jogador for contato do mestre
//   friend:<a>:<b>         os dois, enquanto forem amigos (lib/friends/service.ts)
// "Contato" é quem tem ficha numa campanha do mestre ou entrou por um link dele
// (MapGuest). Desligar o link tira a pessoa do chat da campanha e do privado.
import { prisma } from "@/lib/prisma";
import type { Feature } from "@/lib/access/features";

export type Channel =
  | { kind: "scene"; id: string }
  | { kind: "campaign"; id: string }
  | { kind: "dm"; master: string; player: string };

export const channelKey = (c: Channel) =>
  c.kind === "dm" ? `dm:${c.master}:${c.player}` : `${c.kind}:${c.id}`;

/** Jogadores do mestre nesta campanha (ou na mesa livre, com null), sem ele mesmo. */
export async function contactsOf(masterId: string, campaignId: string | null): Promise<string[]> {
  const [linked, guests] = await Promise.all([
    campaignId
      ? prisma.campaignCharacter.findMany({
          where: { campaignId, campaign: { ownerId: masterId } },
          select: { character: { select: { userId: true } } },
        })
      : Promise.resolve([]),
    prisma.mapGuest.findMany({ where: { share: { ownerId: masterId, campaignId } }, select: { userId: true } }),
  ]);
  const ids = new Set([...linked.map((l) => l.character.userId), ...guests.map((g) => g.userId)]);
  ids.delete(masterId);
  return [...ids];
}

/** Faz parte da campanha sem ser o mestre: ficha vinculada ou entrou por um link dela. */
export async function inCampaign(campaignId: string, userId: string): Promise<boolean> {
  const [linked, guest] = await Promise.all([
    prisma.campaignCharacter.count({ where: { campaignId, character: { userId } } }),
    prisma.mapGuest.count({ where: { userId, share: { campaignId } } }),
  ]);
  return linked + guest > 0;
}

export interface Viewer { id: string; allowed: Feature[]; mapa: boolean }
