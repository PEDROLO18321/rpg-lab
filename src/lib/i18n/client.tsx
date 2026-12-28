"use client";

import { createContext, useContext, useMemo } from "react";
import { pick, type Lang, type Traducao } from "./index";

const LangContext = createContext<Lang>("pt");

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** `const t = useT(); t({ pt: "Entrar", en: "Sign in", es: "Iniciar sesión" })` em componentes de cliente. */
export function useT() {
  const lang = useLang();
  return useMemo(() => Object.assign(<T,>(v: Traducao<T>) => pick(lang, v), { lang }), [lang]);
}
