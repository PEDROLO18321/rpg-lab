"use client";

import { useState } from "react";
import { Check, MessageCircle } from "lucide-react";
import { Button, ButtonLink, Note } from "@/components/kit";
import type { Person } from "@/lib/friends/service";
import { friendChannel } from "@/lib/friends/rules";
import { openChat } from "@/components/chat/openChat";
import { friendAction } from "./PersonActions";
import { PersonFace } from "./PersonButton";
import "./friends.css";

export function FriendLinkClient({ token, me, owner, friends: already }: { token: string; me: string; owner: Person; friends: boolean }) {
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
      {friends ? (
        <>
          <p className="k-text">Você e {owner.name} agora são amigos.</p>
          <div className="k-row">
            <Button variant="primary" icon={<MessageCircle />} onClick={() => openChat(friendChannel(me, owner.id))}>Conversar</Button>
            <ButtonLink href="/dashboard/amigos" variant="ghost">Meus amigos</ButtonLink>
          </div>
        </>
      ) : (
        <>
          <p className="k-text">Aceitando, vocês podem conversar pelo chat e trocar fichas e convites de mesa.</p>
          <Button variant="primary" icon={<Check />} disabled={busy} onClick={accept}>Aceitar amizade</Button>
        </>
      )}
      {error && <Note tone="bad">{error}</Note>}
    </div>
  );
}
