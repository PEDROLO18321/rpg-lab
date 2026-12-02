"use client";

import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { CodexSection } from "@/components/creation/Codex";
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
  wide?: boolean;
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
    wide: true,
  },
  {
    key: "objective",
    label: "Objetivo",
    placeholder: "O que o agente busca? Vingança, proteção, conhecimento, redenção…",
    rows: 2,
    wide: true,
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
        kicker="Dossiê do agente · Conceito"
        title={<>Conceito do <em>Agente</em></>}
        text="Campos opcionais — quanto mais detalhes, mais vivo o personagem. Podem ser editados depois na ficha."
      />

      <CodexSection
        title="Conceito"
        badge="Opcional"
        aside={
          <span className="wz-counter" data-done={filled === FIELDS.length ? "" : undefined}>
            {filled} de {FIELDS.length} campos preenchidos
          </span>
        }
      >
        <div className="os-concept">
          {FIELDS.map(({ key, label, placeholder, rows, wide }) => (
            <div key={key} className="os-field" data-wide={wide ? "" : undefined}>
              <label htmlFor={`ordem-bg-${key}`} className="os-field__k">
                {label}
              </label>
              <textarea
                id={`ordem-bg-${key}`}
                className="ui-input os-textarea"
                value={data.background[key]}
                onChange={(e) => set(key, e.target.value)}
                placeholder={placeholder}
                rows={rows}
              />
            </div>
          ))}
        </div>
      </CodexSection>
    </div>
  );
}
