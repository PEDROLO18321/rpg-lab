import type { CSSProperties } from "react";
import { auth } from "@/lib/auth";
import { Page, PageHead } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";

export const metadata = { title: "Planos · Ficha Forge" };

export default async function PlansPage() {
  const session = await auth();
  const isAuthed = !!session?.user;

  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      {/* Mesma borda da barra do topo (kit.css lê --k-page-max). */}
      <main id="conteudo" style={{ "--k-page-max": "var(--site-max)" } as CSSProperties}>
        <Page>
          <PageHead
            eyebrow="Planos"
            title="Quantos personagens cabem na sua vida?"
            lead="É grátis ter um personagem em cada sistema, com todos os recursos. Quem quer mais leva espaços extras."
          />
          <Plans isAuthed={isAuthed} />
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} current="/planos" />
    </>
  );
}
