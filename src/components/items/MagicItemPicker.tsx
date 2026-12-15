"use client";

// Busca no catálogo de itens mágicos do SRD 5.1 (só sistema 5E). Usada nos
// itens personalizados da ficha e nos itens da campanha do Mestre: quem chama
// decide o que fazer com o item escolhido (preencher o formulário).
import { useId, useState } from "react";
import {
  MAGIC_CATEGORIES, MAGIC_RARITIES, magicItemSummary, searchMagicItems,
  type MagicItem, type MagicItemCategory, type MagicItemRarity,
} from "@/lib/dnd/magicItems";
import { Plus, X } from "lucide-react";
import { Button, Field, Input, Select } from "@/components/kit";
import "./items.css";

const SHOWN = 30;
const RARITY_FILTERS = MAGIC_RARITIES.filter((r) => r !== "varia");

export function MagicItemPicker({ onPick, onClose }: { onPick: (item: MagicItem) => void; onClose: () => void }) {
  const uid = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<MagicItemCategory | "">("");
  const [rarity, setRarity] = useState<MagicItemRarity | "">("");
  const found = searchMagicItems({ query, category, rarity });
  const shown = found.slice(0, SHOWN);

  return (
    <section className="it-pick" aria-labelledby={`${uid}-t`}>
      <div className="it-pick__head">
        <p id={`${uid}-t`} className="it-pick__title">Catálogo de itens mágicos</p>
        <Button size="sm" variant="ghost" icon={<X />} onClick={onClose}>Fechar catálogo</Button>
      </div>
      <div className="it-pick__filters">
        <Field className="it-pick__search" label="Buscar" htmlFor={`${uid}-q`}>
          <Input id={`${uid}-q`} type="search" value={query} placeholder="Nome do item, em português ou inglês" autoFocus
            onChange={(e) => setQuery(e.target.value)} />
        </Field>
        <Field label="Categoria" htmlFor={`${uid}-c`}>
          <Select id={`${uid}-c`} value={category} onChange={(e) => setCategory(e.target.value as MagicItemCategory | "")}>
            <option value="">Todas</option>
            {MAGIC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </Field>
        <Field label="Raridade" htmlFor={`${uid}-r`}>
          <Select id={`${uid}-r`} value={rarity} onChange={(e) => setRarity(e.target.value as MagicItemRarity | "")}>
            <option value="">Todas</option>
            {RARITY_FILTERS.map((r) => <option key={r} value={r}>{r}</option>)}
          </Select>
        </Field>
      </div>
      <p className="k-small" aria-live="polite">
        {found.length === 0 ? "Nada com essa busca."
          : found.length > SHOWN ? `Mostrando ${SHOWN} de ${found.length}. Refine a busca para ver os outros.`
          : `${found.length} ${found.length === 1 ? "item" : "itens"}.`}
      </p>
      {shown.length > 0 && (
        <ul className="it-pick__list">
          {shown.map((it) => (
            <li key={it.id} className="it-pick__item">
              <div className="it-pick__info">
                <p className="it-pick__name">{it.name}</p>
                <p className="it-pick__meta">{magicItemSummary(it)}</p>
                <details>
                  <summary>Descrição</summary>
                  <p className="it-card__desc">{it.description}</p>
                </details>
              </div>
              <Button size="sm" icon={<Plus />} aria-label={`Usar ${it.name}`} onClick={() => onPick(it)}>Usar</Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
