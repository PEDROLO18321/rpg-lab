"use client";

// Itens personalizados da ficha — o mesmo painel nos seis sistemas. O jogador
// cria o item, escreve as rolagens dele ("Dano 2d6+3", "Cura 2d4+2") e rola
// dali mesmo. A lista inteira é gravada a cada mudança (PUT curto).
import { useState } from "react";
import type { RollOutcome } from "@/lib/dice/expression";
import { ITEM_KINDS, ITEM_LIMITS, cleanCustomItems, newId, type CustomItem, type ItemKind } from "@/lib/items/custom";
import { PlayCard } from "@/components/play/PlayCard";
import { Icon } from "@/components/ui/Icon";
import { magicItemKind, magicItemText, type MagicItem } from "@/lib/dnd/magicItems";
import { RollButtons, RollsEditor, rollsInvalid, rollsToSave } from "./ItemRolls";
import { MagicItemPicker } from "./MagicItemPicker";
import "@/components/ui/ui.css";
import "./items.css";

const KIND_LABEL = Object.fromEntries(ITEM_KINDS.map((k) => [k.id, k.label])) as Record<ItemKind, string>;

// Última lista gravada por ficha. As fichas desmontam o modo Jogar ao trocar
// de aba, e o `initial` que vem do servidor não sabe das mudanças feitas desde
// que a página abriu: sem isto, a lista voltaria velha e o próximo salvamento
// apagaria os itens novos.
const saved = new Map<string, CustomItem[]>();

function blank(): CustomItem {
  return { id: newId("i"), name: "", kind: "arma", description: "", quantity: 1, rolls: [{ id: newId("r"), label: "Dano", expr: "" }] };
}

/** Item do catálogo virando rascunho de item personalizado (o jogador revisa e salva). */
function fromCatalog(m: MagicItem): CustomItem {
  return {
    id: newId("i"), name: m.name.slice(0, ITEM_LIMITS.name), kind: magicItemKind(m),
    description: magicItemText(m).slice(0, ITEM_LIMITS.description), quantity: 1,
    rolls: (m.rolls ?? []).map((r) => ({ ...r, id: newId("r") })),
  };
}

export function CustomItemsPanel({ characterId, initial, onRoll, catalog }: {
  characterId: string;
  initial: unknown;
  onRoll?: (outcome: RollOutcome, label: string) => void;
  /** Liga o botão "Do catálogo" com os itens mágicos do SRD (só no 5E). */
  catalog?: "dnd";
}) {
  const [items, setItems] = useState<CustomItem[]>(() => saved.get(characterId) ?? cleanCustomItems(initial));
  const [draft, setDraft] = useState<CustomItem | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [picking, setPicking] = useState(false);

  async function persist(next: CustomItem[]) {
    const before = items;
    setItems(next);
    setStatus("saving");
    try {
      const res = await fetch(`/api/characters/${characterId}/items`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: next }),
      });
      if (!res.ok) throw new Error();
      const data = (await res.json()) as { items: unknown };
      const clean = cleanCustomItems(data.items);
      saved.set(characterId, clean);
      setItems(clean);
      setStatus("idle");
    } catch {
      setItems(before);
      setStatus("error");
    }
  }

  function save() {
    if (!draft || !draft.name.trim() || rollsInvalid(draft.rolls)) return;
    const item = { ...draft, name: draft.name.trim(), rolls: rollsToSave(draft.rolls) };
    const exists = items.some((i) => i.id === item.id);
    persist(exists ? items.map((i) => (i.id === item.id ? item : i)) : [...items, item]);
    setDraft(null);
  }

  function remove(id: string) {
    persist(items.filter((i) => i.id !== id));
    setDraft(null);
  }

  const full = items.length >= ITEM_LIMITS.items;
  const editingId = draft && items.some((i) => i.id === draft.id) ? draft.id : null;

  return (
    <PlayCard
      title="Itens personalizados"
      action={!draft && !full ? (
        <span className="citems__head-actions">
          {catalog === "dnd" && !picking && (
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setPicking(true)}>
              <Icon name="wand" size={16} />Do catálogo
            </button>
          )}
          <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm" onClick={() => { setPicking(false); setDraft(blank()); }}>
            <Icon name="plus" size={16} />Novo item
          </button>
        </span>
      ) : undefined}
    >
      {status === "error" && <p className="citems__error" role="alert">Não deu para salvar os itens. Tente de novo.</p>}
      {picking && !draft && !full && (
        <MagicItemPicker onClose={() => setPicking(false)} onPick={(m) => { setPicking(false); setDraft(fromCatalog(m)); }} />
      )}
      {draft && !editingId && <ItemForm draft={draft} setDraft={setDraft} onSave={save} onCancel={() => setDraft(null)} />}
      {items.length === 0 && !draft ? (
        <p className="citems__empty">Crie armas, poções e artefatos próprios, com a rolagem de dano ou efeito de cada um.</p>
      ) : (
        <ul className="citems">
          {items.map((it) => (
            <li key={it.id} className="citems__item">
              {editingId === it.id && draft ? (
                <ItemForm draft={draft} setDraft={setDraft} onSave={save} onCancel={() => setDraft(null)} onRemove={() => remove(it.id)} />
              ) : (
                <>
                  <div className="citems__head">
                    <p className="citems__name">{it.name}{it.quantity !== 1 && <span className="citems__qty"> ×{it.quantity}</span>}</p>
                    <span className="citems__kind">{KIND_LABEL[it.kind]}</span>
                    <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" aria-label={`Editar ${it.name}`} onClick={() => setDraft(structuredClone(it))}>
                      <Icon name="pencil" size={16} />
                    </button>
                  </div>
                  {it.description && <p className="citems__desc">{it.description}</p>}
                  <RollButtons rolls={it.rolls} itemName={it.name} onRoll={onRoll} />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {status === "saving" && <p className="citems__status">Salvando…</p>}
    </PlayCard>
  );
}

function ItemForm({ draft, setDraft, onSave, onCancel, onRemove }: {
  draft: CustomItem;
  setDraft: (d: CustomItem) => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const set = (p: Partial<CustomItem>) => setDraft({ ...draft, ...p });
  const invalid = !draft.name.trim() || rollsInvalid(draft.rolls);
  return (
    <form className="citems__form" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <div className="citems__grid">
        <label className="citems__field citems__field--wide">
          <span>Nome</span>
          <input className="ui-input" value={draft.name} maxLength={ITEM_LIMITS.name} placeholder="Lâmina rúnica" autoFocus onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="citems__field">
          <span>Tipo</span>
          <select className="ui-input" value={draft.kind} onChange={(e) => set({ kind: e.target.value as ItemKind })}>
            {ITEM_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
        <label className="citems__field">
          <span>Quantidade</span>
          <input className="ui-input" type="number" min={0} max={ITEM_LIMITS.quantity} value={draft.quantity}
            onChange={(e) => set({ quantity: Math.max(0, Math.min(ITEM_LIMITS.quantity, Math.trunc(Number(e.target.value) || 0))) })} />
        </label>
        <label className="citems__field citems__field--wide">
          <span>Descrição</span>
          <textarea className="ui-input citems__textarea" value={draft.description} maxLength={ITEM_LIMITS.description} placeholder="Propriedades, efeitos, de onde veio…"
            onChange={(e) => set({ description: e.target.value })} />
        </label>
      </div>
      <fieldset className="citems__rolls">
        <legend>Rolagens</legend>
        <RollsEditor value={draft.rolls} onChange={(rolls) => set({ rolls })} idPrefix={`ci-${draft.id}`} />
      </fieldset>
      <div className="citems__actions">
        {onRemove && <button type="button" className="ui-btn ui-btn--danger ui-btn--sm" onClick={onRemove}><Icon name="trash" size={16} />Excluir</button>}
        <span style={{ flex: 1 }} />
        <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="ui-btn ui-btn--primary ui-btn--sm" disabled={invalid}>Salvar item</button>
      </div>
    </form>
  );
}
