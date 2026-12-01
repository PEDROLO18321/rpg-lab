"use client";

import { useState, useRef } from "react";
import { RACES, ABILITY_LABELS, formatBonuses } from "@/lib/dnd/races";
import type { Race, Subrace, AbilityKey } from "@/lib/dnd/races";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import type { WizardData } from "../CharacterWizard";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { RaceMorphSlot } from "@/components/three/RaceMorph";
import { smoothScrollTo } from "@/lib/smoothScroll";
import { StepHeading } from "@/components/creation/WizardShell";
import { Button } from "@/components/ui/Button";
import "../../dnd-responsive.css";
import "./dnd-steps-a.css";

const ABILITY_KEYS: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

// Fora do componente: handler de evento usa aleatoriedade sem violar a
// regra de pureza de render do React Compiler.
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

/** Monograma da raça: fallback do blob 3D (mobile) e cabeçalho do painel. */
function RaceImageBox({ name, size, selected }: { name: string; size: number; selected: boolean }) {
  const words = name.split(/[\s-]+/).filter(Boolean);
  const initials = (words.length > 1 ? words.map((w) => w[0]).join("") : name.slice(0, 2)).toUpperCase();
  return (
    <span
      className="wz-crest"
      data-on={selected || undefined}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.3) }}
      aria-hidden
    >
      {initials}
    </span>
  );
}

// Idade adulta e longevidade por raça (Livro do Jogador, seção "Idade" de cada raça)
const RACE_AGE: Record<string, { maturity: string; lifespan: string }> = {
  "anao":      { maturity: "~50 anos",              lifespan: "~350 anos" },
  "elfo":      { maturity: "~100 anos",             lifespan: "até 750 anos" },
  "halfling":  { maturity: "20 anos",               lifespan: "até 150 anos" },
  "humano":    { maturity: "fim da adolescência",   lifespan: "menos de um século" },
  "draconato": { maturity: "15 anos",               lifespan: "até 80 anos" },
  "gnomo":     { maturity: "~40 anos",              lifespan: "350 a 500 anos" },
  "meio-elfo": { maturity: "~20 anos",              lifespan: "até ~180 anos" },
  "meio-orc":  { maturity: "14 anos",               lifespan: "raramente mais de 75 anos" },
  "tiefling":  { maturity: "fim da adolescência",   lifespan: "um pouco mais que humanos" },
};

interface Props {
  selected:              string | null;
  selectedSubrace:       string | null;
  charName:              string;
  racialAbilityBonuses:  Partial<Record<AbilityKey, number>>;
  selectedRacialSkills:  string[];
  onChange:              (partial: Partial<WizardData>) => void;
}

export function StepRace({ selected, selectedSubrace, charName, racialAbilityBonuses, selectedRacialSkills, onChange }: Props) {
  const [hoveredRace, setHoveredRace] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const race: Race | undefined = RACES.find((r) => r.id === selected);
  const subrace: Subrace | undefined = race?.subraces.find((s) => s.id === selectedSubrace);

  function selectRace(raceId: string) {
    const r = RACES.find((x) => x.id === raceId)!;
    onChange({
      raceId,
      subraceId: r.subraces.length === 1 ? r.subraces[0].id : "",
      charName: charName,
      racialAbilityBonuses: {},
      selectedRacialSkills: [],
    });
    setTimeout(() => {
      if (detailRef.current) smoothScrollTo(detailRef.current);
    }, 50);
  }

  function pickRandomName() {
    if (!race) return;
    const pick = pickRandom([...race.names.male, ...race.names.female]);
    onChange({ charName: pick });
  }

  const nameBtnRow = (names: string[], onPick: (n: string) => void) => (
    <div className="wz-chips">
      {names.map((n) => (
        <button key={n} type="button" className="wz-chip wz-chip--sm" onClick={() => onPick(n)}>
          {n}
        </button>
      ))}
    </div>
  );

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 1 · Raça"
        title={<>Escolha a <em>Raça</em> do seu personagem</>}
        lead="A raça define sua herança, bônus de atributos e traços inatos."
      />

      {/* Race grid */}
      <div className="wz-grid" style={{ "--wz-min": "150px" } as React.CSSProperties}>
        {RACES.map((r) => {
          const isSelected = selected === r.id;
          const isHovered  = hoveredRace === r.id;
          return (
            <Tilt3D key={r.id}>
              <button
                type="button"
                className="wz-choice wz-choice--center"
                aria-pressed={isSelected}
                onClick={() => selectRace(r.id)}
                onMouseEnter={() => setHoveredRace(r.id)}
                onMouseLeave={() => setHoveredRace(null)}
                style={{ padding: "18px 14px", gap: 8 }}
              >
                {/* Blob 3D em mutação (todos os cards); imagem 2D em mobile/fallback */}
                <RaceMorphSlot
                  raceId={r.id}
                  size={72}
                  selected={isSelected}
                  hovered={isHovered}
                  fallback={<RaceImageBox name={r.name} size={72} selected={isSelected} />}
                />
                <span className="wz-choice__title">{r.name}</span>
                <span className="wz-tag">{formatBonuses(r.baseBonus)}</span>
              </button>
            </Tilt3D>
          );
        })}
      </div>

      {/* Detail panel — shown when a race is selected */}
      {race && (
        <div ref={detailRef} className="wz-detail">
          {/* Race header — retrato 2D (blobs ficam no grid) */}
          <div className="dnds-head">
            <RaceImageBox name={race.name} size={64} selected />
            <div className="dnds-head__text">
              <h3 className="dnds-head__title">{race.name}</h3>
              <p className="dnds-head__desc">{race.description}</p>
            </div>
          </div>

          {/* Stats row */}
          <div className="wz-grid" style={{ "--wz-min": "120px", gap: 10 } as React.CSSProperties}>
            {(Object.entries(race.baseBonus) as [string, number][]).map(([key, val]) => (
              <StatChip
                key={key}
                label={ABILITY_LABELS[key as keyof typeof ABILITY_LABELS]}
                value={`+${val}`}
                accent
              />
            ))}
            {subrace &&
              (Object.entries(subrace.bonus) as [string, number][]).map(([key, val]) => (
                <StatChip
                  key={`sub-${key}`}
                  label={`${ABILITY_LABELS[key as keyof typeof ABILITY_LABELS]} (sub-raça)`}
                  value={`+${val}`}
                  accent
                />
              ))}
            <StatChip label="Deslocamento" value={`${race.speed}m`} />
            <StatChip label="Tamanho" value={race.size} />
            {RACE_AGE[race.id] && (
              <>
                <StatChip label="Idade adulta" value={RACE_AGE[race.id].maturity} />
                <StatChip label="Longevidade"  value={RACE_AGE[race.id].lifespan} />
              </>
            )}
          </div>

          {/* Traits */}
          <div className="dnds-section">
            <p className="wz-label">Traços Raciais</p>
            <div className="wz-chips">
              {[...race.traits, ...(subrace?.traits ?? [])].map((t) => (
                <span key={t} className="wz-tag">{t}</span>
              ))}
            </div>
          </div>

          {/* Languages */}
          <div className="dnds-section">
            <p className="wz-label">Idiomas</p>
            <div className="wz-chips">
              {race.languages.map((l) => (
                <span key={l} className="wz-tag">{l}</span>
              ))}
            </div>
          </div>

          {/* Subraces */}
          {race.subraces.length > 0 && (
            <div className="dnds-section">
              <p className="wz-label">Sub-raça</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {race.subraces.map((sub) => {
                  const isSubSelected = selectedSubrace === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      className="wz-choice"
                      aria-pressed={isSubSelected}
                      onClick={() => onChange({ subraceId: sub.id })}
                      style={{ height: "auto", flexDirection: "row", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12, padding: "14px 16px" }}
                    >
                      <span style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0, flex: "1 1 200px" }}>
                        <span className="wz-choice__title" style={{ fontSize: "0.88rem" }}>{sub.name}</span>
                        <span className="wz-choice__desc">{sub.description}</span>
                      </span>
                      <span className={`wz-tag${isSubSelected ? " wz-tag--accent" : ""}`}>
                        {formatBonuses(sub.bonus)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Racial ability bonus choices (e.g., Meio-Elfo +1 em dois atributos) */}
          {race.abilityBonusChoices && (
            <div className="dnds-section">
              <p className="wz-label">Bônus de Atributo à Escolha</p>
              <div className="dnds-row-head">
                <p className="dnds-note" style={{ margin: 0, flex: "1 1 220px" }}>
                  Escolha {race.abilityBonusChoices.count} atributos para receber +{race.abilityBonusChoices.amount} cada ({Object.keys(racialAbilityBonuses).length}/{race.abilityBonusChoices.count} escolhidos).
                </p>
                <span
                  className="wz-counter"
                  data-done={Object.keys(racialAbilityBonuses).length >= race.abilityBonusChoices.count || undefined}
                >
                  {Object.keys(racialAbilityBonuses).length}/{race.abilityBonusChoices.count}
                </span>
              </div>
              <div className="dnd-ability-choice-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                {ABILITY_KEYS
                  .filter((k) => !(race.abilityBonusChoices!.exclude ?? []).includes(k))
                  .map((k) => {
                    const chosen = !!racialAbilityBonuses[k];
                    const maxed = !chosen && Object.keys(racialAbilityBonuses).length >= race.abilityBonusChoices!.count;
                    return (
                      <button
                        key={k}
                        type="button"
                        className="wz-choice wz-choice--center"
                        aria-pressed={chosen}
                        onClick={() => {
                          if (chosen) {
                            const next = { ...racialAbilityBonuses };
                            delete next[k];
                            onChange({ racialAbilityBonuses: next });
                          } else if (!maxed) {
                            onChange({ racialAbilityBonuses: { ...racialAbilityBonuses, [k]: race.abilityBonusChoices!.amount } });
                          }
                        }}
                        disabled={maxed}
                        style={{ padding: "10px 8px", gap: 2 }}
                      >
                        <span className="wz-choice__title" style={{ fontSize: "0.85rem" }}>{ABILITY_LABELS[k]}</span>
                        <span className="wz-choice__meta">
                          {chosen ? `+${race.abilityBonusChoices!.amount}` : "—"}
                        </span>
                      </button>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Racial skill choices (e.g., Meio-Elfo Versatilidade em Perícia) */}
          {race.racialSkills && (
            <div className="dnds-section">
              <p className="wz-label">Perícias Raciais</p>
              <div className="dnds-row-head">
                <p className="dnds-note" style={{ margin: 0, flex: "1 1 220px" }}>
                  Escolha {race.racialSkills.count} perícias quaisquer ({selectedRacialSkills.length}/{race.racialSkills.count} escolhidas).
                </p>
                <span className="wz-counter" data-done={selectedRacialSkills.length >= race.racialSkills.count || undefined}>
                  {selectedRacialSkills.length}/{race.racialSkills.count}
                </span>
              </div>
              <div className="wz-chips">
                {ALL_SKILLS.map((skill) => {
                  const sel = selectedRacialSkills.includes(skill);
                  const maxed = !sel && selectedRacialSkills.length >= race.racialSkills!.count;
                  return (
                    <button
                      key={skill}
                      type="button"
                      className="wz-chip"
                      aria-pressed={sel}
                      onClick={() => {
                        if (sel) {
                          onChange({ selectedRacialSkills: selectedRacialSkills.filter((s) => s !== skill) });
                        } else if (!maxed) {
                          onChange({ selectedRacialSkills: [...selectedRacialSkills, skill] });
                        }
                      }}
                      disabled={maxed}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Name field */}
          <div className="dnds-section">
            <p className="wz-label">
              Nome do Personagem <span style={{ color: "var(--accent-light)" }}>*</span>
            </p>
            <div className="dnds-name">
              <input
                type="text"
                className="ui-input"
                value={charName}
                onChange={(e) => onChange({ charName: e.target.value })}
                placeholder={`Ex.: ${race.names.male[0]}`}
                maxLength={60}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = charName.trim() ? "" : "var(--danger)")}
              />
              <Button type="button" variant="secondary" onClick={pickRandomName} title="Sugerir nome">
                Aleatório
              </Button>
            </div>

            {/* Name suggestions */}
            <p className="dnds-sub">Nomes masculinos:</p>
            {nameBtnRow(race.names.male.slice(0, 10), (n) => onChange({ charName: n }))}
            <p className="dnds-sub">Nomes femininos:</p>
            {nameBtnRow(race.names.female.slice(0, 10), (n) => onChange({ charName: n }))}
            {race.names.family && (
              <>
                <p className="dnds-sub">Sobrenomes / Clã:</p>
                {nameBtnRow(race.names.family.slice(0, 8), (n) => onChange({ charName: charName ? `${charName} ${n}` : n }))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatChip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`wz-stat${accent ? " wz-stat--accent" : ""}`}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v">{value}</span>
    </div>
  );
}
