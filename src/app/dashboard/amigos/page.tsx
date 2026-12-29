// Meu perfil: o código e o link de amizade, os pedidos e a lista de amigos.
import { redirect } from "next/navigation";
import { Settings } from "lucide-react";
import { ButtonLink, Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { FriendsClient } from "@/components/friends/FriendsClient";

export const metadata = { title: "Meu perfil · Ficha Forge" };

export default async function FriendsPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  return (
    <Page>
      <PageHead
        eyebrow="Meu perfil"
        title={viewer.name ?? "Meu perfil"}
        lead="Amigos conversam pelo chat e trocam fichas e convites de mesa. Mande seu código ou seu link para quem você quer adicionar."
        actions={<ButtonLink href="/dashboard/conta" variant="ghost" size="sm" icon={<Settings />}>Minha conta</ButtonLink>}
      />
      <FriendsClient me={viewer.id} />
    </Page>
  );
}
