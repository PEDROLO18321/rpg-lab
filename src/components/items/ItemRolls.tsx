"use client";

// Rolagens de item: o editor (nome + expressão, validada enquanto se digita) e
// os botões que rolam. Usados nos itens personalizados das fichas e nos itens
// da campanha. Quem quiser levar a rolagem para o próprio histórico passa
// `onRoll`; o resultado também aparece ali mesmo, embaixo dos botões.
import { useState } from "react";
import { rollExpression, type RollOutcome } from "@/lib/dice/expression";
import { ITEM_LIMITS, cleanRolls, exprError, newId, summarizeOutcome, type ItemRoll } from "@/lib/items/custom";
import { Icon } from "@/components/ui/Icon";
import "@/components/ui/ui.css";
import "./items.css";

const LABEL_SUGGESTIONS = ["Dano", "Dano crítico", "Ataque", "Cura", "Efeito"];

export function RollsEditor({ value, onChange, idPrefix }: { value: ItemRoll[]; onChange: (v: ItemRoll[]) => void; idPrefix: string }) {
  const set = (id: string, p: Partial<ItemRoll>) => onChange(value.map((r) => (r.id === id ? { ...r, ...p } : r)));
  const listId = `${idPrefix}-labels`;
  return (
    <div className="irolls-editor">
      <datalist id={listId}>{LABEL_SUGGESTIONS.map((l) => <option key={l} value={l} />)}</datalist>
      {value.map((r, i) => {
        const err = r.expr.trim() ? exprError(r.expr) : null;
        return (
          <div key={r.id} className="irolls-editor__row">
            <input className="ui-input" list={listId} aria-label={`Nome da rolagem ${i + 1}`} placeholder="Dano" maxLength={ITEM_LIMITS.label}
              value={r.label} onChange={(e) => set(r.id, { label: e.target.value })} />
            <input className="ui-input irolls-editor__expr" aria-label={`Dados da rolagem ${i + 1}`} placeholder="2d6+3" maxLength={ITEM_LIMITS.expr}
              aria-invalid={err ? true : undefined} value={r.expr} onChange={(e) => set(r.id, { expr: e.target.value })} />
            <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" aria-label={`Remover rolagem ${i + 1}`} onClick={() => onChange(value.filter((x) => x.id !== r.id))}>
              <Icon name="close" size={16} />
            </button>
            {err && <p className="irolls-editor__err" role="alert">{err}</p>}
          </div>
        );
      })}
      {value.length < ITEM_LIMITS.rolls && (
        <button type="button" className="ui-btn ui-btn--secondary ui-btn--sm irolls-editor__add"
          onClick={() => onChange([...value, { id: newId("r"), label: value.length === 0 ? "Dano" : "", expr: "" }])}>
          + Rolagem
        </button>
      )}
      <p className="irolls-editor__hint">Notação da mesa de dados: 2d6+3, 1d8+1d6, 4d6kh3, d%.</p>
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
    <div className="irolls">
      <div className="irolls__buttons">
        {valid.map((r) => (
          <button key={r.id} type="button" className="irolls__btn" onClick={() => roll(r)} title={`Rolar ${r.expr}`}>
            <Icon name="dice" size={16} />
            <span>{r.label}</span>
            <small>{r.expr}</small>
          </button>
        ))}
      </div>
      {last && (
        <p key={last.key} className="irolls__result" aria-live="polite">
          <span className="irolls__label">{last.label}</span>
          <strong>{last.total}</strong>
          <span className="irolls__detail">{last.formula} → {last.detail}</span>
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
    <div className="irolls-campaign">
      <span className="irolls-campaign__title">Rolagens</span>
      <RollButtons rolls={saved} itemName={itemName} />
      <RollsEditor value={draft} onChange={setDraft} idPrefix={`cr-${itemId}`} />
      {dirty && (
        <div className="irolls-campaign__actions">
          <button type="button" className="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setDraft(saved)}>Desfazer</button>
          <button type="button" className="ui-btn ui-btn--primary ui-btn--sm" disabled={invalid}
            onClick={() => { const next = rollsToSave(draft); onSave(next); setDraft(next); }}>
            Salvar rolagens
          </button>
        </div>
      )}
    </div>
  );
}
