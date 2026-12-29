"use client";

// Página Meu perfil: apelido, convite (código e link), adicionar por código,
// pedidos recebidos e enviados, a lista de amigos (online primeiro) com o
// atalho para conversar, e quem você bloqueou.
import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";
import { AtSign, Check, Copy, MessageCircle, RefreshCw, ShieldOff, UserMinus, UserPlus, X } from "lucide-react";
import { Button, Empty, Field, Input, Note, Skeleton } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import type { Friend, Person } from "@/lib/friends/service";
import { HANDLE_MAX, friendChannel } from "@/lib/friends/rules";
import { openChat } from "@/components/chat/openChat";
import { friendAction } from "./PersonActions";
import { OnlineTag, PersonButton, PersonFace } from "./PersonButton";
import "./friends.css";

interface Data { code: string; token: string; handle: string; friends: Friend[]; incoming: Person[]; outgoing: Person[]; blocked: (Person & { allowRequests: boolean })[] }

export function FriendsClient({ me }: { me: string }) {
  const t = useT();
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [code, setCode] = useState("");
  const [handle, setHandle] = useState("");
  const [copied, setCopied] = useState("");
  const [busy, setBusy] = useState(false);

  const failLoad = t({ pt: "Não deu para abrir seus amigos. Recarregue a página.", en: "Couldn't load your friends. Reload the page.", es: "No se pudieron cargar tus amigos. Recarga la página.", zh: "无法加载你的好友。请刷新页面。" });
  const load = useCallback(() =>
    fetch("/api/friends")
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error())))
      .then((d: Data) => { setData(d); setHandle((h) => h || d.handle); }, () => setError(failLoad)), [failLoad]);
  useEffect(() => { load(); }, [load]);

  async function act(body: Record<string, unknown>, done?: (r: { status?: string }) => string) {
    setBusy(true);
    setError("");
    setNote("");
    try {
      const r = await friendAction(body);
      if (done) setNote(done(r));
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
    const sent = (r: { status?: string }) => r.status === "friends"
      ? t({ pt: "Vocês agora são amigos.", en: "You're now friends.", es: "Ahora son amigos.", zh: "你们现在是好友了。" })
      : t({ pt: "Pedido enviado. Falta aceitar.", en: "Request sent. Waiting for them to accept.", es: "Solicitud enviada. Falta que la acepten.", zh: "请求已发送，等待对方接受。" });
    if (code.trim() && (await act({ action: "request", code }, sent))) setCode("");
  }

  async function saveHandle(e: FormEvent) {
    e.preventDefault();
    await act({ action: "handle", handle }, () => t({ pt: "Apelido salvo.", en: "Username saved.", es: "Apodo guardado.", zh: "用户名已保存。" }));
  }

  async function copy(text: string, what: string) {
    await navigator.clipboard.writeText(text).catch(() => null);
    setCopied(what);
  }

  if (!data) return error ? <Note tone="bad">{error}</Note> : <Skeleton h={320} w="100%" />;
  const url = `${window.location.origin}/dashboard/amigos/link/${data.token}`;
  const online = data.friends.filter((f) => f.online).length;

  return (
    <div className="fr-page">
      <div className="k-stack">
        <form className="fr-box" onSubmit={saveHandle}>
          <h2 className="k-h3">{t({ pt: "Seu apelido", en: "Your username", es: "Tu apodo", zh: "你的用户名" })}</h2>
          <p className="k-small">{t({ pt: "Aparece embaixo do seu nome, para ninguém confundir você com outra pessoa. Ninguém mais pode usar o mesmo.", en: "Shown under your name so no one mixes you up with someone else. Nobody else can use the same one.", es: "Aparece debajo de tu nombre para que nadie te confunda con otra persona. Nadie más puede usar el mismo.", zh: "显示在你的名字下方，避免别人把你和其他人混淆。其他人不能使用相同的用户名。" })}</p>
          <div className="fr-copy">
            <Field label={t({ pt: "Apelido", en: "Username", es: "Apodo", zh: "用户名" })} htmlFor="fr-handle">
              <Input
                id="fr-handle" value={handle} maxLength={HANDLE_MAX + 1} autoComplete="off" spellCheck={false}
                onChange={(e) => setHandle(e.target.value.replace(/^@+/, "").toLowerCase())}
              />
            </Field>
            <Button type="submit" size="sm" icon={<AtSign />} disabled={busy || !handle.trim() || handle === data.handle}>{t({ pt: "Salvar", en: "Save", es: "Guardar", zh: "保存" })}</Button>
          </div>
          <p className="k-small">{t({ pt: "Letras sem acento, números e _, de 3 a 20.", en: "Letters without accents, numbers and _, 3 to 20.", es: "Letras sin tilde, números y _, de 3 a 20.", zh: "仅限无重音字母、数字和 _，3 到 20 个字符。" })}</p>
        </form>

        <section className="fr-box" aria-labelledby="fr-invite">
          <h2 id="fr-invite" className="k-h3">{t({ pt: "Seu convite", en: "Your invite", es: "Tu invitación", zh: "你的邀请" })}</h2>
          <p className="k-small">{t({ pt: "Quem digitar seu código manda um pedido para você aceitar. Quem abrir seu link vira seu amigo na hora.", en: "Anyone who types your code sends you a request to accept. Anyone who opens your link becomes your friend right away.", es: "Quien escriba tu código te envía una solicitud para aceptar. Quien abra tu enlace se vuelve tu amigo al instante.", zh: "输入你代码的人会向你发送请求，由你接受。打开你链接的人会立即成为你的好友。" })}</p>
          <div className="fr-copy">
            <span className="fr-code">{data.code}</span>
            <Button size="sm" icon={copied === "code" ? <Check /> : <Copy />} onClick={() => copy(data.code, "code")}>
              {copied === "code" ? t({ pt: "Copiado", en: "Copied", es: "Copiado", zh: "已复制" }) : t({ pt: "Copiar código", en: "Copy code", es: "Copiar código", zh: "复制代码" })}
            </Button>
          </div>
          <div className="fr-copy">
            <Input readOnly value={url} aria-label={t({ pt: "Seu link de amizade", en: "Your friend link", es: "Tu enlace de amistad", zh: "你的好友链接" })} onFocus={(e) => e.currentTarget.select()} />
            <Button size="sm" icon={copied === "link" ? <Check /> : <Copy />} onClick={() => copy(url, "link")}>
              {copied === "link" ? t({ pt: "Copiado", en: "Copied", es: "Copiado", zh: "已复制" }) : t({ pt: "Copiar link", en: "Copy link", es: "Copiar enlace", zh: "复制链接" })}
            </Button>
          </div>
          <Button
            size="sm" variant="ghost" icon={<RefreshCw />} disabled={busy}
            onClick={() => {
              if (confirm(t({ pt: "Trocar o link? O link antigo para de funcionar. Quem já é seu amigo continua.", en: "Change the link? The old one stops working. Existing friends stay.", es: "¿Cambiar el enlace? El anterior deja de funcionar. Quien ya es tu amigo sigue.", zh: "更换链接？旧链接将失效，现有好友不受影响。" }))) {
                act({ action: "regenerate" }, () => t({ pt: "Link trocado.", en: "Link changed.", es: "Enlace cambiado.", zh: "链接已更换。" }));
              }
            }}
          >
            {t({ pt: "Trocar o link", en: "Change the link", es: "Cambiar el enlace", zh: "更换链接" })}
          </Button>
        </section>

        <form className="fr-box" onSubmit={byCode}>
          <h2 className="k-h3">{t({ pt: "Adicionar por código", en: "Add by code", es: "Agregar por código", zh: "通过代码添加" })}</h2>
          <Field label={t({ pt: "Código de amigo", en: "Friend code", es: "Código de amigo", zh: "好友代码" })} htmlFor="fr-code">
            <Input id="fr-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABCD-2345" autoComplete="off" maxLength={20} />
          </Field>
          <Button type="submit" variant="primary" icon={<UserPlus />} disabled={busy || !code.trim()}>{t({ pt: "Mandar pedido", en: "Send request", es: "Enviar solicitud", zh: "发送请求" })}</Button>
        </form>
        {note && <Note tone="good">{note}</Note>}
        {error && <Note tone="bad">{error}</Note>}
      </div>

      <div className="k-stack">
        {data.incoming.length > 0 && (
          <section className="fr-box" aria-labelledby="fr-in">
            <h2 id="fr-in" className="k-h3">{t({ pt: "Pedidos para você", en: "Requests for you", es: "Solicitudes para ti", zh: "发给你的请求" })}</h2>
            <ul className="fr-list">
              {data.incoming.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} />
                  <Who p={p} />
                  <div className="k-row">
                    <Button size="sm" variant="primary" icon={<Check />} disabled={busy} onClick={() => act({ action: "accept", userId: p.id })}>{t({ pt: "Aceitar", en: "Accept", es: "Aceptar", zh: "接受" })}</Button>
                    <Button size="sm" variant="ghost" icon={<X />} disabled={busy} onClick={() => act({ action: "remove", userId: p.id })}>{t({ pt: "Recusar", en: "Decline", es: "Rechazar", zh: "拒绝" })}</Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="fr-box" aria-labelledby="fr-list">
          <h2 id="fr-list" className="k-h3">
            {t({ pt: "Amigos", en: "Friends", es: "Amigos", zh: "好友" })}{data.friends.length > 0 && ` (${data.friends.length})`}
            {online > 0 && <small className="fr-count-online"> · {online} {t({ pt: "online", en: "online", es: "en línea", zh: "在线" })}</small>}
          </h2>
          {data.friends.length === 0 ? (
            <Empty icon={<UserPlus />} title={t({ pt: "Nenhum amigo ainda", en: "No friends yet", es: "Ningún amigo todavía", zh: "还没有好友" })}>
              {t({ pt: "Mande seu código ou seu link para a sua mesa.", en: "Send your code or link to your group.", es: "Envía tu código o tu enlace a tu mesa.", zh: "把你的代码或链接发给你的牌桌伙伴。" })}
            </Empty>
          ) : (
            <ul className="fr-list">
              {data.friends.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} online={p.online} />
                  <Who p={p} extra={<OnlineTag online={p.online} lastSeen={p.lastSeen} />} />
                  <div className="k-row">
                    <Button size="sm" variant="primary" icon={<MessageCircle />} onClick={() => openChat(friendChannel(me, p.id))}>{t({ pt: "Conversar", en: "Chat", es: "Conversar", zh: "聊天" })}</Button>
                    <Button
                      size="sm" variant="ghost" icon={<UserMinus />} disabled={busy}
                      aria-label={t({ pt: `Desfazer amizade com ${p.name}`, en: `Remove ${p.name} as a friend`, es: `Deshacer amistad con ${p.name}`, zh: `删除好友 ${p.name}` })}
                      onClick={() => { if (confirm(t({ pt: `Desfazer a amizade com ${p.name}?`, en: `Remove ${p.name} as a friend?`, es: `¿Deshacer la amistad con ${p.name}?`, zh: `删除好友 ${p.name}？` }))) act({ action: "remove", userId: p.id }); }}
                    >
                      {t({ pt: "Desfazer", en: "Remove", es: "Deshacer", zh: "删除" })}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {data.outgoing.length > 0 && (
          <section className="fr-box" aria-labelledby="fr-out">
            <h2 id="fr-out" className="k-h3">{t({ pt: "Pedidos que você mandou", en: "Requests you sent", es: "Solicitudes que enviaste", zh: "你发出的请求" })}</h2>
            <ul className="fr-list">
              {data.outgoing.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} />
                  <Who p={p} />
                  <Button size="sm" variant="ghost" icon={<X />} disabled={busy} onClick={() => act({ action: "remove", userId: p.id })}>{t({ pt: "Cancelar", en: "Cancel", es: "Cancelar", zh: "取消" })}</Button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {data.blocked.length > 0 && (
          <section className="fr-box" aria-labelledby="fr-blocked">
            <h2 id="fr-blocked" className="k-h3">{t({ pt: "Bloqueados", en: "Blocked", es: "Bloqueados", zh: "已屏蔽" })}</h2>
            <p className="k-small">{t({ pt: "Não mandam pedido nem mensagem privada, e as mensagens deles não aparecem para você.", en: "They can't send you requests or private messages, and you don't see their messages.", es: "No te envían solicitudes ni mensajes privados, y no ves sus mensajes.", zh: "他们无法向你发送请求或私信，你也看不到他们的消息。" })}</p>
            <ul className="fr-list">
              {data.blocked.map((p) => (
                <li key={p.id} className="fr-row">
                  <PersonFace id={p.id} name={p.name} size={32} />
                  <Who
                    p={p}
                    extra={p.allowRequests ? t({ pt: "pode mandar pedido", en: "can send requests", es: "puede enviar solicitudes", zh: "可发送请求" }) : undefined}
                  />
                  <Button size="sm" variant="ghost" icon={<ShieldOff />} disabled={busy} onClick={() => act({ action: "unblock", userId: p.id })}>{t({ pt: "Desbloquear", en: "Unblock", es: "Desbloquear", zh: "取消屏蔽" })}</Button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

/** Nome clicável com o apelido embaixo. */
function Who({ p, extra }: { p: Person; extra?: ReactNode }) {
  return (
    <span className="fr-who">
      <PersonButton id={p.id} name={p.name} />
      <small>{p.handle && `@${p.handle}`}{p.handle && extra && " · "}{extra}</small>
    </span>
  );
}
