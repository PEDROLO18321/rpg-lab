"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// Peças com estado/efeito do kit.

export interface TabItem<T extends string> { id: T; label: ReactNode; icon?: ReactNode; count?: number }

/** Abas horizontais em pílula. Controladas: quem usa guarda o valor. */
export function Tabs<T extends string>({ items, value, onChange, label }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const onKey = (e: React.KeyboardEvent) => {
    const i = items.findIndex((t) => t.id === value);
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const next = items[(n + items.length) % items.length];
    onChange(next.id);
    ref.current?.querySelector<HTMLButtonElement>(`[data-tab="${next.id}"]`)?.focus();
  };
  return (
    <div ref={ref} className="k-tabs" role="tablist" tabIndex={-1} aria-label={label} onKeyDown={onKey}>
      {items.map((t) => (
        <button key={t.id} type="button" role="tab" data-tab={t.id} aria-selected={t.id === value} tabIndex={t.id === value ? 0 : -1} className="k-tab" onClick={() => onChange(t.id)}>
          {t.icon}{t.label}{t.count != null && <span className="k-tab__count">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/** Escolha exclusiva compacta. */
export function Segmented<T extends string>({ options, value, onChange, label }: { options: { id: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="k-seg" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>{o.label}</button>
      ))}
    </div>
  );
}

/** Área de trabalho: abas verticais à esquerda (horizontais no celular). */
export function Workspace<T extends string>({ items, value, onChange, label, children }: { items: TabItem<T>[]; value: T; onChange: (v: T) => void; label: string; children: ReactNode }) {
  return (
    <div className="k-ws">
      <div className="k-ws__nav" role="tablist" aria-label={label} aria-orientation="vertical">
        {items.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={t.id === value} className="k-ws__item" onClick={() => onChange(t.id)}>
            {t.icon}<span style={{ flex: 1 }}>{t.label}</span>{t.count != null && <span className="k-tab__count">{t.count}</span>}
          </button>
        ))}
      </div>
      <div className="k-ws__body" key={value} role="tabpanel">{children}</div>
    </div>
  );
}

/** Modal: portal na casca, Esc fecha, foco entra no diálogo e volta ao sair. */
export function Dialog({ open, onClose, title, children, footer, size }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; footer?: ReactNode; size?: "lg" }) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  // Só ao abrir: quem usa costuma passar um `onClose` novo a cada tecla, e refazer isto
  // tiraria o foco do campo no meio da digitação.
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!box.current?.contains(prev)) box.current?.focus();
    return () => { document.body.style.overflow = overflow; prev?.focus?.(); };
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div className="k-dialog-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={id} className={`k-dialog${size === "lg" ? " k-dialog--lg" : ""}`}>
        <div className="k-dialog__head">
          <h2 id={id} className="k-h2">{title}</h2>
          <button type="button" className="k-iconbtn k-iconbtn--sm" aria-label="Fechar" onClick={onClose}><X /></button>
        </div>
        <div className="k-dialog__body">{children}</div>
        {footer && <div className="k-dialog__foot">{footer}</div>}
      </div>
    </div>,
    // Dentro da casca, não no body: é dela que vem a cor do sistema (--accent*).
    document.querySelector(".sh") ?? document.body,
  );
}
