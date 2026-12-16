"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Plus, SearchX, Sparkles } from "lucide-react";
import { Button, ButtonLink, Chip, Empty, Field, Input, Segmented } from "@/components/kit";
import { ALL_SYSTEMS, type PlaySystem } from "@/components/play/theme";
import { SYSTEM_NAME } from "@/components/ui/systemArt";
import { CharacterTile } from "./CharacterTile";
import type { CharacterSummary } from "./characterSummaries";
import "./dash.css";

type Order = "recent" | "name";

const PAGE = 12;

// Lista de personagens de um sistema ou, no Salão (sem `create`), de todos eles:
// aí cada cartão diz o sistema e surge o filtro. Busca e ordem rodam no cliente:
// a lista já veio inteira do servidor e um usuário raramente passa de algumas
// dezenas de fichas, então não vale uma ida ao banco por tecla.
// A barra de busca só aparece quando há o que filtrar.
export function Roster({
  items, create, noun, nounPlural,
}: {
  items: CharacterSummary[];
  create?: { href: string; label: string };
  noun: string;
  nounPlural: string;
}) {
  const [query, setQuery] = useState("");
  const [order, setOrder] = useState<Order>("recent");
  const [system, setSystem] = useState<PlaySystem | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const present = create ? [] : ALL_SYSTEMS.filter((s) => items.some((c) => c.system === s));

  const shown = useMemo(() => {
    const q = query.trim().toLocaleLowerCase("pt-BR");
    // A última ficha do sistema filtrado pode ter sido excluída: aí vale "todos".
    const some = system && items.some((c) => c.system === system);
    const pool = some ? items.filter((c) => c.system === system) : items;
    const list = q
      ? pool.filter((c) => c.name.toLocaleLowerCase("pt-BR").includes(q) || (c.line ?? "").toLocaleLowerCase("pt-BR").includes(q))
      : pool;
    // `items` já vem do mais recente para o mais antigo.
    return order === "name" ? [...list].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")) : list;
  }, [items, query, order, system]);

  if (items.length === 0) {
    return (
      <Empty
        icon={<Sparkles />}
        title={`Nenhum ${noun} por aqui`}
        action={create && <ButtonLink href={create.href} variant="primary" size="lg" icon={<Plus />}>{create.label}</ButtonLink>}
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

      {present.length > 1 && (
        <div className="k-row ds-gap-sm" role="group" aria-label="Filtrar por sistema">
          <Chip on={system === null} onClick={() => setSystem(null)}>Todos</Chip>
          {present.map((s) => <Chip key={s} on={system === s} onClick={() => setSystem(s)}>{SYSTEM_NAME[s]}</Chip>)}
        </div>
      )}

      <p className="k-small" role="status" aria-live="polite">
        {shown.length < items.length ? `${shown.length} de ${items.length} ${items.length === 1 ? noun : nounPlural}` : `${items.length} ${items.length === 1 ? noun : nounPlural}`}
      </p>

      {shown.length === 0 ? (
        <Empty icon={<SearchX />} title="Nada com esse nome">
          Nenhum {noun} bate com “{query}”. Confira a grafia, limpe a busca ou troque o filtro.
        </Empty>
      ) : (
        <>
          <div className="k-grid ds-min-250">
            {shown.slice(0, limit).map((c) => <CharacterTile key={c.id} c={c} showSystem={!create} />)}
            {create && !query && shown.length <= limit && (
              <Link href={create.href} className="ds-newtile">
                <span className="ds-newtile__plus"><Plus aria-hidden /></span>
                {create.label}
              </Link>
            )}
          </div>
          {shown.length > limit && <Button variant="secondary" onClick={() => setLimit(shown.length)}>Mostrar todos ({shown.length})</Button>}
        </>
      )}
    </div>
  );
}
