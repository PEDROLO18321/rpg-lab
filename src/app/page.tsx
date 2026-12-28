import { ShieldCheck } from "lucide-react";
import { getViewer } from "@/lib/access/viewer";
import { ButtonLink } from "@/components/kit";
import { HomeBackdrop } from "@/components/backdrop/HomeBackdrop";
import { Landing } from "@/components/home/Landing";
import { MemberHome } from "@/components/home/MemberHome";
import { SignOutButton } from "@/components/home/SignOutButton";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getT } from "@/lib/i18n/server";

// Uma rota, duas páginas: sem login, a apresentação; com login, o início da conta.
export default async function HomePage() {
  const viewer = await getViewer();
  const t = await getT();
  const plans = t({ pt: "Planos", en: "Plans" });
  const systems = t({ pt: "Sistemas", en: "Systems" });

  if (viewer) {
    return (
      <>
        <HomeBackdrop />
        <PublicBar links={[
          { href: "#sistemas", label: systems },
          { href: "#seus", label: t({ pt: "Personagens", en: "Characters" }) },
          { href: "#ferramentas", label: t({ pt: "Ferramentas", en: "Tools" }) },
          { href: "/planos", label: plans },
        ]}>
          {viewer.isMaster && <ButtonLink href="/dashboard/permissoes" variant="ghost" size="sm" icon={<ShieldCheck />} aria-label={t({ pt: "Permissões", en: "Permissions" })}><span className="pb__txt">{t({ pt: "Permissões", en: "Permissions" })}</span></ButtonLink>}
          <SignOutButton />
          <ButtonLink href="/dashboard" variant="secondary" size="sm">{t({ pt: "Salão", en: "Hall" })}</ButtonLink>
        </PublicBar>
        <MemberHome userId={viewer.id} firstName={(viewer.name?.trim() || viewer.email).split(/[\s@]/)[0]} allowed={viewer.allowed} />
        <SiteFooter isAuthed />
      </>
    );
  }

  return (
    <>
      <HomeBackdrop />
      <PublicBar links={[
        { href: "#sistemas", label: systems },
        { href: "#recursos", label: t({ pt: "Recursos", en: "Features" }) },
        { href: "#demo", label: t({ pt: "Demonstração", en: "Demo" }) },
        { href: "#planos", label: plans },
      ]}>
        <PublicActions isAuthed={false} />
      </PublicBar>
      <Landing />
      <SiteFooter isAuthed={false} />
    </>
  );
}
