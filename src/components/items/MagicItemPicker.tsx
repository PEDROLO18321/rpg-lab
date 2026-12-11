"use client";

// Busca no catálogo de itens mágicos do SRD 5.1 (só sistema 5E). Usada nos
// itens personalizados da ficha e nos itens da campanha do Mestre: quem chama
// decide o que fazer com o item escolhido (preencher o formulário).
import { useId, useState } from "react";
import {
  MAGIC_CATEGORIES, MAGIC_RARITIES, magicItemSummary, searchMagicItems,
  type MagicItem, type MagicItemCategory, type MagicItemRarity,
} from "@/lib/dnd/magicItems";
import { Icon } from "@/components/ui/Icon";
import "@/components/ui/ui.css";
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
    <section className="mipick" aria-labelledby={`${uid}-t`}>
      <div className="mipick__head">
        <p id={`${uid}-t`} className="mipick__title">Itens mágicos do catálogo</p>
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={onClose}>
          <Icon name="close" size={16} />Fechar
        </button>
      </div>
      <div className="mipick__filters">
        <label className="citems__field mipick__search">
          <span>Buscar</span>
          <input className="ui-input" type="search" value={query} placeholder="Bolsa de Contenção, Bag of Holding…" autoFocus
            onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="citems__field">
          <span>Categoria</span>
          <select className="ui-input" value={category} onChange={(e) => setCategory(e.target.value as MagicItemCategory | "")}>
            <option value="">Todas</option>
            {MAGIC_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="citems__field">
          <span>Raridade</span>
          <select className="ui-input" value={rarity} onChange={(e) => setRarity(e.target.value as MagicItemRarity | "")}>
            <option value="">Todas</option>
            {RARITY_FILTERS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
      </div>
      <p className="mipick__count" aria-live="polite">
        {found.length === 0 ? "Nenhum item encontrado."
          : found.length > SHOWN ? `Mostrando ${SHOWN} de ${found.length}. Refine a busca para ver os outros.`
          : `${found.length} ${found.length === 1 ? "item" : "itens"}.`}
      </p>
      {shown.length > 0 && (
        <ul className="mipick__list">
          {shown.map((it) => (
            <li key={it.id} className="mipick__item">
              <div className="mipick__info">
                <p className="mipick__name">{it.name}</p>
                <p className="mipick__meta">{magicItemSummary(it)}</p>
                <details className="mipick__details">
                  <summary>Descrição</summary>
                  <p className="citems__desc">{it.description}</p>
                </details>
              </div>
              <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" aria-label={`Escolher ${it.name}`} onClick={() => onPick(it)}>
                <Icon name="plus" size={16} />Escolher
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
