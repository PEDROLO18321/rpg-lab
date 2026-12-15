"use client";

// Rolagens de item: o editor (nome + expressão, validada enquanto se digita) e
// os botões que rolam. Usados nos itens personalizados das fichas e nos itens
// da campanha. Quem quiser levar a rolagem para o próprio histórico passa
// `onRoll`; o resultado também aparece ali mesmo, embaixo dos botões.
import { useState } from "react";
import { rollExpression, type RollOutcome } from "@/lib/dice/expression";
import { ITEM_LIMITS, cleanRolls, exprError, newId, summarizeOutcome, type ItemRoll } from "@/lib/items/custom";
import { Dices, Plus, X } from "lucide-react";
import { Button, IconButton, Input } from "@/components/kit";
import "./items.css";

const LABEL_SUGGESTIONS = ["Dano", "Dano crítico", "Ataque", "Cura", "Efeito"];

export function RollsEditor({ value, onChange, idPrefix }: { value: ItemRoll[]; onChange: (v: ItemRoll[]) => void; idPrefix: string }) {
  const set = (id: string, p: Partial<ItemRoll>) => onChange(value.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const listId = `${idPrefix}-labels`;
  return (
    <div className="it-editor">
      <datalist id={listId}>{LABEL_SUGGESTIONS.map((l) => <option key={l} value={l} />)}</datalist>
      {value.map((r, i) => {
        const err = r.expr.trim() ? exprError(r.expr) : null;
        return (
          <div key={r.id} className="it-editor__row">
            <Input list={listId} aria-label={`Nome da rolagem ${i + 1}`} placeholder="Dano" maxLength={ITEM_LIMITS.label}
              value={r.label} onChange={(e) => set(r.id, { label: e.target.value })} />
            <Input className="it-editor__expr" aria-label={`Dados da rolagem ${i + 1}`} placeholder="2d6+3" maxLength={ITEM_LIMITS.expr}
              aria-invalid={err ? true : undefined} value={r.expr} onChange={(e) => set(r.id, { expr: e.target.value })} />
            <IconButton label={`Remover rolagem ${i + 1}`} size="sm" onClick={() => onChange(value.filter((x) => x.id !== r.id))}><X /></IconButton>
            {err && <p className="it-editor__err" role="alert">{err}</p>}
          </div>
        );
      })}
      {value.length < ITEM_LIMITS.rolls && (
        <Button size="sm" className="it-editor__add" icon={<Plus />}
          onClick={() => onChange([...value, { id: newId("r"), label: value.length === 0 ? "Dano" : "", expr: "" }])}>
          Nova rolagem
        </Button>
      )}
      <p className="k-small">Escreva como na mesa: 2d6+3, 1d8+1d6, 4d6kh3, d%.</p>
    </div>
  );
}

/** Erro que impede salvar: alguma rolagem preenchida não rola. */
export function rollsInvalid(rolls: ItemRoll[]): boolean {
  return rolls.some((r) => r.expr.trim() !== "" && exprError(r.expr) !== null);
}

/** Rolagens prontas para gravar: descarta as vazias. */
export function rollsToSave(rolls: ItemRoll[]): ItemRoll[] {
  return cleanRolls(rolls.filter((r) => r.expr.trim() !== ""));
}

interface LastRoll { key: number; label: string; total: number; detail: string; formula: string }

export function RollButtons({ rolls, itemName, onRoll }: {
  rolls: ItemRoll[];
  itemName: string;
  onRoll?: (outcome: RollOutcome, label: string) => void;
}) {
  const [last, setLast] = useState<LastRoll | null>(null);
  const valid = cleanRolls(rolls);
  if (valid.length === 0) return null;

  function roll(r: ItemRoll) {
    let out: RollOutcome;
    try { out = rollExpression(r.expr); } catch { return; }
    const s = summarizeOutcome(out);
    setLast((prev) => ({ key: (prev?.key ?? 0) + 1, label: r.label, total: out.total, detail: s.detail, formula: out.formula }));
    onRoll?.(out, `${itemName} · ${r.label}`);
  }

  return (
    <div className="it-rolls">
      <div className="it-rolls__btns">
        {valid.map((r) => (
          <button key={r.id} type="button" className="it-rolls__btn" onClick={() => roll(r)} title={`Rolar ${r.expr}`}>
            <Dices aria-hidden />
            <span>{r.label}</span>
            <small>{r.expr}</small>
          </button>
        ))}
      </div>
      {last && (
        <p key={last.key} className="it-rolls__out" aria-live="polite">
          <span className="it-rolls__label">{last.label}</span>
          <strong>{last.total}</strong>
          <span className="it-rolls__detail">{last.formula} → {last.detail}</span>
        </p>
      )}
    </div>
  );
}

/**
 * Rolagens de um item da campanha: rola as salvas e edita a lista. Grava só
 * quando o mestre confirma, para não mandar uma requisição por tecla.
 */
export function CampaignItemRolls({ itemId, itemName, rolls, onSave }: {
  itemId: string;
  itemName: string;
  rolls: unknown;
  onSave: (rolls: ItemRoll[]) => void;
}) {
  const saved = cleanRolls(rolls);
  const [draft, setDraft] = useState<ItemRoll[]>(saved);
  const dirty = JSON.stringify(rollsToSave(draft)) !== JSON.stringify(saved) || draft.some((r) => r.expr.trim() === "");
  const invalid = rollsInvalid(draft);
  return (
    <div className="it-campaign">
      <span className="k-eyebrow">Rolagens do item</span>
      <RollButtons rolls={saved} itemName={itemName} />
      <RollsEditor value={draft} onChange={setDraft} idPrefix={`cr-${itemId}`} />
      {dirty && (
        <div className="it-campaign__acts">
          <Button size="sm" variant="ghost" onClick={() => setDraft(saved)}>Descartar</Button>
          <Button size="sm" variant="primary" disabled={invalid}
            onClick={() => { const next = rollsToSave(draft); onSave(next); setDraft(next); }}>
            Gravar rolagens
          </Button>
        </div>
      )}
    </div>
  );
}
