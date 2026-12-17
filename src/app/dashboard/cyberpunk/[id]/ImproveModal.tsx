"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { SKILLS, getRole, getSkillDef } from "@/lib/cyberpunk/data";
import { ipCost, ipCostRange, roleRankCost } from "@/lib/cyberpunk/rules";
import { IconButton, Note } from "@/components/kit";
import { LevelUpDone, LevelUpShell, LvChip, LvFeature, LvSection, type LevelGain } from "@/components/levelup/LevelUpShell";
import { skillLabel, type Save, type SheetState } from "../_ficha/state";

const MAX = 10;

function Step({ name, hint, from, to, canUp, onChange }: {
  name: string; hint: string; from: number; to: number; canUp: boolean; onChange: (to: number) => void;
}) {
  return (
    <div className="cx-step" data-up={to > from || undefined}>
      <span className="cx-step__id"><b>{name}</b><span className="k-small">{hint}</span></span>
      <IconButton size="sm" label={`Diminuir ${name}`} onClick={() => onChange(to - 1)} disabled={to <= from}><Minus /></IconButton>
      <span className="cx-step__v">{to}</span>
      <IconButton size="sm" label={`Aumentar ${name}`} onClick={() => onChange(to + 1)} disabled={!canUp}><Plus /></IconButton>
    </div>
  );
}

/** Gasta pontos de melhoria (IP) em grau do papel e perícias, tudo de uma vez. */
export function ImproveModal({ sh, save, onClose }: { sh: SheetState; save: Save; onClose: () => void }) {
  const [rank, setRank] = useState(sh.roleRank);
  const [levels, setLevels] = useState<Record<string, number>>({});
  const [showAll, setShowAll] = useState(false);
  const [done, setDone] = useState<{ gains: LevelGain[]; lines: [string, string][] } | null>(null);

  const role = getRole(sh.role);
  const ability = role?.abilityName ?? "Grau do papel";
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

  const gains: LevelGain[] = [
    { label: ability, value: rank, delta: rank > sh.roleRank ? `+${rank - sh.roleRank}` : undefined, tone: "energy" },
    { label: "IP que sobram", value: left, delta: spent > 0 ? `−${spent}` : undefined, tone: "mind" },
  ];

  function confirm() {
    const lines: [string, string][] = Object.entries(levels).map(([key, to]) => [skillLabel(key), `Nível ${levelOf(key)} → ${to}`]);
    if (rank > sh.roleRank) lines.unshift([ability, `Grau ${sh.roleRank} → ${rank}`]);
    setDone({ gains, lines });
    save({ roleRank: rank, skills: { ...sh.skills, ...levels }, improvementPoints: left });
  }

  if (done) {
    return (
      <LevelUpDone system="cyberpunk" kicker={role?.name ?? "Edgerunner"} icon="trendingUp" title="Evolução aplicada" gains={done.gains} onClose={onClose}>
        <ul className="lv-feats">{done.lines.map(([name, text]) => <LvFeature key={name} name={name}>{text}</LvFeature>)}</ul>
      </LevelUpDone>
    );
  }

  const nextRank = roleRankCost(rank + 1);
  return (
    <LevelUpShell
      system="cyberpunk" kicker={`${role?.name ?? "Edgerunner"} · pontos de melhoria`} title="Evoluir com IP" icon="trendingUp" gains={gains}
      pending={spent === 0 ? "escolher o que melhorar" : null} confirmLabel={spent > 0 ? `Gastar ${spent} IP` : "Gastar IP"} canConfirm={spent > 0}
      onConfirm={confirm} onClose={onClose}
    >
      {sh.improvementPoints === 0 && <Note>Você ainda não tem IP. O mestre costuma dar no fim da sessão; anote em Jogar, na aba Mochila.</Note>}
      <LvSection title="Grau do papel" hint={role?.abilityShort}>
        <Step name={ability} hint={rank < MAX ? `Próximo grau: ${nextRank} IP` : "No máximo"} from={sh.roleRank} to={rank} canUp={rank < MAX && left >= nextRank} onChange={setRank} />
      </LvSection>
      <LvSection title="Perícias" hint="Cada nível custa 20 IP vezes o nível novo; nas perícias ×2, o dobro." picked={Object.keys(levels).map(skillLabel).join(", ") || undefined}>
        <div className="lv-chips">
          <LvChip on={!showAll} onClick={() => setShowAll(false)}>Com nível</LvChip>
          <LvChip on={showAll} onClick={() => setShowAll(true)}>Todas</LvChip>
        </div>
        <div className="lv-grid lv-grid--scroll">
          {keys.map((key) => {
            const to = levels[key] ?? levelOf(key);
            const cost = ipCost(to + 1, x2(key));
            return (
              <Step
                key={key} name={skillLabel(key)} hint={to < MAX ? `Próximo: ${cost} IP` : "No máximo"}
                from={levelOf(key)} to={to} canUp={to < MAX && left >= cost} onChange={(v) => setLevel(key, v)}
              />
            );
          })}
        </div>
      </LvSection>
    </LevelUpShell>
  );
}
