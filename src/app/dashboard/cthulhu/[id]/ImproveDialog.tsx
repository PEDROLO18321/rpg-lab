"use client";

import { useState } from "react";
import { Empty } from "@/components/kit";
import { LevelUpDone, LevelUpShell, LvSection } from "@/components/levelup/LevelUpShell";
import { TrendingUp } from "lucide-react";
import { rollImprovement, SKILLS } from "@/lib/cthulhu/data";
import { totalById } from "../_ficha/model";
import { attrsOf, type Save, type SheetState } from "../_ficha/state";

interface Result { id: string; name: string; from: number; roll: number; improved: boolean; gain: number; to: number }

const nameOf = (id: string) => SKILLS.find((x) => x.id === id)?.name;

/** O "subir de nível" do investigador: cada perícia marcada rola 1d100 e pode ganhar 1d10. */
export function ImproveDialog({ s, save, onClose }: { s: SheetState; save: Save; onClose: () => void }) {
  const [results, setResults] = useState<Result[] | null>(null);
  const attrs = attrsOf(s);
  const marked = s.skillChecks.filter(nameOf);
  const up = results?.filter((r) => r.improved).length ?? 0;

  function run() {
    const skills = { ...s.skills };
    const out = marked.map((id): Result => {
      const from = totalById(id, attrs, s.skills);
      const r = rollImprovement(from);
      if (r.improved) skills[id] = Math.max(0, (skills[id] ?? 0) + r.newValue - from);
      return { id, name: nameOf(id)!, from, roll: r.roll, improved: r.improved, gain: r.gain, to: r.newValue };
    });
    setResults(out);
    save({ skills, skillChecks: [] });
  }

  if (results) {
    return (
      <LevelUpDone
        system="cthulhu" kicker="Fase de desenvolvimento" icon="trendingUp" onClose={onClose}
        title={up > 0 ? `${up} de ${results.length} ${results.length === 1 ? "perícia subiu" : "perícias subiram"}` : "Nada subiu desta vez"}
      >
        <ul className="cs-dev-res">
          {results.map((r) => (
            <li key={r.id} data-up={r.improved || undefined}>
              <b>{r.name}</b>
              <span>{r.improved ? `${r.from}% → ${r.to}% (+${r.gain})` : `segue em ${r.from}%`} · saiu {r.roll}</span>
            </li>
          ))}
        </ul>
      </LevelUpDone>
    );
  }

  return (
    <LevelUpShell
      system="cthulhu" kicker="Entre uma sessão e outra" title="Melhoria de perícias" icon="trendingUp"
      gains={[{ label: "Perícias marcadas", value: marked.length }]}
      pending={marked.length === 0 ? "marcar uma perícia" : null} confirmLabel="Rolar a melhoria" canConfirm={marked.length > 0}
      onConfirm={run} onClose={onClose}
    >
      <LvSection title="Perícias marcadas" hint="Cada uma rola 1d100. Se o resultado passar do valor atual, a perícia sobe 1d10 pontos.">
        {marked.length === 0 ? (
          <Empty icon={<TrendingUp />} title="Nenhuma perícia marcada">Em Jogar, na aba Perícias, use “Marcar” nas que deram certo durante a sessão.</Empty>
        ) : (
          <ul className="cs-dev-res">
            {marked.map((id) => <li key={id}><b>{nameOf(id)}</b><span>hoje {totalById(id, attrs, s.skills)}%</span></li>)}
          </ul>
        )}
      </LvSection>
    </LevelUpShell>
  );
}
