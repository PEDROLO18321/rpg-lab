"use client";

// Estado do chat: a lista de conversas e a conversa aberta, atualizadas por
// consulta periódica a /api/chat. Mais rápido com a conversa à vista, devagar
// com o chat fechado e parado com a aba do navegador escondida.
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import type { ChatItem, ChatMessageView } from "@/lib/chat/service";
import type { ChatContext } from "@/lib/chat/rules";

export interface ShownMessage extends ChatMessageView { pending?: boolean }

export type AttachRequest = { kind: "sheet"; id: string } | { kind: "table"; id: string; canEdit: boolean };

interface Reply { me: string; inbox: ChatItem[]; open: string | null; messages?: ChatMessageView[]; more: boolean; requests: number; error?: string }

export interface ChatState {
  me: string | null;
  inbox: ChatItem[];
  unread: number;
  open: string | null;
  setOpen: (channel: string | null) => void;
  messages: ShownMessage[];
  more: boolean;
  loading: boolean;
  error: string;
  /** Pedidos de amizade esperando resposta (só no chat do site todo). */
  requests: number;
  /** Anexo: a ficha ou a mesa escolhida, montada no servidor. */
  send: (text: string, attach?: AttachRequest) => Promise<boolean>;
  loadOlder: () => Promise<void>;
  /** Denuncia uma mensagem da conversa aberta; erro vira exceção com o texto. */
  report: (messageId: string, reason: string, note: string) => Promise<void>;
}

const PACE = { reading: 2000, list: 5000, closed: 12000 };

async function call(body: object): Promise<Reply> {
  const res = await fetch("/api/chat", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "O chat não respondeu. Tente de novo.");
  return data;
}

const merge = (list: ShownMessage[], add: ChatMessageView[]) => {
  const known = new Set(list.map((m) => m.id));
  return [...list, ...add.filter((m) => !known.has(m.id))];
};

/** `active`: o painel do chat está à vista. */
export function useChat(ctx: ChatContext, active: boolean): ChatState {
  const [me, setMe] = useState<string | null>(null);
  const [inbox, setInbox] = useState<ChatItem[]>([]);
  const [open, setOpenState] = useState<string | null>(null);
  const [messages, setMessages] = useState<ShownMessage[]>([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requests, setRequests] = useState(0);
  const openRef = useRef<string | null>(null);
  const lastAt = useRef<string | null>(null);
  const key = JSON.stringify(ctx);

  const take = useCallback((r: Reply, asked: string | null, mode: "new" | "first" | "older") => {
    setMe(r.me);
    setInbox(r.inbox);
    setRequests(r.requests ?? 0);
    if (asked !== openRef.current) return; // a pessoa já trocou de conversa
    if (asked && r.open === null) {
      openRef.current = null;
      setOpenState(null);
      setError("Essa conversa não está mais disponível.");
      return;
    }
    if (!r.messages) return;
    const got = r.messages;
    if (mode === "older") setMessages((m) => [...got, ...m.filter((x) => !got.some((g) => g.id === x.id))]);
    else if (mode === "first") setMessages(got);
    else if (got.length) setMessages((m) => merge(m.filter((x) => !x.pending), got).concat(m.filter((x) => x.pending)));
    if (mode !== "new") setMore(r.more);
    const newest = got.at(-1)?.at;
    if (mode !== "older" && newest && (!lastAt.current || newest > lastAt.current)) lastAt.current = newest;
  }, []);

  const poll = useEffectEvent(async () => {
    const asked = openRef.current;
    const first = !!asked && lastAt.current === null;
    try {
      const r = await call({ ...ctx, open: asked, after: asked ? lastAt.current ?? undefined : undefined });
      take(r, asked, first ? "first" : "new");
      if (first) setLoading(false);
    } catch {
      // Sem rede por um instante: a próxima volta tenta de novo, sem alarde.
    }
  });

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stop = false;
    const loop = async () => {
      if (stop) return;
      if (!document.hidden) await poll();
      if (stop) return;
      timer = setTimeout(loop, active ? (open ? PACE.reading : PACE.list) : PACE.closed);
    };
    const wake = () => { if (!document.hidden) { clearTimeout(timer); loop(); } };
    loop();
    document.addEventListener("visibilitychange", wake);
    return () => { stop = true; clearTimeout(timer); document.removeEventListener("visibilitychange", wake); };
  }, [key, active, open]);

  const setOpen = useCallback((channel: string | null) => {
    openRef.current = channel;
    lastAt.current = null;
    setOpenState(channel);
    setMessages([]);
    setMore(false);
    setError("");
    setLoading(!!channel);
  }, []);

  const send = async (text: string, attach?: AttachRequest) => {
    const asked = openRef.current;
    if (!asked || !me) return false;
    const tmp: ShownMessage = { id: `tmp-${crypto.randomUUID()}`, authorId: me, author: "", body: text || "Enviando anexo…", at: new Date().toISOString(), attachment: null, pending: true };
    setMessages((m) => [...m, tmp]);
    setError("");
    try {
      const r = await call({ ...ctx, open: asked, after: lastAt.current ?? undefined, send: text, ...(attach && { attach }) });
      setMessages((m) => m.filter((x) => x.id !== tmp.id));
      take(r, asked, lastAt.current === null ? "first" : "new");
      return true;
    } catch (e) {
      setMessages((m) => m.filter((x) => x.id !== tmp.id));
      setError((e as Error).message);
      return false;
    }
  };

  const loadOlder = async () => {
    const asked = openRef.current;
    const oldest = messages.find((m) => !m.pending)?.at;
    if (!asked || !oldest) return;
    try {
      take(await call({ ...ctx, open: asked, before: oldest }), asked, "older");
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const report = async (messageId: string, reason: string, note: string) => {
    const asked = openRef.current;
    if (!asked) return;
    await call({ ...ctx, open: asked, report: { messageId, reason, note } });
  };

  const unread = inbox.reduce((n, i) => n + (i.channel === open && active ? 0 : i.unread), 0);
  return { me, inbox, unread, open, setOpen, messages, more, loading, error, requests, send, loadOlder, report };
}
