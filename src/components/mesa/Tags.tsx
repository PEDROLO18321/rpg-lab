"use client";

import { useId, useState } from "react";
import { Plus, X } from "lucide-react";
import { Field, IconButton, Input, Select } from "@/components/kit";
import "./mesa.css";

/** Lista de marcas (fobias, manias, traumas): sugestões prontas ou texto livre. */
export function Tags({ label, tags, options, tone, pickLabel, customLabel, onAdd, onRemove }: {
  label: string; tags: string[]; options: string[]; tone: "bad" | "gold";
  pickLabel: string; customLabel: string; onAdd: (v: string) => void; onRemove: (v: string) => void;
}) {
  const [custom, setCustom] = useState("");
  const id = useId();
  const submit = () => { onAdd(custom); setCustom(""); };
  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <span className="k-eyebrow">{label}</span>
      {tags.length > 0 && (
        <div className="mesa-trail">
          {tags.map((t) => (
            <span key={t} className={`mesa-tag mesa-tone--${tone}`}>
              {t}
              <button type="button" aria-label={`Remover ${t}`} onClick={() => onRemove(t)}><X /></button>
            </span>
          ))}
        </div>
      )}
      <div className="k-row">
        <Field label={pickLabel} htmlFor={`${id}-pick`} className="mesa-grow" >
          <Select id={`${id}-pick`} value="" onChange={(e) => onAdd(e.target.value)}>
            <option value="">Escolher da lista</option>
            {options.filter((o) => !tags.includes(o)).map((o) => <option key={o} value={o}>{o}</option>)}
          </Select>
        </Field>
        <Field label={customLabel} htmlFor={`${id}-own`} className="mesa-grow">
          <div className="k-row" style={{ flexWrap: "nowrap" }}>
            <Input id={`${id}-own`} value={custom} onChange={(e) => setCustom(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }} />
            <IconButton label={`Adicionar ${customLabel.toLowerCase()}`} onClick={submit}><Plus /></IconButton>
          </div>
        </Field>
      </div>
    </div>
  );
}
