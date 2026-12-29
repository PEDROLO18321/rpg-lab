"use client";

// Chat no jeito de um mensageiro: a lista de conversas (geral da cena e da
// campanha, privadas com o mestre e amigos) e, ao tocar numa, a conversa com o
// campo de escrever embaixo. Dá para anexar uma ficha ou o convite de uma mesa.
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, Flag, Map as MapIcon, MessagesSquare, Paperclip, SendHorizontal, UserPlus, Users, X } from "lucide-react";
import { Button, Chip, Dialog, IconButton, Note, Segmented } from "@/components/kit";
import { useT } from "@/lib/i18n/client";
import type { ChatItem } from "@/lib/chat/service";
import type { Attachment } from "@/lib/chat/attach";
import { MAX_BODY } from "@/lib/chat/rules";
import { PersonButton } from "@/components/friends/PersonButton";
import { ReportForm } from "@/components/friends/ReportForm";
import { colorOf } from "./people";
import type { AttachRequest, ChatState, ShownMessage } from "./useChat";
import "./chat.css";

const time = (iso: string) => new Date(iso).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

function day(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return "Hoje";
  if (d.toDateString() === yesterday.toDateString()) return "Ontem";
  return d.toLocaleDateString("pt-BR", { day: "numeric", month: "long", ...(d.getFullYear() !== today.getFullYear() && { year: "numeric" }) });
}

const when = (iso: string) => (day(iso) === "Hoje" ? time(iso) : new Date(iso).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }));
const person = (i: ChatItem) => i.kind === "dm" || i.kind === "friend";

function Avatar({ item }: { item: ChatItem }) {
  if (person(item)) {
    return (
      <span className="ch-avatar" style={{ "--who": colorOf(item.who ?? item.channel) } as CSSProperties} aria-hidden>
        {item.title.slice(0, 1).toUpperCase()}
        {item.online && <i className="ch-dot" />}
      </span>
    );
  }
  return <span className="ch-avatar ch-avatar--group" aria-hidden>{item.kind === "scene" ? <MapIcon /> : <Users />}</span>;
}

const ABOUT: Record<ChatItem["kind"], string> = {
  scene: "Todos que estão nesta cena",
  campaign: "Todos da campanha",
  dm: "Só vocês dois",
  friend: "Amigos · só vocês dois",
};

export function ChatPanel({ chat }: { chat: ChatState }) {
  const item = chat.inbox.find((i) => i.channel === chat.open);
  return (
    <div className="ch">
      {chat.open && item ? <Conversation chat={chat} item={item} /> : <List chat={chat} />}
    </div>
  );
}

const recent = (a: ChatItem, b: ChatItem) => (b.last?.at ?? "").localeCompare(a.last?.at ?? "") || a.title.localeCompare(b.title);

function List({ chat }: { chat: ChatState }) {
  const by = (kind: ChatItem["kind"]) => chat.inbox.filter((i) => i.kind === kind);
  const group = [...by("scene"), ...by("campaign").sort(recent)];
  const dms = by("dm").sort(recent);
  const friends = by("friend").sort(recent);
  const master = dms.length > 0 && dms.every((d) => d.master);
  const open = (i: ChatItem) => <Row key={i.channel} item={i} onOpen={() => chat.setOpen(i.channel)} />;

  if (!chat.me) return <p className="k-small ch-wait">Abrindo as conversas…</p>;
  return (
    <div className="ch-list">
      {chat.error && <Note tone="bad">{chat.error}</Note>}
      {chat.requests > 0 && (
        <Link href="/dashboard/amigos" className="ch-requests">
          <UserPlus aria-hidden />
          {chat.requests === 1 ? "1 pedido de amizade esperando" : `${chat.requests} pedidos de amizade esperando`}
        </Link>
      )}
      {chat.inbox.length === 0 && (
        <p className="k-small ch-wait">
          Nenhuma conversa por aqui ainda. Adicione amigos em <Link href="/dashboard/amigos">Meu perfil</Link> ou entre numa mesa.
        </p>
      )}
      {group.length > 0 && <h3 className="ch-group">Mesas</h3>}
      {group.map(open)}
      {dms.length > 0 && <h3 className="ch-group">{master ? "Privado com o mestre" : "Privado com cada jogador"}</h3>}
      {dms.map(open)}
      {friends.length > 0 && <h3 className="ch-group">Amigos</h3>}
      {friends.map(open)}
    </div>
  );
}

function Row({ item, onOpen }: { item: ChatItem; onOpen: () => void }) {
  return (
    <button type="button" className="ch-row" data-unread={item.unread > 0 || undefined} onClick={onOpen}>
      <Avatar item={item} />
      <span className="ch-row__body">
        <span className="ch-row__top">
          <strong>{item.title}{item.master && <small> · mestre</small>}</strong>
          {item.last && <time dateTime={item.last.at}>{when(item.last.at)}</time>}
        </span>
        <span className="ch-row__bottom">
          <span className="ch-row__preview">{item.last ? `${item.last.author}: ${item.last.body}` : ABOUT[item.kind]}</span>
          {item.unread > 0 && <span className="ch-count" aria-label={`${item.unread} não lidas`}>{item.unread > 99 ? "99+" : item.unread}</span>}
        </span>
      </span>
    </button>
  );
}

function Conversation({ chat, item }: { chat: ChatState; item: ChatItem }) {
  const log = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const keep = useRef<number | null>(null);
  const [text, setText] = useState("");
  const [attaching, setAttaching] = useState(false);
  const [reporting, setReporting] = useState<ShownMessage | null>(null);
  const t = useT();

  // Mensagem nova desce a conversa, a menos que a pessoa tenha subido para ler.
  // Ao trazer as antigas, a tela fica parada onde estava.
  useLayoutEffect(() => {
    const el = log.current;
    if (!el) return;
    if (keep.current !== null) { el.scrollTop = el.scrollHeight - keep.current; keep.current = null; }
    else if (stick.current) el.scrollTop = el.scrollHeight;
  }, [chat.messages]);

  const older = () => {
    const el = log.current;
    if (el) keep.current = el.scrollHeight - el.scrollTop;
    chat.loadOlder();
  };

  async function submit(e?: FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    stick.current = true;
    if (!(await chat.send(body))) setText(body);
  }

  function attach(a: AttachRequest) {
    setAttaching(false);
    stick.current = true;
    chat.send("", a);
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); }
  };

  return (
    <section className="ch-talk" aria-label={`Conversa: ${item.title}`}>
      <header className="ch-head">
        <IconButton size="sm" label="Voltar às conversas" onClick={() => chat.setOpen(null)}><ArrowLeft /></IconButton>
        <Avatar item={item} />
        <span className="ch-head__text">
          {person(item) && item.who ? <PersonButton id={item.who} name={item.title}><strong>{item.title}</strong></PersonButton> : <strong>{item.title}</strong>}
          <small>{item.master ? "Mestre da mesa · só vocês dois" : item.online ? <OnlineNow /> : ABOUT[item.kind]}</small>
        </span>
      </header>

      <div
        ref={log} className="ch-log" role="log" aria-live="polite" aria-label="Mensagens"
        onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60; }}
      >
        {chat.more && <Button size="sm" variant="ghost" onClick={older}>Ver mensagens anteriores</Button>}
        {chat.loading && <p className="k-small ch-wait">Carregando…</p>}
        {!chat.loading && chat.messages.length === 0 && (
          <p className="ch-empty"><MessagesSquare aria-hidden />Nenhuma mensagem ainda. Escreva a primeira.</p>
        )}
        {chat.messages.map((m, i) => <Bubble key={m.id} m={m} prev={chat.messages[i - 1]} me={chat.me} onReport={setReporting} />)}
      </div>

      {chat.error && <Note tone="bad">{chat.error}</Note>}
      {reporting && (
        <Dialog open onClose={() => setReporting(null)} title={t({ pt: "Denunciar mensagem", en: "Report message", es: "Denunciar mensaje", zh: "举报消息" })}>
          <blockquote className="ch-quote">{reporting.body || reporting.attachment?.name}</blockquote>
          <ReportForm what="message" onCancel={() => setReporting(null)} onSend={(reason, note) => chat.report(reporting.id, reason, note)} />
        </Dialog>
      )}
      {attaching && <AttachMenu onPick={attach} onClose={() => setAttaching(false)} />}
      <form className="ch-compose" onSubmit={submit}>
        <IconButton label="Anexar ficha ou convite de mesa" aria-expanded={attaching} onClick={() => setAttaching(!attaching)}><Paperclip /></IconButton>
        <textarea
          value={text} onChange={(e) => setText(e.target.value)} onKeyDown={onKey} rows={1} maxLength={MAX_BODY}
          placeholder="Escreva uma mensagem" aria-label={`Mensagem para ${item.title}`}
        />
        <IconButton label="Enviar" type="submit" className="ch-send" disabled={!text.trim()}><SendHorizontal /></IconButton>
      </form>
    </section>
  );
}

function OnlineNow() {
  const t = useT();
  return <span className="ch-online">{t({ pt: "Online agora", en: "Online now", es: "En línea ahora", zh: "当前在线" })}</span>;
}

function Bubble({ m, prev, me, onReport }: { m: ShownMessage; prev?: ShownMessage; me: string | null; onReport: (m: ShownMessage) => void }) {
  const t = useT();
  const mine = m.authorId === me;
  const newDay = !prev || day(prev.at) !== day(m.at);
  const named = !mine && (newDay || prev?.authorId !== m.authorId);
  return (
    <Fragment>
      {newDay && <p className="ch-day"><span>{day(m.at)}</span></p>}
      <div className="ch-msg" data-mine={mine || undefined} data-pending={m.pending || undefined} data-first={named || undefined}>
        {named && <PersonButton id={m.authorId} name={m.author} className="ch-msg__who" style={{ color: colorOf(m.authorId) }} />}
        {m.attachment && <Card a={m.attachment} />}
        {m.body && <p>{m.body}</p>}
        <time dateTime={m.at}>{m.pending ? "enviando…" : time(m.at)}</time>
        {!mine && !m.pending && (
          <button type="button" className="ch-flag" onClick={() => onReport(m)} aria-label={t({ pt: `Denunciar mensagem de ${m.author}`, en: `Report message from ${m.author}`, es: `Denunciar mensaje de ${m.author}`, zh: `举报 ${m.author} 的消息` })}>
            <Flag aria-hidden />
          </button>
        )}
      </div>
    </Fragment>
  );
}

function Card({ a }: { a: Attachment }) {
  const sheet = a.kind === "sheet";
  return (
    <Link className="ch-card" href={sheet ? `/s/${a.token}` : `/dashboard/mapa/link/${a.token}`}>
      <span className="ch-card__icon" aria-hidden>{sheet ? <FileText /> : <MapIcon />}</span>
      <span className="ch-card__text">
        <small>{sheet ? "Ficha" : "Convite para a mesa"}</small>
        <strong>{a.name}</strong>
        <span>{sheet ? "Abrir para pôr numa campanha sua" : a.canEdit ? "Entra podendo editar o mapa" : "Entra para ver e mover o seu personagem"}</span>
      </span>
    </Link>
  );
}

interface Attachables { sheets: { id: string; name: string }[]; tables: { id: string; name: string }[] }

function AttachMenu({ onPick, onClose }: { onPick: (a: AttachRequest) => void; onClose: () => void }) {
  const [what, setWhat] = useState<"sheet" | "table">("sheet");
  const [data, setData] = useState<Attachables | null>(null);
  const [error, setError] = useState("");
  const [canEdit, setCanEdit] = useState(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/chat/attach")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error())))
      .then((d) => alive && setData(d), () => alive && setError("Não deu para carregar suas fichas e mesas."));
    return () => { alive = false; };
  }, []);

  const list = what === "sheet" ? data?.sheets : data?.tables;
  return (
    <div className="ch-attach" role="group" aria-label="Anexar">
      <div className="ch-attach__head">
        <Segmented label="O que anexar" value={what} onChange={setWhat} options={[{ id: "sheet", label: "Ficha" }, { id: "table", label: "Convite de mesa" }]} />
        <IconButton size="sm" label="Fechar anexos" onClick={onClose}><X /></IconButton>
      </div>
      {error && <Note tone="bad">{error}</Note>}
      {what === "table" && data && data.tables.length > 0 && (
        <>
          <Chip on={canEdit} onClick={() => setCanEdit(!canEdit)}>Pode editar o mapa</Chip>
          <p className="k-small">Se a mesa já tem link, vale a permissão que ele já tem.</p>
        </>
      )}
      {!data && !error && <p className="k-small ch-wait">Carregando…</p>}
      {list?.length === 0 && (
        <p className="k-small ch-wait">{what === "sheet" ? "Você ainda não tem fichas." : "Você não tem mesa com Mapa liberado."}</p>
      )}
      <div className="ch-attach__list">
        {list?.map((x) => (
          <button
            key={x.id} type="button" className="ch-attach__item"
            onClick={() => onPick(what === "sheet" ? { kind: "sheet", id: x.id } : { kind: "table", id: x.id, canEdit })}
          >
            {what === "sheet" ? <FileText aria-hidden /> : <MapIcon aria-hidden />}{x.name}
          </button>
        ))}
      </div>
    </div>
  );
}
