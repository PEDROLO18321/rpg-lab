import type { CSSProperties } from "react";
import { auth } from "@/lib/auth";
import { Page, PageHead } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getT } from "@/lib/i18n/server";

export async function generateMetadata() {
  const t = await getT();
  return { title: t({ pt: "Planos · Ficha Forge", en: "Plans · Ficha Forge" }) };
}

export default async function PlansPage() {
  const session = await auth();
  const isAuthed = !!session?.user;
  const t = await getT();

  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      {/* Mesma borda da barra do topo (kit.css lê --k-page-max). */}
      <main id="conteudo" style={{ "--k-page-max": "var(--site-max)" } as CSSProperties}>
        <Page>
          <PageHead
            eyebrow={t({ pt: "Planos", en: "Plans" })}
            title={t({ pt: "Quantos personagens cabem na sua vida?", en: "How many characters can your life hold?" })}
            lead={t({ pt: "É grátis ter um personagem em cada sistema, com todos os recursos. Quem quer mais leva espaços extras.", en: "One character in every system is free, with every feature. Want more? Get extra slots." })}
          />
          <Plans isAuthed={isAuthed} />
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} current="/planos" />
    </>
  );
}
