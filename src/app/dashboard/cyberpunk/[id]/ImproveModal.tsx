"use client";

import { useState } from "react";
import { LevelUpDone, LevelUpShell, LvChip, LvFeature, LvSection, type LevelGain } from "@/components/levelup/LevelUpShell";
import { SKILLS, getRole, getSkillDef } from "@/lib/cyberpunk/data";
import { ipCost, ipCostRange, roleRankCost } from "@/lib/cyberpunk/rules";
import { skillLabel, type TabProps } from "./sheetModel";

const MAX = 10;

function Step({ name, hint, from, to, canUp, onChange }: {
  name: string;
  hint: string;
  from: number;
  to: number;
  canUp: boolean;
  onChange: (to: number) => void;
}) {
  return (
    <div className="lv-step" data-up={to > from || undefined}>
      <span className="lv-step__id"><b>{name}</b><small>{hint}</small></span>
      <button type="button" onClick={() => onChange(to - 1)} disabled={to <= from} aria-label={`Diminuir ${name}`}>−</button>
      <span className="lv-step__v">{to}</span>
      <button type="button" onClick={() => onChange(to + 1)} disabled={!canUp} aria-label={`Aumentar ${name}`}>+</button>
    </div>
  );
}

/** Gasta Pontos de Melhoria (IP) em Grau do Papel e perícias, tudo de uma vez. */
export function ImproveModal({ sh, patch, onClose }: Pick<TabProps, "sh" | "patch"> & { onClose: () => void }) {
  const [rank, setRank] = useState(sh.roleRank);
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [showAll, setShowAll] = useState(false);
  const [done, setDone] = useState<{ spent: number; left: number; lines: [string, string][] } | null>(null);

  const role = getRole(sh.role);
  const levelOf = (key: string) => sh.skills[key] ?? 0;
  const x2 = (key: string) => !!getSkillDef(key)?.x2;

  let spent = 0;
  for (let r = sh.roleRank + 1; r <= rank; r++) spent += roleRankCost(r);
  for (const [key, to] of Object.entries(levels)) spent += ipCostRange(levelOf(key), to, x2(key));
  const left = sh.improvementPoints - spent;

  const keys = [...SKILLS.filter((s) => !s.specialised).map((s) => s.key), ...Object.keys(sh.skills).filter((k) => k.includes(":"))]
    .filter((k) => showAll || levelOf(k) > 0 || levels[k])
    .sort((a, b) => skillLabel(a).localeCompare(skillLabel(b), "pt"));

  function setLevel(key: string, to: number) {
    const next = { ...levels };
    if (to <= levelOf(key)) delete next[key]; else next[key] = to;
    setLevels(next);
  }

  function confirm() {
    const lines: [string, string][] = Object.entries(levels).map(([key, to]) => [skillLabel(key), `Nível ${levelOf(key)} → ${to}`]);
    if (rank > sh.roleRank) lines.unshift([role?.abilityName ?? "Grau do papel", `Grau ${sh.roleRank} → ${rank}`]);
    setDone({ spent, left, lines });
    patch({ roleRank: rank, skills: { ...sh.skills, ...levels }, improvementPoints: left });
  }

  if (done) {
    return (
      <LevelUpDone
        system="cyberpunk"
        kicker="Melhoria aplicada"
        icon="trendingUp"
        title={done.lines.length === 1 ? "1 melhoria" : `${done.lines.length} melhorias`}
        gains={[{ label: "IP gasto", value: done.spent }, { label: "IP que sobrou", value: done.left }]}
        onClose={onClose}
      >
        <ul className="lv-feats">{done.lines.map(([name, text]) => <LvFeature key={name} name={name}>{text}</LvFeature>)}</ul>
      </LevelUpDone>
    );
  }

  const gains: LevelGain[] = [
    { label: "IP disponível", value: left, delta: spent > 0 ? `de ${sh.improvementPoints}` : undefined },
    { label: "IP a gastar", value: spent },
  ];
  const nextRank = roleRankCost(rank + 1);

  return (
    <LevelUpShell
      system="cyberpunk"
      kicker={`${role?.name ?? "Edgerunner"} · pontos de melhoria`}
      title="Evoluir personagem"
      icon="trendingUp"
      gains={gains}
      pending={spent === 0 ? "escolher o que melhorar" : null}
      confirmLabel={spent > 0 ? `Gastar ${spent} IP` : "Gastar IP"}
      canConfirm={spent > 0}
      onConfirm={confirm}
      onClose={onClose}
    >
      {sh.improvementPoints === 0 && (
        <p className="lv-note" data-warn>Você ainda não tem IP. O Mestre dá IP no fim da sessão; some na aba Ficha.</p>
      )}

      <LvSection title="Grau do papel" hint={role?.abilityShort}>
        <Step
          name={role?.abilityName ?? "Grau"}
          hint={rank < MAX ? `Próximo grau: ${nextRank} IP` : "No máximo"}
          from={sh.roleRank}
          to={rank}
          canUp={rank < MAX && left >= nextRank}
          onChange={setRank}
        />
      </LvSection>

      <LvSection title="Perícias" hint="Cada nível custa 20 IP vezes o nível novo. Nas perícias ×2, 40.">
        <div className="lv-chips">
          <LvChip on={!showAll} onClick={() => setShowAll(false)}>Treinadas</LvChip>
          <LvChip on={showAll} onClick={() => setShowAll(true)}>Todas</LvChip>
        </div>
        <div className="lv-grid lv-grid--scroll">
          {keys.map((key) => {
            const to = levels[key] ?? levelOf(key);
            const cost = ipCost(to + 1, x2(key));
            return (
              <Step
                key={key}
                name={skillLabel(key)}
                hint={to < MAX ? `Próximo: ${cost} IP${x2(key) ? " (×2)" : ""}` : "No máximo"}
                from={levelOf(key)}
                to={to}
                canUp={to < MAX && left >= cost}
                onChange={(v) => setLevel(key, v)}
              />
            );
          })}
        </div>
      </LvSection>
    </LevelUpShell>
  );
}
