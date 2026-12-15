"use client";

import { ButtonLink, Button, Panel } from "@/components/kit";
import { BrandLink } from "@/components/ui/BrandMark";
import "./status-pages.css";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main id="conteudo" className="st">
      <BrandLink />
      <Panel tone="ring" pad="none" className="st__card">
        <span className="st__die" aria-hidden>
          <svg viewBox="0 0 24 24"><path d="M12 1.5 21.5 7v10L12 22.5 2.5 17V7z" /><path d="M12 6.5 17 15H7z" fill="none" /></svg>
          <b className="k-num">1</b>
        </span>
        <span className="k-eyebrow">Erro inesperado</span>
        <h1 className="st__title k-hl">Falha crítica</h1>
        <p className="k-lead">Algo quebrou do nosso lado, e não foi por causa de você. Tente de novo; se continuar, volte ao início.</p>
        <div className="k-row" style={{ justifyContent: "center" }}>
          <Button variant="brand" size="lg" onClick={reset}>Tentar de novo</Button>
          <ButtonLink href="/" variant="secondary" size="lg">Ir para o início</ButtonLink>
        </div>
      </Panel>
    </main>
  );
}
