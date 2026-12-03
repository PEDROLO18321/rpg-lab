import { auth } from "@/lib/auth";
import { Plans } from "@/components/plans/Plans";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";

export const metadata = { title: "Planos · RPG Lab" };

export default async function PlansPage() {
  const session = await auth();
  const isAuthed = !!session?.user;

  return (
    <div style={{ minHeight: "100vh" }}>
      <PublicBar>
        <Button href={isAuthed ? "/dashboard" : "/login"} variant="secondary" size="sm">{isAuthed ? "Laboratório" : "Entrar"}</Button>
      </PublicBar>
      <main id="conteudo" style={{ maxWidth: 1160, margin: "0 auto", padding: "56px 24px 96px" }}>
        <PageHeader
          align="center"
          eyebrow="Planos"
          title="Escolha o tamanho da sua aventura"
          subtitle="Todos os recursos vêm em todos os planos. O que muda é quantos personagens e campanhas você cria."
        />
        <Plans isAuthed={isAuthed} heading="h2" />
      </main>
      <SiteFooter isAuthed={isAuthed} />
    </div>
  );
}
