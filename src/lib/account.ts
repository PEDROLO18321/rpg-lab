import { createHmac } from "node:crypto";

// ─── Peças comuns da conta (senha, e-mail) ──────────────────────────────────

/** Um endereço só: vírgula ou ponto e vírgula mandariam o código para vários. */
export const EMAIL_VALIDO = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

export const SENHA_MIN = 8;
export const SENHA_MAX = 200;

/** Mensagem de erro da senha nova, ou null quando ela serve. */
export function problemaDaSenha(senha: unknown): string | null {
  if (typeof senha !== "string" || senha.length < SENHA_MIN) return `A senha deve ter no mínimo ${SENHA_MIN} caracteres.`;
  if (senha.length > SENHA_MAX) return "A senha é longa demais.";
  return null;
}

/**
 * Marca da senha guardada no login (token JWT). Muda quando a senha muda, e o
 * login antigo deixa de valer em todos os aparelhos. É um HMAC curto do hash:
 * não serve para descobrir a senha nem o hash.
 */
export const marcaDaSenha = (hash: string | null | undefined) =>
  createHmac("sha256", process.env.AUTH_SECRET ?? "").update(hash ?? "-").digest("hex").slice(0, 16);
