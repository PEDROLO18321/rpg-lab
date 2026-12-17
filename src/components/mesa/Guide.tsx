"use client";

import { useState } from "react";
import { BookMarked, Search } from "lucide-react";
import { Empty, Input } from "@/components/kit";
import { Fold } from "./Fold";
import { ToolHead } from "./MesaFrame";

export interface Row { term: string; text: string }
export interface Block { heading?: string; intro?: string; rows: Row[] }
export interface Section { id: string; title: string; note?: string; blocks: Block[] }

const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

/** Consulta de regras com busca: aberta durante a sessão, sem folhear o livro. */
export function Guide({ sections, title, lead }: { sections: Section[]; title: string; lead: string }) {
  const [open, setOpen] = useState<string | null>(sections[0]?.id ?? null);
  const [q, setQ] = useState("");
  const query = norm(q.trim());

  const view = query
    ? sections
        .map((s) => ({
          ...s,
          blocks: s.blocks
            .map((b) => ({ ...b, rows: b.rows.filter((r) => norm(`${r.term} ${r.text}`).includes(query)) }))
            .filter((b) => b.rows.length > 0),
        }))
        .filter((s) => s.blocks.length > 0)
    : sections;

  return (
    <div className="mesa-tool">
      <ToolHead icon={<BookMarked />} title={title} lead={lead} />
      <Input type="search" aria-label="Buscar nas regras" placeholder="Buscar uma regra: ferimento, fogo, loucura…" value={q} onChange={(e) => setQ(e.target.value)} />
      {view.length === 0 ? (
        <Empty icon={<Search />} title="Nenhuma regra com esse termo">Tente uma palavra mais curta ou limpe a busca.</Empty>
      ) : (
        <div className="mesa-list">
          {view.map((s) => (
            <Fold key={s.id} open={query ? true : open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} title={s.title} sub={s.note}>
              {s.blocks.map((b, i) => (
                <section key={i}>
                  {b.heading && <h3 className="mesa-rules__title">{b.heading}</h3>}
                  {b.intro && <p className="k-small" style={{ marginBottom: "var(--sp-2)", fontStyle: "italic" }}>{b.intro}</p>}
                  <dl className="mesa-rules">
                    {b.rows.map((r, j) => (
                      <div key={j} className="mesa-rule"><dt>{r.term}</dt><dd>{r.text}</dd></div>
                    ))}
                  </dl>
                </section>
              ))}
            </Fold>
          ))}
        </div>
      )}
    </div>
  );
}
