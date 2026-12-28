// Idiomas do site. O português é o padrão e fica nos endereços de sempre; inglês,
// espanhol e chinês também respondem com /en, /es e /zh na frente (o proxy tira o
// prefixo e avisa a página).
export type Lang = "pt" | "en" | "es" | "zh";
export const LANGS: readonly Lang[] = ["pt", "en", "es", "zh"];

/** Como cada idioma aparece no botão de troca. */
export const LANG_LABEL: Record<Lang, string> = { pt: "PT", en: "EN", es: "ES", zh: "中文" };
// Nome trocado em 28/12/2026: o antigo "lang" era gravado pelo idioma do navegador,
// e quem caiu em inglês ficaria preso sem o botão, que agora só a conta principal vê.
export const LANG_COOKIE = "ff_lang";
export const LANG_HEADER = "x-lang";

/**
 * Um texto nos idiomas do site, escrito no próprio lugar onde aparece.
 * `es` e `zh` ainda são opcionais enquanto a tradução avança: sem eles, vale o inglês.
 */
export type Texto = { pt: string; en: string; es?: string; zh?: string };
export type Traducao<T> = { pt: T; en: T; es?: T; zh?: T };

export const isLang = (v: unknown): v is Lang => v === "pt" || v === "en" || v === "es" || v === "zh";

/** Escolhe o texto do idioma (espanhol ou chinês ausente cai no inglês). */
export const pick = <T,>(lang: Lang, v: Traducao<T>): T =>
  lang === "pt" || lang === "en" ? v[lang] : (v[lang] ?? v.en);

const INTL: Record<Lang, string> = { pt: "pt-BR", en: "en-GB", es: "es-419", zh: "zh-CN" };
/** Locale para Intl (datas e números): inglês britânico, espanhol latino-americano, chinês simplificado. */
export const intlLocale = (lang: Lang) => INTL[lang];

const HTML: Record<Lang, string> = { pt: "pt-BR", en: "en", es: "es", zh: "zh-CN" };
/** Atributo lang do <html>. */
export const htmlLang = (lang: Lang) => HTML[lang];

/** Prefixo de endereço do idioma ("" no português). */
export const langPrefix = (lang: Lang) => (lang === "pt" ? "" : `/${lang}`);

/** Tira o /en, /es ou /zh do começo do caminho ("/en/planos" → "/planos", "/zh" → "/"). */
export function stripLang(path: string): { lang: Lang | null; path: string } {
  const m = /^\/(en|es|zh)(\/.*)?$/.exec(path);
  return m ? { lang: m[1] as Lang, path: m[2] || "/" } : { lang: null, path };
}

/** Idioma preferido do navegador, pelo cabeçalho Accept-Language. */
export function fromAcceptLanguage(header: string | null): Lang {
  const first = (header ?? "").split(",")[0]?.trim().toLowerCase() ?? "";
  if (first.startsWith("en")) return "en";
  if (first.startsWith("es")) return "es";
  if (first.startsWith("zh")) return "zh";
  return "pt";
}
