"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Dices, X } from "lucide-react";
import { IconButton } from "@/components/kit";
import "./mesa.css";

/**
 * Dados do mestre numa gaveta que flutua sobre qualquer aba da Mesa. O conteúdo
 * (o rolador de cada sistema) continua montado ao fechar, para guardar o histórico.
 */
export function DiceDrawer({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="mesa-drawer">
      {used && (
        <section id={panelId} className="mesa-drawer__panel" aria-label="Dados do mestre" hidden={!open}>
          <header className="k-row k-row--between">
            <h2 className="k-h3">Dados do mestre</h2>
            <IconButton size="sm" label="Fechar dados" onClick={() => setOpen(false)}><X /></IconButton>
          </header>
          {children}
        </section>
      )}
      <button type="button" className="mesa-drawer__fab" aria-expanded={open} aria-controls={used ? panelId : undefined} onClick={() => { setUsed(true); setOpen((v) => !v); }}>
        <Dices aria-hidden />
        <span>Dados</span>
      </button>
    </div>
  );
}
