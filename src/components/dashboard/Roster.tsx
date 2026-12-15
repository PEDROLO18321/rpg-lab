"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, SearchX, Sparkles } from "lucide-react";
import { ButtonLink, Empty, Input, Segmented, Field } from "@/components/kit";
import { CharacterTile } from "./CharacterTile";
import type { CharacterSummary } from "./characterSummaries";
import "./dash.css";

type Order = "recent" | "name";

// Lista completa de personagens de um sistema. Busca e ordem rodam no cliente:
// a lista já veio inteira do servidor e um usuário raramente passa de algumas
// dezenas de fichas, então não vale uma ida ao banco por tecla.
// A barra de busca só aparece quando há o que filtrar.
export function Roster({
  items, createHref, createLabel, noun, nounPlural,
}: {
  items: CharacterSummary[];
  createHref: string;
  createLabel: string;
  noun: string;
  nounPlural: string;
}) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<Order>("recent");

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("pt-BR");
    const list = q
      ? items.filter((c) => c.name.toLocaleLowerCase("pt-BR").includes(q) || (c.line ?? "").toLocaleLowerCase("pt-BR").includes(q))
      : items;
    // `items` já vem do mais recente para o mais antigo.
    return order === "name" ? [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : list;
  }, [items, query, order]);

  if (items.length === 0) {
    return (
      <Empty
        icon={<Sparkles />}
        title={`Nenhum ${noun} por aqui`}
        action={<ButtonLink href={createHref} size="lg" icon={<Plus />}>{createLabel}</ButtonLink>}
      >
        Sua galeria está vazia. Monte um {noun} do zero, peça um pronto ou importe uma ficha exportada.
      </Empty>
    );
  }

  return (
    <div className="k-stack">
      {items.length >= 4 && (
        <div className="ds-toolbar">
          <Field label={`Buscar ${noun}`} htmlFor="roster-busca" className="ds-toolbar__search">
            <Input id="roster-busca" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nome, classe, origem…" />
          </Field>
          <div className="ds-toolbar__order">
            <span className="k-field__label">Ordem</span>
            <Segmented
              label="Ordenar lista"
              value={order}
              onChange={setOrder}
              options={[{ id: "recent", label: "Mais recentes" }, { id: "name", label: "A a Z" }]}
            />
          </div>
        </div>
      )}

      <p className="k-small" role="status" aria-live="polite">
        {query ? `${shown.length} de ${items.length} ${items.length === 1 ? noun : nounPlural}` : `${items.length} ${items.length === 1 ? noun : nounPlural}`}
      </p>

      {shown.length === 0 ? (
        <Empty icon={<SearchX />} title="Nada com esse nome">
          Nenhum {noun} bate com “{query}”. Confira a grafia ou limpe a busca.
        </Empty>
      ) : (
        <div className="k-grid k-stagger ds-min-280">
          {shown.map((c, i) => (
            <div key={c.id} style={{ ["--i" as string]: Math.min(i, 8) }}><CharacterTile c={c} /></div>
          ))}
          {!query && (
            <Link href={createHref} className="ds-newtile" style={{ ["--i" as string]: Math.min(shown.length, 8) }}>
              <span className="ds-newtile__plus"><Plus aria-hidden /></span>
              {createLabel}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
