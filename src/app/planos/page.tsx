import { auth } from "@/lib/auth";
import { ButtonLink, Page, PageHead } from "@/components/kit";
import { Plans } from "@/components/plans/Plans";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";

export const metadata = { title: "Planos · RPG Lab" };

export default async function PlansPage() {
  const session = await auth();
  const isAuthed = !!session?.user;

  return (
    <>
      <PublicBar>
        <ButtonLink href={isAuthed ? "/dashboard" : "/login"} variant="secondary" size="sm">{isAuthed ? "Abrir o Salão" : "Entrar"}</ButtonLink>
      </PublicBar>
      <main id="conteudo">
        <Page>
          <PageHead
            eyebrow="Planos"
            title="Quantos personagens cabem na sua vida?"
            lead="É grátis ter um personagem em cada sistema, com todos os recursos. Quem quer mais leva espaços extras."
          />
          <Plans isAuthed={isAuthed} />
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} />
    </>
  );
}
