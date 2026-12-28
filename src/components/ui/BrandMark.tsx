"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useT } from "@/lib/i18n/client";
import "./site.css";

// Marca do Ficha Forge: d20 de linha num selo escuro com borda em gradiente arcano.
// É desenhada (sem emoji nem fonte) e usa o gradiente global, não o accent do
// sistema: a marca é a mesma em qualquer lugar. O tamanho entra por variável
// CSS para a marca ficar toda em folha de estilo, sem estilo inline de visual.
export function BrandMark({ size = 34 }: { size?: number }) {
  return (
    <span aria-hidden className="brandmark" style={{ "--bm": `${size}px` } as CSSProperties}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.5 20.5 7.5v9L12 21.5 3.5 16.5v-9z" />
        <path d="M12 7.5 16.5 15h-9z" />
        <path d="M12 2.5v5M20.5 7.5 16.5 15M3.5 7.5 7.5 15M7.5 15 12 21.5 16.5 15" />
      </svg>
    </span>
  );
}

export function BrandLink({ size = 34 }: { size?: number }) {
  const t = useT();
  return (
    <Link href="/" className="brandlink" aria-label={t({ pt: "Ficha Forge, ir para o início", en: "Ficha Forge, go to the home page", es: "Ficha Forge, ir al inicio", zh: "Ficha Forge，返回首页" })}>
      <BrandMark size={size} />
      <span className="brandlink__word">Ficha<b>Forge</b></span>
    </Link>
  );
}
