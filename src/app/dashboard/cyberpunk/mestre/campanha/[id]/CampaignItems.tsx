"use client";

import { useId, useState } from "react";
import { Gem, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Dialog, Empty, Field, Input, Panel, Select, Textarea } from "@/components/kit";
import { CampaignItemRolls, RollsEditor, rollsToSave } from "@/components/items/ItemRolls";
import type { ItemRoll } from "@/lib/items/custom";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import type { CyberpunkCampaignItem } from "@/lib/cyberpunk/cyberpunkCampaignClient";
import { Fold, ToolHead } from "./mesa-parts";

type ItemType = CyberpunkCampaignItem["type"];
type ItemRarity = CyberpunkCampaignItem["rarity"];
type Tone = "neutral" | "good" | "accent" | "brand" | "gold";

const TYPE_OPTIONS: { value: ItemType; label: string }[] = [
  { value: "arma", label: "Arma" }, { value: "armadura", label: "Armadura" }, { value: "cyberware", label: "Cyberware" },
  { value: "equipamento", label: "Equipamento" }, { value: "misc", label: "Diversos" },
];
const RARITY_OPTIONS: { value: ItemRarity; label: string; tone: Tone }[] = [
  { value: "comum", label: "Comum", tone: "neutral" },
  { value: "incomum", label: "Incomum", tone: "good" },
  { value: "raro", label: "Raro", tone: "accent" },
  { value: "muito raro", label: "Muito raro", tone: "brand" },
  { value: "lendário", label: "Lendário", tone: "gold" },
];
const rarityOf = (r: ItemRarity) => RARITY_OPTIONS.find((x) => x.value === r);

function blankItem() {
  return { name: "", description: "", type: "misc" as ItemType, rarity: "comum" as ItemRarity, sessionId: null as string | null, rolls: [{ id: "r1", label: "Dano", expr: "" }] as ItemRoll[] };
}

export function CampaignItems({ api }: { api: CyberpunkApi }) {
  const items = api.campaign.items;
  const sessions = api.campaign.sessions;
  const uid = useId();
  const [filterType, setFilterType] = useState<ItemType | "todos">("todos");
  const [filterSession, setFilterSession] = useState<string>("todos");
  const [adding, setAdding] = useState(false);
  const [newItem, setNewItem] = useState(blankItem());
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = items.filter((item) => {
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
  function sessionName(sid: string | null) {
    if (!sid) return "Geral";
    const s = sessions.find((x) => x.id === sid);
    return s ? `Sessão ${s.number}${s.name ? ` · ${s.name}` : ""}` : "Sessão";
  }

  return (
    <div className="cpm-tool">
      <ToolHead
        icon={<Gem />}
        title="Tesouro"
        lead="Itens que o grupo pode achar, comprar ou perder. Dê a cada um suas rolagens (dano, cura…) para rolar direto daqui."
        actions={<Button variant="primary" icon={<Plus />} onClick={() => { setNewItem(blankItem()); setAdding(true); }}>Novo item</Button>}
      />

      <div className="cpm-form2">
        <Field label="Tipo" htmlFor={`${uid}-ft`}>
          <Select id={`${uid}-ft`} value={filterType} onChange={(e) => setFilterType(e.target.value as ItemType | "todos")}>
            <option value="todos">Todos os tipos</option>
            {TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Origem" htmlFor={`${uid}-fs`}>
          <Select id={`${uid}-fs`} value={filterSession} onChange={(e) => setFilterSession(e.target.value)}>
            <option value="todos">Qualquer origem</option>
            <option value="campanha">Geral (sem sessão)</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>Sessão {s.number}{s.name ? ` · ${s.name}` : ""}</option>)}
          </Select>
        </Field>
      </div>

      {filtered.length === 0 ? (
        <Panel><Empty icon={<Gem />} title={items.length === 0 ? "O baú está vazio" : "Nenhum item com esses filtros"}>
          {items.length === 0 ? "Cadastre armas, equipamentos e relíquias para ter tudo à mão quando os jogadores revistarem algo." : "Mude os filtros para ver os demais itens."}
        </Empty></Panel>
      ) : (
        <div className="cpm-stack">
          {filtered.map((item) => {
            const rar = rarityOf(item.rarity);
            return (
              <Fold
                key={item.id}
                open={expandedId === item.id}
                onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
                title={item.name}
                sub={`${TYPE_OPTIONS.find((t) => t.value === item.type)?.label ?? item.type} · ${sessionName(item.sessionId)}`}
                aside={<Badge tone={rar?.tone ?? "neutral"}>{rar?.label ?? item.rarity}</Badge>}
              >
                <ItemEditor api={api} item={item} sessions={sessions} onDeleted={() => setExpandedId(null)} />
              </Fold>
            );
          })}
        </div>
      )}

      <Dialog
        open={adding} onClose={() => setAdding(false)} size="lg" title="Novo item"
        footer={<><Button variant="ghost" onClick={() => setAdding(false)}>Cancelar</Button><Button variant="primary" disabled={!newItem.name.trim()} onClick={addItem}>Guardar item</Button></>}
      >
        <div className="k-stack">
          <div className="cpm-form2">
            <Field label="Nome" htmlFor={`${uid}-n`} className="cpm-wide">
              <Input id={`${uid}-n`} autoFocus value={newItem.name} placeholder="Ex: Pistola customizada do Cinzas" onChange={(e) => setNewItem({ ...newItem, name: e.target.value })} />
            </Field>
            <Field label="Tipo" htmlFor={`${uid}-t`}>
              <Select id={`${uid}-t`} value={newItem.type} onChange={(e) => setNewItem({ ...newItem, type: e.target.value as ItemType })}>{TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>
            </Field>
            <Field label="Raridade" htmlFor={`${uid}-r`}>
              <Select id={`${uid}-r`} value={newItem.rarity} onChange={(e) => setNewItem({ ...newItem, rarity: e.target.value as ItemRarity })}>{RARITY_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</Select>
            </Field>
            <Field label="Sessão em que aparece" htmlFor={`${uid}-s`} className="cpm-wide">
              <Select id={`${uid}-s`} value={newItem.sessionId ?? ""} onChange={(e) => setNewItem({ ...newItem, sessionId: e.target.value || null })}>
                <option value="">Geral (sem sessão)</option>{sessions.map((s) => <option key={s.id} value={s.id}>Sessão {s.number}{s.name ? ` · ${s.name}` : ""}</option>)}
              </Select>
            </Field>
            <Field label="Descrição" htmlFor={`${uid}-d`} className="cpm-wide">
              <Textarea id={`${uid}-d`} rows={3} value={newItem.description} onChange={(e) => setNewItem({ ...newItem, description: e.target.value })} placeholder="Propriedades, história, efeitos." />
            </Field>
          </div>
          <div className="k-stack">
            <span className="k-eyebrow">Rolagens</span>
            <RollsEditor value={newItem.rolls} onChange={(rolls) => setNewItem({ ...newItem, rolls })} idPrefix="novo-item" />
          </div>
        </div>
      </Dialog>
    </div>
  );
}

function ItemEditor({ api, item, sessions, onDeleted }: { api: CyberpunkApi; item: CyberpunkCampaignItem; sessions: CyberpunkApi["campaign"]["sessions"]; onDeleted: () => void }) {
  const uid = useId();
  const [d, setD] = useState(item);
  const set = (p: Partial<CyberpunkCampaignItem>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Partial<CyberpunkCampaignItem>) => api.editChild("items", item.id, p);
  return (
    <>
      <div className="cpm-form2">
        <Field label="Nome" htmlFor={`${uid}-n`} className="cpm-wide">
          <Input id={`${uid}-n`} value={d.name} onChange={(e) => set({ name: e.target.value })} onBlur={(e) => commit({ name: e.target.value })} />
        </Field>
        <Field label="Tipo" htmlFor={`${uid}-t`}>
          <Select id={`${uid}-t`} value={d.type} onChange={(e) => { set({ type: e.target.value as ItemType }); commit({ type: e.target.value as ItemType }); }}>{TYPE_OPTIONS.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</Select>
        </Field>
        <Field label="Raridade" htmlFor={`${uid}-r`}>
          <Select id={`${uid}-r`} value={d.rarity} onChange={(e) => { set({ rarity: e.target.value as ItemRarity }); commit({ rarity: e.target.value as ItemRarity }); }}>{RARITY_OPTIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</Select>
        </Field>
        <Field label="Sessão em que aparece" htmlFor={`${uid}-s`} className="cpm-wide">
          <Select id={`${uid}-s`} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
            <option value="">Geral (sem sessão)</option>{sessions.map((s) => <option key={s.id} value={s.id}>Sessão {s.number}{s.name ? ` · ${s.name}` : ""}</option>)}
          </Select>
        </Field>
        <Field label="Descrição" htmlFor={`${uid}-d`} className="cpm-wide">
          <Textarea id={`${uid}-d`} rows={4} value={d.description} onChange={(e) => set({ description: e.target.value })} onBlur={(e) => commit({ description: e.target.value })} />
        </Field>
      </div>
      <CampaignItemRolls itemId={item.id} itemName={d.name} rolls={item.rolls} onSave={(rolls) => commit({ rolls })} />
      <div className="k-row k-row--end">
        <Button variant="danger" size="sm" icon={<Trash2 />} onClick={() => { api.removeChild("items", item.id); onDeleted(); }}>Excluir item</Button>
      </div>
    </>
  );
}
