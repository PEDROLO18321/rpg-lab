"use client";

import { useState } from "react";
import { Minus, Plus, TrendingUp } from "lucide-react";
import { SKILLS, getRole, getSkillDef } from "@/lib/cyberpunk/data";
import { ipCost, ipCostRange, roleRankCost } from "@/lib/cyberpunk/rules";
import { Button, Chip, Dialog, IconButton, Note, Stat } from "@/components/kit";
import { vars } from "./parts";
import { skillLabel, type TabProps } from "./sheetModel";

const MAX = 10;

function Step({ name, hint, from, to, canUp, onChange }: {
  name: string; hint: string; from: number; to: number; canUp: boolean; onChange: (to: number) => void;
}) {
  return (
    <div className="cpx-step" data-up={to > from ? "true" : undefined}>
      <span className="cpx-step__id"><b>{name}</b><span className="k-small">{hint}</span></span>
      <IconButton size="sm" label={`Diminuir ${name}`} onClick={() => onChange(to - 1)} disabled={to <= from}><Minus /></IconButton>
      <span className="cpx-step__v">{to}</span>
      <IconButton size="sm" label={`Aumentar ${name}`} onClick={() => onChange(to + 1)} disabled={!canUp}><Plus /></IconButton>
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
      <Dialog open onClose={onClose} title="Evolução aplicada" footer={<Button variant="primary" onClick={onClose}>Voltar à ficha</Button>}>
        <div className="k-stack">
          <div className="k-grid" style={vars({ "--k-min": "140px" })}>
            <Stat accent label="IP gasto" value={done.spent} />
            <Stat label="IP que sobrou" value={done.left} />
          </div>
          <ul className="k-list">
            {done.lines.map(([name, text]) => <li key={name} className="k-list__item"><b>{name}</b><span className="k-text">{text}</span></li>)}
          </ul>
        </div>
      </Dialog>
    );
  }

  const nextRank = roleRankCost(rank + 1);

  return (
    <Dialog
      open onClose={onClose} size="lg" title="Evoluir com IP"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button variant="primary" icon={<TrendingUp />} onClick={confirm} disabled={spent === 0}>
            {spent > 0 ? `Gastar ${spent} IP` : "Escolha o que melhorar"}
          </Button>
        </>
      }
    >
      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-5, 20px)" })}>
        <div className="k-grid" style={vars({ "--k-min": "140px" })}>
          <Stat accent label="IP disponível" value={left} sub={spent > 0 ? `de ${sh.improvementPoints}` : undefined} />
          <Stat label="IP a gastar" value={spent} />
        </div>

        {sh.improvementPoints === 0 && <Note>Você ainda não tem IP. O Mestre costuma dar IP no fim da sessão; anote no Painel ou em Ajustes.</Note>}

        <section className="k-stack" aria-label="Grau do papel">
          <h3 className="k-h3">Grau do papel</h3>
          <p className="k-small">{role?.abilityShort}</p>
          <Step
            name={role?.abilityName ?? "Grau"} hint={rank < MAX ? `Próximo grau: ${nextRank} IP` : "No máximo"}
            from={sh.roleRank} to={rank} canUp={rank < MAX && left >= nextRank} onChange={setRank}
          />
        </section>

        <section className="k-stack" aria-label="Perícias">
          <h3 className="k-h3">Perícias</h3>
          <p className="k-small">Cada nível custa 20 IP vezes o nível novo; nas perícias ×2, o dobro.</p>
          <div className="k-row">
            <Chip on={!showAll} onClick={() => setShowAll(false)}>Treinadas</Chip>
            <Chip on={showAll} onClick={() => setShowAll(true)}>Todas</Chip>
          </div>
          <div className="k-grid cpx-scroll" style={vars({ "--k-min": "260px", "--k-gap": "var(--sp-2)" })}>
            {keys.map((key) => {
              const to = levels[key] ?? levelOf(key);
              const cost = ipCost(to + 1, x2(key));
              return (
                <Step
                  key={key} name={skillLabel(key)} hint={to < MAX ? `Próximo: ${cost} IP${x2(key) ? " (×2)" : ""}` : "No máximo"}
                  from={levelOf(key)} to={to} canUp={to < MAX && left >= cost} onChange={(v) => setLevel(key, v)}
                />
              );
            })}
          </div>
        </section>
      </div>
    </Dialog>
  );
}
