"use client";

import { Badge, Field, Panel, Textarea } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
import { StepIntro } from "./parts";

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
  { key: "appearance", label: "Aparência", placeholder: "Roupas, cicatrizes, o que se nota primeiro…", rows: 3 },
  { key: "personality", label: "Personalidade", placeholder: "Como reage sob pressão, o que teme, o que o faz rir…", rows: 3 },
  { key: "history", label: "História", placeholder: "O que ele fazia antes e como a Ordem o encontrou…", rows: 5, wide: true },
  { key: "objective", label: "Objetivo", placeholder: "Vingança, proteção, respostas, redenção…", rows: 3, wide: true },
];

export function StepBackground({ data, onChange }: Props) {
  function set(key: keyof OrdemWizardData["background"], value: string) {
    onChange({ background: { ...data.background, [key]: value } });
  }

  const filled = Object.values(data.background).filter((v) => v.trim()).length;

  return (
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Conceito"
        title="Dê vida ao agente"
        lead="Tudo aqui é opcional e pode ser mudado depois, na própria ficha. Escreva só o que ajudar você a interpretá-lo."
      />

      <Panel title="Conceito" actions={<Badge tone={filled === FIELDS.length ? "good" : "neutral"}>{filled} de {FIELDS.length} preenchidos</Badge>}>
        <div className="of-concept">
          {FIELDS.map(({ key, label, placeholder, rows, wide }) => (
            <Field key={key} label={label} htmlFor={`ordem-bg-${key}`} className={wide ? "of-concept__wide" : undefined}>
              <Textarea id={`ordem-bg-${key}`} value={data.background[key]} rows={rows} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
            </Field>
          ))}
        </div>
      </Panel>
    </div>
  );
}
