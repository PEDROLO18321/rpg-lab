"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { Input, Select } from "@/components/kit";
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
    <div className="np-catalog">
      <div className="np-catalog__filters">
        <Input type="search" value={query} onChange={(e) => { setQuery(e.target.value); setLast(""); }} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} placeholder="Digite um nome…" aria-label={`Buscar em ${label}`} />
        <Select value={type} onChange={(e) => setType(e.target.value)} aria-label="Filtrar por tipo">
          <option value="">Todos os tipos</option>
          {types.map((t) => <option key={t}>{t}</option>)}
        </Select>
      </div>
      <p className="np-catalog__status" role="status">
        {last ? `${last} entrou na ficha.` : found.length > SHOWN ? `${found.length} resultados; a lista mostra os ${SHOWN} primeiros.` : `${found.length} ${found.length === 1 ? "resultado" : "resultados"}`}
      </p>
      <ul className="np-catalog__list" aria-label={label}>
        {found.slice(0, SHOWN).map((e, i) => (
          <li key={`${e.name}-${i}`}>
            <button type="button" onClick={() => { onPick(e); setLast(e.name); }}>
              <span>
                <b>{e.name}</b>
                <small>{[e.type, e.detail].filter(Boolean).join(" · ")}</small>
              </span>
              {e.attack?.damage && <em>{e.attack.damage}</em>}
              <Plus aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
