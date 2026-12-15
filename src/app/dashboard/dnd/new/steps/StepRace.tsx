"use client";

import { useRef } from "react";
import { Dices, Sparkles, Languages } from "lucide-react";
import { RACES, ABILITY_LABELS, formatBonuses } from "@/lib/dnd/races";
import type { Race, Subrace, AbilityKey } from "@/lib/dnd/races";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import { Badge, Button, Chip, Field, Input, Pick } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { Block, Counter, Feats, Hero, Opt, OptionGrid, StepIntro, Tags, Waiting, revealDetail } from "../forge-ui";
import { RACE_GLYPH } from "./glyphs";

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
function splitTrait(t: string): { name: string; text?: string } {
  const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? { name: m[1], text: m[2] } : { name: t };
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
  const detailRef = useRef<HTMLDivElement>(null);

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
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  function pickRandomName() {
    if (!race) return;
    onChange({ charName: pickRandom([...race.names.male, ...race.names.female]) });
  }

  const choice = race?.abilityBonusChoices;
  const chosenCount = Object.keys(racialAbilityBonuses).length;
  const need = race?.racialSkills?.count ?? 0;
  const extraLangs = (race?.languageBonus ?? 0) + (subrace?.languages ?? 0);

  // Bônus total (raça + sub-raça + escolhas) por atributo, para a faixa de resumo.
  const total: Partial<Record<AbilityKey, number>> = {};
  if (race) {
    for (const src of [race.baseBonus, subrace?.bonus ?? {}, racialAbilityBonuses]) {
      for (const [k, v] of Object.entries(src) as [AbilityKey, number][]) total[k] = (total[k] ?? 0) + v;
    }
  }
  const age = race ? RACE_AGE[race.id] : undefined;

  return (
    <div className="dfg-step">
      <StepIntro
        title={<>De onde vem o seu <span className="k-hl">herói</span>?</>}
        lead="A raça traz bônus de atributo, deslocamento, idiomas e traços de nascença. Escolha uma e dê um nome ao personagem."
      />

      <OptionGrid label="Raças">
        {RACES.map((r) => (
          <Opt
            key={r.id}
            icon={RACE_GLYPH[r.id] ?? Sparkles}
            name={r.name}
            meta={bonusMeta(r.baseBonus)}
            selected={selected === r.id}
            onSelect={() => selectRace(r.id)}
          />
        ))}
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        {race ? (
          <div key={race.id} className="dfg-detail__in">
            <Hero
              icon={RACE_GLYPH[race.id] ?? Sparkles}
              kicker={race.rarity === "incomum" ? "Raça incomum" : "Raça comum"}
              name={subrace && race.subraces.length > 1 ? subrace.name : race.name}
              desc={race.description}
              facts={[
                { k: "Deslocamento", v: meters(subrace?.speed ?? race.speed) },
                { k: "Tamanho", v: race.size },
                ...(age ? [{ k: "Idade adulta", v: age.maturity }, { k: "Longevidade", v: age.lifespan }] : []),
              ]}
            />

            <Block
              title="Nome do personagem"
              badge="Obrigatório"
              aside={<Badge tone={charName.trim() ? "good" : "neutral"}>{charName.trim() ? "Pronto" : "Vazio"}</Badge>}
            >
              <div className="dfg-row">
                <Field label="Como ele se chama?" htmlFor="race-name" className="dfg-grow">
                  <Input
                    id="race-name"
                    type="text"
                    value={charName}
                    onChange={(e) => onChange({ charName: e.target.value })}
                    placeholder={`Ex.: ${race.names.male[0]}`}
                    maxLength={60}
                  />
                </Field>
                <Button variant="secondary" icon={<Dices />} onClick={pickRandomName}>Sortear nome</Button>
              </div>
              <NameRow label="Masculinos" names={race.names.male.slice(0, 10)} current={charName} onPick={(n) => onChange({ charName: n })} />
              <NameRow label="Femininos" names={race.names.female.slice(0, 10)} current={charName} onPick={(n) => onChange({ charName: n })} />
              {race.names.family && (
                <NameRow
                  label="Sobrenomes"
                  names={race.names.family.slice(0, 8)}
                  current={charName}
                  onPick={(n) => onChange({ charName: charName ? `${charName} ${n}` : n })}
                />
              )}
            </Block>

            {race.subraces.length > 1 && (
              <Block
                title="Sub-raça"
                badge="Obrigatório"
                aside={<Counter n={subrace ? 1 : 0} of={1} />}
              >
                <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
                  {race.subraces.map((sub) => (
                    <Pick key={sub.id} selected={selectedSubrace === sub.id} onClick={() => onChange({ subraceId: sub.id })}>
                      <span className="k-h3">{sub.name}</span>
                      <span className="k-text">{sub.description}</span>
                      {formatBonuses(sub.bonus) && <Badge tone="accent">{formatBonuses(sub.bonus)}</Badge>}
                    </Pick>
                  ))}
                </div>
              </Block>
            )}

            {choice && (
              <Block
                title="Bônus à escolha"
                badge="Obrigatório"
                aside={<Counter n={chosenCount} of={choice.count} />}
                note={<>Escolha {choice.count} atributos para receber <strong>+{choice.amount}</strong> cada.</>}
              >
                <div className="dfg-abil">
                  {ABILITY_KEYS.map((k) => {
                    const excluded = (choice.exclude ?? []).includes(k);
                    const chosen = !!racialAbilityBonuses[k];
                    const maxed = !chosen && chosenCount >= choice.count;
                    return (
                      <Chip
                        key={k}
                        on={chosen}
                        disabled={excluded || maxed}
                        aria-label={`${ABILITY_LABELS[k]} +${choice.amount}`}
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
                        {ABILITY_LABELS[k]} {chosen ? `+${choice.amount}` : excluded ? "—" : ""}
                      </Chip>
                    );
                  })}
                </div>
              </Block>
            )}

            {race.racialSkills && (
              <Block
                title="Perícias raciais"
                badge="Obrigatório"
                aside={<Counter n={selectedRacialSkills.length} of={need} />}
                note={`Escolha ${need} perícias quaisquer.`}
              >
                <div className="dfg-chips">
                  {ALL_SKILLS.map((skill) => {
                    const sel = selectedRacialSkills.includes(skill);
                    const maxed = !sel && selectedRacialSkills.length >= need;
                    return (
                      <Chip
                        key={skill}
                        on={sel}
                        disabled={maxed}
                        onClick={() => onChange({
                          selectedRacialSkills: sel
                            ? selectedRacialSkills.filter((s) => s !== skill)
                            : [...selectedRacialSkills, skill],
                        })}
                      >
                        {skill}
                      </Chip>
                    );
                  })}
                </div>
              </Block>
            )}

            <Block
              title="Bônus de atributo da raça"
              note={!subrace && race.subraces.length > 1 ? "A sub-raça soma mais um bônus." : undefined}
            >
              <div className="dfg-minis">
                {ABILITY_KEYS.map((k) => (
                  <div key={k} className="dfg-mini" data-on={(total[k] ?? 0) > 0 || undefined}>
                    <span>{ABILITY_LABELS[k]}</span>
                    <b>{(total[k] ?? 0) > 0 ? `+${total[k]}` : "—"}</b>
                  </div>
                ))}
              </div>
            </Block>

            <div className="dfg-cols">
              <Block title="Traços de nascença">
                <Feats items={[...race.traits, ...(subrace?.traits ?? [])].map((t) => splitTrait(t))} />
              </Block>
              <Block title="Idiomas" aside={<Languages size={18} aria-hidden />}>
                <Tags items={race.languages.filter((l) => !l.trim().startsWith("+"))} tone="accent" />
                {extraLangs > 0 && (
                  <p className="k-small">+{extraLangs} à escolha na etapa Descrição.</p>
                )}
              </Block>
            </div>
          </div>
        ) : (
          <Waiting icon={<Sparkles />} title="Escolha uma raça">
            Cada raça muda bônus de atributo, deslocamento, idiomas e traços como visão no escuro.
            Toque em uma das {RACES.length} acima para ver tudo aqui.
          </Waiting>
        )}
      </div>
    </div>
  );
}

function NameRow({ label, names, current, onPick }: { label: string; names: string[]; current: string; onPick: (n: string) => void }) {
  return (
    <div className="dfg-namerow">
      <span className="k-small">{label}</span>
      <div className="dfg-chips">
        {names.map((n) => (
          <Chip key={n} on={current === n} onClick={() => onPick(n)}>{n}</Chip>
        ))}
      </div>
    </div>
  );
}
