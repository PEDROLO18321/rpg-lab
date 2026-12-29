"use client";

// Botões de amizade com uma pessoa: pedir, cancelar, aceitar, recusar,
// conversar e desfazer. Servem ao cartão do nome e à página de perfil.
import { useState } from "react";
import { Check, MessageCircle, UserMinus, UserPlus, X } from "lucide-react";
import { Button, Note } from "@/components/kit";
import { friendChannel } from "@/lib/friends/rules";
import type { FriendStatus } from "@/lib/friends/service";
import { openChat } from "@/components/chat/openChat";

export async function friendAction(body: Record<string, unknown>) {
  const res = await fetch("/api/friends", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Não deu certo. Tente de novo.");
  return data;
}

const TEXT: Record<FriendStatus, string> = {
  self: "É você.",
  none: "Vocês ainda não são amigos.",
  outgoing: "Pedido de amizade enviado. Falta a outra pessoa aceitar.",
  incoming: "Esta pessoa quer ser sua amiga.",
  friends: "Vocês são amigos.",
};

export function PersonActions({ id, me, name, status, onStatus }: {
  id: string; me: string; name: string; status: FriendStatus; onStatus: (s: FriendStatus) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: string) {
    setBusy(true);
    setError("");
    try {
      const r = await friendAction({ action, userId: id });
      onStatus(r.status);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fr-actions">
      <p className="k-small">{TEXT[status]}</p>
      <div className="k-row">
        {status === "none" && <Button variant="primary" icon={<UserPlus />} disabled={busy} onClick={() => run("request")}>Adicionar amigo</Button>}
        {status === "outgoing" && <Button variant="ghost" icon={<X />} disabled={busy} onClick={() => run("remove")}>Cancelar pedido</Button>}
        {status === "incoming" && (
          <>
            <Button variant="primary" icon={<Check />} disabled={busy} onClick={() => run("accept")}>Aceitar</Button>
            <Button variant="ghost" icon={<X />} disabled={busy} onClick={() => run("remove")}>Recusar</Button>
          </>
        )}
        {status === "friends" && (
          <>
            <Button variant="primary" icon={<MessageCircle />} onClick={() => openChat(friendChannel(me, id))}>Conversar</Button>
            <Button
              variant="ghost" icon={<UserMinus />} disabled={busy}
              onClick={() => { if (confirm(`Desfazer a amizade com ${name}? A conversa fica guardada, mas some da lista.`)) run("remove"); }}
            >
              Desfazer amizade
            </Button>
          </>
        )}
      </div>
      {error && <Note tone="bad">{error}</Note>}
    </div>
  );
}
