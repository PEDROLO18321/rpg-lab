/** Códigos que o login devolve (src/lib/auth.ts) em texto para a tela. */
const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Não achamos essa combinação de e-mail e senha. Confira os dois e tente de novo.",
  too_many_attempts: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.",
  invalid_code: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.",
  email_failed: "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos.",
};

export const authError = (code?: string | null) => ERROR_MESSAGES[code ?? ""] ?? "Algo deu errado do nosso lado. Tente de novo em instantes.";
