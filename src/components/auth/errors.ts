import { pick, type Lang, type Texto } from "@/lib/i18n";

/** Códigos que o login devolve (src/lib/auth.ts) em texto para a tela. */
const ERROR_MESSAGES: Record<string, Texto> = {
  invalid_credentials: {
    pt: "Não achamos essa combinação de e-mail e senha. Confira os dois e tente de novo.",
    en: "We couldn't find that email and password combination. Check both and try again.",
  },
  too_many_attempts: {
    pt: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.",
    en: "Too many attempts. Please wait a few minutes before trying again.",
  },
  invalid_code: {
    pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.",
    en: "That code is wrong or has expired. Use the one from the latest email or request a new one.",
  },
  email_failed: {
    pt: "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos.",
    en: "We couldn't send the email just now. Please try again in a few minutes.",
  },
  // Entrar com o Google (o Auth.js volta para /login?error=...).
  AccessDenied: {
    pt: "O Google não liberou a entrada. Use uma conta Google com e-mail confirmado ou entre com e-mail e senha.",
    en: "Google didn't allow the sign-in. Use a Google account with a verified email, or sign in with email and password.",
  },
  OAuthAccountNotLinked: {
    pt: "Esse e-mail já está ligado a outra forma de entrar. Use e-mail e senha.",
    en: "This email is already linked to another sign-in method. Use your email and password.",
  },
  Configuration: {
    pt: "A entrada com o Google está indisponível agora. Use e-mail e senha.",
    en: "Google sign-in is unavailable right now. Use your email and password.",
  },
};

const FALLBACK: Texto = {
  pt: "Algo deu errado do nosso lado. Tente de novo em instantes.",
  en: "Something went wrong on our side. Please try again shortly.",
};

export const authError = (lang: Lang, code?: string | null) => pick(lang, ERROR_MESSAGES[code ?? ""] ?? FALLBACK);
