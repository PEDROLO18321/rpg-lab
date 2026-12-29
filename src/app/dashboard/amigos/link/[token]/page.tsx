// Destino do link de amizade. O login é exigido antes de chegar aqui; daí a
// pessoa confirma e a amizade vale na hora, sem pedido para aceitar depois.
import { redirect } from "next/navigation";
import { Link2Off } from "lucide-react";
import { ButtonLink, Empty, Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { getT } from "@/lib/i18n/server";
import { linkOwner, statusWith } from "@/lib/friends/service";
import { FriendLinkClient } from "@/components/friends/FriendLinkClient";

export async function generateMetadata() {
  const t = await getT();
  return { title: t({ pt: "Convite de amizade · Ficha Forge", en: "Friend invite · Ficha Forge", es: "Invitación de amistad · Ficha Forge", zh: "好友邀请 · Ficha Forge" }) };
}

export default async function FriendLinkPage({ params }: { params: Promise<{ token: string }> }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const t = await getT();
  const { token } = await params;
  const owner = await linkOwner(token);
  if (owner?.id === viewer.id) redirect("/dashboard/amigos");
  const eyebrow = t({ pt: "Convite de amizade", en: "Friend invite", es: "Invitación de amistad", zh: "好友邀请" });

  if (!owner) {
    return (
      <Page width="narrow">
        <PageHead eyebrow={eyebrow} title={t({ pt: "Este link não vale mais", en: "This link no longer works", es: "Este enlace ya no sirve", zh: "此链接已失效" })} />
        <Empty
          icon={<Link2Off />}
          title={t({ pt: "Link trocado", en: "Link changed", es: "Enlace cambiado", zh: "链接已更换" })}
          action={<ButtonLink href="/dashboard/amigos" variant="primary">{t({ pt: "Ir para meu perfil", en: "Go to my profile", es: "Ir a mi perfil", zh: "前往我的资料" })}</ButtonLink>}
        >
          {t({ pt: "Quem mandou pode ter trocado o link de amizade. Peça o novo, ou o código de amigo.", en: "Whoever sent it may have changed their friend link. Ask for the new one, or for their friend code.", es: "Quien lo envió pudo haber cambiado su enlace de amistad. Pide el nuevo o su código de amigo.", zh: "发送者可能已更换好友链接。请向对方索取新链接或好友代码。" })}
        </Empty>
      </Page>
    );
  }
  return (
    <Page width="narrow">
      <PageHead eyebrow={eyebrow} title={t({ pt: `${owner.name} quer ser seu amigo`, en: `${owner.name} wants to be your friend`, es: `${owner.name} quiere ser tu amigo`, zh: `${owner.name} 想加你为好友` })} />
      <FriendLinkClient token={token} me={viewer.id} owner={owner} friends={(await statusWith(viewer.id, owner.id)) === "friends"} />
    </Page>
  );
}
