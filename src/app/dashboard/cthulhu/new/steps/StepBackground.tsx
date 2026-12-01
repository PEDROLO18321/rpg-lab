"use client";

import { useState } from "react";
import { StepHeading } from "@/components/creation/WizardShell";
import type { WizardData, BackgroundData } from "../CthulhuWizard";
import "./cthulhu-steps.css";

const FIELDS: { key: keyof BackgroundData; label: string; hint: string; rows?: number }[] = [
  { key: "personalDescription", label: "Descrição Pessoal", hint: "Como seu investigador parece fisicamente? Qual sua personalidade?", rows: 2 },
  { key: "ideology",            label: "Ideologia / Crenças", hint: "O que seu investigador acredita profundamente? Religião, política, filosofia?" },
  { key: "significantPeople",   label: "Pessoas Significativas", hint: "Quem é mais importante para seu investigador e por quê?" },
  { key: "meaningfulLocations", label: "Locais Importantes", hint: "Onde seu investigador se sente em paz, ou tem memórias marcantes?" },
  { key: "treasuredPossessions",label: "Pertences Queridos", hint: "Que objeto seu investigador nunca abandonaria?" },
  { key: "traits",              label: "Características", hint: "Um traço de personalidade marcante — maneirismo, hábito ou quirk." },
  { key: "backstory",           label: "História", hint: "Brevemente: como chegou a ser investigador? O que o motiva?", rows: 4 },
  { key: "injuries",            label: "Ferimentos e Cicatrizes", hint: "Feridas físicas ou traumas passados (opcional)." },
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

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Etapa 3"
        title={<em>Antecedentes</em>}
        lead="Dê vida ao seu investigador. Todos os campos são opcionais, mas quanto mais você preencher, mais vivo o personagem ficará."
      />

      {FIELDS.map(({ key, label, hint, rows }) => (
        <label key={key} className="ct-field">
          <span className="ct-field__title">{label}</span>
          <span className="ct-field__hint">{hint}</span>
          <textarea
            className="ui-input"
            value={bg[key] ?? ""}
            onChange={(e) => set(key, e.target.value)}
            rows={rows ?? 2}
            placeholder={hint}
            style={{ padding: "12px 16px", minHeight: 96, resize: "vertical" }}
          />
        </label>
      ))}
    </div>
  );
}
