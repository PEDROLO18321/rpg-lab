"use client";

import { LANG_COOKIE, LANGS, LANG_LABEL, htmlLang, langPrefix, stripLang, type Lang } from "@/lib/i18n";
import { useSession } from "next-auth/react";
import { useLang } from "@/lib/i18n/client";
import { MASTER_LOGIN } from "@/lib/access/features";

/**
 * Botão PT | EN | ES | 中文. Grava a escolha no cookie e recarrega o mesmo endereço no outro
 * idioma (inglês com /en, espanhol com /es, chinês com /zh na frente). Recarregar inteiro garante que servidor e
 * cliente mudem juntos.
 * Por enquanto só a conta principal vê o botão: o painel e as fichas ainda não
 * foram traduzidos.
 */
function saveLang(next: Lang) {
  document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

export function LangSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const { data: session } = useSession();

  function go(next: Lang) {
    if (next === lang) return;
    saveLang(next);
    const { path } = stripLang(window.location.pathname);
    const prefix = langPrefix(next);
    const target = prefix ? (path === "/" ? prefix : `${prefix}${path}`) : path;
    window.location.assign(target + window.location.search + window.location.hash);
  }

  if (session?.user?.email !== MASTER_LOGIN) return null;

  return (
    <div className={`lang-switch${className ? ` ${className}` : ""}`} role="group" aria-label={lang === "en" ? "Language" : lang === "zh" ? "语言" : "Idioma"}>
      {LANGS.map((l) => (
        <button key={l} type="button" lang={htmlLang(l)} aria-pressed={lang === l} onClick={() => go(l)}>
          {LANG_LABEL[l]}
        </button>
      ))}
    </div>
  );
}
