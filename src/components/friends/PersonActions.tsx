"use client";

// Botões de amizade com uma pessoa: pedir, cancelar, aceitar, recusar,
// conversar, desfazer, bloquear, desbloquear e denunciar. Servem ao cartão do
// nome e à página de perfil.
import { useState } from "react";
import { Ban, Check, Flag, MessageCircle, ShieldOff, UserMinus, UserPlus, X } from "lucide-react";
import { Button, Note } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import { friendChannel } from "@/lib/friends/rules";
import type { FriendStatus } from "@/lib/friends/service";
import { openChat } from "@/components/chat/openChat";
import { ReportForm } from "./ReportForm";

export async function friendAction(body: Record<string, unknown>) {
  const res = await fetch("/api/friends", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "Não deu certo. Tente de novo.");
  return data;
}

/**
 * `blockAllowsRequests`: null sem bloqueio meu; senão, se a pessoa bloqueada
 * ainda pode me mandar pedido de amizade.
 */
export function PersonActions({ id, me, name, status, onStatus, blockAllowsRequests = null }: {
  id: string; me: string; name: string; status: FriendStatus; onStatus: (s: FriendStatus) => void;
  blockAllowsRequests?: boolean | null;
}) {
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [reporting, setReporting] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [allow, setAllow] = useState(false);
  const [blockAllows, setBlockAllows] = useState(blockAllowsRequests);
  const blocked = blockAllows !== null;

  const TEXT: Record<FriendStatus, string> = {
    self: t({ pt: "É você.", en: "That's you.", es: "Eres tú.", zh: "这是你。" }),
    none: t({ pt: "Vocês ainda não são amigos.", en: "You're not friends yet.", es: "Todavía no son amigos.", zh: "你们还不是好友。" }),
    outgoing: t({ pt: "Pedido de amizade enviado. Falta a outra pessoa aceitar.", en: "Friend request sent. Waiting for them to accept.", es: "Solicitud enviada. Falta que la otra persona acepte.", zh: "好友请求已发送，等待对方接受。" }),
    incoming: t({ pt: "Esta pessoa quer ser sua amiga.", en: "This person wants to be your friend.", es: "Esta persona quiere ser tu amiga.", zh: "此人想加你为好友。" }),
    friends: t({ pt: "Vocês são amigos.", en: "You're friends.", es: "Son amigos.", zh: "你们是好友。" }),
    blocked: t({ pt: "Você bloqueou esta pessoa. Ela não manda mensagem privada, e você não vê as mensagens dela.", en: "You've blocked this person. They can't send you private messages, and you won't see their messages.", es: "Bloqueaste a esta persona. No puede enviarte mensajes privados, y no ves sus mensajes.", zh: "你已屏蔽此人。对方无法向你发送私信，你也看不到对方的消息。" }),
  };
  const requestsText = blockAllows
    ? t({ pt: "Ela ainda pode te mandar pedido de amizade; aceitar desfaz o bloqueio.", en: "They can still send you a friend request; accepting it removes the block.", es: "Todavía puede enviarte una solicitud de amistad; aceptarla quita el bloqueo.", zh: "对方仍可向你发送好友请求；接受后将取消屏蔽。" })
    : t({ pt: "Ela não pode te mandar pedido de amizade.", en: "They can't send you friend requests.", es: "No puede enviarte solicitudes de amistad.", zh: "对方无法向你发送好友请求。" });

  async function block() {
    setBusy(true);
    setError("");
    try {
      const r = await friendAction({ action: "block", userId: id, allowRequests: allow });
      setBlockAllows(r.blockAllowsRequests);
      setChoosing(false);
      onStatus(r.status);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function run(action: string, ask?: string) {
    if (ask && !confirm(ask)) return;
    setBusy(true);
    setError("");
    try {
      const r = await friendAction({ action, userId: id });
      // Desbloquear, ou aceitar o pedido de quem eu tinha bloqueado, tira o bloqueio.
      if (action === "unblock" || action === "accept") setBlockAllows(null);
      onStatus(r.status);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fr-actions">
      <p className="k-small">{TEXT[status]}{blocked && <> <strong>{requestsText}</strong></>}</p>
      <div className="k-row">
        {status === "none" && <Button variant="primary" icon={<UserPlus />} disabled={busy} onClick={() => run("request")}>{t({ pt: "Adicionar amigo", en: "Add friend", es: "Agregar amigo", zh: "添加好友" })}</Button>}
        {status === "outgoing" && <Button variant="ghost" icon={<X />} disabled={busy} onClick={() => run("remove")}>{t({ pt: "Cancelar pedido", en: "Cancel request", es: "Cancelar solicitud", zh: "取消请求" })}</Button>}
        {status === "incoming" && (
          <>
            <Button variant="primary" icon={<Check />} disabled={busy} onClick={() => run("accept")}>{t({ pt: "Aceitar", en: "Accept", es: "Aceptar", zh: "接受" })}</Button>
            <Button variant="ghost" icon={<X />} disabled={busy} onClick={() => run("remove")}>{t({ pt: "Recusar", en: "Decline", es: "Rechazar", zh: "拒绝" })}</Button>
          </>
        )}
        {status === "friends" && (
          <>
            <Button variant="primary" icon={<MessageCircle />} onClick={() => openChat(friendChannel(me, id))}>{t({ pt: "Conversar", en: "Chat", es: "Conversar", zh: "聊天" })}</Button>
            <Button
              variant="ghost" icon={<UserMinus />} disabled={busy}
              onClick={() => run("remove", t({ pt: `Desfazer a amizade com ${name}? A conversa fica guardada, mas some da lista.`, en: `Remove ${name} as a friend? The chat is kept but leaves your list.`, es: `¿Deshacer la amistad con ${name}? La conversación se guarda, pero sale de la lista.`, zh: `删除好友 ${name}？聊天记录会保留，但会从列表中消失。` }))}
            >
              {t({ pt: "Desfazer amizade", en: "Remove friend", es: "Deshacer amistad", zh: "删除好友" })}
            </Button>
          </>
        )}
        {blocked && (
          <Button variant="ghost" icon={<ShieldOff />} disabled={busy} onClick={() => run("unblock")}>{t({ pt: "Desbloquear", en: "Unblock", es: "Desbloquear", zh: "取消屏蔽" })}</Button>
        )}
      </div>
      {status !== "self" && (
        <div className="k-row fr-safety">
          {!blocked && !choosing && (
            <Button size="sm" variant="ghost" icon={<Ban />} disabled={busy} onClick={() => setChoosing(true)}>
              {t({ pt: "Bloquear", en: "Block", es: "Bloquear", zh: "屏蔽" })}
            </Button>
          )}
          {!reporting && <Button size="sm" variant="ghost" icon={<Flag />} onClick={() => setReporting(true)}>{t({ pt: "Denunciar", en: "Report", es: "Denunciar", zh: "举报" })}</Button>}
        </div>
      )}
      {choosing && !blocked && (
        <div className="fr-block-choice" role="group" aria-label={t({ pt: "Bloquear", en: "Block", es: "Bloquear", zh: "屏蔽" })}>
          <p className="k-small">
            {t({ pt: `Bloquear ${name}? A amizade e os pedidos somem, e vocês não conversam mais no privado. Vale até você desbloquear.`, en: `Block ${name}? Your friendship and requests are removed, and you can't message each other privately. It lasts until you unblock.`, es: `¿Bloquear a ${name}? La amistad y las solicitudes desaparecen, y ya no hablan en privado. Dura hasta que desbloquees.`, zh: `屏蔽 ${name}？好友关系和请求将被移除，你们也无法再私聊。屏蔽持续到你取消为止。` })}
          </p>
          <label className="fr-check">
            <input type="checkbox" checked={allow} onChange={(e) => setAllow(e.target.checked)} />
            {t({ pt: "Deixar esta pessoa ainda me mandar pedido de amizade", en: "Still let this person send me friend requests", es: "Dejar que esta persona todavía me envíe solicitudes de amistad", zh: "仍允许此人向我发送好友请求" })}
          </label>
          <div className="k-row">
            <Button size="sm" variant="danger" icon={<Ban />} disabled={busy} onClick={block}>{t({ pt: "Bloquear", en: "Block", es: "Bloquear", zh: "屏蔽" })}</Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => setChoosing(false)}>{t({ pt: "Cancelar", en: "Cancel", es: "Cancelar", zh: "取消" })}</Button>
          </div>
        </div>
      )}
      {reporting && (
        <ReportForm
          what="person"
          onCancel={() => setReporting(false)}
          onSend={async (reason, note) => { await friendAction({ action: "report", userId: id, reason, note }); }}
        />
      )}
      {error && <Note tone="bad">{error}</Note>}
    </div>
  );
}
