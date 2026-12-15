"use client";

import { useId, useState } from "react";
import { Button, Field, Input } from "@/components/kit";
import "./mesa.css";

/** Barra que pede o valor de iniciativa ao levar uma criatura para a ordem. */
export function OrderAdd({ label, hint, placeholder, onAdd, onCancel }: {
  label: string; hint: string; placeholder: string; onAdd: (value: string) => void; onCancel: () => void;
}) {
  const [value, setValue] = useState("");
  const id = useId();
  return (
    <div className="mesa-order-add">
      <Field label={label} htmlFor={id} hint={hint}>
        <Input id={id} numeric type="number" autoFocus value={value} placeholder={placeholder}
          onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") onAdd(value); if (e.key === "Escape") onCancel(); }} />
      </Field>
      <Button variant="primary" onClick={() => onAdd(value)}>Pôr na iniciativa</Button>
      <Button variant="ghost" onClick={onCancel}>Cancelar</Button>
    </div>
  );
}
