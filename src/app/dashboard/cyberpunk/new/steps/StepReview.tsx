"use client";

import { Note } from "@/components/kit";
import { ReviewList } from "@/components/creation/forge-ui";
import { getRole, STATS } from "@/lib/cyberpunk/data";
import { skillLabel, type SheetState } from "../../_ficha/state";

export function StepReview({ sheet: sh, problems, indexOf, onEdit }: { sheet: SheetState; problems: string[]; indexOf: (id: string) => number; onEdit: (step: number) => void }) {
  const lp = sh.lifepath;
  const names = (list: { name: string }[]) => list.map((x) => x.name);
  const rows: [string, string, string][] = [
    ["Papel", getRole(sh.role)?.name ?? "", "role"],
    ["Atributos", STATS.map((s) => `${s.short} ${sh[s.key]}`).join(", "), "stats"],
    ["Perícias", Object.entries(sh.skills).map(([k, v]) => `${skillLabel(k)} ${v}`).join(", "), "skills"],
    ["Passado", [lp.origin, lp.personality, lp.goal].filter(Boolean).join(", "), "lifepath"],
    ["Equipamento", [...names(sh.weapons), ...names(sh.cyberware), ...names(sh.gear)].join(", "), "equipment"],
  ];
  return (
    <>
      {problems.length > 0 && <Note tone="bad"><ul className="cpf-problems">{problems.map((p) => <li key={p}>{p}</li>)}</ul></Note>}
      <ReviewList name={sh.name} finish="Criar edgerunner" onEdit={onEdit} rows={rows.map(([label, value, id]) => [label, value, indexOf(id)])} />
    </>
  );
}
