/** Códigos que o login devolve (src/lib/auth.ts) em texto para a tela. */
const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Email ou senha incorretos.",
  too_many_attempts: "Muitas tentativas. Espere um pouco e tente de novo.",
  invalid_code: "Código errado ou vencido. Confira o último email que enviamos.",
  email_failed: "Não conseguimos enviar o email agora. Tente de novo em alguns minutos.",
};

export const authError = (code?: string | null) => ERROR_MESSAGES[code ?? ""] ?? "Ocorreu um erro. Tente novamente.";
