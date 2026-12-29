// Perfil de outra conta, visível a quem está logado: nome, apelido, desde
// quando usa o site, amigos em comum e os botões de amizade. Amigos veem
// também o online e a lista de amigos. O próprio perfil mostra como os outros o
// veem. Quem bloqueou esta conta some (404).
import { notFound, redirect } from "next/navigation";
import { Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { getT } from "@/lib/i18n/server";
import { intlLocale } from "@/lib/i18n";
import { profile } from "@/lib/friends/service";
import { ProfileClient } from "@/components/friends/ProfileClient";

export async function generateMetadata() {
  const t = await getT();
  return { title: t({ pt: "Perfil · Ficha Forge", en: "Profile · Ficha Forge", es: "Perfil · Ficha Forge", zh: "资料 · Ficha Forge" }) };
}

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const t = await getT();
  const { id } = await params;
  const p = await profile(viewer.id, id);
  if (!p) notFound();
  const since = new Date(p.since).toLocaleDateString(intlLocale(t.lang), { month: "long", year: "numeric" });
  return (
    <Page width="narrow">
      <PageHead
        eyebrow={t({ pt: "Perfil", en: "Profile", es: "Perfil", zh: "资料" })}
        title={p.name}
        lead={t({ pt: `No Ficha Forge desde ${since}.`, en: `On Ficha Forge since ${since}.`, es: `En Ficha Forge desde ${since}.`, zh: `自 ${since} 起使用 Ficha Forge。` })}
      />
      <ProfileClient me={viewer.id} profile={p} />
    </Page>
  );
}
