"use client";

import { useId, useRef } from "react";
import { SPECIES, TIER_LABEL, TIER_DESCRIPTION } from "@/lib/starwars/species";
import { NAMES_BY_SPECIES, pickRandom } from "@/lib/starwars/names";
import { ATTR_KEYS, ATTR_LABEL, type AttrKey } from "@/lib/starwars/data";
import { smoothScrollTo } from "@/lib/smoothScroll";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import "./starwars-steps.css";

interface Props {
  charName: string;
  speciesId: string | null;
  humanChoice: { plus2: AttrKey[]; plus1: AttrKey[]; minus1: AttrKey[] };
  onChange: (p: Partial<WizardData>) => void;
}

function formatBonus(b: Partial<Record<AttrKey, number>>): string {
  return ATTR_KEYS.filter((k) => b[k]).map((k) => `${(b[k] ?? 0) > 0 ? "+" : ""}${b[k]} ${ATTR_LABEL[k]}`).join(" · ");
}

const SPECIES_SORTED = [...SPECIES].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function StepSpecies({ charName, speciesId, humanChoice, onChange }: Props) {
  const nameId = useId();
  const species = speciesId ? SPECIES.find((s) => s.id === speciesId) : undefined;
  const names = speciesId ? NAMES_BY_SPECIES[speciesId] : undefined;
  const detailRef = useRef<HTMLDivElement>(null);

  function pick(id: string) {
    if (speciesId === id) return;
    onChange({ speciesId: id, humanChoice: { plus2: [], plus1: [], minus1: [] } });
    setTimeout(() => { if (detailRef.current) smoothScrollTo(detailRef.current); }, 50);
  }

  function pickRandomName() {
    if (!names) return;
    onChange({ charName: pickRandom([...names.male, ...names.female]) });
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

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 1 de 8" title="Espécie" lead="Sua espécie define perícias iniciais, modificador de atributo e o perfil de vida/energia. São 35 espécies jogáveis na galáxia." />

      <div className="wz-grid" style={{ "--wz-min": "150px" } as React.CSSProperties}>
        {SPECIES_SORTED.map((s) => (
          <button key={s.id} type="button" className="wz-choice" aria-pressed={speciesId === s.id} onClick={() => pick(s.id)}>
            <span className="wz-choice__check"><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">{s.name}</span>
            <span className="wz-choice__meta">{TIER_LABEL[s.tier]}</span>
          </button>
        ))}
      </div>

      {species && (
        <div className="wz-detail" ref={detailRef} style={{ scrollMarginTop: 120 }}>
          <div>
            <h3 className="sw-detail-title">{species.name}</h3>
            <p className="sw-text">{species.description}</p>
          </div>
          <p className="sw-note">
            <strong>Aparência: </strong>{species.appearance}
          </p>

          <div className="sw-row">
            <span className="wz-tag sw-tag--gold">Perícias iniciais: {species.initialSkills.join(", ")}</span>
            {!species.attrFreeChoice && <span className="wz-tag wz-tag--accent sw-tag--wrap">{formatBonus(species.attrBonus)}</span>}
          </div>

          <p className="sw-note sw-note--accent">
            <strong>{TIER_LABEL[species.tier]}:</strong> {TIER_DESCRIPTION[species.tier]}
          </p>

          {species.attrFreeChoice && (
            <div className="sw-block" style={{ paddingTop: 0, paddingBottom: 18, borderTop: 0, borderBottom: "1px solid var(--border)" }}>
              <p className="sw-text sw-text--sm">
                Escolha livre: +2 em {species.attrFreeChoice.plus2}, +1 em {species.attrFreeChoice.plus1}, −1 em {species.attrFreeChoice.minus1} atributo(s).
              </p>
              {(["plus2", "plus1", "minus1"] as const).map((kind) => (
                <div key={kind} className="sw-row">
                  <span className="sw-row__k">{kind === "plus2" ? "+2" : kind === "plus1" ? "+1" : "−1"}</span>
                  <div className="wz-chips">
                    {ATTR_KEYS.map((k) => (
                      <button key={k} type="button" className="wz-chip wz-chip--sm" aria-pressed={humanChoice[kind].includes(k)} onClick={() => toggleHuman(kind, k)}>
                        {ATTR_LABEL[k]}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div>
            <label htmlFor={nameId} className="wz-label">
              <span>Nome do personagem <span className="sw-gold">*</span></span>
            </label>
            <div className="sw-name-row">
              <input id={nameId} className="ui-input" value={charName} onChange={(e) => onChange({ charName: e.target.value })}
                placeholder={names ? `Ex.: ${names.male[0]}` : "Digite um nome..."} maxLength={60} />
              {names && (
                <Button type="button" variant="secondary" onClick={pickRandomName}>Aleatório</Button>
              )}
            </div>

            {names && (
              <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
                <div>
                  <p className="sw-chip-label">Nomes masculinos:</p>
                  <div className="wz-chips">
                    {names.male.slice(0, 10).map((n) => (
                      <button key={n} type="button" className="wz-chip wz-chip--sm" aria-pressed={charName === n} onClick={() => onChange({ charName: n })}>{n}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="sw-chip-label">Nomes femininos:</p>
                  <div className="wz-chips">
                    {names.female.slice(0, 10).map((n) => (
                      <button key={n} type="button" className="wz-chip wz-chip--sm" aria-pressed={charName === n} onClick={() => onChange({ charName: n })}>{n}</button>
                    ))}
                  </div>
                </div>
                {names.family && (
                  <div>
                    <p className="sw-chip-label">Sobrenomes / Clã:</p>
                    <div className="wz-chips">
                      {names.family.map((n) => (
                        <button key={n} type="button" className="wz-chip wz-chip--sm" onClick={() => onChange({ charName: charName ? `${charName} ${n}` : n })}>{n}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
