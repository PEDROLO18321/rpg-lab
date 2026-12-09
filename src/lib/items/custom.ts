// ─── Itens personalizados e rolagens de item ─────────────────────────────────
// Vale para os seis sistemas: o jogador (ou o mestre) cria um item próprio e dá
// a ele rolagens com nome — "Dano", "Dano crítico", "Cura" — escritas na mesma
// notação da mesa de dados (2d6+3, 1d8+1d6, 4d6kh3). Os itens da campanha usam
// as mesmas rolagens. Tudo que vem do navegador passa por `clean*` antes de ir
// para o banco; o que vem do banco passa de novo antes de ir para a tela.
import { parseDice, type RollOutcome } from "@/lib/dice/expression";

export interface ItemRoll {
  id: string;
  label: string;
  expr: string;
}

export const ITEM_KINDS = [
  { id: "arma", label: "Arma" },
  { id: "protecao", label: "Proteção" },
  { id: "consumivel", label: "Consumível" },
  { id: "magico", label: "Mágico / paranormal" },
  { id: "outro", label: "Outro" },
] as const;
export type ItemKind = (typeof ITEM_KINDS)[number]["id"];

export interface CustomItem {
  id: string;
  name: string;
  kind: ItemKind;
  description: string;
  quantity: number;
  rolls: ItemRoll[];
}

export const ITEM_LIMITS = {
  items: 60,
  rolls: 6,
  name: 80,
  label: 40,
  expr: 60,
  description: 2_000,
  quantity: 9_999,
} as const;

const KIND_IDS = new Set<string>(ITEM_KINDS.map((k) => k.id));

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const idOf = (v: unknown, fallback: string) => {
  const s = typeof v === "string" ? v.replace(/[^\w-]/g, "").slice(0, 40) : "";
  return s || fallback;
};

/** Mensagem do erro da expressão, ou null se ela rola. */
export function exprError(expr: string): string | null {
  if (expr.trim().length > ITEM_LIMITS.expr) return `Até ${ITEM_LIMITS.expr} caracteres.`;
  try {
    parseDice(expr);
    return null;
  } catch (e) {
    return e instanceof Error ? e.message : "Rolagem inválida.";
  }
}

/** Rolagens válidas e dentro dos limites; as que não rolam ficam de fora. */
export function cleanRolls(raw: unknown): ItemRoll[] {
  if (!Array.isArray(raw)) return [];
  const out: ItemRoll[] = [];
  const seen = new Set<string>();
  for (const r of raw) {
    if (out.length >= ITEM_LIMITS.rolls) break;
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const expr = text(o.expr, ITEM_LIMITS.expr);
    if (!expr || exprError(expr)) continue;
    let id = idOf(o.id, `r${out.length + 1}`);
    if (seen.has(id)) id = `${id}-${out.length + 1}`;
    seen.add(id);
    out.push({ id, label: text(o.label, ITEM_LIMITS.label) || "Rolagem", expr });
  }
  return out;
}

export function cleanCustomItems(raw: unknown): CustomItem[] {
  if (!Array.isArray(raw)) return [];
  const out: CustomItem[] = [];
  const seen = new Set<string>();
  for (const it of raw) {
    if (out.length >= ITEM_LIMITS.items) break;
    if (!it || typeof it !== "object") continue;
    const o = it as Record<string, unknown>;
    const name = text(o.name, ITEM_LIMITS.name);
    if (!name) continue;
    let id = idOf(o.id, `i${out.length + 1}`);
    if (seen.has(id)) id = `${id}-${out.length + 1}`;
    seen.add(id);
    const qty = typeof o.quantity === "number" && Number.isFinite(o.quantity) ? Math.trunc(o.quantity) : 1;
    out.push({
      id,
      name,
      kind: typeof o.kind === "string" && KIND_IDS.has(o.kind) ? (o.kind as ItemKind) : "outro",
      description: text(o.description, ITEM_LIMITS.description),
      quantity: Math.min(ITEM_LIMITS.quantity, Math.max(0, qty)),
      rolls: cleanRolls(o.rolls),
    });
  }
  return out;
}

/** Id curto e único o bastante dentro de uma lista (só no cliente, em clique). */
export function newId(prefix: string): string {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** O que os históricos das fichas mostram de uma rolagem de item. */
export interface RollSummary {
  /** Valores dos dados que contaram, na ordem. */
  dice: number[];
  /** Soma dos modificadores fixos. */
  bonus: number;
  /** Faces do primeiro dado (o dado 3D usa essa forma). */
  sides: number;
  /** Quantos dados contaram. */
  count: number;
  /** "[4, 2] +3". */
  detail: string;
}

export function summarizeOutcome(o: RollOutcome): RollSummary {
  const dice = o.terms.flatMap((t) => t.dice.filter((d) => d.kept).map((d) => d.value));
  const bonus = o.terms.reduce((a, t) => (t.term.kind === "const" ? a + t.subtotal : a), 0);
  const first = o.terms.find((t) => t.term.kind === "dice")?.term;
  return {
    dice,
    bonus,
    sides: first?.kind === "dice" ? first.sides : 6,
    count: dice.length,
    detail: `[${dice.join(", ")}]${bonus ? ` ${bonus > 0 ? "+" : "−"}${Math.abs(bonus)}` : ""}`,
  };
}
