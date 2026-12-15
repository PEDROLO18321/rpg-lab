"use client";

import { useMemo, useState } from "react";
import { Dices } from "lucide-react";
import { SPECIES, TIER_LABEL, TIER_DESCRIPTION, type Species } from "@/lib/starwars/species";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { NAMES_BY_SPECIES, pickRandom } from "@/lib/starwars/names";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/starwars/data";
import { Badge, Button, Chip, Input, Panel, Pick } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

interface Props {
  charName: string;
  speciesId: string | null;
  humanChoice: { plus2: AttrKey[]; plus1: AttrKey[]; minus1: AttrKey[] };
  onChange: (p: Partial<WizardData>) => void;
}

const KINDS = [
  { kind: "plus2", label: "+2", value: 2 },
  { kind: "plus1", label: "+1", value: 1 },
  { kind: "minus1", label: "−1", value: -1 },
] as const;

function formatBonus(b: Partial<Record<AttrKey, number>>): string {
  return ATTR_KEYS.filter((k) => b[k]).map((k) => `${(b[k] ?? 0) > 0 ? "+" : ""}${b[k]} ${ATTR_ABBR[k]}`).join(" · ");
}

const SPECIES_SORTED = [...SPECIES].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

// Linha de sugestões de nome. É função, não componente: o campo de nome pai não pode remontar a cada tecla.
function nameRow(label: string, items: string[], onPick: (n: string) => void, current?: string) {
  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
      <span className="k-small">{label}</span>
      <div className="swf-chips">
        {items.map((n) => (
          <Chip key={n} on={current === n} onClick={() => onPick(n)}>{n}</Chip>
        ))}
      </div>
    </div>
  );
}

export function StepSpecies({ charName, speciesId, humanChoice, onChange }: Props) {
  const [q, setQ] = useState("");
  const species: Species | undefined = speciesId ? SPECIES.find((s) => s.id === speciesId) : undefined;
  const names = speciesId ? NAMES_BY_SPECIES[speciesId] : undefined;

  const shown = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? SPECIES_SORTED.filter((s) => s.name.toLowerCase().includes(term)) : SPECIES_SORTED;
  }, [q]);

  function pick(id: string) {
    if (speciesId === id) return;
    onChange({ speciesId: id, humanChoice: { plus2: [], plus1: [], minus1: [] } });
  }

  function toggleHuman(kind: "plus2" | "plus1" | "minus1", k: AttrKey) {
    if (!species?.attrFreeChoice) return;
    const cur = humanChoice[kind];
    const already = cur.includes(k);
    const otherKeys = [...humanChoice.plus2, ...humanChoice.plus1, ...humanChoice.minus1].filter((x) => !(already && x === k));
    if (!already && otherKeys.includes(k)) return;
    const max = species.attrFreeChoice[kind];
    const next = already ? cur.filter((x) => x !== k) : cur.length < max ? [...cur, k] : cur;
    onChange({ humanChoice: { ...humanChoice, [kind]: next } });
  }

  const free = species?.attrFreeChoice;
  const picked = humanChoice.plus2.length + humanChoice.plus1.length + humanChoice.minus1.length;
  const needed = free ? free.plus2 + free.plus1 + free.minus1 : 0;

  // Bônus final: o fixo da espécie, ou o que o jogador distribuiu no caso do Humano.
  const total: Partial<Record<AttrKey, number>> = { ...(species?.attrBonus ?? {}) };
  if (free) {
    for (const { kind, value } of KINDS) {
      for (const k of humanChoice[kind]) total[k] = (total[k] ?? 0) + value;
    }
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 1 de 8"
        title="De onde vem o seu sangue?"
        lead={`Sua espécie define as perícias com que você já nasce, os ajustes de atributo e o perfil de vida e energia. São ${SPECIES.length} espécies para escolher, e depois você batiza o personagem.`}
      />

      <Panel title="Nome do personagem" eyebrow={charName.trim() ? "Pronto" : "Obrigatório"}>
        <div className="k-stack">
          <div className="k-row" style={{ alignItems: "stretch" }}>
            <Input
              type="text"
              aria-label="Nome do personagem"
              value={charName}
              onChange={(e) => onChange({ charName: e.target.value })}
              placeholder={names ? `Por exemplo, ${names.male[0]}` : "Como esse viajante se chama?"}
              maxLength={60}
              style={{ flex: "1 1 220px" }}
            />
            {names && (
              <Button icon={<Dices />} onClick={() => onChange({ charName: pickRandom([...names.male, ...names.female]) })}>
                Sortear nome
              </Button>
            )}
          </div>
          {names && (
            <>
              {nameRow("Masculinos", names.male.slice(0, 10), (n) => onChange({ charName: n }), charName)}
              {nameRow("Femininos", names.female.slice(0, 10), (n) => onChange({ charName: n }), charName)}
              {names.family && nameRow("Sobrenomes (somam ao nome)", names.family, (n) => onChange({ charName: charName ? `${charName} ${n}` : n }))}
            </>
          )}
          {!names && <p className="k-small">Escolha uma espécie para ver sugestões de nome.</p>}
        </div>
      </Panel>

      <div className="swf-browse">
        <div className="k-stack">
          <Input type="search" aria-label="Buscar espécie" placeholder="Buscar espécie…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="k-grid" style={{ "--k-min": "170px", "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
            {shown.map((s) => (
              <Pick key={s.id} selected={speciesId === s.id} className="swf-opt" onClick={() => pick(s.id)}>
                <span className="swf-opt__name">{s.name}</span>
                <span className="swf-opt__meta">{TIER_LABEL[s.tier]}</span>
              </Pick>
            ))}
          </div>
          {shown.length === 0 && <p className="k-text">Nenhuma espécie com esse nome.</p>}
        </div>

        <aside className="swf-aside" aria-label="Detalhes da espécie">
          {species ? (
            <Panel tone="glow" title={species.name} eyebrow={`Perfil ${TIER_LABEL[species.tier]}`} key={species.id}>
              <div className="k-stack">
                <p className="k-text">{species.description}</p>
                <blockquote className="swf-quote">{species.appearance}</blockquote>

                <div className="swf-six" role="group" aria-label="Bônus de atributo da espécie">
                  {ATTR_KEYS.map((k) => {
                    const v = total[k] ?? 0;
                    return (
                      <div key={k} data-sign={v > 0 ? "pos" : v < 0 ? "neg" : undefined}>
                        <small>{ATTR_ABBR[k]}</small>
                        <b>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "·"}</b>
                      </div>
                    );
                  })}
                </div>
                {!free && <p className="k-small">Ajustes fixos: {formatBonus(species.attrBonus) || "nenhum"}.</p>}

                <dl className="swf-facts">
                  <div><dt>Perícias de graça</dt><dd>{species.initialSkills.map((id) => SKILL_BY_ID[id]?.name ?? id).join(", ")}</dd></div>
                  <div><dt>Vida e energia</dt><dd>{TIER_DESCRIPTION[species.tier]}</dd></div>
                </dl>

                {free && (
                  <div className="swf-free">
                    <div className="k-row k-row--between">
                      <strong className="k-h3">Atributos livres</strong>
                      <Badge tone={picked === needed ? "good" : "accent"}>{picked}/{needed}</Badge>
                    </div>
                    <p className="k-small">
                      Distribua +2 em {free.plus2}, +1 em {free.plus1} e −1 em {free.minus1} atributo(s). Cada atributo recebe um só ajuste.
                    </p>
                    {KINDS.map(({ kind, label }) => (
                      <div key={kind} className="swf-free__row">
                        <span className="swf-free__k">{label} <span className="k-small">({humanChoice[kind].length}/{free[kind]})</span></span>
                        <div className="swf-chips" role="group" aria-label={`Atributos com ${label}`}>
                          {ATTR_KEYS.map((k) => (
                            <Chip key={k} on={humanChoice[kind].includes(k)} onClick={() => toggleHuman(kind, k)}>{ATTR_LABEL[k]}</Chip>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Panel>
          ) : (
            <Panel>
              <p className="k-text">Toque numa espécie para ler a descrição, ver os ajustes de atributo e as perícias que ela traz.</p>
            </Panel>
          )}
        </aside>
      </div>
    </div>
  );
}
