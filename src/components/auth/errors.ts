import { pick, type Lang, type Texto } from "@/lib/i18n";

/** Códigos que o login devolve (src/lib/auth.ts) em texto para a tela. */
const ERROR_MESSAGES: Record<string, Texto> = {
  invalid_credentials: {
    pt: "Não achamos essa combinação de e-mail e senha. Confira os dois e tente de novo.",
    en: "We couldn't find that email and password combination. Check both and try again.",
    es: "No encontramos esa combinación de correo electrónico y contraseña. Revisa ambos e inténtalo de nuevo.", zh: "邮箱或密码不正确，请检查后重试。",
  },
  too_many_attempts: {
    pt: "Você tentou vezes demais. Espere alguns minutos antes de tentar outra vez.",
    en: "Too many attempts. Please wait a few minutes before trying again.",
    es: "Lo intentaste demasiadas veces. Espera unos minutos antes de volver a intentarlo.", zh: "尝试次数过多，请等几分钟后再试。",
  },
  invalid_code: {
    pt: "Esse código não confere ou já venceu. Use o do e-mail mais recente ou peça um novo.",
    en: "That code is wrong or has expired. Use the one from the latest email or request a new one.",
    es: "Ese código no es correcto o ya venció. Usa el del correo más reciente o pide uno nuevo.", zh: "验证码错误或已过期。请使用最新邮件中的验证码，或重新获取。",
  },
  email_failed: {
    pt: "Não conseguimos enviar o e-mail agora. Tente de novo em alguns minutos.",
    en: "We couldn't send the email just now. Please try again in a few minutes.",
    es: "No pudimos enviar el correo ahora. Inténtalo de nuevo en unos minutos.", zh: "暂时无法发送邮件，请几分钟后再试。",
  },
};

const FALLBACK: Texto = {
  pt: "Algo deu errado do nosso lado. Tente de novo em instantes.",
  en: "Something went wrong on our side. Please try again shortly.",
  es: "Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento.", zh: "我们这边出了点问题，请稍后再试。",
};

export const authError = (lang: Lang, code?: string | null) => pick(lang, ERROR_MESSAGES[code ?? ""] ?? FALLBACK);
