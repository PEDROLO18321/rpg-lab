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
  // Entrar com o Google (o Auth.js volta para /login?error=...).
  AccessDenied: {
    pt: "O Google não liberou a entrada. Use uma conta Google com e-mail confirmado ou entre com e-mail e senha.",
    en: "Google didn't allow the sign-in. Use a Google account with a verified email, or sign in with email and password.",
    es: "Google no permitió el inicio de sesión. Usa una cuenta de Google con correo confirmado o inicia sesión con correo y contraseña.", zh: "Google 未允许登录。请使用已验证邮箱的 Google 账户，或使用邮箱和密码登录。",
  },
  OAuthAccountNotLinked: {
    pt: "Esse e-mail já está ligado a outra forma de entrar. Use e-mail e senha.",
    en: "This email is already linked to another sign-in method. Use your email and password.",
    es: "Este correo ya está vinculado a otra forma de iniciar sesión. Usa tu correo y contraseña.", zh: "此邮箱已关联其他登录方式，请使用邮箱和密码登录。",
  },
  Configuration: {
    pt: "A entrada com o Google está indisponível agora. Use e-mail e senha.",
    en: "Google sign-in is unavailable right now. Use your email and password.",
    es: "El inicio de sesión con Google no está disponible ahora. Usa tu correo y contraseña.", zh: "Google 登录暂时不可用，请使用邮箱和密码登录。",
  },
};

const FALLBACK: Texto = {
  pt: "Algo deu errado do nosso lado. Tente de novo em instantes.",
  en: "Something went wrong on our side. Please try again shortly.",
  es: "Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento.", zh: "我们这边出了点问题，请稍后再试。",
};

export const authError = (lang: Lang, code?: string | null) => pick(lang, ERROR_MESSAGES[code ?? ""] ?? FALLBACK);
