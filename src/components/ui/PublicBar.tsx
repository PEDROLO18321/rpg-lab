"use client";

import type { ReactNode } from "react";
import { useT } from "@/lib/i18n/client";
import { BrandLink } from "./BrandMark";
import { LangSwitch } from "./LangSwitch";
import { useScrolled } from "./useScrolled";
import "./site.css";

export interface PublicLink { href: string; label: string }

// Barra do topo das páginas sem login: marca, atalhos de seção (só em tela larga)
// e ações (com o PT | EN, que no celular fica só no rodapé). Fica transparente no topo e ganha fundo sólido ao rolar.
export function PublicBar({ links, children }: { links?: PublicLink[]; children?: ReactNode }) {
  const scrolled = useScrolled();
  const t = useT();
  return (
    <header className="pb" data-scrolled={scrolled || undefined}>
      <div className="pb__in">
        <BrandLink size={30} />
        {links && links.length > 0 && (
          <nav className="pb__links" aria-label={t({ pt: "Seções da página", en: "Page sections", es: "Secciones de la página", zh: "页面导航" })}>
            {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
        )}
        <div className="pb__actions"><LangSwitch className="pb__lang" />{children}</div>
      </div>
    </header>
  );
}
