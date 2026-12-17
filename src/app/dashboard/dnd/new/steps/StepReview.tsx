"use client";

import { ReviewList } from "@/components/creation/forge-ui";
import type { SheetModel } from "../../_ficha/model";
import type { WizardData } from "../CharacterWizard";

interface Props {
  data:   Partial<WizardData>;
  sheet:  SheetModel;
  onEdit: (step: number) => void;
}

export function StepReview({ data, sheet, onEdit }: Props) {
  return (
    <ReviewList
      name={sheet.name}
      finish="Criar personagem"
      onEdit={onEdit}
      rows={[
        ["Raça", sheet.race, 0],
        ["Classe", [sheet.className, sheet.subclass].filter(Boolean).join(", "), 1],
        ["Antecedente", sheet.background, 2],
        ["Atributos e perícias", (data.selectedSkills ?? []).join(", "), 3],
        ["Descrição", sheet.alignment, 4],
        ["Equipamento", `${sheet.gear.length} ${sheet.gear.length === 1 ? "item" : "itens"}`, 5],
        ["Magias", sheet.spells ? [...sheet.spells.cantrips, ...sheet.spells.known].join(", ") : "Não conjura no 1º nível", 6],
      ]}
    />
  );
}
