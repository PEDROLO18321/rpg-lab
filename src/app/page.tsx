import { ShieldCheck } from "lucide-react";
import { getViewer } from "@/lib/access/viewer";
import { ButtonLink } from "@/components/kit";
import { HomeBackdrop } from "@/components/backdrop/HomeBackdrop";
import { Landing } from "@/components/home/Landing";
import { MemberHome } from "@/components/home/MemberHome";
import { UserMenu } from "@/components/home/UserMenu";
import { PublicActions } from "@/components/ui/PublicActions";
import { PublicBar } from "@/components/ui/PublicBar";
import { SiteFooter } from "@/components/ui/SiteFooter";
import { getT } from "@/lib/i18n/server";

// Uma rota, duas páginas: sem login, a apresentação; com login, o início da conta.
export default async function HomePage() {
  const viewer = await getViewer();
  const t = await getT();
  const plans = t({ pt: "Planos", en: "Plans", es: "Planes", zh: "套餐" });
  const systems = t({ pt: "Sistemas", en: "Systems", es: "Sistemas", zh: "系统" });

  if (viewer) {
    return (
      <>
        <HomeBackdrop />
        <PublicBar links={[
          { href: "#sistemas", label: systems },
          { href: "#seus", label: t({ pt: "Personagens", en: "Characters", es: "Personajes", zh: "角色" }) },
          { href: "#ferramentas", label: t({ pt: "Ferramentas", en: "Tools", es: "Herramientas", zh: "工具" }) },
          { href: "/planos", label: plans },
        ]}>
          {viewer.isMaster && <ButtonLink href="/dashboard/permissoes" variant="ghost" size="sm" icon={<ShieldCheck />} aria-label={t({ pt: "Permissões", en: "Permissions", es: "Permisos", zh: "权限" })}><span className="pb__txt">{t({ pt: "Permissões", en: "Permissions", es: "Permisos", zh: "权限" })}</span></ButtonLink>}
          <ButtonLink href="/dashboard" variant="ghost" size="sm">{t({ pt: "Salão", en: "Hall", es: "Salón", zh: "大厅" })}</ButtonLink>
          <UserMenu userId={viewer.id} name={viewer.name?.trim() || viewer.email.split("@")[0]} />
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
        { href: "#recursos", label: t({ pt: "Recursos", en: "Features", es: "Funciones", zh: "功能" }) },
        { href: "#demo", label: t({ pt: "Demonstração", en: "Demo", es: "Demostración", zh: "演示" }) },
        { href: "#planos", label: plans },
      ]}>
        <PublicActions isAuthed={false} />
      </PublicBar>
      <Landing />
      <SiteFooter isAuthed={false} />
    </>
  );
}
