"use client";

import { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
import { Button, ButtonLink, Note } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import type { Person } from "@/lib/friends/service";
import { friendChannel } from "@/lib/friends/rules";
import { openChat } from "@/components/chat/openChat";
import { friendAction } from "./PersonActions";
import { PersonFace } from "./PersonButton";
import "./friends.css";

export function FriendLinkClient({ token, me, owner, friends: already }: { token: string; me: string; owner: Person; friends: boolean }) {
  const t = useT();
  const [friends, setFriends] = useState(already);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function accept() {
    setBusy(true);
    setError("");
    try {
      await friendAction({ action: "link", token });
      setFriends(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fr-box fr-card">
      <PersonFace id={owner.id} name={owner.name} size={72} />
      {owner.handle && <p className="fr-handle">@{owner.handle}</p>}
      {friends ? (
        <>
          <p className="k-text">{t({ pt: `Você e ${owner.name} agora são amigos.`, en: `You and ${owner.name} are now friends.`, es: `Tú y ${owner.name} ahora son amigos.`, zh: `你和 ${owner.name} 现在是好友了。` })}</p>
          <div className="k-row">
            <Button variant="primary" icon={<MessageCircle />} onClick={() => openChat(friendChannel(me, owner.id))}>{t({ pt: "Conversar", en: "Chat", es: "Conversar", zh: "聊天" })}</Button>
            <ButtonLink href="/dashboard/amigos" variant="ghost">{t({ pt: "Meus amigos", en: "My friends", es: "Mis amigos", zh: "我的好友" })}</ButtonLink>
          </div>
        </>
      ) : (
        <>
          <p className="k-text">{t({ pt: "Aceitando, vocês podem conversar pelo chat e trocar fichas e convites de mesa.", en: "Once you accept, you can chat and swap character sheets and table invites.", es: "Al aceptar, pueden conversar por el chat e intercambiar fichas e invitaciones de mesa.", zh: "接受后，你们可以聊天并互换角色卡和牌桌邀请。" })}</p>
          <Button variant="primary" icon={<Check />} disabled={busy} onClick={accept}>{t({ pt: "Aceitar amizade", en: "Accept friendship", es: "Aceptar amistad", zh: "接受好友" })}</Button>
        </>
      )}
      {error && <Note tone="bad">{error}</Note>}
    </div>
  );
}
