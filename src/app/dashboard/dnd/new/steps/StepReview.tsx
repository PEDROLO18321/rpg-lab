"use client";

import { Button, Note } from "@/components/kit";
import type { SheetModel } from "../../_ficha/model";
import type { WizardData } from "../CharacterWizard";
import { StepIntro } from "../forge-ui";

interface Props {
  data:   Partial<WizardData>;
  sheet:  SheetModel;
  onEdit: (step: number) => void;
}

/** Última etapa: a ficha ao lado já é o resultado; aqui fica o resumo das escolhas. */
export function StepReview({ data, sheet, onEdit }: Props) {
  // Na ordem das etapas da Forja.
  const rows: [string, string][] = [
    ["Raça", sheet.race],
    ["Classe", [sheet.className, sheet.subclass].filter(Boolean).join(", ")],
    ["Antecedente", sheet.background],
    ["Atributos e perícias", (data.selectedSkills ?? []).join(", ")],
    ["Descrição", sheet.alignment],
    ["Equipamento", `${sheet.gear.length} ${sheet.gear.length === 1 ? "item" : "itens"}`],
    ["Magias", sheet.spells ? [...sheet.spells.cantrips, ...sheet.spells.known].join(", ") : "Não conjura no 1º nível"],
  ];

  return (
    <div className="dfg-step">
      <StepIntro
        title={<>Tudo certo com <span className="k-hl">{sheet.name}</span>?</>}
        lead="Confira a ficha. Se algo não combina, volte à etapa e mude; o resto fica como está."
      />
      <ul className="dfg-review">
        {rows.map(([label, value], i) => (
          <li key={label}>
            <div><b>{label}</b><span>{value}</span></div>
            <Button variant="ghost" size="sm" aria-label={`Mudar ${label.toLowerCase()}`} onClick={() => onEdit(i)}>Mudar</Button>
          </li>
        ))}
      </ul>
      <Note tone="good">“Criar personagem” grava a ficha na sua conta.</Note>
    </div>
  );
}
