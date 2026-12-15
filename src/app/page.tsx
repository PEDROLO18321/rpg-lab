import { auth } from "@/lib/auth";
import { ButtonLink } from "@/components/kit";
import { Landing } from "@/components/home/Landing";
import { SignOutButton } from "@/components/home/SignOutButton";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";

const LINKS = [
  { href: "#o-que-e", label: "O que é" },
  { href: "#sistemas", label: "Sistemas" },
  { href: "#como", label: "Como funciona" },
  { href: "#demo", label: "Demonstração" },
  { href: "#planos", label: "Planos" },
];

export default async function HomePage() {
  const session = await auth();
  const isAuthed = !!session?.user;
  const name = session?.user?.name?.trim();
  const firstName = name ? name.split(/\s+/)[0] : null;

  return (
    <>
      <PublicBar links={LINKS}>
        {isAuthed ? (
          <>
            <SignOutButton />
            <ButtonLink href="/dashboard" variant="primary" size="sm">Abrir o Salão</ButtonLink>
          </>
        ) : (
          <>
            <ButtonLink href="/login" variant="ghost" size="sm">Entrar</ButtonLink>
            <ButtonLink href="/register" variant="brand" size="sm">Criar conta</ButtonLink>
          </>
        )}
      </PublicBar>
      <Landing isAuthed={isAuthed} firstName={firstName} />
      <SiteFooter isAuthed={isAuthed} />
    </>
  );
}
