"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { CATEGORY_LABEL, CATEGORY_ORDER, ITEM_BY_ID, ITEMS, type ItemCategory } from "@/lib/starwars/items";
import { Button, IconButton, Input, Select } from "@/components/kit";
import { InfoRow, Line, Rows } from "@/components/play/rows";
import { itemNote } from "../_ficha/model";
import type { BagItem } from "../_ficha/state";

/** Mochila do Jogar: o que carrega, item avulso e o catálogo, tudo em linhas. */
export function Pack({ items, onChange }: { items: BagItem[]; onChange: (next: BagItem[]) => void }) {
  const [own, setOwn] = useState("");
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<ItemCategory | "">("");

  const change = (id: string, p: Partial<BagItem>) => onChange(items.map((e) => (e.id === id ? { ...e, ...p } : e)));

  function take(itemId: string) {
    const had = items.find((e) => e.itemId === itemId);
    if (had) change(had.id, { qty: had.qty + 1 });
    else onChange([...items, { id: crypto.randomUUID(), name: ITEM_BY_ID[itemId].name, qty: 1, itemId }]);
  }
  function addOwn() {
    if (!own.trim()) return;
    onChange([...items, { id: crypto.randomUUID(), name: own.trim(), qty: 1 }]);
    setOwn("");
  }

  const term = search.trim().toLowerCase();
  const found = ITEMS.filter((it) => (!cat || it.category === cat) && (!term || it.name.toLowerCase().includes(term)));

  return (
    <>
      <Rows title="Carga" hint={`${items.length} ${items.length === 1 ? "item" : "itens"}`}>
        {items.map((e) => {
          const item = e.itemId ? ITEM_BY_ID[e.itemId] : undefined;
          return (
            <InfoRow
              key={e.id} on={e.equipped} name={e.name}
              meta={item ? [CATEGORY_LABEL[item.category], itemNote(item), item.special].filter(Boolean).join(" · ") : "Item avulso"}
            >
              {item && (
                <Button size="sm" variant={e.equipped ? "primary" : "secondary"} aria-pressed={!!e.equipped} onClick={() => change(e.id, { equipped: !e.equipped })}>
                  {e.equipped ? "Equipado" : "Equipar"}
                </Button>
              )}
              <IconButton size="sm" label={`Diminuir quantidade de ${e.name}`} disabled={e.qty <= 1} onClick={() => change(e.id, { qty: e.qty - 1 })}><Minus /></IconButton>
              <b className="k-num">{e.qty}</b>
              <IconButton size="sm" label={`Aumentar quantidade de ${e.name}`} onClick={() => change(e.id, { qty: e.qty + 1 })}><Plus /></IconButton>
              <Button size="sm" variant="ghost" aria-label={`Descartar ${e.name}`} onClick={() => onChange(items.filter((x) => x.id !== e.id))}>Descartar</Button>
            </InfoRow>
          );
        })}
        {items.length === 0 && <InfoRow name="Mochila vazia" meta="Pegue algo do catálogo abaixo ou guarde um item avulso." />}
      </Rows>

      <div className="dl">
        <Line label="Item avulso" hint="Fora do catálogo">
          <form className="wx-add" onSubmit={(e) => { e.preventDefault(); addOwn(); }}>
            <Input aria-label="Nome do item avulso" value={own} maxLength={80} placeholder="Ex.: Comunicador roubado" onChange={(e) => setOwn(e.target.value)} />
            <Button type="submit" variant="secondary" icon={<Plus />} disabled={!own.trim()}>Guardar</Button>
          </form>
        </Line>
        <Line label="Catálogo" hint={`${found.length} ${found.length === 1 ? "item" : "itens"}`}>
          <div className="wx-add">
            <Input type="search" aria-label="Buscar no catálogo" placeholder="Buscar no catálogo…" value={search} onChange={(e) => setSearch(e.target.value)} />
            <Select aria-label="Categoria" value={cat} onChange={(e) => setCat(e.target.value as ItemCategory | "")}>
              <option value="">Todas as categorias</option>
              {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </Select>
          </div>
        </Line>
        <ul className="dl-rows wx-catalog">
          {found.map((it) => (
            <InfoRow key={it.id} name={it.name} meta={[CATEGORY_LABEL[it.category], it.rarity, itemNote(it) || it.description].join(" · ")}>
              <IconButton size="sm" label={`Pôr ${it.name} na mochila`} onClick={() => take(it.id)}><Plus /></IconButton>
            </InfoRow>
          ))}
          {found.length === 0 && <InfoRow name="Nada com esse nome no catálogo" />}
        </ul>
      </div>
    </>
  );
}
