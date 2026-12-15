"use client";

import { useState } from "react";
import { Check, Minus, Plus, Search } from "lucide-react";
import { ALL_PHB_ITEMS, PICKER_GROUPS, WEAPONS, type PickerGroup } from "@/lib/dnd/items";
import { Badge, Button, Chip, Dialog, IconButton, Input } from "@/components/kit";
import type { SheetRow } from "./sheetShared";

// Catálogo de itens em janela. O pai faz a chamada à API (POST de equipamento);
// aqui só mora a busca, o filtro por grupo e a quantidade.
export function ItemPicker({ open, onClose, equipment, adding, onAdd }: {
  open: boolean;
  onClose: () => void;
  equipment: SheetRow["equipment"];
  adding: boolean;
  onAdd: (name: string, qty: number) => Promise<void>;
}) {
  const [search, setSearch] = useState("");
  const [group, setGroup] = useState<PickerGroup>("Tudo");
  const [qty, setQty] = useState(1);

  const items = ALL_PHB_ITEMS.filter((item) =>
    (group === "Tudo" || item.group === group) &&
    (search === "" || item.name.toLowerCase().includes(search.toLowerCase())));

  return (
    <Dialog open={open} onClose={onClose} size="lg" title="Guardar na mochila" footer={<Button onClick={onClose}>Concluir</Button>}>
      <div className="k-stack">
        <div className="ds-search">
          <Search aria-hidden />
          <Input autoFocus aria-label="Buscar item" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar pelo nome…" />
        </div>
        <div className="k-row" role="group" aria-label="Filtrar por grupo">
          {PICKER_GROUPS.map((g) => <Chip key={g} on={group === g} onClick={() => setGroup(g)}>{g}</Chip>)}
        </div>
        <div className="k-row">
          <span className="k-small">Quantidade ao adicionar</span>
          <IconButton label="Menos um" size="sm" onClick={() => setQty(Math.max(1, qty - 1))}><Minus /></IconButton>
          <b className="k-num" aria-live="polite">{qty}</b>
          <IconButton label="Mais um" size="sm" onClick={() => setQty(qty + 1)}><Plus /></IconButton>
        </div>
        <div className="k-list">
          {items.length === 0 && <div className="k-list__item"><span className="k-small">Nada com esse nome. Tente outra busca ou outro grupo.</span></div>}
          {items.map((item) => {
            const w = WEAPONS.find((x) => x.name === item.name);
            const has = equipment.some((e) => e.itemName === item.name);
            return (
              <div key={item.name} className="k-list__item">
                <span className="ds-grow">
                  <b>{item.name}</b>
                  <span className="ds-meta">
                    {item.group}{item.cost ? ` · ${item.cost}` : ""}{w ? ` · ${w.damage} ${w.damageType}` : ""}
                  </span>
                </span>
                {has && <Badge tone="good" icon={<Check />}>na mochila</Badge>}
                <Button size="sm" variant="secondary" disabled={adding} icon={<Plus />} onClick={async () => { await onAdd(item.name, qty); setQty(1); }}>
                  Adicionar
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </Dialog>
  );
}
