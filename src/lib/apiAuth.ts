// ─── Contexto autenticado das rotas de personagem ────────────────────────────
// Toda criação/importação de ficha resolve `userId` pela sessão e `systemId`
// pelo slug do sistema. O corpo da requisição nunca é fonte de identidade.
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSystemId } from "@/lib/campaign/ownership";
import { systemFromSlug } from "@/components/dashboard/systemCopy";
import { BLOCKED_MESSAGE, canUseSystemOf, getViewer } from "@/lib/access/viewer";
import { quotaBlock } from "@/lib/access/quota";

export type SystemSlug = "dnd" | "dnd5" | "tormenta20" | "ordem" | "cthulhu" | "starwars" | "cyberpunk";

export type AuthedContext =
  | { ok: true; userId: string; systemId: string }
  | { ok: false; error: string; status: number };

/** As duas edições de 5ª edição usam as mesmas rotas; `?system=dnd5` diz qual é. */
export const dndEdition = (req: Request): SystemSlug =>
  new URL(req.url).searchParams.get("system") === "dnd5" ? "dnd5" : "dnd";

/**
 * Sessão, permissão, limite de personagens e id do sistema, todos resolvidos no
 * servidor. Só as rotas que criam ficha (criação e importação) chamam isto.
 */
export async function authedSystemContext(slug: SystemSlug): Promise<AuthedContext> {
  const viewer = await getViewer();
  if (!viewer) return { ok: false, error: "Unauthorized", status: 401 };
  const system = systemFromSlug(slug);
  if (!system || !viewer.can(system)) return { ok: false, error: BLOCKED_MESSAGE, status: 403 };

  const systemId = await getSystemId(slug);
  if (!systemId) return { ok: false, error: "Sistema não encontrado.", status: 500 };

  const full = await quotaBlock(viewer.id, systemId);
  if (full) return { ok: false, error: full, status: 403 };

  return { ok: true, userId: viewer.id, systemId };
}

export type OwnedCharacter =
  | { ok: true; userId: string }
  | { ok: false; error: string; status: number };

/** Confere que o personagem existe e pertence ao usuário da sessão. */
export async function authedCharacter(characterId: string): Promise<OwnedCharacter> {
  const session = await auth();
  if (!session?.user?.id) return { ok: false, error: "Unauthorized", status: 401 };

  const character = await prisma.character.findUnique({
    where: { id: characterId },
    select: { userId: true },
  });
  if (!character) return { ok: false, error: "Not found", status: 404 };
  if (character.userId !== session.user.id) return { ok: false, error: "Forbidden", status: 403 };
  if (!(await canUseSystemOf(characterId, session.user.id))) return { ok: false, error: BLOCKED_MESSAGE, status: 403 };

  return { ok: true, userId: session.user.id };
}
