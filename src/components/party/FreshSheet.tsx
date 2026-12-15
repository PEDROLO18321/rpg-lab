"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/kit";

/** Versões da ficha que esta aba já abriu. */
const opened = new Set<string>();

/**
 * O botão Voltar do navegador reabre a página guardada, com a vida de quando ela
 * foi aberta, e o próximo toque gravaria por cima do valor certo. Se a versão
 * já foi usada, busca outra antes de montar a ficha.
 */
export function FreshSheet({ version, children }: { version: string; children: ReactNode }) {
  const router = useRouter();
  const [reused] = useState(() => (opened.has(version) ? version : null));
  const waiting = reused === version;

  useEffect(() => {
    if (waiting) router.refresh();
    else opened.add(version);
  }, [waiting, version, router]);

  if (!waiting) return children;
  return (
    <main id="conteudo" style={{ minHeight: "60vh", display: "grid", placeItems: "center", padding: "var(--sp-6)" }}>
      <Skeleton h={220} w="min(560px, 100%)" />
    </main>
  );
}
