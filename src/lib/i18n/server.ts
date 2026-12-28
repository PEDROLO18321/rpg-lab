import { cookies, headers } from "next/headers";
import { LANG_COOKIE, LANG_HEADER, pick, type Lang } from "./index";

/**
 * Idioma da requisição atual. Nas páginas, o proxy decide e manda no cabeçalho
 * x-lang; nas rotas de API (fora do proxy), vale o cookie que o proxy gravou.
 */
export async function getLang(): Promise<Lang> {
  const fromHeader = (await headers()).get(LANG_HEADER);
  if (fromHeader === "en" || fromHeader === "pt") return fromHeader;
  return (await cookies()).get(LANG_COOKIE)?.value === "en" ? "en" : "pt";
}

/** `const t = await getT(); t({ pt: "Entrar", en: "Sign in" })` em componentes de servidor e rotas. */
export async function getT() {
  const lang = await getLang();
  return Object.assign(<T,>(v: { pt: T; en: T }) => pick(lang, v), { lang });
}
