"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import type { CatalogEntry } from "./model";

const SHOWN = 40;
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

interface Props<T extends CatalogEntry> {
  entries: T[];
  label: string;
  onPick: (entry: T) => void;
}

/** Busca no catálogo do sistema, com filtro por tipo de item. */
export function CatalogPicker<T extends CatalogEntry>({ entries, label, onPick }: Props<T>) {
  const [query, setQuery] = useState("");
  const [type, setType] = useState("");
  const [last, setLast] = useState("");

  const types = useMemo(() => [...new Set(entries.map((e) => e.type))], [entries]);
  const found = useMemo(() => {
    const q = plain(query.trim());
    return entries.filter((e) => (!type || e.type === type) && (!q || plain(`${e.name} ${e.type} ${e.detail}`).includes(q)));
  }, [entries, query, type]);

  return (
    <div className="npc-catalog">
      <div className="npc-catalog__filters">
        <input className="ui-input" type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLast(""); }} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} placeholder="Buscar por nome…" aria-label={`Buscar: ${label}`} />
        <select className="ui-input" value={type} onChange={(e) => setType(e.target.value)} aria-label="Tipo">
          <option value="">Todos os tipos</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </select>
      </div>
      <p className="npc-catalog__status" role="status">
        {last ? `${last} foi para a ficha.` : found.length > SHOWN ? `${found.length} resultados. Os ${SHOWN} primeiros estão na lista.` : `${found.length} ${found.length === 1 ? "resultado" : "resultados"}`}
      </p>
      <ul className="npc-catalog__list" aria-label={label}>
        {found.slice(0, SHOWN).map((e, i) => (
          <li key={`${e.name}-${i}`}>
            <button type="button" onClick={() => { onPick(e); setLast(e.name); }}>
              <span>
                <b>{e.name}</b>
                <small>{[e.type, e.detail].filter(Boolean).join(" · ")}</small>
              </span>
              {e.attack?.damage && <em>{e.attack.damage}</em>}
              <Icon name="plus" size={16} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
