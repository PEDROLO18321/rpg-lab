"use client";

// Condições. Quatro sistemas têm catálogo ({id, name, desc} e às vezes
// categoria). O Star Wars é autoral e não tem lista escrita, por isso existe a
// variante de texto livre: o bloco fica no mesmo lugar sem o software inventar regra.

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button, Chip, IconButton, Input } from "@/components/kit";
import "./play.css";

export interface PlayCondition {
  id: string;
  name: string;
  desc: string;
  category?: string;
}

/** Catálogo para marcar e desmarcar; as ativas aparecem com o texto da regra. */
export function ConditionPicker({
  all, active, onToggle, categoryColor,
}: {
  all: PlayCondition[];
  active: string[];
  onToggle: (id: string) => void;
  categoryColor?: Record<string, string>;
}) {
  const [open, setOpen] = useState(false);
  const byId = Object.fromEntries(all.map((c) => [c.id, c]));
  const colorOf = (c?: PlayCondition) =>
    (c?.category && categoryColor?.[c.category]) || "var(--border-accent)";

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
      <Button variant="secondary" size="sm" aria-expanded={open} onClick={() => setOpen((v) => !v)} style={{ alignSelf: "flex-start" }}>
        {open ? "Fechar catálogo" : "Marcar condição"}
      </Button>

      {open ? (
        <div className="play-cond__catalog" role="group" aria-label="Condições disponíveis">
          {all.map((c) => (
            <Chip key={c.id} on={active.includes(c.id)} title={c.desc} onClick={() => onToggle(c.id)}>
              <span className="play-cond__dot" style={{ background: colorOf(c) }} aria-hidden />
              {c.name}
            </Chip>
          ))}
        </div>
      ) : active.length === 0 ? (
        <p className="k-small">Ninguém está sob efeito de nada. Marque uma condição quando algo acontecer na cena.</p>
      ) : (
        <ul className="play-cond__list">
          {active.map((id) => {
            const c = byId[id];
            if (!c) return null;
            return (
              <li key={id} className="play-cond__item" style={{ borderLeftColor: colorOf(c) }}>
                <b>{c.name}</b>
                <span>{c.desc}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** Condições ativas na faixa do topo. Clicar remove. */
export function ActiveConditionChips({
  all, active, onRemove, categoryColor,
}: {
  all: PlayCondition[];
  active: string[];
  onRemove: (id: string) => void;
  categoryColor?: Record<string, string>;
}) {
  if (active.length === 0) return null;
  const byId = Object.fromEntries(all.map((c) => [c.id, c]));

  return (
    <div className="play-cond__strip" role="group" aria-label="Condições ativas">
      {active.map((id) => {
        const c = byId[id];
        const name = c?.name ?? id;
        const color = (c?.category && categoryColor?.[c.category]) || "var(--border-accent)";
        return (
          <button
            key={id}
            type="button"
            className="play-cond__tag"
            style={{ borderColor: color }}
            aria-label={`Remover condição ${name}`}
            title={c?.desc ?? "Tocar para remover"}
            onClick={() => onRemove(id)}
          >
            {name}<X size={13} aria-hidden />
          </button>
        );
      })}
    </div>
  );
}

/**
 * Condições digitadas pelo jogador, para sistema sem catálogo (Star Wars).
 * Guarda só o texto, na mesma posição do bloco dos outros.
 */
export function FreeConditionInput({
  active, onChange,
}: {
  active: string[];
  onChange: (next: string[]) => void;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const name = draft.trim();
    if (!name || active.includes(name)) { setDraft(""); return; }
    onChange([...active, name]);
    setDraft("");
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
      <div className="k-row" style={{ "--k-gap": "var(--sp-2)", flexWrap: "nowrap" } as React.CSSProperties}>
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }}
          placeholder="Ex.: Atordoado, Imobilizado"
          aria-label="Nome da condição"
        />
        <IconButton label="Adicionar condição" onClick={add}><Plus /></IconButton>
      </div>

      {active.length === 0 ? (
        <p className="k-small">Nada anotado. Digite o nome do efeito e confirme com Enter.</p>
      ) : (
        <div className="play-cond__strip">
          {active.map((name) => (
            <button
              key={name}
              type="button"
              className="play-cond__tag"
              aria-label={`Remover ${name}`}
              onClick={() => onChange(active.filter((c) => c !== name))}
            >
              {name}<X size={13} aria-hidden />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
