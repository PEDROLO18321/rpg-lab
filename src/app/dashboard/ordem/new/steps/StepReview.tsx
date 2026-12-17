"use client";

import { ReviewList } from "@/components/creation/forge-ui";
import { ATTR_ABBR, ATTR_KEYS, SKILL_BY_ID } from "@/lib/ordem/data";
import { RITUAL_BY_ID } from "@/lib/ordem/rituals";
import { gearLines, type OrdemModel } from "../../_ficha/model";

export function StepReview({ sheet: m, indexOf, onEdit }: { sheet: OrdemModel; /** A lista de etapas muda com a classe. */ indexOf: (id: string) => number; onEdit: (step: number) => void }) {
  const rows: [string, string, string][] = [
    ["Atributos", ATTR_KEYS.map((k) => `${ATTR_ABBR[k]} ${m.attrs[k]}`).join(", "), "attrs"],
    ["Origem", m.origin, "origin"],
    ["Classe", m.className, "class"],
    ["Rituais", m.rituals.map((id) => RITUAL_BY_ID[id]?.name ?? id).join(", "), "rituais"],
    ["Perícias", Object.keys(m.skills).map((id) => SKILL_BY_ID[id]?.name ?? id).join(", "), "skills"],
    ["Equipamento", gearLines(m.kit).map((g) => g.name).join(", "), "equipment"],
    ["Descrição", m.story.map(([label]) => label).join(", "), "background"],
  ];
  return (
    <ReviewList
      name={m.name}
      finish="Criar agente"
      onEdit={onEdit}
      rows={rows.filter(([, , id]) => indexOf(id) >= 0).map(([label, value, id]) => [label, value, indexOf(id)])}
    />
  );
}
