"use client";

import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { Icon } from "@/components/ui/Icon";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

const FIELDS: {
  key: keyof OrdemWizardData["background"];
  label: string;
  placeholder: string;
  rows: number;
}[] = [
  {
    key: "appearance",
    label: "Aparência",
    placeholder: "Como seu agente se veste, aparência física, traços marcantes…",
    rows: 3,
  },
  {
    key: "personality",
    label: "Personalidade",
    placeholder: "Como age sob pressão, relação com aliados, medos e virtudes…",
    rows: 3,
  },
  {
    key: "history",
    label: "História",
    placeholder: "Passado, como entrou para a Ordem, experiências que moldaram o agente…",
    rows: 4,
  },
  {
    key: "objective",
    label: "Objetivo",
    placeholder: "O que o agente busca? Vingança, proteção, conhecimento, redenção…",
    rows: 2,
  },
];

export function StepBackground({ data, onChange }: Props) {
  function set(key: keyof OrdemWizardData["background"], value: string) {
    onChange({ background: { ...data.background, [key]: value } });
  }

  const filled = Object.values(data.background).filter((v) => v.trim()).length;

  return (
    <div className="wz-stack">
      <Intro
        title="Conceito do Agente"
        text="Campos opcionais — quanto mais detalhes, mais vivo o personagem. Podem ser editados depois na ficha."
      />

      {filled > 0 && (
        <div className="wz-callout">
          <Icon name="check" size={16} />
          <span>{filled} de {FIELDS.length} campos preenchidos</span>
        </div>
      )}

      {FIELDS.map(({ key, label, placeholder, rows }) => (
        <div key={key}>
          <label htmlFor={`ordem-bg-${key}`} className="wz-label">
            {label}
          </label>
          <textarea
            id={`ordem-bg-${key}`}
            className="ui-input"
            value={data.background[key]}
            onChange={(e) => set(key, e.target.value)}
            placeholder={placeholder}
            rows={rows}
            style={{ padding: "12px 16px", minHeight: 96, resize: "vertical" }}
          />
        </div>
      ))}
    </div>
  );
}
