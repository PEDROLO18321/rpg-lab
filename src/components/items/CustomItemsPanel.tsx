"use client";

// Itens personalizados da ficha — o mesmo painel nos seis sistemas. O jogador
// cria o item, escreve as rolagens dele ("Dano 2d6+3", "Cura 2d4+2") e rola
// dali mesmo. A lista inteira é gravada a cada mudança (PUT curto).
import { useState } from "react";
import type { RollOutcome } from "@/lib/dice/expression";
import { ITEM_KINDS, ITEM_LIMITS, cleanCustomItems, newId, type CustomItem, type ItemKind } from "@/lib/items/custom";
import { PlayCard } from "@/components/play/PlayCard";
import { Pencil, Plus, Trash2, WandSparkles } from "lucide-react";
import { Badge, Button, Field, IconButton, Input, Select, Textarea } from "@/components/kit";
import { magicItemKind, magicItemText, type MagicItem } from "@/lib/dnd/magicItems";
import { RollButtons, RollsEditor, rollsInvalid, rollsToSave } from "./ItemRolls";
import { MagicItemPicker } from "./MagicItemPicker";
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
      title="Itens próprios"
      action={!draft && !full ? (
        <span className="it-actions">
          {catalog === "dnd" && !picking && (
            <Button size="sm" variant="ghost" icon={<WandSparkles />} onClick={() => setPicking(true)}>Buscar no catálogo</Button>
          )}
          <Button size="sm" icon={<Plus />} onClick={() => { setPicking(false); setDraft(blank()); }}>Criar item</Button>
        </span>
      ) : undefined}
    >
      {status === "error" && <p className="k-small" role="alert" style={{ color: "var(--danger)", marginBottom: "var(--sp-2)" }}>Os itens não foram salvos. Confira a conexão e tente de novo.</p>}
      {picking && !draft && !full && (
        <MagicItemPicker onClose={() => setPicking(false)} onPick={(m) => { setPicking(false); setDraft(fromCatalog(m)); }} />
      )}
      {draft && !editingId && <ItemForm draft={draft} setDraft={setDraft} onSave={save} onCancel={() => setDraft(null)} />}
      {items.length === 0 && !draft ? (
        <p className="k-text">Nenhum item ainda. Registre armas, poções e relíquias suas, cada uma com os dados de dano ou efeito prontos para rolar.</p>
      ) : (
        <ul className="it-list">
          {items.map((it) => (
            <li key={it.id} className="it-card">
              {editingId === it.id && draft ? (
                <ItemForm draft={draft} setDraft={setDraft} onSave={save} onCancel={() => setDraft(null)} onRemove={() => remove(it.id)} />
              ) : (
                <>
                  <div className="it-card__head">
                    <p className="it-card__name">{it.name}{it.quantity !== 1 && <span> ×{it.quantity}</span>}</p>
                    <Badge>{KIND_LABEL[it.kind]}</Badge>
                    <IconButton label={`Editar ${it.name}`} size="sm" onClick={() => setDraft(structuredClone(it))}><Pencil /></IconButton>
                  </div>
                  {it.description && <p className="it-card__desc">{it.description}</p>}
                  <RollButtons rolls={it.rolls} itemName={it.name} onRoll={onRoll} />
                </>
              )}
            </li>
          ))}
        </ul>
      )}
      {status === "saving" && <p className="k-small" role="status">Salvando…</p>}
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
    <form className="it-form" onSubmit={(e) => { e.preventDefault(); onSave(); }}>
      <div className="it-form__grid">
        <Field className="it-wide" label="Nome do item" htmlFor={`${draft.id}-n`}>
          <Input id={`${draft.id}-n`} value={draft.name} maxLength={ITEM_LIMITS.name} placeholder="Lâmina rúnica" autoFocus onChange={(e) => set({ name: e.target.value })} />
        </Field>
        <Field label="Categoria" htmlFor={`${draft.id}-k`}>
          <Select id={`${draft.id}-k`} value={draft.kind} onChange={(e) => set({ kind: e.target.value as ItemKind })}>
            {ITEM_KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </Select>
        </Field>
        <Field label="Quantidade" htmlFor={`${draft.id}-q`}>
          <Input id={`${draft.id}-q`} type="number" min={0} max={ITEM_LIMITS.quantity} value={draft.quantity}
            onChange={(e) => set({ quantity: Math.max(0, Math.min(ITEM_LIMITS.quantity, Math.trunc(Number(e.target.value) || 0))) })} />
        </Field>
        <Field className="it-wide" label="Descrição" htmlFor={`${draft.id}-d`}>
          <Textarea id={`${draft.id}-d`} rows={3} value={draft.description} maxLength={ITEM_LIMITS.description} placeholder="Propriedades, efeitos, de onde veio…"
            onChange={(e) => set({ description: e.target.value })} />
        </Field>
      </div>
      <fieldset>
        <legend>Rolagens do item</legend>
        <RollsEditor value={draft.rolls} onChange={(rolls) => set({ rolls })} idPrefix={`ci-${draft.id}`} />
      </fieldset>
      <div className="it-form__acts">
        {onRemove && <Button size="sm" variant="danger" icon={<Trash2 />} onClick={onRemove}>Apagar item</Button>}
        <span />
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
        <Button size="sm" variant="primary" type="submit" disabled={invalid}>Guardar item</Button>
      </div>
    </form>
  );
}
