"use client";

import { useId, useState } from "react";
import { BookMarked, Package, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Empty, Field, Panel, Select } from "@/components/kit";
import { CampaignItemRolls, RollsEditor, rollsToSave } from "@/components/items/ItemRolls";
import { MagicItemPicker } from "@/components/items/MagicItemPicker";
import { magicItemText, type MagicItem } from "@/lib/dnd/magicItems";
import type { ItemRoll } from "@/lib/items/custom";
import type { DndApi } from "@/lib/dnd/useDndCampaign";
import type { DndCampaignItem } from "@/lib/dnd/dndCampaignClient";
import { Fold, TextField, ToolHead } from "../../mesa-ui";

type ItemType = DndCampaignItem["type"];
type ItemRarity = DndCampaignItem["rarity"];

const TYPE_OPTIONS: { value: ItemType; label: string }[] = [
  { value: "arma", label: "Arma" }, { value: "armadura", label: "Armadura" },
  { value: "magia", label: "Item mágico" }, { value: "consumível", label: "Consumível" }, { value: "misc", label: "Diversos" },
];
// A cor é só pista visual; o nome da raridade sempre aparece em texto.
const RARITY_OPTIONS: { value: ItemRarity; label: string; color: string }[] = [
  { value: "comum", label: "Comum", color: "#9a97ad" },
  { value: "incomum", label: "Incomum", color: "#4ade80" },
  { value: "raro", label: "Raro", color: "#5fa0ff" },
  { value: "muito raro", label: "Muito raro", color: "#c084fc" },
  { value: "lendário", label: "Lendário", color: "#ffc857" },
];
const rarityOf = (r: ItemRarity) => RARITY_OPTIONS.find((x) => x.value === r);

// Item do catálogo do SRD virando item da campanha. Artefato entra como
// lendário; raridade que varia entra como a menor possível (o mestre ajusta).
function catalogType(m: MagicItem): ItemType {
  if (m.category === "Arma") return "arma";
  if (m.category === "Armadura") return "armadura";
  if (m.category === "Poção" || m.category === "Pergaminho") return "consumível";
  return "magia";
}
function catalogRarity(m: MagicItem): ItemRarity {
  const r = m.rarity === "varia" ? m.rarities?.[0] : m.rarity;
  return r === "artefato" || !r ? "lendário" : r;
}

function blankItem() {
  return { name: "", description: "", type: "misc" as ItemType, rarity: "comum" as ItemRarity, sessionId: null as string | null, rolls: [{ id: "r1", label: "Dano", expr: "" }] as ItemRoll[] };
}

const sessionLabel = (s: { number: number; name: string }) => `Sessão ${s.number}${s.name ? ` · ${s.name}` : ""}`;

export function CampaignItems({ api }: { api: DndApi }) {
  const items = api.campaign.items;
  const sessions = api.campaign.sessions;
  const [filterType, setFilterType] = useState<ItemType | "todos">("todos");
  const [filterSession, setFilterSession] = useState<string>("todos");
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState(blankItem());
  const [picking, setPicking] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const typeFilterId = useId();
  const sessionFilterId = useId();
  const typeId = useId();
  const rarityId = useId();
  const linkId = useId();

  const shown = items.filter((item) => {
    if (filterType !== "todos" && item.type !== filterType) return false;
    if (filterSession === "campanha") return item.sessionId === null;
    if (filterSession !== "todos") return item.sessionId === filterSession;
    return true;
  });

  async function addItem() {
    if (!newItem.name.trim()) return;
    await api.addChild("items", { ...newItem, rolls: rollsToSave(newItem.rolls) });
    setNewItem(blankItem());
    setAdding(false);
  }
  function fromCatalog(m: MagicItem) {
    setNewItem({
      ...newItem, name: m.name, description: magicItemText(m), type: catalogType(m), rarity: catalogRarity(m),
      rolls: (m.rolls ?? []).map((r) => ({ ...r })),
    });
    setPicking(false);
  }
  function originOf(sid: string | null) {
    if (!sid) return "Geral";
    const s = sessions.find((x) => x.id === sid);
    return s ? sessionLabel(s) : "Sessão";
  }

  return (
    <div className="mz-tool">
      <ToolHead
        icon={<Package />}
        title="Itens da mesa"
        lead="Tudo o que pode cair na mão do grupo: tesouros, recompensas e achados, com as rolagens prontas para a hora do uso."
        actions={<Button variant={adding ? "secondary" : "primary"} icon={<Plus />} aria-expanded={adding} onClick={() => { setAdding((v) => !v); setNewItem(blankItem()); setPicking(false); }}>{adding ? "Fechar formulário" : "Novo item"}</Button>}
      />

      {adding && (
        <Panel title="Novo item" tone="glow" actions={!picking ? <Button size="sm" variant="ghost" icon={<BookMarked />} onClick={() => setPicking(true)}>Buscar no catálogo</Button> : undefined}>
          <div className="k-stack">
            {picking && <MagicItemPicker onPick={fromCatalog} onClose={() => setPicking(false)} />}
            <div className="mz-cols">
              <TextField wide label="Nome" value={newItem.name} onChange={(v) => setNewItem({ ...newItem, name: v })} placeholder="Como o grupo vai chamar o item" />
              <Field label="Categoria" htmlFor={typeId}>
                <Select id={typeId} value={newItem.type} onChange={(e) => setNewItem({ ...newItem, type: e.target.value as ItemType })}>
                  {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                </Select>
              </Field>
              <Field label="Raridade" htmlFor={rarityId}>
                <Select id={rarityId} value={newItem.rarity} onChange={(e) => setNewItem({ ...newItem, rarity: e.target.value as ItemRarity })}>
                  {RARITY_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </Select>
              </Field>
              <Field className="mz-span" label="Onde entra" htmlFor={linkId}>
                <Select id={linkId} value={newItem.sessionId ?? ""} onChange={(e) => setNewItem({ ...newItem, sessionId: e.target.value || null })}>
                  <option value="">Geral (a campanha toda)</option>
                  {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
                </Select>
              </Field>
              <TextField wide label="Descrição" area rows={3} value={newItem.description} onChange={(v) => setNewItem({ ...newItem, description: v })} placeholder="Propriedades, história, efeitos." />
            </div>
            <div className="k-stack">
              <span className="k-field__label">Rolagens do item</span>
              <RollsEditor value={newItem.rolls} onChange={(rolls) => setNewItem({ ...newItem, rolls })} idPrefix="novo-item" />
            </div>
            <div className="k-row mz-end">
              <Button variant="ghost" onClick={() => setAdding(false)}>Cancelar</Button>
              <Button variant="primary" disabled={!newItem.name.trim()} onClick={addItem}>Guardar item</Button>
            </div>
          </div>
        </Panel>
      )}

      <div className="mz-filters">
        <Field label="Categoria" htmlFor={typeFilterId}>
          <Select id={typeFilterId} value={filterType} onChange={(e) => setFilterType(e.target.value as ItemType | "todos")}>
            <option value="todos">Todas</option>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Origem" htmlFor={sessionFilterId}>
          <Select id={sessionFilterId} value={filterSession} onChange={(e) => setFilterSession(e.target.value)}>
            <option value="todos">Qualquer origem</option>
            <option value="campanha">Geral (a campanha toda)</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
          </Select>
        </Field>
      </div>

      {shown.length === 0 ? (
        <Empty icon={<Package />} title={items.length === 0 ? "Nenhum item cadastrado" : "Nenhum item neste filtro"}>
          {items.length === 0 ? "Cadastre o primeiro tesouro da mesa em “Novo item”." : "Afrouxe os filtros para ver o restante."}
        </Empty>
      ) : (
        <div className="mz-folds">
          {shown.map((item) => {
            const r = rarityOf(item.rarity);
            return (
              <Fold
                key={item.id}
                open={openId === item.id}
                onToggle={() => setOpenId(openId === item.id ? null : item.id)}
                lead={<span className="mz-dot" style={{ "--c": r?.color } as React.CSSProperties} aria-hidden />}
                title={item.name}
                sub={`${r?.label ?? item.rarity} · ${originOf(item.sessionId)}`}
                aside={<Badge>{TYPE_OPTIONS.find((t) => t.value === item.type)?.label ?? item.type}</Badge>}
              >
                <ItemEditor api={api} item={item} sessions={sessions} onDeleted={() => setOpenId(null)} />
              </Fold>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ItemEditor({ api, item, sessions, onDeleted }: { api: DndApi; item: DndCampaignItem; sessions: DndApi["campaign"]["sessions"]; onDeleted: () => void }) {
  const [d, setD] = useState(item);
  const set = (p: Partial<DndCampaignItem>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Partial<DndCampaignItem>) => api.editChild("items", item.id, p);
  const typeId = useId();
  const rarityId = useId();
  const linkId = useId();
  return (
    <div className="k-stack">
      <div className="mz-cols">
        <TextField wide label="Nome" value={d.name} onChange={(v) => set({ name: v })} onCommit={(v) => commit({ name: v })} />
        <Field label="Categoria" htmlFor={typeId}>
          <Select id={typeId} value={d.type} onChange={(e) => { const v = e.target.value as ItemType; set({ type: v }); commit({ type: v }); }}>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Raridade" htmlFor={rarityId}>
          <Select id={rarityId} value={d.rarity} onChange={(e) => { const v = e.target.value as ItemRarity; set({ rarity: v }); commit({ rarity: v }); }}>
            {RARITY_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
          </Select>
        </Field>
        <Field className="mz-span" label="Ligado à sessão" htmlFor={linkId}>
          <Select id={linkId} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
            <option value="">Geral (a campanha toda)</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
          </Select>
        </Field>
        <TextField wide label="Descrição" area rows={4} value={d.description} onChange={(v) => set({ description: v })} onCommit={(v) => commit({ description: v })} />
      </div>
      <CampaignItemRolls itemId={item.id} itemName={d.name} rolls={item.rolls} onSave={(rolls) => commit({ rolls })} />
      <div className="k-row mz-end">
        <Button size="sm" variant="danger" icon={<Trash2 />} onClick={() => { api.removeChild("items", item.id); onDeleted(); }}>Excluir item</Button>
      </div>
    </div>
  );
}
