"use client";

import type { ReactNode } from "react";
import { BrandLink } from "./BrandMark";
import { useScrolled } from "./useScrolled";
import "./site.css";

// Barra fixa das páginas públicas internas (guia de sistema): marca à esquerda,
// ações à direita. Substitui o botão "← Início" solto que flutuava sobre o texto.
export function PublicBar({ children }: { children?: ReactNode }) {
  const scrolled = useScrolled();
  return (
    <div className="pubbar" data-scrolled={scrolled || undefined}>
      <div className="pubbar__in">
        <BrandLink />
        <div className="pubbar__actions">{children}</div>
      </div>
    </div>
  );
}
