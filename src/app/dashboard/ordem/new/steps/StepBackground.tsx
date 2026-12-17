"use client";

import { Field, Textarea } from "@/components/kit";
import { Block, StepIntro } from "@/components/creation/forge-ui";
import type { OrdemWizardData } from "../CharacterWizard";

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

  return (
    <div className="dfg-step">
      <StepIntro
        title="Dê vida ao agente"
        lead="Tudo aqui é opcional e pode ser mudado depois, na própria ficha. Escreva só o que ajudar você a interpretá-lo."
      />

      <Block title="Descrição">
        <div className="of-concept">
          {FIELDS.map(({ key, label, placeholder, rows, wide }) => (
            <Field key={key} label={label} htmlFor={`ordem-bg-${key}`} className={wide ? "of-concept__wide" : undefined}>
              <Textarea id={`ordem-bg-${key}`} value={data.background[key]} rows={rows} placeholder={placeholder} onChange={(e) => set(key, e.target.value)} />
            </Field>
          ))}
        </div>
      </Block>
    </div>
  );
}
