"use client";

import { useId, useRef, useState } from "react";
import { Dices, Orbit } from "lucide-react";
import { SPECIES, SPECIES_BY_ID, TIER_DESCRIPTION, TIER_LABEL } from "@/lib/starwars/species";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { NAMES_BY_SPECIES, pickRandom } from "@/lib/starwars/names";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, type AttrKey } from "@/lib/starwars/data";
import { Button, Chip, Field, Input, Pick } from "@/components/kit";
import { Block, Counter, Facts, OptionGrid, revealDetail, StepIntro, Waiting } from "@/components/creation/forge-ui";
import { signed } from "../../_ficha/model";
import { NO_HUMAN_CHOICE, type StepProps } from "../wizardModel";

const KINDS = [
  { kind: "plus2", label: "+2" },
  { kind: "plus1", label: "+1" },
  { kind: "minus1", label: "−1" },
] as const;

const SORTED = [...SPECIES].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function StepSpecies({ data, onChange }: StepProps) {
  const nameId = useId();
  const detailRef = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const { charName, humanChoice } = data;
  const species = SPECIES_BY_ID[data.speciesId];
  const names = NAMES_BY_SPECIES[data.speciesId];
  const free = species?.attrFreeChoice;

  const term = q.trim().toLowerCase();
  const shown = term ? SORTED.filter((s) => s.name.toLowerCase().includes(term)) : SORTED;

  function pick(id: string) {
    if (data.speciesId !== id) onChange({ speciesId: id, humanChoice: NO_HUMAN_CHOICE });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  // Cada atributo recebe um só ajuste.
  const used = [...humanChoice.plus2, ...humanChoice.plus1, ...humanChoice.minus1];
  function toggleFree(kind: (typeof KINDS)[number]["kind"], k: AttrKey) {
    const cur = humanChoice[kind];
    onChange({ humanChoice: { ...humanChoice, [kind]: cur.includes(k) ? cur.filter((x) => x !== k) : [...cur, k] } });
  }

  return (
    <div className="dfg-step">
      <StepIntro title="De onde vem o seu sangue?" lead="A espécie ajusta os atributos, dá duas perícias e define o perfil de vida e energia." />

      <Block title="Nome">
        <div className="swf-inline">
          <Field label="Nome do personagem" htmlFor={nameId}>
            <Input id={nameId} value={charName} maxLength={60} placeholder={names ? `Ex.: ${names.male[0]}` : "Como esse viajante se chama?"} onChange={(e) => onChange({ charName: e.target.value })} />
          </Field>
          <Button
            variant="secondary" icon={<Dices />} disabled={!names} title={names ? undefined : "Escolha uma espécie antes"}
            onClick={() => onChange({ charName: [pickRandom([...names.male, ...names.female]), names.family && pickRandom(names.family)].filter(Boolean).join(" ") })}
          >
            Sortear nome
          </Button>
        </div>
      </Block>

      <Input type="search" aria-label="Buscar espécie" placeholder={`Buscar entre as ${SPECIES.length} espécies…`} value={q} onChange={(e) => setQ(e.target.value)} />
      <OptionGrid label="Espécies">
        {shown.map((s) => (
          <Pick key={s.id} selected={data.speciesId === s.id} onClick={() => pick(s.id)} className="dfg-opt">
            <span className="dfg-opt__name">{s.name}</span>
            <span className="dfg-opt__meta">{TIER_LABEL[s.tier]}</span>
          </Pick>
        ))}
      </OptionGrid>
      {shown.length === 0 && <p className="k-text">Nenhuma espécie com esse nome.</p>}

      <div ref={detailRef} className="dfg-detail">
        {species ? (
          <div key={species.id} className="dfg-detail__in">
            <Block title={species.name}>
              <p className="k-text">{species.description}</p>
              <p className="k-text">{species.appearance}</p>
              <Facts items={[
                { k: "Atributos", v: free ? "À sua escolha" : ATTR_KEYS.filter((k) => species.attrBonus[k]).map((k) => `${ATTR_ABBR[k]} ${signed(species.attrBonus[k]!)}`).join(", "), accent: true },
                { k: "Perícias de graça", v: species.initialSkills.map((id) => SKILL_BY_ID[id]?.name ?? id).join(", ") },
                { k: "Perfil", v: TIER_LABEL[species.tier] },
              ]} />
              <p className="k-small">{TIER_DESCRIPTION[species.tier]}</p>
            </Block>

            {free && (
              <Block title="Atributos livres" aside={<Counter n={used.length} of={free.plus2 + free.plus1 + free.minus1} />} note="Cada atributo recebe um só ajuste.">
                {KINDS.map(({ kind, label }) => {
                  const cur = humanChoice[kind];
                  return (
                    <div key={kind} className="swf-free">
                      <b>{label} <span className="k-small">{cur.length}/{free[kind]}</span></b>
                      <div className="swf-chips" role="group" aria-label={`Atributos com ${label}`}>
                        {ATTR_KEYS.map((k) => {
                          const on = cur.includes(k);
                          return <Chip key={k} on={on} disabled={!on && (used.includes(k) || cur.length >= free[kind])} onClick={() => toggleFree(kind, k)}>{ATTR_LABEL[k]}</Chip>;
                        })}
                      </div>
                    </div>
                  );
                })}
              </Block>
            )}
          </div>
        ) : (
          <Waiting icon={<Orbit />} title="Nenhuma espécie escolhida">Escolha uma para ler a descrição, os ajustes de atributo e as perícias que ela traz.</Waiting>
        )}
      </div>
    </div>
  );
}
