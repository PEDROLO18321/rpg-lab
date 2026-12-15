"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import "./mesa.css";

export interface MesaTab<T extends string> { id: T; label: string; icon: ReactNode; count?: number }
export interface MesaGroup<T extends string> { label: string; tabs: MesaTab<T>[] }

/**
 * Área de trabalho da Mesa: abas verticais agrupadas, no visual do Workspace do
 * kit. Cada painel é montado na primeira visita e depois só escondido, para a
 * rodada da iniciativa e o texto em edição não se perderem ao trocar de aba.
 */
export function MesaWorkspace<T extends string>({ groups, value, onChange, label, render }: {
  groups: MesaGroup<T>[]; value: T; onChange: (v: T) => void; label: string; render: (id: T) => ReactNode;
}) {
  const uid = useId();
  const [seen, setSeen] = useState<T[]>([value]);
  if (!seen.includes(value)) setSeen([...seen, value]);
  const nav = useRef<HTMLDivElement>(null);
  const all = groups.flatMap((g) => g.tabs);

  // No celular as abas viram uma faixa que rola: traz a aba ativa para a vista.
  useEffect(() => {
    const el = nav.current, tab = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && tab) el.scrollLeft += tab.getBoundingClientRect().left - el.getBoundingClientRect().left - (el.clientWidth - tab.clientWidth) / 2;
  }, [value]);

  function onKey(e: KeyboardEvent) {
    const i = all.findIndex((t) => t.id === value);
    const n = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? all.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const next = all[(n + all.length) % all.length].id;
    onChange(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }

  return (
    <div className="k-ws mesa-ws">
      <div ref={nav} className="k-ws__nav" role="tablist" tabIndex={-1} aria-label={label} aria-orientation="vertical" onKeyDown={onKey}>
        {groups.map((g) => (
          <div key={g.label} className="mesa-ws__set" role="presentation">
            <span className="mesa-ws__group" role="presentation">{g.label}</span>
            {g.tabs.map((t) => (
              <button
                key={t.id} id={`${uid}-tab-${t.id}`} type="button" role="tab" className="k-ws__item"
                aria-selected={t.id === value} aria-controls={`${uid}-panel-${t.id}`} tabIndex={t.id === value ? 0 : -1}
                onClick={() => onChange(t.id)}
              >
                {t.icon}<span style={{ flex: 1 }}>{t.label}</span>
                {t.count != null && t.count > 0 && <span className="k-tab__count">{t.count}</span>}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="mesa-ws__panels">
        {all.filter((t) => seen.includes(t.id)).map((t) => (
          <div key={t.id} id={`${uid}-panel-${t.id}`} role="tabpanel" aria-labelledby={`${uid}-tab-${t.id}`} hidden={t.id !== value} className="k-ws__body">
            {render(t.id)}
          </div>
        ))}
      </div>
    </div>
  );
}
