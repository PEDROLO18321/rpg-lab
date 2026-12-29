// Destino do link de amizade. O login é exigido antes de chegar aqui; daí a
// pessoa confirma e a amizade vale na hora, sem pedido para aceitar depois.
import { redirect } from "next/navigation";
import { Link2Off } from "lucide-react";
import { ButtonLink, Empty, Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { linkOwner, statusWith } from "@/lib/friends/service";
import { FriendLinkClient } from "@/components/friends/FriendLinkClient";

export const metadata = { title: "Convite de amizade · Ficha Forge" };

export default async function FriendLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const { token } = await params;
  const owner = await linkOwner(token);
  if (owner?.id === viewer.id) redirect("/dashboard/amigos");

  if (!owner) {
    return (
      <Page width="narrow">
        <PageHead eyebrow="Convite de amizade" title="Este link não vale mais" />
        <Empty icon={<Link2Off />} title="Link trocado" action={<ButtonLink href="/dashboard/amigos" variant="primary">Ir para meu perfil</ButtonLink>}>
          Quem mandou pode ter trocado o link de amizade. Peça o novo, ou o código de amigo.
        </Empty>
      </Page>
    );
  }
  return (
    <Page width="narrow">
      <PageHead eyebrow="Convite de amizade" title={`${owner.name} quer ser seu amigo`} />
      <FriendLinkClient token={token} me={viewer.id} owner={owner} friends={(await statusWith(viewer.id, owner.id)) === "friends"} />
    </Page>
  );
}
