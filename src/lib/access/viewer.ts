// Quem está usando e o que pode, lido do banco a cada pedido: tirar uma permissão
// vale na hora, sem esperar o login expirar.
import { cache } from "react";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { systemFromSlug } from "@/components/dashboard/systemCopy";
import { ensureHandle } from "@/lib/friends/service";
import { allowedFeatures, isMaster, type Feature } from "./features";

const ACCESS = { email: true, permissions: true } as const;

/** null sem login ou quando a conta da sessão não existe mais. */
export const getViewer = cache(async () => {
  const id = (await auth())?.user?.id;
  const user = id ? await prisma.user.findUnique({ where: { id }, select: { id: true, name: true, handle: true, ...ACCESS } }) : null;
  if (!user) return null;
  const allowed = allowedFeatures(user);
  // Conta sem apelido (criada antes dele existir) ganha um no primeiro acesso.
  const handle = user.handle ?? (await ensureHandle(user));
  return {
    id: user.id, name: user.name, handle, email: user.email,
    isMaster: isMaster(user.email),
    allowed,
    can: (f: Feature) => allowed.includes(f),
  };
});

/** Para páginas: sem login vai ao login; sem permissão, a página não existe. */
export async function requireFeature(feature: Feature) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.can(feature)) notFound();
  return viewer;
}

/** O usuário pode usar o sistema desta ficha? Vale para o dono e para o mestre. */
export async function canUseSystemOf(characterId: string, userId: string): Promise<boolean> {
  const [character, user] = await Promise.all([
    prisma.character.findUnique({ where: { id: characterId }, select: { system: { select: { slug: true } } } }),
    prisma.user.findUnique({ where: { id: userId }, select: ACCESS }),
  ]);
  const system = character && systemFromSlug(character.system.slug);
  return !!system && !!user && allowedFeatures(user).includes(system);
}

export const BLOCKED_MESSAGE = "Esta área não está liberada para a sua conta.";
