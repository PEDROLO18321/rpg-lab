"use client";

import { useState, useMemo } from "react";
import { RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import type { CustomBackgroundInput } from "@/lib/dnd/backgrounds";
import type { AbilityKey } from "@/lib/dnd/races";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Glyph, CodexSection } from "@/components/creation/Codex";
import { Icon, type IconName } from "@/components/ui/Icon";
import "./dnd-attrs.css";

/* ── constants ──────────────────────────────────────────────────────── */

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

const ABILITY_SHORT: Record<AbilityKey, string> = {
  str: "FOR", dex: "DES", con: "CON", int: "INT", wis: "SAB", cha: "CAR",
};

const ABILITY_NAME: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição", int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};

const ABILITY_ICON: Record<AbilityKey, IconName> = {
  str: "biceps", dex: "feather", con: "heartPulse", int: "brain", wis: "eye", cha: "crown",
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
    <div className="dat-attrs">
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
    <div className="wz-stack">

      <StepHeading
        kicker="Passo 4 · Atributos & Perícias"
        title={<>Distribua os <em>Atributos</em></>}
        lead={<>
          Os seis atributos definem as capacidades físicas e mentais do personagem. Cada um possui um
          modificador calculado como <strong>⌊(valor − 10) ÷ 2⌋</strong>, que é o número
          efetivamente usado nas jogadas.
        </>}
      />

      <div className="dat-layout">
        <div className="dat-main">

          {/* Método */}
          <CodexSection title="Método de distribuição">
            <div className="wz-seg" role="group" aria-label="Método de distribuição">
              {(["pointbuy", "standard"] as Method[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  className="wz-seg__btn"
                  aria-pressed={method === m}
                  onClick={() => changeMethod(m)}
                >
                  {m === "pointbuy" ? "Compra de pontos" : "Array padrão"}
                </button>
              ))}
            </div>
            <p className="cx-sec__note">
              {method === "pointbuy"
                ? `Você tem ${TOTAL_POINTS} pontos. Valores de 8 a 15 (antes dos bônus raciais). Valores altos custam mais: 14 custa 7 pts, 15 custa 9 pts.`
                : "Atribua os valores 15, 14, 13, 12, 10 e 8 — um para cada atributo. Nenhum valor pode ser repetido."}
            </p>
          </CodexSection>

          {method === "pointbuy" && (
            <div className="dat-budget" data-done={remaining === 0 || undefined} data-over={remaining < 0 || undefined}>
              <div className="dat-budget__num">
                <b>{remaining}</b>
                <span>de {TOTAL_POINTS} pontos restantes</span>
              </div>
              <div className="dat-budget__bar" role="img" aria-label={`${spent} de ${TOTAL_POINTS} pontos gastos`}>
                {Array.from({ length: TOTAL_POINTS }, (_, i) => (
                  <i key={i} data-on={i < spent || undefined} />
                ))}
              </div>
              <p className="dat-budget__state">
                {remaining < 0 ? "Orçamento estourado" : remaining === 0 ? "Todos os pontos gastos" : "Bônus racial é aplicado depois"}
              </p>
            </div>
          )}

          {method === "standard" && (
            <div className="dat-slots">
              {STANDARD_ARRAY.map((val, idx) => {
                const assigned = stdAssign[idx];
                const id = `dat-slot-${idx}`;
                return (
                  <div key={idx} className="dat-slot" data-on={assigned || undefined}>
                    <span className="dat-slot__n">{val}</span>
                    <label className="dat-slot__l" htmlFor={id}>Atribuir o valor {val}</label>
                    <select
                      id={id}
                      className="ui-input"
                      value={assigned}
                      onChange={(e) => assignStdSlot(idx, e.target.value as AbilityKey | "")}
                    >
                      <option value="">— atribuir —</option>
                      {ABILITIES.map((k) => (
                        <option key={k} value={k}>
                          {ABILITY_SHORT[k]} — {ABILITY_NAME[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          )}

          {attrCards}

          {/* Perícias do Antecedente (travadas) */}
          {bgSkills.length > 0 && (
            <CodexSection
              title="Do antecedente"
              badge={bg?.name}
              note="Concedidas automaticamente pelo antecedente. Não podem ser removidas."
            >
              <div className="dat-skills">
                {bgSkills.map((skill) => {
                  const abilityKey = SKILL_MAP[skill] ?? "str";
                  const totalBonus = mod(finalScores[abilityKey]) + PROF_BONUS;
                  return (
                    <div key={skill} className="dat-skill" data-locked>
                      <span className="dat-skill__box" aria-hidden><Icon name="check" size={16} /></span>
                      <span className="dat-skill__name">
                        {skill}
                        <small>antecedente</small>
                      </span>
                      <span className="dat-skill__attr">{ABILITY_SHORT[abilityKey]}</span>
                      <span className="wz-tag wz-tag--accent">+{PROF_BONUS} prof.</span>
                      <span className="dat-skill__tot">{signed(totalBonus)}</span>
                    </div>
                  );
                })}
              </div>
            </CodexSection>
          )}

          {/* Seleção de perícias */}
          {cls && (
            <CodexSection
              title={`Da classe — escolha ${cls.skillCount}`}
              badge={cls.name}
              act
              aside={
                <span className="wz-counter" data-done={selectedSkills.length === cls.skillCount || undefined}>
                  {selectedSkills.length}/{cls.skillCount} escolhidas
                </span>
              }
              note={<>
                Com proficiência você soma o bônus de proficiência (+{PROF_BONUS}) ao modificador do atributo nos testes
                dessa perícia. Constituição não possui perícias associadas.
              </>}
            >
              <div className="dat-skills">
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
                      className="dat-skill"
                      aria-pressed={isSelected}
                      onClick={() => !isFromBg && toggleSkill(skill)}
                      disabled={isDisabled}
                    >
                      <span className="dat-skill__box" aria-hidden>
                        {isSelected && <Icon name="check" size={16} />}
                      </span>
                      <span className="dat-skill__name">
                        {skill}
                        {isFromBg && <small>antecedente</small>}
                      </span>
                      <span className="dat-skill__attr">{ABILITY_SHORT[abilityKey]}</span>
                      {isSelected ? <span className="wz-tag wz-tag--accent">+{PROF_BONUS} prof.</span> : <span />}
                      <span className="dat-skill__tot">{signed(totalBonus)}</span>
                    </button>
                  );
                })}
              </div>
            </CodexSection>
          )}
        </div>

        {/* Resumo: fica à vista enquanto o jogador ajusta os atributos */}
        <aside className="dat-side" aria-label="Resumo">
          <div className="dat-sum">
            <h4 className="dat-sum__title">Resumo</h4>

            {method === "pointbuy" && (
              <div className="dat-sum__points" data-done={remaining === 0 || undefined} data-over={remaining < 0 || undefined}>
                <span>Pontos restantes</span>
                <b>{remaining}</b>
              </div>
            )}

            <div className="dat-sum__pair">
              <div className="wz-stat">
                <span className="wz-stat__k">Proficiência</span>
                <span className="wz-stat__v">+{PROF_BONUS}</span>
              </div>
              <div className="wz-stat wz-stat--accent">
                <span className="wz-stat__k">PV no nível 1</span>
                <span className="wz-stat__v">{hp ?? "—"}</span>
              </div>
            </div>

            <div className="dat-sum__passive">
              <div>
                <strong>Percepção Passiva</strong>
                <small>10 + mod. SAB{hasPerc ? ` + ${PROF_BONUS}` : ""}</small>
              </div>
              <span>{passivePerception}</span>
            </div>

            <div>
              <p className="wz-label">Testes de resistência</p>
              {cls ? (
                <ul className="dat-saves">
                  {SAVE_NAMES.map((saveName) => {
                    const isProficient = cls.savingThrows.includes(saveName);
                    return (
                      <li key={saveName} className="dat-save" data-prof={isProficient || undefined}>
                        <i className="dat-save__mark" aria-hidden />
                        <span>
                          {saveName}
                          {isProficient && <small>proficiente</small>}
                        </span>
                        <b>{signed(saveBonus(saveName))}</b>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="cx-sec__note">Escolha uma classe para ver os testes de resistência.</p>
              )}
            </div>
          </div>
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
  const showControls = onInc !== undefined || onDec !== undefined;
  const m = mod(final);
  const label = ABILITY_NAME[abilityKey];
  const isHigh = base >= 14 && showControls;

  return (
    <div className="dat-attr" data-high={isHigh || undefined}>
      <div className="dat-attr__top">
        <Glyph name={ABILITY_ICON[abilityKey]} size={32} on={isHigh} />
        <div className="dat-attr__id">
          <span className="dat-attr__short">{ABILITY_SHORT[abilityKey]}</span>
          <span className="dat-attr__name">{label}</span>
        </div>
      </div>
      <p className="dat-attr__desc">{ABILITY_DESC[abilityKey]}</p>

      <div className="dat-attr__final">
        <b>{final}</b>
        <span className="dat-attr__mod" data-neg={m < 0 || undefined}>{signed(m)}</span>
      </div>

      <div className="dat-attr__ctl">
        {showControls && (
          <button type="button" className="dat-attr__btn" onClick={onDec} disabled={!onDec} aria-label={`Diminuir ${label}`}>
            <span aria-hidden>−</span>
          </button>
        )}
        <span className="dat-attr__base">
          <small>base</small>
          {base}
        </span>
        {showControls && (
          <button type="button" className="dat-attr__btn" onClick={onInc} disabled={!onInc} aria-label={`Aumentar ${label}`}>
            <span aria-hidden>+</span>
          </button>
        )}
      </div>

      <div className="dat-attr__foot">
        {racial > 0 && <span className="wz-tag wz-tag--accent">+{racial} racial</span>}
        {nextCost !== undefined && (
          <span className="dat-attr__cost">próximo ponto: {nextCost} pt{nextCost > 1 ? "s" : ""}</span>
        )}
      </div>
    </div>
  );
}
