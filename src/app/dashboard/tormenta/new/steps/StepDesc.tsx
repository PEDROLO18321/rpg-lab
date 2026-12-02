"use client";

import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection } from "@/components/creation/Codex";
import type { WizardData, DescData } from "../CharacterWizard";
import "./tormenta-steps.css";

interface Props {
  desc: Partial<DescData>;
  onChange: (p: Partial<WizardData>) => void;
}

const FIELDS: { key: keyof DescData; label: string; placeholder: string }[] = [
  { key: "appearance", label: "Aparência", placeholder: "Como seu herói se parece?" },
  { key: "personality", label: "Personalidade", placeholder: "Traços marcantes, medos, manias..." },
  { key: "history", label: "História", placeholder: "De onde veio, o que o levou à aventura..." },
  { key: "objective", label: "Objetivo", placeholder: "O que seu herói busca em Arton?" },
];

export function StepDesc({ desc, onChange }: Props) {
  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 8 · Descrição"
        title={<>Dê vida ao seu <em>Herói</em></>}
        lead="Nenhum campo é obrigatório, mas ajuda a interpretar melhor durante o jogo."
      />

      <CodexSection title="Quem é o herói" note="Tudo opcional. Você pode editar depois na ficha.">
        <div className="tds-grid">
          {FIELDS.map((f) => (
            <div key={f.key} className="tds-field">
              <label className="tds-label" htmlFor={`tds-${f.key}`}>{f.label}</label>
              <textarea
                id={`tds-${f.key}`}
                className="ui-input tds-textarea"
                value={desc[f.key] ?? ""}
                onChange={(e) => onChange({ desc: { [f.key]: e.target.value } })}
                placeholder={f.placeholder}
                rows={4}
              />
            </div>
          ))}
        </div>
      </CodexSection>
    </div>
  );
}
