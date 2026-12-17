"use client";

import { ReviewList } from "@/components/creation/forge-ui";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import { itemName, type TormentaModel } from "../../_ficha/model";
import { WEAPON_BY_ID } from "@/lib/tormenta/items";
import type { WizardData } from "../CharacterWizard";

export function StepReview({ data, sheet, onEdit }: { data: Partial<WizardData>; sheet: TormentaModel; onEdit: (step: number) => void }) {
  const gear = [data.weaponId && WEAPON_BY_ID[data.weaponId]?.name, data.armorId && itemName(data.armorId), data.shieldId && itemName(data.shieldId)];
  return (
    <ReviewList
      name={sheet.name}
      finish="Criar personagem"
      onEdit={onEdit}
      rows={[
        ["Raça", sheet.race, 0],
        ["Classe", sheet.className, 1],
        ["Divindade", sheet.god || "Nenhuma", 2],
        ["Origem", sheet.origin, 3],
        ["Atributos e perícias", [...sheet.trained].map((id) => SKILL_BY_ID[id]?.name ?? id).join(", "), 4],
        ["Magias", sheet.spells.map((s) => s.name).join(", ") || "Não conjura no 1º nível", 5],
        ["Mochila", gear.filter(Boolean).join(", "), 6],
        ["História", sheet.story.map(([l]) => l).join(", ") || "Em branco", 7],
      ]}
    />
  );
}
