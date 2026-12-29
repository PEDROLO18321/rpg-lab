// Textos de erro de amizade nos idiomas do site: a rota traduz o código que o
// serviço devolve (lib/friends/service.ts) e a tela de apelido usa os mesmos.
import type { Texto } from "@/lib/i18n";
import type { FriendError } from "./service";
import type { HandleProblem } from "./rules";
import { HANDLE_MAX, HANDLE_MIN } from "./rules";

export const FRIEND_ERROR: Record<FriendError, Texto> = {
  "code-not-found": { pt: "Nenhuma conta com esse código.", en: "No account has that code.", es: "Ninguna cuenta tiene ese código.", zh: "没有使用该代码的账户。" },
  "user-not-found": { pt: "Conta não encontrada.", en: "Account not found.", es: "Cuenta no encontrada.", zh: "找不到账户。" },
  "own-code": { pt: "Esse código é o seu.", en: "That's your own code.", es: "Ese código es el tuyo.", zh: "这是你自己的代码。" },
  "you-blocked": { pt: "Você bloqueou esta pessoa. Desbloqueie antes.", en: "You've blocked this person. Unblock them first.", es: "Bloqueaste a esta persona. Desbloquéala primero.", zh: "你已屏蔽此人，请先取消屏蔽。" },
  "cannot-request": { pt: "Não deu para mandar o pedido a esta pessoa.", en: "Couldn't send a request to this person.", es: "No se pudo enviar la solicitud a esta persona.", zh: "无法向此人发送请求。" },
  "request-gone": { pt: "Esse pedido não existe mais.", en: "That request no longer exists.", es: "Esa solicitud ya no existe.", zh: "该请求已不存在。" },
  "link-gone": { pt: "Este link de amizade não vale mais.", en: "This friend link no longer works.", es: "Este enlace de amistad ya no sirve.", zh: "此好友链接已失效。" },
  "own-link": { pt: "Este é o seu próprio link.", en: "This is your own link.", es: "Este es tu propio enlace.", zh: "这是你自己的链接。" },
};

export const HANDLE_ERROR: Record<HandleProblem | "taken", Texto> = {
  length: { pt: `Use de ${HANDLE_MIN} a ${HANDLE_MAX} caracteres.`, en: `Use ${HANDLE_MIN} to ${HANDLE_MAX} characters.`, es: `Usa de ${HANDLE_MIN} a ${HANDLE_MAX} caracteres.`, zh: `请使用 ${HANDLE_MIN} 到 ${HANDLE_MAX} 个字符。` },
  chars: { pt: "Só letras sem acento, números e _.", en: "Only letters without accents, numbers and _.", es: "Solo letras sin tilde, números y _.", zh: "仅限无重音字母、数字和 _。" },
  reserved: { pt: "Esse apelido parece da equipe do site. Escolha outro.", en: "That name looks like site staff. Pick another.", es: "Ese apodo parece del equipo del sitio. Elige otro.", zh: "这个用户名看起来像网站工作人员，请换一个。" },
  taken: { pt: "Alguém já usa esse apelido.", en: "Someone already uses that name.", es: "Alguien ya usa ese apodo.", zh: "已有人使用该用户名。" },
};

export const GENERIC = {
  unauthorized: { pt: "Entre na sua conta.", en: "Sign in to your account.", es: "Inicia sesión en tu cuenta.", zh: "请登录你的账户。" },
  invalid: { pt: "Pedido inválido.", en: "Invalid request.", es: "Solicitud no válida.", zh: "无效的请求。" },
  unknown: { pt: "Ação desconhecida.", en: "Unknown action.", es: "Acción desconocida.", zh: "未知操作。" },
  tooManyRequests: { pt: "Muitos pedidos seguidos. Tente mais tarde.", en: "Too many requests in a row. Try again later.", es: "Demasiadas solicitudes seguidas. Inténtalo más tarde.", zh: "连续请求过多，请稍后再试。" },
  tooManyReports: { pt: "Muitas denúncias seguidas. Tente mais tarde.", en: "Too many reports in a row. Try again later.", es: "Demasiadas denuncias seguidas. Inténtalo más tarde.", zh: "连续举报过多，请稍后再试。" },
  tooManyHandle: { pt: "Você trocou o apelido muitas vezes hoje. Tente amanhã.", en: "You've changed your name too often today. Try tomorrow.", es: "Cambiaste el apodo muchas veces hoy. Inténtalo mañana.", zh: "你今天更改用户名的次数过多，请明天再试。" },
  linkInvalid: { pt: "Link inválido.", en: "Invalid link.", es: "Enlace no válido.", zh: "无效的链接。" },
} satisfies Record<string, Texto>;
