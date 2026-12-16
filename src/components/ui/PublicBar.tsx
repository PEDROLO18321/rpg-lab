"use client";

import type { ReactNode } from "react";
import { BrandLink } from "./BrandMark";
import { useScrolled } from "./useScrolled";
import "./site.css";

export interface PublicLink { href: string; label: string }

// Barra do topo das páginas sem login: marca, atalhos de seção (só em tela larga)
// e ações. Fica transparente no topo e ganha fundo sólido ao rolar.
export function PublicBar({ links, children }: { links?: PublicLink[]; children?: ReactNode }) {
  const scrolled = useScrolled();
  return (
    <header className="pb" data-scrolled={scrolled || undefined}>
      <div className="pb__in">
        <BrandLink size={30} />
        {links && links.length > 0 && (
          <nav className="pb__links" aria-label="Seções da página">
            {links.map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
        )}
        <div className="pb__actions">{children}</div>
      </div>
    </header>
  );
}
