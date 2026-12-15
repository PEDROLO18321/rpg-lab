"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/kit";
import "./party.css";

/** Preenchido só quando quem abriu a ficha é o mestre editor, não o dono. */
interface Editor { viewerName: string; ownerName: string; campaignName: string; campaignHref: string }

const Context = createContext<{ editor: Editor | null; watch: () => void } | null>(null);
export const useSheetAccess = () => useContext(Context);

const CHECK_MS = 10_000;

/**
 * Com jogador e mestre na mesma ficha, cada tela guarda os próprios números e a
 * última gravação venceria em silêncio. Aqui a tela pergunta se o outro lado
 * mudou algo e oferece atualizar. Só roda em ficha compartilhada com editor.
 */
export function SheetAccess({ characterId, seen, shared, editor, children }: {
  characterId: string;
  /** Última mudança do outro lado quando a página abriu. */
  seen: string | null;
  shared: boolean;
  editor: Editor | null;
  children: ReactNode;
}) {
  // Fixo desde a abertura: um router.refresh() traz outro `seen` sem renovar os números da tela.
  const [baseline] = useState(seen);
  const [watching, setWatching] = useState(shared);
  const [notice, setNotice] = useState<"changed" | "revoked" | null>(null);

  useEffect(() => {
    if (!watching || notice) return;
    async function check() {
      if (document.visibilityState !== "visible") return;
      const res = await fetch(`/api/characters/${characterId}/edits`).catch(() => null);
      if (res?.status === 404) setNotice("revoked");
      else if (res?.ok && (await res.json()).at !== baseline) setNotice("changed");
    }
    const timer = setInterval(check, CHECK_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [watching, notice, characterId, baseline]);

  return (
    <Context value={{ editor, watch: () => setWatching(true) }}>
      {children}
      {notice && (
        <div role="alert" className="pt-notice no-print">
          {notice === "revoked" ? (
            <>
              <span>Seu acesso de edição a esta ficha foi encerrado.</span>
              <ButtonLink href={editor?.campaignHref ?? "/dashboard"} size="sm" variant="primary">Voltar à mesa</ButtonLink>
            </>
          ) : (
            <>
              <span>{editor ? editor.ownerName : "O mestre"} mexeu nesta ficha enquanto ela estava aberta.</span>
              <Button size="sm" variant="primary" onClick={() => window.location.reload()}>Recarregar ficha</Button>
            </>
          )}
        </div>
      )}
    </Context>
  );
}
