"use client";

import type { ReactNode } from "react";
import { BrandLink } from "./BrandMark";
import { useScrolled } from "./useScrolled";
import "./site.css";

export interface PublicLink { href: string; label: string }

// Barra flutuante das páginas sem login: uma pílula de vidro centrada, com a
// marca à esquerda, atalhos de seção no meio (só em tela larga) e ações à
// direita. Ela encolhe e ganha sombra ao rolar, para não competir com o texto.
export function PublicBar({ links, children }: { links?: PublicLink[]; children?: ReactNode }) {
  const scrolled = useScrolled();
  return (
    <header className="pb" data-scrolled={scrolled || undefined}>
      <div className="pb__pill">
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
