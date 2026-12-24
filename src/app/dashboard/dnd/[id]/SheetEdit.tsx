"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { Backpack, Camera, Coins, Dumbbell, Heart, Minus, Plus, Save, ScrollText, Sparkles, Trash2, User, X } from "lucide-react";
import { ABILITY_LABELS } from "@/lib/dnd/races";
import type { AbilityKey } from "@/lib/dnd/races";
import { Badge, Button, Empty, Field, IconButton, Input, Monogram, Note, Select, Textarea, Workspace } from "@/components/kit";
import { CurrencyBox } from "./CurrencyBox";
import { ItemPicker } from "./ItemPicker";
import { SAVE_TEXT, type SaveState } from "@/components/ficha/saveStatus";
import {
  ABILITIES, ABILITY_SHORT, ALIGNMENT_LABELS, mod, signed,
  type DescData, type SheetRow,
} from "./sheetShared";

// Grimório só carrega quando alguém abre a aba de magias.
const SpellbookPanel = dynamic(() => import("@/components/dashboard/SpellbookPanel").then((m) => m.SpellbookPanel), { ssr: false, loading: () => null });

type Section = "id" | "attr" | "combat" | "look" | "persona" | "bag" | "coins" | "spells";
type Coin = "cp" | "sp" | "ep" | "gp" | "pp";

interface Props {
  characterId: string;
  characterName: string;
  sheet: SheetRow;
  desc: DescData;
  portraitUrl: string | null;
  equipment: SheetRow["equipment"]; setEquipment: (v: SheetRow["equipment"]) => void;
  spells: SheetRow["spells"];       setSpells: (v: SheetRow["spells"]) => void;
  gp: number; setGp: (v: number) => void;
  cp: number; setCp: (v: number) => void;
  sp: number; setSp: (v: number) => void;
  ep: number; setEp: (v: number) => void;
  pp: number; setPp: (v: number) => void;
  isCaster: boolean;
  classId: string | null;
  patchSheet: (data: Record<string, unknown>) => Promise<void>;
}

// Aba "Editar": correções manuais, em áreas de trabalho separadas. Texto,
// atributos e combate só vão ao servidor no "Salvar"; mochila e moedas gravam
// na hora, como no modo Jogar.
export function SheetEdit({
  characterId, characterName, sheet, desc: initialDesc, portraitUrl: initialPortrait,
  equipment, setEquipment, spells, setSpells,
  gp, setGp, cp, setCp, sp, setSp, ep, setEp, pp, setPp,
  isCaster, classId, patchSheet,
}: Props) {
  const router = useRouter();
  const [section, setSection] = useState<Section>("id");

  const [name, setName] = useState(characterName);
  const [scores, setScores] = useState<Record<AbilityKey, number>>({
    str: sheet.str, dex: sheet.dex, con: sheet.con, int: sheet.int, wis: sheet.wis, cha: sheet.cha,
  });
  const [combat, setCombat] = useState({
    hpMax: sheet.hpMax, hpCurrent: sheet.hpCurrent,
    armorClass: sheet.armorClass, initiative: sheet.initiative,
    speed: sheet.speed, level: sheet.level, xp: sheet.xp,
  });
  const [desc, setDesc] = useState<DescData>(initialDesc);
  const [portrait, setPortrait] = useState<string | null>(initialPortrait);

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<SaveState>("clean");
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [addingItem, setAddingItem] = useState(false);

  const setters: Record<Coin, (v: number) => void> = { gp: setGp, cp: setCp, sp: setSp, ep: setEp, pp: setPp };

  async function addItemByName(itemName: string, quantity: number) {
    if (!itemName.trim() || addingItem) return;
    setAddingItem(true);
    try {
      const res = await fetch(`/api/dnd/characters/${characterId}/equipment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ itemName: itemName.trim(), quantity }),
      });
      if (res.ok) {
        const item = await res.json();
        setEquipment([...equipment, item]);
      }
    } finally {
      setAddingItem(false);
    }
  }

  async function removeItem(id: string) {
    await fetch(`/api/dnd/characters/${characterId}/equipment/${id}`, { method: "DELETE" });
    setEquipment(equipment.filter((e) => e.id !== id));
  }

  async function toggleEquipped(item: SheetRow["equipment"][number]) {
    const updated = { ...item, equipped: !item.equipped };
    await fetch(`/api/dnd/characters/${characterId}/equipment/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ equipped: updated.equipped }),
    });
    setEquipment(equipment.map((e) => e.id === item.id ? updated : e));
  }

  function applyCoins(updates: Partial<Record<Coin, number>>) {
    for (const [k, v] of Object.entries(updates) as [Coin, number][]) setters[k](v);
    patchSheet(updates);
  }

  const touch = () => setStatus("dirty");
  function setScore(k: AbilityKey, v: number) { setScores((s) => ({ ...s, [k]: v })); touch(); }
  function setCombatField(k: keyof typeof combat, v: number) { setCombat((c) => ({ ...c, [k]: v })); touch(); }
  function setDescField(k: keyof DescData, v: string) { setDesc((d) => ({ ...d, [k]: v })); touch(); }

  // Redimensiona a imagem escolhida (máx. 400px) e guarda como data URL — sem
  // depender de storage externo; cabe na coluna portraitUrl.
  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setPortrait(canvas.toDataURL("image/jpeg", 0.85));
        setStatus("dirty");
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const sheetRes = await fetch(`/api/dnd/characters/${characterId}/sheet`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...scores, ...combat }),
      });
      // Preserva languages e quaisquer campos extras do notes original
      const notes = JSON.stringify({ ...initialDesc, ...desc });
      const charRes = await fetch(`/api/dnd/characters/${characterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, notes, portraitUrl: portrait }),
      });
      if (!sheetRes.ok || !charRes.ok) throw new Error("Não foi possível salvar. Confira a conexão e tente de novo.");
      setStatus("saved");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível salvar. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  const items = [
    { id: "id" as const, label: "Identidade", icon: <User /> },
    { id: "attr" as const, label: "Atributos", icon: <Dumbbell /> },
    { id: "combat" as const, label: "Combate", icon: <Heart /> },
    { id: "look" as const, label: "Aparência", icon: <Camera /> },
    { id: "persona" as const, label: "Personalidade", icon: <ScrollText /> },
    { id: "bag" as const, label: "Mochila", icon: <Backpack />, count: equipment.length },
    { id: "coins" as const, label: "Moedas", icon: <Coins /> },
    ...(isCaster ? [{ id: "spells" as const, label: "Magias", icon: <Sparkles /> }] : []),
  ];

  const text = (label: string, k: keyof DescData) => (
    <Field label={label} htmlFor={`ed-${k}`}>
      <Input id={`ed-${k}`} value={(desc[k] as string | undefined) ?? ""} onChange={(e) => setDescField(k, e.target.value)} />
    </Field>
  );
  const area = (label: string, k: keyof DescData, rows = 3) => (
    <Field label={label} htmlFor={`ed-${k}`}>
      <Textarea id={`ed-${k}`} rows={rows} value={(desc[k] as string | undefined) ?? ""} onChange={(e) => setDescField(k, e.target.value)} />
    </Field>
  );
  const num = (label: string, value: number, onChange: (v: number) => void, hint?: string, min?: number) => {
    const clamp = (v: number) => (min != null ? Math.max(min, v) : v);
    return (
      <Field label={label} hint={hint} htmlFor={`ed-n-${label}`}>
        <div className="ds-stepper">
          <IconButton label={`Diminuir ${label}`} size="sm" onClick={() => onChange(clamp(value - 1))}><Minus /></IconButton>
          <Input id={`ed-n-${label}`} numeric type="number" value={value} onChange={(e) => onChange(clamp(parseInt(e.target.value) || 0))} />
          <IconButton label={`Aumentar ${label}`} size="sm" onClick={() => onChange(clamp(value + 1))}><Plus /></IconButton>
        </div>
      </Field>
    );
  };

  return (
    <div className="k-stack">
      <Note>
        Edição manual: ao salvar, os valores desta tela substituem os da ficha. Mochila e moedas gravam na hora. Para ganhar recursos de classe, use <strong>Evoluir</strong>.
      </Note>

      <Workspace items={items} value={section} onChange={setSection} label="Áreas da ficha">
        <div className="k-stack">
          {section === "id" && (
            <div className="ds-idrow">
              <div className="k-stack ds-center">
                <Monogram name={name || "?"} src={portrait} size={120} />
                <input ref={fileRef} type="file" accept="image/*" onChange={onPickPhoto} hidden aria-label="Escolher retrato" />
                <div className="k-row">
                  <Button size="sm" variant="secondary" icon={<Camera />} onClick={() => fileRef.current?.click()}>Trocar retrato</Button>
                  {portrait && <Button size="sm" variant="ghost" icon={<X />} onClick={() => { setPortrait(null); touch(); }}>Remover</Button>}
                </div>
                <p className="k-small">Quadrada, cerca de 400×400 px. Redimensionamos sozinhos.</p>
              </div>
              <div className="k-stack">
                <Field label="Nome" htmlFor="ed-name"><Input id="ed-name" value={name} onChange={(e) => { setName(e.target.value); touch(); }} /></Field>
                <Field label="Alinhamento" htmlFor="ed-align">
                  <Select id="ed-align" value={desc.alignment ?? ""} onChange={(e) => setDescField("alignment", e.target.value)}>
                    <option value="">Sem alinhamento</option>
                    {Object.entries(ALIGNMENT_LABELS).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                  </Select>
                </Field>
              </div>
            </div>
          )}

          {section === "attr" && (
            <div className="k-grid" style={{ "--k-min": "200px" } as React.CSSProperties}>
              {ABILITIES.map((k) => <div key={k}>{num(`${ABILITY_SHORT[k]} · ${ABILITY_LABELS[k]}`, scores[k], (v) => setScore(k, v), `modificador ${signed(mod(scores[k]))}`)}</div>)}
            </div>
          )}

          {section === "combat" && (
            <>
              <div className="k-grid" style={{ "--k-min": "200px" } as React.CSSProperties}>
                {num("PV máximo", combat.hpMax, (v) => setCombatField("hpMax", v))}
                {num("PV atual", combat.hpCurrent, (v) => setCombatField("hpCurrent", v))}
                {num("Armadura", combat.armorClass, (v) => setCombatField("armorClass", v))}
                {num("Iniciativa", combat.initiative, (v) => setCombatField("initiative", v))}
                {num("Deslocamento (m)", combat.speed, (v) => setCombatField("speed", v))}
                {num("Nível", combat.level, (v) => setCombatField("level", v), undefined, 1)}
                {num("XP", combat.xp, (v) => setCombatField("xp", v))}
              </div>
              <p className="k-small">Mudar o nível aqui não dá recursos novos; é só para corrigir um número. Para evoluir de verdade, use “Evoluir” no topo.</p>
            </>
          )}

          {section === "look" && (
            <div className="k-grid" style={{ "--k-min": "180px" } as React.CSSProperties}>
              {text("Idade", "age")}{text("Altura", "height")}{text("Peso", "weight")}
              {text("Olhos", "eyes")}{text("Pele", "skin")}{text("Cabelo", "hair")}
            </div>
          )}

          {section === "persona" && (
            <>
              {area("Traço de personalidade", "personalityTrait")}
              {area("Ideal", "ideal")}
              {area("Vínculo", "bond")}
              {area("Fraqueza", "flaw")}
              {area("História", "backstory", 7)}
            </>
          )}

          {section === "bag" && (
            <>
              <div className="k-row k-row--between">
                <Badge>{equipment.length} {equipment.length === 1 ? "item" : "itens"}</Badge>
                <Button variant="primary" icon={<Plus />} onClick={() => setPickerOpen(true)}>Adicionar item</Button>
              </div>
              {equipment.length === 0 ? (
                <Empty icon={<Backpack />} title="Mochila vazia">Abra o catálogo para guardar armas, armaduras e equipamento.</Empty>
              ) : (
                <ul className="k-list">
                  {equipment.map((item) => (
                    <li key={item.id} className="k-list__item">
                      <label className="ds-check">
                        <input type="checkbox" checked={item.equipped} onChange={() => toggleEquipped(item)} />
                        <span>{item.itemName}{item.quantity > 1 ? ` ×${item.quantity}` : ""}</span>
                      </label>
                      <span className="k-small">{item.equipped ? "equipado" : "guardado"}</span>
                      <IconButton label={`Remover ${item.itemName}`} size="sm" onClick={() => removeItem(item.id)}><Trash2 /></IconButton>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}

          {section === "coins" && <CurrencyBox values={{ cp, sp, ep, gp, pp }} onChange={applyCoins} />}

          {section === "spells" && isCaster && (
            <SpellbookPanel characterId={characterId} classId={classId} spells={spells} onSpellAdded={(spell) => setSpells([...spells, spell])} />
          )}
        </div>
      </Workspace>

      <div className="k-dock">
        <span className="k-small" role="status">
          {error ? <span className="ds-bad">{error}</span> : SAVE_TEXT[status]}
        </span>
        <Button variant="primary" icon={<Save />} onClick={save} disabled={saving || status === "clean"}>{saving ? "Salvando…" : "Salvar alterações"}</Button>
      </div>

      <ItemPicker open={pickerOpen} onClose={() => setPickerOpen(false)} equipment={equipment} adding={addingItem} onAdd={addItemByName} />
    </div>
  );
}
