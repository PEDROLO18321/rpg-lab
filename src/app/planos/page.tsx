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
            title="Quantas mesas cabem na sua vida?"
            lead="Todos os recursos estão em todos os planos. A diferença é quantos personagens e campanhas você mantém na conta."
          />
          <Plans isAuthed={isAuthed} />
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} />
    </>
  );
}
