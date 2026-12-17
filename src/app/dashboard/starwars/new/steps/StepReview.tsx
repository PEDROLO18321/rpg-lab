"use client";

import { ReviewList } from "@/components/creation/forge-ui";
import { ATTR_ABBR, ATTR_KEYS, PATH_LABEL, type Path } from "@/lib/starwars/data";
import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { PLANET_BY_ID } from "@/lib/starwars/planets";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { SPECIES_BY_ID } from "@/lib/starwars/species";
import { num, storyOf } from "../../_ficha/model";
import type { SheetState } from "../../_ficha/state";

export function StepReview({ sheet: s, indexOf, onEdit }: { sheet: SheetState; indexOf: (id: string) => number; onEdit: (step: number) => void }) {
  const planet = PLANET_BY_ID[s.planet ?? ""];
  const rows: [string, string, string][] = [
    ["Espécie", SPECIES_BY_ID[s.species ?? ""]?.name ?? "", "species"],
    ["Planeta", planet ? `${planet.name}, ${planet.naturalAbility.name}` : "", "planet"],
    ["Classe", [CLASS_BY_ID[Object.keys(s.classes)[0]]?.name, s.classPowers[0]?.name].filter(Boolean).join(", "), "class"],
    ["Atributos", ATTR_KEYS.map((k) => `${ATTR_ABBR[k]} ${num(s[k])}`).join(", "), "attrs"],
    ["Perícias", Object.keys(s.skills).map((id) => SKILL_BY_ID[id].name).join(", "), "skills"],
    ["Caminho", s.path ? PATH_LABEL[s.path as Path] : "", "path"],
    ["História", storyOf(s).map(([label]) => label).join(", "), "desc"],
  ];
  return <ReviewList name={s.name} finish="Criar personagem" onEdit={onEdit} rows={rows.map(([label, value, id]) => [label, value, indexOf(id)])} />;
}
