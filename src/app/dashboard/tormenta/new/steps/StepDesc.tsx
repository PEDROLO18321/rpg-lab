"use client";

import type { CSSProperties } from "react";
import { Field, Textarea } from "@/components/kit";
import type { WizardData, DescData } from "../CharacterWizard";
import { Bloco, Etapa } from "../forja-ui";

interface Props {
  desc: Partial<DescData>;
  onChange: (p: Partial<WizardData>) => void;
}

const FIELDS: { key: keyof DescData; label: string; placeholder: string }[] = [
  { key: "appearance", label: "Aparência", placeholder: "Cicatrizes, roupas, o que chama atenção à primeira vista." },
  { key: "personality", label: "Personalidade", placeholder: "Manias, medos, o que o faz rir ou perder a paciência." },
  { key: "history", label: "História", placeholder: "De onde veio e o que o empurrou para a estrada." },
  { key: "objective", label: "Objetivo", placeholder: "O que ele quer alcançar em Arton." },
];

export function StepDesc({ desc, onChange }: Props) {
  return (
    <Etapa
      titulo={<>Conte a <span className="k-hl">história</span> dele</>}
      lead="Nada aqui é obrigatório, mas ajuda muito a interpretar na mesa."
    >
      <Bloco titulo="Quem é o herói" nota="Tudo opcional. Dá para editar depois, na ficha.">
        <div className="k-grid" style={{ "--k-min": "280px" } as CSSProperties}>
          {FIELDS.map((f) => (
            <Field key={f.key} label={f.label} htmlFor={`tf-desc-${f.key}`}>
              <Textarea
                id={`tf-desc-${f.key}`}
                rows={4}
                value={desc[f.key] ?? ""}
                onChange={(e) => onChange({ desc: { [f.key]: e.target.value } })}
                placeholder={f.placeholder}
              />
            </Field>
          ))}
        </div>
      </Bloco>
    </Etapa>
  );
}
