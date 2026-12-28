"use client";

import { LANG_COOKIE, stripLang, type Lang } from "@/lib/i18n";
import { useLang } from "@/lib/i18n/client";

/**
 * Botão PT | EN. Grava a escolha no cookie e recarrega o mesmo endereço no outro
 * idioma (inglês com /en na frente). Recarregar inteiro garante que servidor e
 * cliente mudem juntos.
 */
function saveLang(next: Lang) {
  document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();

  function go(next: Lang) {
    if (next === lang) return;
    saveLang(next);
    const { path } = stripLang(window.location.pathname);
    const target = next === "en" ? (path === "/" ? "/en" : `/en${path}`) : path;
    window.location.assign(target + window.location.search + window.location.hash);
  }

  return (
    <div className={`lang-switch${className ? ` ${className}` : ""}`} role="group" aria-label={lang === "en" ? "Language" : "Idioma"}>
      {(["pt", "en"] as const).map((l) => (
        <button key={l} type="button" lang={l === "en" ? "en" : "pt-BR"} aria-pressed={lang === l} onClick={() => go(l)}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
