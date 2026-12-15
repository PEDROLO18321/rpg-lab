"use client";

import { useState, useMemo } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import type { AbilityKey } from "@/lib/dnd/races";
import { Badge, Field, IconButton, Meter, Orb, Panel, Segmented, Select, Stat } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { Block, Counter, StepIntro } from "../forge-ui";

/* ── constants ──────────────────────────────────────────────────────── */

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

const ABILITY_SHORT: Record<AbilityKey, string> = {
  str: "FOR", dex: "DES", con: "CON", int: "INT", wis: "SAB", cha: "CAR",
};

const ABILITY_NAME: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição", int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};

// Descrição de cada atributo conforme o livro base
const ABILITY_DESC: Record<AbilityKey, string> = {
  str: "Poder físico, atletismo e força bruta",
  dex: "Agilidade, reflexos, equilíbrio e furtividade",
  con: "Saúde, resistência e pontos de vida",
  int: "Raciocínio, memória e conhecimento arcano",
  wis: "Percepção, intuição e sintonia com o mundo",
  cha: "Força de personalidade, eloquência e liderança",
};

// Perícias que Constituição NÃO possui (regra explícita do livro base)
// Mapa completo das 18 perícias → atributo governante
const SKILL_MAP: Record<string, AbilityKey> = {
  // Força
  "Atletismo":          "str",
  // Destreza
  "Acrobacia":          "dex",
  "Furtividade":        "dex",
  "Prestidigitação":    "dex",
  // Inteligência
  "Arcanismo":          "int",
  "História":           "int",
  "Investigação":       "int",
  "Natureza":           "int",
  "Religião":           "int",
  // Sabedoria
  "Adestrar Animais":   "wis",
  "Intuição":           "wis",
  "Medicina":           "wis",
  "Percepção":          "wis",
  "Sobrevivência":      "wis",
  // Carisma
  "Atuação":            "cha",
  "Enganação":          "cha",
  "Intimidação":        "cha",
  "Persuasão":          "cha",
  // Constituição: nenhuma perícia (regra oficial)
};

// Custo de compra de pontos (base 8, máximo 15 antes dos bônus raciais)
// Valores altos custam proporcionalmente mais — regra oficial
const POINT_COST: Record<number, number> = {
  8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9,
};

const SAVE_NAMES = ["Força", "Destreza", "Constituição", "Inteligência", "Sabedoria", "Carisma"] as const;

const STANDARD_ARRAY = [15, 14, 13, 12, 10, 8];
const TOTAL_POINTS   = 27;
const PROF_BONUS     = 2; // bônus de proficiência fixo no nível 1

type Method = "pointbuy" | "standard";

/* ── helpers ────────────────────────────────────────────────────────── */

function mod(score: number) {
  return Math.floor((score - 10) / 2);
}
function signed(n: number) {
  return n >= 0 ? `+${n}` : `${n}`;
}
function pointsSpent(bases: Record<AbilityKey, number>) {
  return ABILITIES.reduce((acc, k) => acc + (POINT_COST[bases[k]] ?? 0), 0);
}

/* ── component ──────────────────────────────────────────────────────── */

interface Props {
  raceId:         string | null;
  subraceId:      string | null;
  classId:        string | null;
  backgroundId:   string | null;
  customBackground?: CustomBackgroundInput;
  bases:          Partial<Record<AbilityKey, number>>;
  /** +1 escolhidos no passo Raça (Meio-Elfo). */
  racialChoices:  Partial<Record<AbilityKey, number>>;
  selectedSkills: string[];
  onChange:       (partial: Partial<WizardData>) => void;
}

export function StepAttrs({ raceId, subraceId, classId, backgroundId, customBackground, bases, racialChoices, selectedSkills, onChange }: Props) {
  const [method, setMethod] = useState<Method>("pointbuy");
  const [stdAssign, setStdAssign] = useState<Record<number, AbilityKey | "">>(() =>
    STANDARD_ARRAY.reduce((acc, _, i) => ({ ...acc, [i]: "" }), {} as Record<number, AbilityKey | "">)
  );

  const race    = RACES.find((r) => r.id === raceId);
  const subrace = race?.subraces.find((s) => s.id === subraceId);
  const cls     = CLASSES.find((c) => c.id === classId);
  const bg      = resolveBackground(backgroundId, customBackground);
  const bgSkills = bg?.skills ?? [];

  // Bônus raciais mesclados (raça + sub-raça + escolhas), como o servidor salva
  const racialBonus = useMemo<Partial<Record<AbilityKey, number>>>(() => {
    const bonus: Partial<Record<AbilityKey, number>> = {};
    if (race)    for (const [k, v] of Object.entries(race.baseBonus)    as [AbilityKey, number][]) bonus[k] = (bonus[k] ?? 0) + v;
    if (subrace) for (const [k, v] of Object.entries(subrace.bonus)     as [AbilityKey, number][]) bonus[k] = (bonus[k] ?? 0) + v;
    for (const [k, v] of Object.entries(racialChoices) as [AbilityKey, number][]) bonus[k] = (bonus[k] ?? 0) + v;
    return bonus;
  }, [race, subrace, racialChoices]);

  // Valores base efetivos (padrão 8)
  const effectiveBases = useMemo<Record<AbilityKey, number>>(() => ({
    str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8,
    ...bases,
  }), [bases]);

  function getStdBases(): Record<AbilityKey, number> {
    const result: Record<AbilityKey, number> = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };
    for (const [slotStr, ability] of Object.entries(stdAssign)) {
      if (ability) result[ability] = STANDARD_ARRAY[Number(slotStr)];
    }
    return result;
  }

  const displayBases = method === "standard" ? getStdBases() : effectiveBases;
  const spent        = pointsSpent(effectiveBases);
  const remaining    = TOTAL_POINTS - spent;

  // Valores finais = base + bônus racial
  const finalScores = useMemo<Record<AbilityKey, number>>(() =>
    ABILITIES.reduce((acc, k) => ({
      ...acc,
      [k]: displayBases[k] + (racialBonus[k] ?? 0),
    }), {} as Record<AbilityKey, number>),
    [displayBases, racialBonus]
  );

  // Percepção Passiva = 10 + mod SAB + (2 se proficiente em Percepção)
  const hasPerc = selectedSkills.includes("Percepção");
  const passivePerception = 10 + mod(finalScores.wis) + (hasPerc ? PROF_BONUS : 0);

  // PV no nível 1 = dado de vida cheio + mod. de CON (+1 do Anão da Colina), como o servidor salva
  const hp = cls ? Math.max(1, cls.hitDie + mod(finalScores.con) + (subraceId === "anao-colina" ? 1 : 0)) : null;

  function setBase(key: AbilityKey, val: number) {
    onChange({ abilityBases: { ...effectiveBases, [key]: val } });
  }

  function changeMethod(m: Method) {
    setMethod(m);
    setStdAssign(STANDARD_ARRAY.reduce((acc, _, i) => ({ ...acc, [i]: "" }), {} as Record<number, AbilityKey | "">));
    onChange({ abilityBases: { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 } });
  }

  function assignStdSlot(slotIdx: number, ability: AbilityKey | "") {
    const newAssign = { ...stdAssign };
    if (ability) for (const k of Object.keys(newAssign)) if (newAssign[Number(k)] === ability) newAssign[Number(k)] = "";
    newAssign[slotIdx] = ability;
    setStdAssign(newAssign);
    const newBases: Record<AbilityKey, number> = { str: 8, dex: 8, con: 8, int: 8, wis: 8, cha: 8 };
    for (const [sStr, ab] of Object.entries(newAssign)) if (ab) newBases[ab] = STANDARD_ARRAY[Number(sStr)];
    onChange({ abilityBases: newBases });
  }

  function toggleSkill(skill: string) {
    const has = selectedSkills.includes(skill);
    if (has) {
      onChange({ selectedSkills: selectedSkills.filter((s) => s !== skill) });
    } else {
      if (selectedSkills.length >= (cls?.skillCount ?? 2)) return;
      onChange({ selectedSkills: [...selectedSkills, skill] });
    }
  }

  // Saves com bônus calculados
  const saveBonus = (saveName: string): number => {
    const map: Record<string, AbilityKey> = {
      "Força": "str", "Destreza": "dex", "Constituição": "con",
      "Inteligência": "int", "Sabedoria": "wis", "Carisma": "cha",
    };
    const key = map[saveName];
    if (!key) return 0;
    const isProficient = cls?.savingThrows.includes(saveName) ?? false;
    return mod(finalScores[key]) + (isProficient ? PROF_BONUS : 0);
  };

  // Mesma grade nos dois métodos; só a compra de pontos recebe os controles.
  const attrCards = (
    <div className="dfg-attrs">
      {ABILITIES.map((key) => {
        const racial = racialBonus[key] ?? 0;
        if (method === "standard") {
          const base = displayBases[key];
          return <AbilityCard key={key} abilityKey={key} base={base} racial={racial} final={base + racial} />;
        }
        const base     = effectiveBases[key];
        const cost     = POINT_COST[base] ?? 0;
        const nextCost = base < 15 ? (POINT_COST[base + 1] ?? 99) - cost : 99;
        const canInc   = base < 15 && remaining >= nextCost;
        const canDec   = base > 8;
        return (
          <AbilityCard
            key={key}
            abilityKey={key}
            base={base}
            racial={racial}
            final={base + racial}
            nextCost={base < 15 ? nextCost : undefined}
            onInc={canInc ? () => setBase(key, base + 1) : undefined}
            onDec={canDec ? () => setBase(key, base - 1) : undefined}
          />
        );
      })}
    </div>
  );

  return (
    <div className="dfg-step">
      <StepIntro
        title={<>Dê <span className="k-hl">forma</span> aos atributos</>}
        lead={<>
          Os seis atributos medem corpo e mente. O modificador, <strong>⌊(valor − 10) ÷ 2⌋</strong>, é o número que
          entra nas jogadas. Distribua os valores e depois escolha as perícias da classe.
        </>}
      />

      <div className="k-split" style={{ "--k-aside": "330px" } as React.CSSProperties}>
        <div className="k-stack" style={{ "--k-gap": "var(--sp-4)" } as React.CSSProperties}>
          <Block
            title="Como distribuir"
            aside={
              <Segmented<Method>
                label="Método de distribuição"
                value={method}
                onChange={changeMethod}
                options={[{ id: "pointbuy", label: "Compra de pontos" }, { id: "standard", label: "Valores fixos" }]}
              />
            }
            note={method === "pointbuy"
              ? `Você tem ${TOTAL_POINTS} pontos para gastar. Cada valor vai de 8 a 15, antes dos bônus raciais. Os mais altos custam mais: 14 custa 7 pontos e 15 custa 9.`
              : "Atribua 15, 14, 13, 12, 10 e 8, um para cada atributo, sem repetir."}
          >
            {method === "pointbuy" && (
              <Meter
                label="Pontos gastos"
                value={Math.min(spent, TOTAL_POINTS)}
                max={TOTAL_POINTS}
                tone={remaining < 0 ? "bad" : remaining === 0 ? "good" : "accent"}
                display={`${spent} de ${TOTAL_POINTS} · restam ${remaining}`}
              />
            )}

            {method === "standard" && (
              <div className="dfg-slots">
                {STANDARD_ARRAY.map((val, idx) => {
                  const assigned = stdAssign[idx];
                  const id = `fg-slot-${idx}`;
                  return (
                    <div key={idx} className="dfg-slot" data-on={assigned || undefined}>
                      <span className="dfg-slot__n k-num">{val}</span>
                      <Field label={`Valor ${val} vai para`} htmlFor={id}>
                        <Select id={id} value={assigned} onChange={(e) => assignStdSlot(idx, e.target.value as AbilityKey | "")}>
                          <option value="">Escolher atributo</option>
                          {ABILITIES.map((k) => (
                            <option key={k} value={k}>{ABILITY_SHORT[k]} · {ABILITY_NAME[k]}</option>
                          ))}
                        </Select>
                      </Field>
                    </div>
                  );
                })}
              </div>
            )}
          </Block>

          {attrCards}

          {bgSkills.length > 0 && (
            <Block title="Perícias do antecedente" badge={bg?.name} note="Vêm de graça com o antecedente e não podem ser trocadas.">
              <div className="dfg-skills">
                {bgSkills.map((skill) => {
                  const abilityKey = SKILL_MAP[skill] ?? "str";
                  const totalBonus = mod(finalScores[abilityKey]) + PROF_BONUS;
                  return (
                    <div key={skill} className="dfg-skill" data-on data-locked>
                      <span className="dfg-skill__box" aria-hidden><Check /></span>
                      <span className="dfg-skill__name">{skill}<small>antecedente</small></span>
                      <span className="dfg-skill__attr">{ABILITY_SHORT[abilityKey]}</span>
                      <span className="dfg-skill__tot k-num">{signed(totalBonus)}</span>
                    </div>
                  );
                })}
              </div>
            </Block>
          )}

          {cls && (
            <Block
              title={`Perícias da classe: escolha ${cls.skillCount}`}
              badge={cls.name}
              aside={<Counter n={selectedSkills.length} of={cls.skillCount} />}
              note={`Com proficiência, o bônus de +${PROF_BONUS} soma ao modificador do atributo. Constituição não tem perícias.`}
            >
              <div className="dfg-skills">
                {cls.skillChoices.map((skill) => {
                  const abilityKey = SKILL_MAP[skill] ?? "str";
                  const score      = finalScores[abilityKey];
                  const isFromBg   = bgSkills.includes(skill);
                  const isSelected = selectedSkills.includes(skill) || isFromBg;
                  const totalBonus = mod(score) + (isSelected ? PROF_BONUS : 0);
                  const isDisabled = isFromBg || (!selectedSkills.includes(skill) && selectedSkills.length >= cls.skillCount);
                  return (
                    <button
                      key={skill}
                      type="button"
                      className="dfg-skill"
                      data-on={isSelected || undefined}
                      aria-pressed={isSelected}
                      onClick={() => !isFromBg && toggleSkill(skill)}
                      disabled={isDisabled}
                    >
                      <span className="dfg-skill__box" aria-hidden>{isSelected && <Check />}</span>
                      <span className="dfg-skill__name">{skill}{isFromBg && <small>antecedente</small>}</span>
                      <span className="dfg-skill__attr">{ABILITY_SHORT[abilityKey]}</span>
                      <span className="dfg-skill__tot k-num">{signed(totalBonus)}</span>
                    </button>
                  );
                })}
              </div>
            </Block>
          )}
        </div>

        {/* Resumo: fica à vista enquanto o jogador ajusta os atributos */}
        <aside aria-label="Resumo do personagem" className="dfg-sticky">
          <Panel title="Ao vivo" eyebrow="Nível 1" tone="ring" pad="tight">
            <div className="k-stack">
              <div className="dfg-pair">
                <Stat label="Proficiência" value={`+${PROF_BONUS}`} />
                <Stat label="PV" value={hp ?? "—"} accent />
              </div>
              <Stat label="Percepção passiva" value={passivePerception} sub={`10 + SAB${hasPerc ? ` + ${PROF_BONUS}` : ""}`} />

              <p className="k-eyebrow">Testes de resistência</p>
              {cls ? (
                <ul className="dfg-saves">
                  {SAVE_NAMES.map((saveName) => {
                    const isProficient = cls.savingThrows.includes(saveName);
                    return (
                      <li key={saveName} data-prof={isProficient || undefined}>
                        <span>{saveName}{isProficient && <small>proficiente</small>}</span>
                        <b className="k-num">{signed(saveBonus(saveName))}</b>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="k-small">Escolha uma classe para ver os testes de resistência.</p>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

/* ── AbilityCard ────────────────────────────────────────────────────── */

function AbilityCard({
  abilityKey, base, racial, final, nextCost, onInc, onDec,
}: {
  abilityKey: AbilityKey;
  base:       number;
  racial:     number;
  final:      number;
  nextCost?:  number;
  onInc?:     () => void;
  onDec?:     () => void;
}) {
  const showControls = onInc !== undefined || onDec !== undefined || nextCost !== undefined;
  const label = ABILITY_NAME[abilityKey];

  return (
    <div className="dfg-attr">
      <Orb label={`${ABILITY_SHORT[abilityKey]} · ${label}`} value={final} mod={signed(mod(final))} title={ABILITY_DESC[abilityKey]} />
      <p className="dfg-attr__desc">{ABILITY_DESC[abilityKey]}</p>
      <div className="dfg-attr__ctl">
        {showControls && (
          <IconButton label={`Diminuir ${label}`} size="sm" onClick={onDec} disabled={!onDec}><Minus /></IconButton>
        )}
        <span className="dfg-attr__base"><small>base</small><b className="k-num">{base}</b></span>
        {showControls && (
          <IconButton label={`Aumentar ${label}`} size="sm" onClick={onInc} disabled={!onInc}><Plus /></IconButton>
        )}
      </div>
      <div className="dfg-attr__foot">
        {racial > 0 && <Badge tone="accent">+{racial} racial</Badge>}
        {nextCost !== undefined && <span className="k-small">próximo: {nextCost} pt{nextCost > 1 ? "s" : ""}</span>}
      </div>
    </div>
  );
}
