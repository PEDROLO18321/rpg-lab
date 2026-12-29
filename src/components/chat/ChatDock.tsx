"use client";

// Chat de todo o site: um botão no canto com as não lidas e, aberto, as
// conversas com amigos e de todas as mesas da pessoa, por cima da página.
import { useEffect, useId, useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { IconButton } from "@/components/kit";
import { ChatPanel } from "./ChatPanel";
import { OPEN_CHAT } from "./openChat";
import { useChat } from "./useChat";
import "./chat.css";

const SITE = { global: true };

export function ChatDock() {
  const [open, setOpen] = useState(false);
  const chat = useChat(SITE, open);
  const { setOpen: openTalk } = chat;
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    // Esc dentro do cartão de perfil fecha só o cartão.
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !(e.target as Element).closest?.('[role="dialog"]')) setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  // "Conversar" no perfil ou na lista de amigos abre aqui a conversa certa.
  useEffect(() => {
    const onOpen = (e: Event) => { setOpen(true); openTalk((e as CustomEvent<string>).detail); };
    window.addEventListener(OPEN_CHAT, onOpen);
    return () => window.removeEventListener(OPEN_CHAT, onOpen);
  }, [openTalk]);

  const badge = chat.unread + chat.requests;
  return (
    <div className="ch-dock">
      <section id={panelId} className="ch-dock__panel" aria-label="Chat" hidden={!open}>
        <header className="ch-dock__head">
          <h2 className="k-h3">Chat</h2>
          <IconButton size="sm" label="Fechar chat" onClick={() => setOpen(false)}><X /></IconButton>
        </header>
        <ChatPanel chat={chat} />
      </section>
      <button type="button" className="ch-dock__fab" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
        <MessageCircle aria-hidden />
        <span>Chat</span>
        {badge > 0 && <span className="ch-count" aria-label={`${badge} novidades`}>{badge > 99 ? "99+" : badge}</span>}
      </button>
    </div>
  );
}
