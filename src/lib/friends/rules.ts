// Regras de amizade sem banco: servem ao servidor e à tela.
/** Sem 0/O, 1/I/L: o código é ditado e digitado. */
export const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const showCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");

export const friendChannel = (a: string, b: string) => (a < b ? `friend:${a}:${b}` : `friend:${b}:${a}`);


// ─── Apelido ─────────────────────────────────────────────────────────────────
// Único no site todo, guardado minúsculo e sem o @. Diferencia dois "Pedro".
export const HANDLE_MIN = 3;
export const HANDLE_MAX = 20;
const HANDLE_RE = /^[a-z0-9_]+$/;
/** Palavras que fariam alguém se passar pelo site ou pela equipe, em qualquer parte do apelido. */
const RESERVED = ["publicus", "fichaforge", "ficha_forge", "admin", "moderador", "moderator", "suporte", "support", "staff", "oficial", "official"];

export type HandleProblem = "length" | "chars" | "reserved";

export const normalizeHandle = (raw: string) => raw.trim().replace(/^@+/, "").toLowerCase();

/** O que há de errado no apelido já normalizado, ou null se ele serve. */
export function handleProblem(handle: string): HandleProblem | null {
  if (handle.length < HANDLE_MIN || handle.length > HANDLE_MAX) return "length";
  if (!HANDLE_RE.test(handle)) return "chars";
  if (RESERVED.some((w) => handle.includes(w))) return "reserved";
  return null;
}

/**
 * Sugestão a partir do nome: sem acento, minúsculo, "_" no lugar do resto. Sem
 * nome, "jogador" (nunca o e-mail, que ficaria à vista no apelido).
 */
export function suggestHandle(name: string | null): string {
  const from = (name?.trim() ?? "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "")
    .slice(0, HANDLE_MAX - 5).replace(/_+$/, "");
  return from.length >= HANDLE_MIN && !handleProblem(from) ? from : "jogador";
}

// ─── Online ──────────────────────────────────────────────────────────────────
// O chat consulta o servidor a cada 12 s mesmo fechado e para com a aba
// escondida; sem consulta por 2 minutos, a pessoa saiu.
export const ONLINE_MS = 2 * 60_000;
export const isOnline = (lastSeen: Date | string | null | undefined, now = Date.now()) =>
  !!lastSeen && now - new Date(lastSeen).getTime() < ONLINE_MS;

// ─── Denúncia ────────────────────────────────────────────────────────────────
export const REPORT_REASONS = ["ofensa", "assedio", "spam", "outro"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
export const isReportReason = (v: unknown): v is ReportReason => REPORT_REASONS.includes(v as ReportReason);
export const NOTE_MAX = 500;
/** Comentário opcional da denúncia: até NOTE_MAX caracteres, sem espaços sobrando. */
export const cleanNote = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, NOTE_MAX) : "");
