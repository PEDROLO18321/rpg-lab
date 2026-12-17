"use client";

import { SKILLS, WEAPONS } from "@/lib/cthulhu/data";
import { ReviewList } from "@/components/creation/forge-ui";
import { creditTier, type CthulhuModel } from "../../_ficha/model";
import type { WizardData } from "../CthulhuWizard";

export function StepReview({ data, sheet: m, onEdit }: { data: Partial<WizardData>; sheet: CthulhuModel; onEdit: (step: number) => void }) {
  const credit = m.points.nivel_credito ?? 0;
  const best = SKILLS.filter((s) => s.id !== "nivel_credito" && (m.points[s.id] ?? 0) > 0)
    .sort((a, b) => m.points[b.id] - m.points[a.id]).map((s) => s.name);
  const weapons = WEAPONS.filter((w) => data.weapons?.includes(w.id)).map((w) => w.name);
  return (
    <ReviewList
      name={m.name}
      finish="Criar investigador"
      onEdit={onEdit}
      rows={[
        ["Quem é", `${m.age} anos, ${m.era.toLowerCase()}`, 0],
        ["Ocupação", `${m.occupation} · crédito ${credit} (${creditTier(credit).toLowerCase()})`, 1],
        ["Perícias", best.join(", "), 1],
        ["Passado", m.story.map(([label]) => label).join(", "), 2],
        ["Armas", weapons.join(", "), 3],
        ["Pertences", m.equipment.join(", "), 3],
      ]}
    />
  );
}
