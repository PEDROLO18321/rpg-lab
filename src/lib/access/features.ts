// ─── O que cada conta pode usar ──────────────────────────────────────────────
// O banco guarda só o que foge do padrão (User.permissions). O padrão mora aqui:
// tudo liberado, menos o que está em LOCKED. A conta principal sempre tem tudo.
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";

export const TOOLS = ["mapa", "oraculo"] as const;
export type Tool = (typeof TOOLS)[number];
export type Feature = PlaySystem | Tool;

export const FEATURES: readonly Feature[] = [...ALL_SYSTEMS, ...TOOLS];

/**
 * Fechado por padrão: só aparece para quem recebeu a liberação, e some das telas
 * públicas. A Fantasia Épica ("tormenta") fica aqui até a página da OGL do livro
 * Jogo do Ano ser conferida (docs/PENDENCIAS-LICENCAS.md, seção 3).
 */
export const LOCKED: ReadonlySet<Feature> = new Set<Feature>(["dnd5", "tormenta"]);

/** O "e-mail" da conta principal. Sem "@", o cadastro nunca aceita um igual. */
export const MASTER_LOGIN = "publicus";
export const isMaster = (email: string) => email === MASTER_LOGIN;

export const isFeature = (v: unknown): v is Feature => (FEATURES as readonly unknown[]).includes(v);

export function allowedFeatures(user: { email: string; permissions: unknown }): Feature[] {
  if (isMaster(user.email)) return [...FEATURES];
  const own = (user.permissions ?? {}) as Partial<Record<Feature, unknown>>;
  return FEATURES.filter((f) => (typeof own[f] === "boolean" ? own[f] : !LOCKED.has(f)));
}
