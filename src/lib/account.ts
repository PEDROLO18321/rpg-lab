import { createHmac } from "node:crypto";
import { pick, type Lang } from "@/lib/i18n";

// ─── Peças comuns da conta (senha, e-mail) ──────────────────────────────────

/** Um endereço só: vírgula ou ponto e vírgula mandariam o código para vários. */
export const EMAIL_VALIDO = /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/;

export const SENHA_MIN = 8;
export const SENHA_MAX = 200;

/** Mensagem de erro da senha nova, ou null quando ela serve. */
export function problemaDaSenha(senha: unknown, lang: Lang = "pt"): string | null {
  if (typeof senha !== "string" || senha.length < SENHA_MIN) {
    return pick(lang, { pt: `A senha deve ter no mínimo ${SENHA_MIN} caracteres.`, en: `Your password must be at least ${SENHA_MIN} characters.`, es: `La contraseña debe tener al menos ${SENHA_MIN} caracteres.`, zh: `密码至少需要 ${SENHA_MIN} 个字符。` });
  }
  if (senha.length > SENHA_MAX) return pick(lang, { pt: "A senha é longa demais.", en: "That password is too long.", es: "La contraseña es demasiado larga.", zh: "密码过长。" });
  return null;
}

/**
 * Marca da senha guardada no login (token JWT). Muda quando a senha muda, e o
 * login antigo deixa de valer em todos os aparelhos. É um HMAC curto do hash:
 * não serve para descobrir a senha nem o hash.
 */
export const marcaDaSenha = (hash: string | null | undefined) =>
  createHmac("sha256", process.env.AUTH_SECRET ?? "").update(hash ?? "-").digest("hex").slice(0, 16);
