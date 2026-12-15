"use client";

import { useState } from "react";
import { Badge, Field, Panel, Textarea } from "@/components/kit";
import type { WizardData, BackgroundData } from "../CthulhuWizard";
import "../forja.css";

const FIELDS: { key: keyof BackgroundData; label: string; hint: string; rows?: number; wide?: boolean }[] = [
  { key: "personalDescription", label: "Aparência e jeito", hint: "Como ele se parece e como se comporta quando ninguém está olhando?", rows: 3, wide: true },
  { key: "ideology",            label: "No que acredita", hint: "Fé, política, filosofia: a convicção que ele defenderia sob pressão." },
  { key: "significantPeople",   label: "Quem importa", hint: "Pessoas que ele protegeria, e por quê." },
  { key: "meaningfulLocations", label: "Lugares que marcaram", hint: "Onde ele se sente seguro, ou onde algo aconteceu." },
  { key: "treasuredPossessions",label: "Objeto de estimação", hint: "A coisa que ele nunca deixaria para trás." },
  { key: "traits",              label: "Mania ou marca registrada", hint: "Um hábito, um tique, uma frase que repete." },
  { key: "backstory",           label: "Como chegou até aqui", hint: "Em poucas linhas: o que o levou a investigar o que os outros evitam?", rows: 5, wide: true },
  { key: "injuries",            label: "Cicatrizes e traumas", hint: "Feridas do corpo ou da cabeça (opcional)." },
];

interface Props {
  data: Partial<WizardData>;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepBackground({ data, onChange }: Props) {
  const [bg, setBg] = useState<Partial<BackgroundData>>(data.background ?? {});

  function set(key: keyof BackgroundData, val: string) {
    const next = { ...bg, [key]: val };
    setBg(next);
    onChange({ background: next });
  }

  const filled = FIELDS.filter((f) => (bg[f.key] ?? "").trim()).length;

  return (
    <Panel
      eyebrow="Etapa 3"
      title="O passado dele"
      actions={<Badge tone={filled > 0 ? "accent" : "neutral"}>{filled}/{FIELDS.length} escritos</Badge>}
    >
      <p className="k-text" style={{ marginBottom: "var(--sp-5, 20px)" }}>
        Nada aqui é obrigatório, mas é com esse material que o Guardião vai pressionar o investigador. Quanto mais específico, melhor.
      </p>
      <div className="cf-bg">
        {FIELDS.map(({ key, label, hint, rows, wide }) => (
          <Field key={key} label={label} htmlFor={`cf-bg-${key}`} hint={hint} className={wide ? "cf-bg__wide" : undefined}>
            <Textarea id={`cf-bg-${key}`} value={bg[key] ?? ""} onChange={(e) => set(key, e.target.value)} rows={rows ?? 3} />
          </Field>
        ))}
      </div>
    </Panel>
  );
}
