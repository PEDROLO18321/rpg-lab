"use client";

import { useState } from "react";
import { Gem, Plus, Trash2 } from "lucide-react";
import { Badge, Button, Dialog, Empty, Field, Input, Select, Textarea } from "@/components/kit";
import { CampaignItemRolls, RollsEditor, rollsToSave } from "@/components/items/ItemRolls";
import type { ItemRoll } from "@/lib/items/custom";
import { Fold } from "./Fold";
import { ConfirmButton } from "./ConfirmButton";
import { ToolHead } from "./MesaFrame";
import { sessionLabel, sessionName, type Mutations, type SessionLite } from "./api";

interface ItemLite { id: string; name: string; description: string; type: string; sessionId: string | null; rolls?: unknown }
type ItemsApi = Mutations<"items"> & { campaign: { items: ItemLite[]; sessions: SessionLite[] } };
type Tone = "neutral" | "accent" | "good" | "bad" | "gold" | "brand";

export interface ItemTypeOption { value: string; label: string; tone: Tone; dot: string }

/** Tesouro: itens, armas e objetos da mesa, com filtros e rolagens próprias. */
export function ItemsPanel({ api, types, flagKey, flagLabel, flagFilter, lead, namePlaceholder, descPlaceholder, generalLabel, title }: {
  api: ItemsApi; types: ItemTypeOption[];
  /** Campo booleano do item no banco: `mythos` (Cthulhu) ou `paranormal` (Ordem). */
  flagKey: "mythos" | "paranormal"; flagLabel: string;
  flagFilter: { all: string; only: string; none: string };
  lead: string; namePlaceholder: string; descPlaceholder: string; generalLabel: string; title: string;
}) {
  const { items, sessions } = api.campaign;
  const flagOf = (i: ItemLite) => Boolean((i as unknown as Record<string, unknown>)[flagKey]);
  const [fType, setFType] = useState("todos");
  const [fFlag, setFFlag] = useState<"todos" | "sim" | "nao">("todos");
  const [fSession, setFSession] = useState("todos");
  const [adding, setAdding] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const typeOf = (v: string) => types.find((t) => t.value === v);
  const shown = items.filter((i) => {
    if (fType !== "todos" && i.type !== fType) return false;
    if (fFlag === "sim" && !flagOf(i)) return false;
    if (fFlag === "nao" && flagOf(i)) return false;
    if (fSession === "geral") return i.sessionId === null;
    if (fSession !== "todos") return i.sessionId === fSession;
    return true;
  });

  return (
    <div className="mesa-tool">
      <ToolHead icon={<Gem />} title={title} lead={lead} actions={<Button variant="primary" icon={<Plus />} onClick={() => setAdding(true)}>Novo item</Button>} />

      {items.length > 0 && (
        <div className="mesa-filters">
          <Select aria-label="Filtrar por tipo" value={fType} onChange={(e) => setFType(e.target.value)}>
            <option value="todos">Todos os tipos</option>
            {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
          <Select aria-label={`Filtrar por ${flagLabel.toLowerCase()}`} value={fFlag} onChange={(e) => setFFlag(e.target.value as typeof fFlag)}>
            <option value="todos">{flagFilter.all}</option>
            <option value="sim">{flagFilter.only}</option>
            <option value="nao">{flagFilter.none}</option>
          </Select>
          <Select aria-label="Filtrar por origem" value={fSession} onChange={(e) => setFSession(e.target.value)}>
            <option value="todos">Todas as origens</option>
            <option value="geral">{generalLabel}</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
          </Select>
        </div>
      )}

      {shown.length === 0 ? (
        <Empty icon={<Gem />} title={items.length === 0 ? "O baú está vazio" : "Nenhum item com esses filtros"}
          action={items.length === 0 ? <Button variant="primary" icon={<Plus />} onClick={() => setAdding(true)}>Criar o primeiro item</Button> : undefined}>
          {items.length === 0 ? "Cadastre o que os personagens podem encontrar, com descrição e as rolagens de dano ou efeito." : "Afrouxe os filtros para ver os outros itens."}
        </Empty>
      ) : (
        <div className="mesa-list">
          {shown.map((item) => {
            const t = typeOf(item.type);
            return (
              <Fold
                key={item.id}
                open={openId === item.id}
                onToggle={() => setOpenId(openId === item.id ? null : item.id)}
                lead={<span className="mesa-dot" style={{ "--tone": t?.dot ?? "var(--text-muted)" } as React.CSSProperties} />}
                title={item.name || "Item sem nome"}
                sub={sessionName(sessions, item.sessionId)}
                meta={<>
                  {flagOf(item) && <Badge tone="bad">{flagLabel}</Badge>}
                  <Badge tone={t?.tone ?? "neutral"}>{t?.label ?? item.type}</Badge>
                </>}
              >
                <ItemEditor api={api} item={item} types={types} sessions={sessions} flagKey={flagKey} flagLabel={flagLabel} generalLabel={generalLabel} flagOn={flagOf(item)} onDeleted={() => setOpenId(null)} />
              </Fold>
            );
          })}
        </div>
      )}

      {adding && (
        <NewItem api={api} types={types} sessions={sessions} flagKey={flagKey} flagLabel={flagLabel} generalLabel={generalLabel}
          namePlaceholder={namePlaceholder} descPlaceholder={descPlaceholder} onClose={() => setAdding(false)} />
      )}
    </div>
  );
}

function NewItem({ api, types, sessions, flagKey, flagLabel, generalLabel, namePlaceholder, descPlaceholder, onClose }: {
  api: ItemsApi; types: ItemTypeOption[]; sessions: SessionLite[]; flagKey: string; flagLabel: string; generalLabel: string;
  namePlaceholder: string; descPlaceholder: string; onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState(types[types.length - 1].value);
  const [flag, setFlag] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [rolls, setRolls] = useState<ItemRoll[]>([{ id: "r1", label: "Dano", expr: "" }]);

  async function save() {
    if (!name.trim()) return;
    await api.addChild("items", { name, description, type, [flagKey]: flag, sessionId, rolls: rollsToSave(rolls) });
    onClose();
  }

  return (
    <Dialog open onClose={onClose} title="Novo item" size="lg"
      footer={<><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button variant="primary" onClick={save} disabled={!name.trim()}>Guardar item</Button></>}>
      <div className="mesa-cols">
        <Field label="Nome" htmlFor="novo-item-nome" className="mesa-span">
          <Input id="novo-item-nome" autoFocus value={name} placeholder={namePlaceholder} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Tipo" htmlFor="novo-item-tipo">
          <Select id="novo-item-tipo" value={type} onChange={(e) => setType(e.target.value)}>
            {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Ligado à sessão" htmlFor="novo-item-sessao">
          <Select id="novo-item-sessao" value={sessionId ?? ""} onChange={(e) => setSessionId(e.target.value || null)}>
            <option value="">{generalLabel}</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
          </Select>
        </Field>
        <label className="mesa-check mesa-span"><input type="checkbox" checked={flag} onChange={(e) => setFlag(e.target.checked)} />{flagLabel}</label>
        <Field label="Descrição e efeitos" htmlFor="novo-item-desc" className="mesa-span">
          <Textarea id="novo-item-desc" className="mesa-textarea" rows={4} value={description} placeholder={descPlaceholder} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <div className="mesa-span k-stack">
          <span className="k-eyebrow">Rolagens</span>
          <RollsEditor value={rolls} onChange={setRolls} idPrefix="novo-item" />
        </div>
      </div>
    </Dialog>
  );
}

function ItemEditor({ api, item, types, sessions, flagKey, flagLabel, flagOn, generalLabel, onDeleted }: {
  api: ItemsApi; item: ItemLite; types: ItemTypeOption[]; sessions: SessionLite[]; flagKey: string; flagLabel: string;
  flagOn: boolean; generalLabel: string; onDeleted: () => void;
}) {
  const [d, setD] = useState({ name: item.name, description: item.description, type: item.type, sessionId: item.sessionId, flag: flagOn });
  const set = (p: Partial<typeof d>) => setD((c) => ({ ...c, ...p }));
  const commit = (p: Record<string, unknown>) => api.editChild("items", item.id, p);
  const id = `item-${item.id}`;
  return (
    <>
      <div className="mesa-cols">
        <Field label="Nome" htmlFor={`${id}-n`} className="mesa-span">
          <Input id={`${id}-n`} value={d.name} onChange={(e) => set({ name: e.target.value })} onBlur={(e) => commit({ name: e.target.value })} />
        </Field>
        <Field label="Tipo" htmlFor={`${id}-t`}>
          <Select id={`${id}-t`} value={d.type} onChange={(e) => { set({ type: e.target.value }); commit({ type: e.target.value }); }}>
            {types.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Select>
        </Field>
        <Field label="Ligado à sessão" htmlFor={`${id}-s`}>
          <Select id={`${id}-s`} value={d.sessionId ?? ""} onChange={(e) => { const v = e.target.value || null; set({ sessionId: v }); commit({ sessionId: v }); }}>
            <option value="">{generalLabel}</option>
            {sessions.map((s) => <option key={s.id} value={s.id}>{sessionLabel(s)}</option>)}
          </Select>
        </Field>
        <label className="mesa-check mesa-span">
          <input type="checkbox" checked={d.flag} onChange={(e) => { set({ flag: e.target.checked }); commit({ [flagKey]: e.target.checked }); }} />{flagLabel}
        </label>
        <Field label="Descrição" htmlFor={`${id}-d`} className="mesa-span">
          <Textarea id={`${id}-d`} className="mesa-textarea" rows={4} value={d.description} onChange={(e) => set({ description: e.target.value })} onBlur={(e) => commit({ description: e.target.value })} />
        </Field>
      </div>
      <CampaignItemRolls itemId={item.id} itemName={d.name} rolls={item.rolls} onSave={(rolls) => commit({ rolls })} />
      <div className="k-row k-row--end">
        <ConfirmButton label="Excluir item" icon={<Trash2 />} onConfirm={() => { api.removeChild("items", item.id); onDeleted(); }} />
      </div>
    </>
  );
}
