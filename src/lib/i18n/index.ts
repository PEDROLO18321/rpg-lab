// Idiomas do site. O português é o padrão e fica nos endereços de sempre; o inglês
// também responde com /en na frente (o proxy tira o prefixo e avisa a página).
export type Lang = "pt" | "en";
export const LANGS: readonly Lang[] = ["pt", "en"];
export const LANG_COOKIE = "lang";
export const LANG_HEADER = "x-lang";

/** Um texto nos dois idiomas, escrito no próprio lugar onde aparece. */
export type Texto = { pt: string; en: string };

export const isLang = (v: unknown): v is Lang => v === "pt" || v === "en";

/** Escolhe o texto do idioma. */
export const pick = <T,>(lang: Lang, v: { pt: T; en: T }): T => v[lang];

/** Locale para Intl (datas e números): inglês britânico, pelo público do Reino Unido. */
export const intlLocale = (lang: Lang) => (lang === "en" ? "en-GB" : "pt-BR");

/** Atributo lang do <html>. */
export const htmlLang = (lang: Lang) => (lang === "en" ? "en" : "pt-BR");

/** Tira o /en do começo do caminho ("/en/planos" → "/planos", "/en" → "/"). */
export function stripLang(path: string): { lang: Lang | null; path: string } {
  const m = /^\/en(\/.*)?$/.exec(path);
  return m ? { lang: "en", path: m[1] || "/" } : { lang: null, path };
}

/** Idioma preferido do navegador, pelo cabeçalho Accept-Language. */
export function fromAcceptLanguage(header: string | null): Lang {
  const first = (header ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  return first.startsWith("en") ? "en" : "pt";
}
