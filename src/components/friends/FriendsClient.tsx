"use client";

// Página Meu perfil: convite (código e link), adicionar por código, pedidos
// recebidos e enviados, e a lista de amigos com o atalho para conversar.
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, Copy, MessageCircle, RefreshCw, UserMinus, UserPlus, X } from "lucide-react";
import { Button, Empty, Field, Input, Note, Skeleton } from "@/components/kit";
import type { Person } from "@/lib/friends/service";
import { friendChannel } from "@/lib/friends/rules";
import { openChat } from "@/components/chat/openChat";
import { friendAction } from "./PersonActions";
import { PersonButton, PersonFace } from "./PersonButton";
import "./friends.css";

interface Data { code: string; token: string; friends: Person[]; incoming: Person[]; outgoing: Person[] }

export function FriendsClient({ me }: { me: string }) {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [code, setCode] = useState("");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() =>
    fetch("/api/friends")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error())))
      .then(setData, () => setError("Não deu para abrir seus amigos. Recarregue a página.")), []);
  useEffect(() => { load(); }, [load]);

  async function act(body: Record<string, unknown>, done?: string) {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const r = await friendAction(body);
      if (done) setNote(done.replace("{status}", r.status === "friends" ? "Vocês agora são amigos." : "Pedido enviado. Falta aceitar."));
      await load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function byCode(e: FormEvent) {
    e.preventDefault();
    if (code.trim() && (await act({ action: "request", code }, "{status}"))) setCode("");
  }

  async function copy(text: string, what: string) {
    await navigator.clipboard.writeText(text).catch(() => null);
    setCopied(what);
  }

  if (!data) return error ? <Note tone="bad">{error}</Note> : <Skeleton h={320} w="100%" />;
  const url = `${window.location.origin}/dashboard/amigos/link/${data.token}`;

  return (
    <div className="fr-page">
      <div className="k-stack">
        <section className="fr-box" aria-labelledby="fr-invite">
          <h2 id="fr-invite" className="k-h3">Seu convite</h2>
          <p className="k-small">Quem digitar seu código manda um pedido para você aceitar. Quem abrir seu link vira seu amigo na hora.</p>
          <div className="fr-copy">
            <span className="fr-code">{data.code}</span>
            <Button size="sm" icon={copied === "code" ? <Check /> : <Copy />} onClick={() => copy(data.code, "code")}>{copied === "code" ? "Copiado" : "Copiar código"}</Button>
          </div>
          <div className="fr-copy">
            <Input readOnly value={url} aria-label="Seu link de amizade" onFocus={(e) => e.currentTarget.select()} />
            <Button size="sm" icon={copied === "link" ? <Check /> : <Copy />} onClick={() => copy(url, "link")}>{copied === "link" ? "Copiado" : "Copiar link"}</Button>
          </div>
          <Button
            size="sm" variant="ghost" icon={<RefreshCw />} disabled={busy}
            onClick={() => { if (confirm("Trocar o link? O link antigo para de funcionar. Quem já é seu amigo continua.")) act({ action: "regenerate" }, "Link trocado."); }}
          >
            Trocar o link
          </Button>
        </section>

        <form className="fr-box" onSubmit={byCode}>
          <h2 className="k-h3">Adicionar por código</h2>
          <Field label="Código de amigo" htmlFor="fr-code">
            <Input id="fr-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABCD-2345" autoComplete="off" maxLength={20} />
          </Field>
          <Button type="submit" variant="primary" icon={<UserPlus />} disabled={busy || !code.trim()}>Mandar pedido</Button>
        </form>
        {note && <Note tone="good">{note}</Note>}
        {error && <Note tone="bad">{error}</Note>}
      </div>

      <div className="k-stack">
        {data.incoming.length > 0 && (
          <section className="fr-box" aria-labelledby="fr-in">
            <h2 id="fr-in" className="k-h3">Pedidos para você</h2>
            <ul className="fr-list">
              {data.incoming.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} />
                  <PersonButton id={p.id} name={p.name} />
                  <div className="k-row">
                    <Button size="sm" variant="primary" icon={<Check />} disabled={busy} onClick={() => act({ action: "accept", userId: p.id })}>Aceitar</Button>
                    <Button size="sm" variant="ghost" icon={<X />} disabled={busy} onClick={() => act({ action: "remove", userId: p.id })}>Recusar</Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="fr-box" aria-labelledby="fr-list">
          <h2 id="fr-list" className="k-h3">Amigos{data.friends.length > 0 && ` (${data.friends.length})`}</h2>
          {data.friends.length === 0 ? (
            <Empty icon={<UserPlus />} title="Nenhum amigo ainda">Mande seu código ou seu link para a sua mesa.</Empty>
          ) : (
            <ul className="fr-list">
              {data.friends.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} />
                  <PersonButton id={p.id} name={p.name} />
                  <div className="k-row">
                    <Button size="sm" variant="primary" icon={<MessageCircle />} onClick={() => openChat(friendChannel(me, p.id))}>Conversar</Button>
                    <Button
                      size="sm" variant="ghost" icon={<UserMinus />} disabled={busy} aria-label={`Desfazer amizade com ${p.name}`}
                      onClick={() => { if (confirm(`Desfazer a amizade com ${p.name}?`)) act({ action: "remove", userId: p.id }); }}
                    >
                      Desfazer
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {data.outgoing.length > 0 && (
          <section className="fr-box" aria-labelledby="fr-out">
            <h2 id="fr-out" className="k-h3">Pedidos que você mandou</h2>
            <ul className="fr-list">
              {data.outgoing.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} />
                  <PersonButton id={p.id} name={p.name} />
                  <Button size="sm" variant="ghost" icon={<X />} disabled={busy} onClick={() => act({ action: "remove", userId: p.id })}>Cancelar</Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
