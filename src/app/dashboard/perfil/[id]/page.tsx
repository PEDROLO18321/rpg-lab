// Perfil de outra conta, visível a quem está logado: nome, desde quando usa o
// site e os botões de amizade. O próprio perfil é a página Amigos.
import { notFound, redirect } from "next/navigation";
import { Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { profile } from "@/lib/friends/service";
import { ProfileClient } from "@/components/friends/ProfileClient";

export const metadata = { title: "Perfil · Ficha Forge" };

export default async function ProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const { id } = await params;
  if (id === viewer.id) redirect("/dashboard/amigos");
  const p = await profile(viewer.id, id);
  if (!p) notFound();
  const since = new Date(p.since).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return (
    <Page width="narrow">
      <PageHead eyebrow="Perfil" title={p.name} lead={`No Ficha Forge desde ${since}.`} />
      <ProfileClient id={p.id} me={viewer.id} name={p.name} status={p.status} />
    </Page>
  );
}
