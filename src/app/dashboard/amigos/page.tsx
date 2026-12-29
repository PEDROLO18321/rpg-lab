// Meu perfil: apelido, código e link de amizade, pedidos, amigos e bloqueados.
import { redirect } from "next/navigation";
import { Settings } from "lucide-react";
import { ButtonLink, Page, PageHead } from "@/components/kit";
import { getViewer } from "@/lib/access/viewer";
import { getT } from "@/lib/i18n/server";
import { FriendsClient } from "@/components/friends/FriendsClient";

export async function generateMetadata() {
  const t = await getT();
  return { title: t({ pt: "Meu perfil · Ficha Forge", en: "My profile · Ficha Forge", es: "Mi perfil · Ficha Forge", zh: "我的资料 · Ficha Forge" }) };
}

export default async function FriendsPage() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  const t = await getT();
  return (
    <Page>
      <PageHead
        eyebrow={t({ pt: "Meu perfil", en: "My profile", es: "Mi perfil", zh: "我的资料" })}
        title={viewer.name ?? t({ pt: "Meu perfil", en: "My profile", es: "Mi perfil", zh: "我的资料" })}
        lead={t({ pt: "Amigos conversam pelo chat e trocam fichas e convites de mesa. Mande seu código ou seu link para quem você quer adicionar.", en: "Friends chat and swap character sheets and table invites. Send your code or link to whoever you want to add.", es: "Los amigos conversan por el chat e intercambian fichas e invitaciones de mesa. Envía tu código o tu enlace a quien quieras agregar.", zh: "好友可以通过聊天交流，并互换角色卡和牌桌邀请。把你的代码或链接发给想添加的人。" })}
        actions={<ButtonLink href="/dashboard/conta" variant="ghost" size="sm" icon={<Settings />}>{t({ pt: "Minha conta", en: "My account", es: "Mi cuenta", zh: "我的账户" })}</ButtonLink>}
      />
      <FriendsClient me={viewer.id} />
    </Page>
  );
}
