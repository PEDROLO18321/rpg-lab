// Regras de amizade sem banco: servem ao servidor e à tela.
/** Sem 0/O, 1/I/L: o código é ditado e digitado. */
export const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const showCode = (code: string) => `${code.slice(0, 4)}-${code.slice(4)}`;
export const normalizeCode = (raw: string) => raw.toUpperCase().replace(/[^A-Z0-9]/g, "");

export const friendChannel = (a: string, b: string) => (a < b ? `friend:${a}:${b}` : `friend:${b}:${a}`);

