import { cookies, headers } from "next/headers";
import { LANG_COOKIE, LANG_HEADER, isLang, pick, type Lang, type Traducao } from "./index";

/**
 * Idioma da requisição atual. Nas páginas, o proxy decide e manda no cabeçalho
 * x-lang; nas rotas de API (fora do proxy), vale o cookie que o proxy gravou.
 */
export async function getLang(): Promise<Lang> {
  const fromHeader = (await headers()).get(LANG_HEADER);
  if (isLang(fromHeader)) return fromHeader;
  const saved = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(saved) ? saved : "pt";
}

/** `const t = await getT(); t({ pt: "Entrar", en: "Sign in", es: "Iniciar sesión" })` no servidor. */
export async function getT() {
  const lang = await getLang();
  return Object.assign(<T,>(v: Traducao<T>) => pick(lang, v), { lang });
}
