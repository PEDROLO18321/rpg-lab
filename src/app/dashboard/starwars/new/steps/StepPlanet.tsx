"use client";

import { useMemo, useState } from "react";
import { PLANETS } from "@/lib/starwars/planets";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { Badge, Chip, Input, Panel, Pick } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

interface Props { planetId: string | null; planetSkillChoice: string | null; onChange: (p: Partial<WizardData>) => void }

const PLANETS_SORTED = [...PLANETS].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function StepPlanet({ planetId, planetSkillChoice, onChange }: Props) {
  const [q, setQ] = useState("");
  const planet = planetId ? PLANETS.find((p) => p.id === planetId) : undefined;
  const skillName = (id: string) => SKILL_BY_ID[id]?.name ?? id;

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? PLANETS_SORTED.filter((p) => p.name.toLowerCase().includes(term) || p.naturalAbility.name.toLowerCase().includes(term)) : PLANETS_SORTED;
  }, [q]);

  function pick(id: string) {
    if (planetId === id) return;
    const p = PLANETS.find((x) => x.id === id);
    onChange({ planetId: id, planetSkillChoice: p && p.naturalAbility.skills.length === 1 ? p.naturalAbility.skills[0] : "" });
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 2 de 8"
        title="Qual mundo viu você crescer?"
        lead="O planeta natal dá uma Habilidade Natal: +5 fixo numa perícia, por cima do grau de treinamento. Procure pelo nome do mundo ou pela habilidade."
      />

      <div className="swf-browse">
        <div className="k-stack">
          <Input type="search" aria-label="Buscar planeta" placeholder="Buscar planeta ou habilidade…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="k-grid" style={{ "--k-min": "200px", "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
            {shown.map((p) => (
              <Pick key={p.id} selected={planetId === p.id} className="swf-opt" onClick={() => pick(p.id)}>
                <span className="swf-opt__name">{p.name}</span>
                <span className="swf-opt__meta">{p.naturalAbility.name}</span>
              </Pick>
            ))}
          </div>
          {shown.length === 0 && <p className="k-text">Nenhum planeta encontrado.</p>}
        </div>

        <aside className="swf-aside" aria-label="Detalhes do planeta">
          {planet ? (
            <Panel tone="glow" title={planet.name} eyebrow="Mundo natal" key={planet.id}>
              <div className="k-stack">
                <p className="k-text">{planet.description}</p>
                <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                  <div className="k-row k-row--between">
                    <strong className="k-h3">{planet.naturalAbility.name}</strong>
                    <Badge tone="gold">+5 em {planet.naturalAbility.skills.map(skillName).join(" ou ")}</Badge>
                  </div>
                  <p className="k-text">{planet.naturalAbility.description}</p>
                </div>

                {planet.naturalAbility.skills.length > 1 && (
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    <div className="k-row k-row--between">
                      <strong className="k-h3">Onde cai o +5?</strong>
                      <Badge tone={planetSkillChoice ? "good" : "accent"}>{planetSkillChoice ? "Definido" : "Obrigatório"}</Badge>
                    </div>
                    <div className="swf-chips" role="group" aria-label="Perícia que recebe o +5">
                      {planet.naturalAbility.skills.map((skillId) => (
                        <Chip key={skillId} on={planetSkillChoice === skillId} onClick={() => onChange({ planetSkillChoice: skillId })}>
                          {skillName(skillId)}
                        </Chip>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Panel>
          ) : (
            <Panel>
              <p className="k-text">Escolha um dos {PLANETS.length} mundos para ver a Habilidade Natal e onde o bônus de +5 entra.</p>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}
