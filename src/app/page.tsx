import { ShieldCheck } from "lucide-react";
import { getViewer } from "@/lib/access/viewer";
import { ButtonLink } from "@/components/kit";
import { HomeSky, SkyBackdrop } from "@/components/backdrop/SkyBackdrop";
import { Landing } from "@/components/home/Landing";
import { MemberHome } from "@/components/home/MemberHome";
import { SignOutButton } from "@/components/home/SignOutButton";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";

const VISITOR_LINKS = [
  { href: "#sistemas", label: "Sistemas" },
  { href: "#recursos", label: "Recursos" },
  { href: "#demo", label: "Demonstração" },
  { href: "#planos", label: "Planos" },
];

const MEMBER_LINKS = [
  { href: "#sistemas", label: "Sistemas" },
  { href: "#seus", label: "Personagens e mesas" },
  { href: "#ferramentas", label: "Ferramentas" },
  { href: "/planos", label: "Planos" },
];

// Uma rota, duas páginas: sem login, a apresentação; com login, o início da conta.
export default async function HomePage() {
  const viewer = await getViewer();

  if (viewer) {
    return (
      <>
        <HomeSky />
        <PublicBar links={MEMBER_LINKS}>
          {viewer.isMaster && <ButtonLink href="/dashboard/permissoes" variant="ghost" size="sm" icon={<ShieldCheck />}>Permissões</ButtonLink>}
          <SignOutButton />
          <ButtonLink href="/dashboard" variant="secondary" size="sm">Salão</ButtonLink>
        </PublicBar>
        <MemberHome userId={viewer.id} firstName={(viewer.name?.trim() || viewer.email).split(/[\s@]/)[0]} allowed={viewer.allowed} />
        <SiteFooter isAuthed />
      </>
    );
  }

  return (
    <>
      <SkyBackdrop system="all" />
      <PublicBar links={VISITOR_LINKS}>
        <ButtonLink href="/login" variant="ghost" size="sm">Entrar</ButtonLink>
        <ButtonLink href="/register" variant="primary" size="sm">Criar conta</ButtonLink>
      </PublicBar>
      <Landing />
      <SiteFooter isAuthed={false} />
    </>
  );
}
