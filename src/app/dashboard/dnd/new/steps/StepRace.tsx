"use client";

import { useRef } from "react";
import { RACES, ABILITY_LABELS, formatBonuses } from "@/lib/dnd/races";
import type { Race, Subrace, AbilityKey } from "@/lib/dnd/races";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { RACE_GLYPH } from "./glyphs";
import "./dnd-codex.css";

const ABILITY_KEYS: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

// Fora do componente: handler de evento usa aleatoriedade sem violar a
// regra de pureza de render do React Compiler.
function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

// Idade adulta e longevidade por raça (SRD 5.1, traço "Age" de cada raça)
const RACE_AGE: Record<string, { maturity: string; lifespan: string }> = {
  "anao":      { maturity: "~50 anos",              lifespan: "~350 anos" },
  "elfo":      { maturity: "~100 anos",             lifespan: "até 750 anos" },
  "halfling":  { maturity: "20 anos",               lifespan: "até ~150 anos (meados do segundo século)" },
  "humano":    { maturity: "fim da adolescência",   lifespan: "menos de um século" },
  "draconato": { maturity: "15 anos",               lifespan: "até 80 anos" },
  "gnomo":     { maturity: "~40 anos",              lifespan: "350 a 500 anos" },
  "meio-elfo": { maturity: "~20 anos",              lifespan: "até ~180 anos" },
  "meio-orc":  { maturity: "14 anos",               lifespan: "raramente mais de 75 anos" },
  "tiefling":  { maturity: "fim da adolescência",   lifespan: "um pouco mais que humanos" },
};

/** Resumo do bônus no cartão: o Humano (+1 em tudo) não cabe por extenso. */
function bonusMeta(bonus: Race["baseBonus"]) {
  const vals = Object.values(bonus);
  if (vals.length === 6 && vals.every((v) => v === vals[0])) return `Todos +${vals[0]}`;
  return formatBonuses(bonus);
}

/** "7.5" → "7,5 m" */
function meters(n: number) {
  return `${n.toLocaleString("pt-BR")} m`;
}

/** "Transe (meditação 4h)" → nome e detalhe separados. */
function splitTrait(t: string): { name: string; detail?: string } {
  const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { name: m[1], detail: m[2] } : { name: t };
}

interface Props {
  selected:              string | null;
  selectedSubrace:       string | null;
  charName:              string;
  racialAbilityBonuses:  Partial<Record<AbilityKey, number>>;
  selectedRacialSkills:  string[];
  onChange:              (partial: Partial<WizardData>) => void;
}

export function StepRace({ selected, selectedSubrace, charName, racialAbilityBonuses, selectedRacialSkills, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);

  const race: Race | undefined = RACES.find((r) => r.id === selected);
  const subrace: Subrace | undefined = race?.subraces.find((s) => s.id === selectedSubrace);

  function selectRace(raceId: string) {
    if (raceId === selected) return;
    const r = RACES.find((x) => x.id === raceId)!;
    onChange({
      raceId,
      subraceId: r.subraces.length === 1 ? r.subraces[0].id : "",
      charName: charName,
      racialAbilityBonuses: {},
      selectedRacialSkills: [],
    });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  function pickRandomName() {
    if (!race) return;
    const pick = pickRandom([...race.names.male, ...race.names.female]);
    onChange({ charName: pick });
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 1 · Raça"
        title={<>Escolha a <em>Raça</em> do seu personagem</>}
        lead="A raça define sua herança, bônus de atributos e traços inatos."
      />

      <Codex
        label="Raças"
        count={RACES.length}
        options={RACES.map((r) => (
          <CodexOption
            key={r.id}
            glyph={RACE_GLYPH[r.id] ?? "user"}
            name={r.name}
            meta={bonusMeta(r.baseBonus)}
            selected={selected === r.id}
            onSelect={() => selectRace(r.id)}
          />
        ))}
      >
        {race ? (
          <article key={race.id} ref={pageRef} className="cx-page" aria-label={race.name}>
            <RaceHero race={race} subrace={subrace} />
            <div className="cx-body">
              <AbilityBonuses race={race} subrace={subrace} chosen={racialAbilityBonuses} />

              {race.subraces.length > 1 && (
                <CodexSection
                  act
                  title="Sub-raça"
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={subrace ? "" : undefined}>{subrace ? "Escolhida" : "0/1"}</span>}
                >
                  <div className="dcx-picks">
                    {race.subraces.map((sub) => {
                      const on = selectedSubrace === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          className="wz-choice"
                          aria-pressed={on}
                          onClick={() => onChange({ subraceId: sub.id })}
                        >
                          <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
                          <span className="wz-choice__title">{sub.name}</span>
                          <span className="wz-choice__desc">{sub.description}</span>
                          {formatBonuses(sub.bonus) && (
                            <span className="dcx-pick-tag"><span className={`wz-tag${on ? " wz-tag--accent" : ""}`}>{formatBonuses(sub.bonus)}</span></span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </CodexSection>
              )}

              {race.abilityBonusChoices && (() => {
                const choice = race.abilityBonusChoices;
                const count = Object.keys(racialAbilityBonuses).length;
                return (
                  <CodexSection
                    act
                    title="Bônus à escolha"
                    badge="Obrigatório"
                    aside={<span className="wz-counter" data-done={count >= choice.count ? "" : undefined}>{count}/{choice.count}</span>}
                    note={<>Escolha {choice.count} atributos para receber <strong>+{choice.amount}</strong> cada.</>}
                  >
                    <div className="wz-abil">
                      {ABILITY_KEYS.map((k) => {
                        const excluded = (choice.exclude ?? []).includes(k);
                        const chosen = !!racialAbilityBonuses[k];
                        const maxed = !chosen && count >= choice.count;
                        return (
                          <button
                            key={k}
                            type="button"
                            className="wz-abil__cell"
                            aria-pressed={chosen}
                            aria-label={`${ABILITY_LABELS[k]} +${choice.amount}`}
                            disabled={excluded || maxed}
                            onClick={() => {
                              if (chosen) {
                                const next = { ...racialAbilityBonuses };
                                delete next[k];
                                onChange({ racialAbilityBonuses: next });
                              } else if (!maxed) {
                                onChange({ racialAbilityBonuses: { ...racialAbilityBonuses, [k]: choice.amount } });
                              }
                            }}
                          >
                            <span className="wz-abil__k">{ABILITY_LABELS[k]}</span>
                            <span className="wz-abil__v">{chosen ? `+${choice.amount}` : excluded ? "—" : "+0"}</span>
                          </button>
                        );
                      })}
                    </div>
                  </CodexSection>
                );
              })()}

              {race.racialSkills && (() => {
                const need = race.racialSkills.count;
                return (
                  <CodexSection
                    act
                    title="Perícias raciais"
                    badge="Obrigatório"
                    aside={<span className="wz-counter" data-done={selectedRacialSkills.length >= need ? "" : undefined}>{selectedRacialSkills.length}/{need}</span>}
                    note={`Escolha ${need} perícias quaisquer.`}
                  >
                    <div className="wz-chips">
                      {ALL_SKILLS.map((skill) => {
                        const sel = selectedRacialSkills.includes(skill);
                        const maxed = !sel && selectedRacialSkills.length >= need;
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
                  </CodexSection>
                );
              })()}

              <CodexSection
                act
                title="Nome do personagem"
                badge="Obrigatório"
                aside={<span className="wz-counter" data-done={charName.trim() ? "" : undefined}>{charName.trim() ? "Pronto" : "Vazio"}</span>}
              >
                <div className="cx-name">
                  <input
                    type="text"
                    className="ui-input"
                    aria-label="Nome do personagem"
                    value={charName}
                    onChange={(e) => onChange({ charName: e.target.value })}
                    placeholder={`Ex.: ${race.names.male[0]}`}
                    maxLength={60}
                  />
                  <Button type="button" variant="secondary" icon="dice" onClick={pickRandomName}>
                    Sortear
                  </Button>
                </div>
                <div className="cx-sugg">
                  {nameRow("Masculinos", race.names.male.slice(0, 10), charName, (n) => onChange({ charName: n }))}
                  {nameRow("Femininos", race.names.female.slice(0, 10), charName, (n) => onChange({ charName: n }))}
                  {race.names.family && nameRow(
                    "Sobrenomes",
                    race.names.family.slice(0, 8),
                    charName,
                    (n) => onChange({ charName: charName ? `${charName} ${n}` : n }),
                  )}
                </div>
              </CodexSection>

              <CodexSection title="Traços raciais">
                <ul className="cx-feats">
                  {[...race.traits, ...(subrace?.traits ?? [])].map((t) => {
                    const { name, detail } = splitTrait(t);
                    return (
                      <li key={t} className="cx-feat">
                        <div>
                          <b>{name}</b>
                          {detail && <span>{detail}</span>}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </CodexSection>

              <CodexSection title="Idiomas">
                <div className="wz-chips">
                  {race.languages.filter((l) => !l.trim().startsWith("+")).map((l) => (
                    <span key={l} className="wz-tag wz-tag--accent">{l}</span>
                  ))}
                  {(race.languageBonus ?? 0) + (subrace?.languages ?? 0) > 0 && (
                    <span className="wz-tag">+{(race.languageBonus ?? 0) + (subrace?.languages ?? 0)} à escolha no passo Descrição</span>
                  )}
                </div>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="sparkles" title="Escolha uma raça">
            <p>
              Cada raça dá bônus de atributo, deslocamento, idiomas e traços como visão no escuro.
              Escolha uma das {RACES.length} ao lado para ver tudo aqui.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}

function RaceHero({ race, subrace }: { race: Race; subrace?: Subrace }) {
  const age = RACE_AGE[race.id];
  return (
    <CodexHero
      emblem={<Glyph name={RACE_GLYPH[race.id] ?? "user"} size={76} on />}
      kicker={race.rarity === "incomum" ? "Raça incomum" : "Raça comum"}
      name={subrace && race.subraces.length > 1 ? subrace.name : race.name}
      desc={race.description}
      facts={[
        { k: "Deslocamento", v: meters(subrace?.speed ?? race.speed) },
        { k: "Tamanho", v: race.size },
        ...(age ? [{ k: "Idade adulta", v: age.maturity }, { k: "Longevidade", v: age.lifespan }] : []),
      ]}
    />
  );
}

/** Faixa dos seis atributos com o bônus total da raça (+ sub-raça + escolhas). */
function AbilityBonuses({ race, subrace, chosen }: { race: Race; subrace?: Subrace; chosen: Partial<Record<AbilityKey, number>> }) {
  const total: Partial<Record<AbilityKey, number>> = {};
  for (const src of [race.baseBonus, subrace?.bonus ?? {}, chosen]) {
    for (const [k, v] of Object.entries(src) as [AbilityKey, number][]) total[k] = (total[k] ?? 0) + v;
  }
  return (
    <CodexSection title="Bônus de atributo" note={subrace || race.subraces.length <= 1 ? undefined : "A sub-raça soma mais um bônus."}>
      <div className="wz-abil">
        {ABILITY_KEYS.map((k) => (
          <div key={k} className="wz-abil__cell" data-on={(total[k] ?? 0) > 0 || undefined}>
            <span className="wz-abil__k">{ABILITY_LABELS[k]}</span>
            <span className="wz-abil__v">{(total[k] ?? 0) > 0 ? `+${total[k]}` : "—"}</span>
          </div>
        ))}
      </div>
    </CodexSection>
  );
}

function nameRow(label: string, names: string[], current: string, onPick: (n: string) => void) {
  return (
    <>
      <span>{label}</span>
      <div className="wz-chips">
        {names.map((n) => (
          <button key={n} type="button" className="wz-chip wz-chip--sm" aria-pressed={current === n} onClick={() => onPick(n)}>
            {n}
          </button>
        ))}
      </div>
    </>
  );
}
