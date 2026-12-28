// ─── Quantos personagens cada conta pode ter ─────────────────────────────────
// Um grátis por sistema. Os espaços extras (User.extraSlots, comprados ou dados
// pela conta principal) valem só nos sistemas que a licença deixa cobrar; nos
// outros, o limite é sempre 1. A conta principal não tem limite, nem quem ela
// liberar com a chave "Sem limite" (User.permissions.semLimite).
// Quem já tinha mais personagens não perde nenhum: só não cria novos acima do
// limite. A conferência roda no servidor, em toda criação, importação e cópia.
import { prisma } from "@/lib/prisma";
import { systemFromSlug } from "@/components/dashboard/systemCopy";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";
import { getT } from "@/lib/i18n/server";
import { isMaster } from "./features";

export const FREE_PER_SYSTEM = 1;

/** Chave em User.permissions que tira o limite de uma conta. */
export const NO_LIMIT_KEY = "semLimite";

export const hasNoLimit = (u: { email: string; permissions: unknown }) =>
  isMaster(u.email) || (u.permissions as Record<string, unknown> | null)?.[NO_LIMIT_KEY] === true;

/** Onde os espaços extras valem: 5ª Edição (SRD), Fantasia Épica e Ordem. */
export const PAID_SYSTEMS: ReadonlySet<PlaySystem> = new Set<PlaySystem>(["dnd", "tormenta", "ordem"]);

export interface SystemQuota {
  used: number;
  /** null = sem limite (conta principal). */
  limit: number | null;
  canCreate: boolean;
}

export interface Quota {
  systems: Record<PlaySystem, SystemQuota>;
  /** Espaços extras da conta e quantos já estão ocupados. */
  extra: { total: number; used: number };
  unlimited: boolean;
}

/** Conta pura, sem banco: testada em tests/quota.test.ts. */
export function computeQuota(counts: Partial<Record<PlaySystem, number>>, extraSlots: number, unlimited: boolean): Quota {
  const total = Math.max(0, extraSlots);
  const used = Math.min(
    total,
    [...PAID_SYSTEMS].reduce((sum, s) => sum + Math.max(0, (counts[s] ?? 0) - FREE_PER_SYSTEM), 0),
  );
  const free = total - used;
  const systems = Object.fromEntries(
    ALL_SYSTEMS.map((s) => {
      const n = counts[s] ?? 0;
      if (unlimited) return [s, { used: n, limit: null, canCreate: true }];
      const paid = PAID_SYSTEMS.has(s);
      const limit = paid ? Math.max(n, FREE_PER_SYSTEM) + free : FREE_PER_SYSTEM;
      return [s, { used: n, limit, canCreate: n < FREE_PER_SYSTEM || (paid && free > 0) }];
    }),
  ) as Record<PlaySystem, SystemQuota>;
  return { systems, extra: { total, used }, unlimited };
}

/** Limite atual da conta, lido do banco. */
export async function getQuota(userId: string): Promise<Quota> {
  const [user, groups, systems] = await Promise.all([
    prisma.user.findUnique({ where: { id: userId }, select: { email: true, extraSlots: true, permissions: true } }),
    prisma.character.groupBy({ by: ["systemId"], where: { userId }, _count: { _all: true } }),
    prisma.system.findMany({ select: { id: true, slug: true } }),
  ]);
  const slugOf = new Map(systems.map((s) => [s.id, s.slug]));
  const counts: Partial<Record<PlaySystem, number>> = {};
  for (const g of groups) {
    const sys = systemFromSlug(slugOf.get(g.systemId) ?? "");
    if (sys) counts[sys] = (counts[sys] ?? 0) + g._count._all;
  }
  return computeQuota(counts, user?.extraSlots ?? 0, !!user && hasNoLimit(user));
}

/** Mensagem de bloqueio quando a conta não pode criar mais neste sistema; null se pode. */
export async function quotaBlock(userId: string, systemId: string): Promise<string | null> {
  const row = await prisma.system.findUnique({ where: { id: systemId }, select: { slug: true } });
  const system = row && systemFromSlug(row.slug);
  if (!system) return null;
  const quota = await getQuota(userId);
  if (quota.systems[system].canCreate) return null;
  const t = await getT();
  return PAID_SYSTEMS.has(system)
    ? t({
        pt: "Você já usou todos os espaços de personagem deste sistema. Exclua um personagem ou veja os planos para ter mais espaços.",
        en: "You've used all your character slots for this system. Delete a character or see the plans to get more slots.",
        es: "Ya usaste todos tus espacios de personaje en este sistema. Elimina un personaje o mira los planes para tener más espacios.",
        zh: "你已用完该系统的所有角色位。请删除一个角色，或查看方案以获得更多角色位。",
      })
    : t({
        pt: "Este sistema permite 1 personagem por conta. Exclua o atual para criar outro.",
        en: "This system allows 1 character per account. Delete the current one to create another.",
        es: "Este sistema permite 1 personaje por cuenta. Elimina el actual para crear otro.",
        zh: "该系统每个账户只能有 1 个角色。请删除现有角色后再创建。",
      });
}
