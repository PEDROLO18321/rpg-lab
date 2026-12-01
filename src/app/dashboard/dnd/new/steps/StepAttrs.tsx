"use client";

import { useState, useMemo } from "react";
import { RACES, ABILITY_LABELS } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import type { AbilityKey } from "@/lib/dnd/races";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import "../../dnd-responsive.css";
import "./dnd-steps-a.css";

/* ── constants ──────────────────────────────────────────────────────── */

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

const ABILITY_SHORT: Record<AbilityKey, string> = {
  str: "FOR", dex: "DES", con: "CON", int: "INT", wis: "SAB", cha: "CAR",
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
  bases:          Partial<Record<AbilityKey, number>>;
  selectedSkills: string[];
  onChange:       (partial: Partial<WizardData>) => void;
}

export function StepAttrs({ raceId, subraceId, classId, backgroundId, bases, selectedSkills, onChange }: Props) {
  const [method, setMethod] = useState<Method>("pointbuy");
  const [stdAssign, setStdAssign] = useState<Record<number, AbilityKey | "">>(() =>
    STANDARD_ARRAY.reduce((acc, _, i) => ({ ...acc, [i]: "" }), {} as Record<number, AbilityKey | "">)
  );

  const race    = RACES.find((r) => r.id === raceId);
  const subrace = race?.subraces.find((s) => s.id === subraceId);
  const cls     = CLASSES.find((c) => c.id === classId);
  const bg      = BACKGROUNDS.find((b) => b.id === backgroundId);
  const bgSkills = bg?.skills ?? [];

  // Bônus raciais mesclados (raça + sub-raça)
  const racialBonus = useMemo<Partial<Record<AbilityKey, number>>>(() => {
    const bonus: Partial<Record<AbilityKey, number>> = {};
    if (race)    for (const [k, v] of Object.entries(race.baseBonus)    as [AbilityKey, number][]) bonus[k] = (bonus[k] ?? 0) + v;
    if (subrace) for (const [k, v] of Object.entries(subrace.bonus)     as [AbilityKey, number][]) bonus[k] = (bonus[k] ?? 0) + v;
    return bonus;
  }, [race, subrace]);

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
  const passivePerception = 10 + mod(finalScores.wis) + (selectedSkills.includes("Percepção") ? PROF_BONUS : 0);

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

  return (
    <div className="wz-stack">

      <StepHeading
        kicker="Passo 3 · Atributos & Perícias"
        title={<>Distribua os <em>Atributos</em></>}
        lead={<>
          Os seis atributos definem as capacidades físicas e mentais do personagem. Cada um possui um
          modificador calculado como <strong style={{ color: "var(--text)" }}>⌊(valor − 10) ÷ 2⌋</strong>, que é o número
          efetivamente usado nas jogadas.
        </>}
      />

      {/* Método */}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div className="dnds-method">
          {(["pointbuy", "standard"] as Method[]).map((m) => (
            <button
              key={m}
              type="button"
              className="wz-chip"
              aria-pressed={method === m}
              onClick={() => changeMethod(m)}
            >
              {m === "pointbuy" ? "Compra de Pontos" : "Array Padrão"}
            </button>
          ))}
        </div>
        <p className="dnds-note" style={{ margin: 0 }}>
          {method === "pointbuy"
            ? `Você tem ${TOTAL_POINTS} pontos. Valores de 8 a 15 (antes dos bônus raciais). Valores altos custam mais: 14 custa 7 pts, 15 custa 9 pts.`
            : "Atribua os valores 15, 14, 13, 12, 10 e 8 — um para cada atributo. Nenhum valor pode ser repetido."}
        </p>
      </div>

      {/* Compra de pontos */}
      {method === "pointbuy" && (
        <>
          <div className="dnds-points" data-done={remaining === 0 || undefined} data-over={remaining < 0 || undefined}>
            <span>Pontos disponíveis — bônus racial aplicado depois</span>
            <b>{remaining} / {TOTAL_POINTS}</b>
          </div>

          <div className="dnd-attr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
            {ABILITIES.map((key) => {
              const base   = effectiveBases[key];
              const racial = racialBonus[key] ?? 0;
              const cost   = POINT_COST[base] ?? 0;
              const nextCost = base < 15 ? (POINT_COST[base + 1] ?? 99) - cost : 99;
              const canInc = base < 15 && remaining >= nextCost;
              const canDec = base > 8;
              return (
                <AbilityCard
                  key={key}
                  abilityKey={key}
                  base={base}
                  racial={racial}
                  final={base + racial}
                  onInc={canInc ? () => setBase(key, base + 1) : undefined}
                  onDec={canDec ? () => setBase(key, base - 1) : undefined}
                />
              );
            })}
          </div>
        </>
      )}

      {/* Array padrão */}
      {method === "standard" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="dnds-slots">
            {STANDARD_ARRAY.map((val, idx) => {
              const assigned = stdAssign[idx];
              return (
                <div key={idx} className="dnds-slot" data-on={assigned || undefined}>
                  <span className="dnds-slot__n">{val}</span>
                  <select
                    className="ui-input"
                    value={assigned}
                    onChange={(e) => assignStdSlot(idx, e.target.value as AbilityKey | "")}
                  >
                    <option value="">— atribuir —</option>
                    {ABILITIES.map((k) => (
                      <option key={k} value={k}>
                        {ABILITY_SHORT[k]} — {ABILITY_LABELS[k]}
                      </option>
                    ))}
                  </select>
                </div>
              );
            })}
          </div>

          <div className="dnd-attr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 10 }}>
            {ABILITIES.map((key) => {
              const base   = displayBases[key];
              const racial = racialBonus[key] ?? 0;
              return (
                <AbilityCard
                  key={key}
                  abilityKey={key}
                  base={base}
                  racial={racial}
                  final={base + racial}
                />
              );
            })}
          </div>
        </div>
      )}

      {/* Testes de resistência e Percepção Passiva */}
      {cls && (
        <div className="wz-card" style={{ padding: "20px 24px", gap: 16 }}>
          <div>
            <p className="wz-label" style={{ marginBottom: 6 }}>Testes de Resistência</p>
            <p style={{ margin: 0, fontSize: "0.78rem", color: "var(--text-subtle)", lineHeight: 1.5 }}>
              Cada classe concede proficiência em 2 testes de resistência. O bônus de proficiência (+{PROF_BONUS} no nível 1) é adicionado apenas nos saves da sua classe.
            </p>
          </div>
          <div className="wz-grid" style={{ "--wz-min": "160px", gap: 8 } as React.CSSProperties}>
            {(["Força", "Destreza", "Constituição", "Inteligência", "Sabedoria", "Carisma"] as const).map((saveName) => {
              const isProficient = cls.savingThrows.includes(saveName);
              const bonus        = saveBonus(saveName);
              return (
                <div key={saveName} className="dnds-save" data-prof={isProficient || undefined}>
                  <span>
                    {isProficient && <i aria-hidden>◆</i>}
                    {saveName}
                  </span>
                  <b>{signed(bonus)}</b>
                </div>
              );
            })}
          </div>

          {/* Percepção passiva */}
          <div className="dnds-passive">
            <div>
              <strong>Percepção Passiva</strong>
              <small>
                10 + mod. SAB{selectedSkills.includes("Percepção") ? ` + ${PROF_BONUS} (prof.)` : ""} = {passivePerception}
              </small>
            </div>
            <span className="dnds-passive__v">{passivePerception}</span>
          </div>
        </div>
      )}

      {/* Perícias do Antecedente (travadas) */}
      {bgSkills.length > 0 && (
        <div className="dnds-section">
          <p className="wz-label">Perícias do Antecedente — {bg?.name}</p>
          <p className="dnds-note">
            Concedidas automaticamente pelo antecedente. Não podem ser removidas.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {bgSkills.map((skill) => {
              const abilityKey = SKILL_MAP[skill] ?? "str";
              const score      = finalScores[abilityKey];
              const totalBonus = mod(score) + PROF_BONUS;
              return (
                <div key={skill} className="dnds-skill" data-locked>
                  <div className="dnds-skill__l">
                    <span className="dnds-skill__box" aria-hidden><Icon name="check" size={16} /></span>
                    <div>
                      <span className="dnds-skill__name">{skill}</span>
                      <span className="dnds-skill__src">antecedente</span>
                    </div>
                  </div>
                  <div className="dnds-skill__r">
                    <span className="wz-tag">{ABILITY_SHORT[abilityKey]}</span>
                    <span className="wz-tag wz-tag--accent">+{PROF_BONUS} prof.</span>
                    <span className="dnds-skill__tot">{signed(totalBonus)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Seleção de perícias */}
      {cls && (
        <div className="dnds-section">
          <div className="dnds-row-head">
            <p className="wz-label">Perícias da Classe — {cls.name}</p>
            <span className="wz-counter" data-done={selectedSkills.length === cls.skillCount || undefined}>
              {selectedSkills.length}/{cls.skillCount} escolhidas
            </span>
          </div>
          <p className="dnds-note">
            Com proficiência você adiciona o bônus de proficiência (+{PROF_BONUS}) ao modificador do atributo quando realizar um teste nessa perícia.
            Constituição não possui perícias associadas segundo as regras oficiais.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {cls.skillChoices.map((skill) => {
              const abilityKey  = SKILL_MAP[skill] ?? "str";
              const score       = finalScores[abilityKey];
              const isFromBg    = bgSkills.includes(skill);
              const isSelected  = selectedSkills.includes(skill) || isFromBg;
              const totalBonus  = mod(score) + (isSelected ? PROF_BONUS : 0);
              const isDisabled  = isFromBg || (!selectedSkills.includes(skill) && selectedSkills.length >= cls.skillCount);
              return (
                <button
                  key={skill}
                  type="button"
                  className="dnds-skill"
                  aria-pressed={isSelected}
                  onClick={() => !isFromBg && toggleSkill(skill)}
                  disabled={isDisabled}
                >
                  <div className="dnds-skill__l">
                    {/* Checkbox visual */}
                    <span className="dnds-skill__box" aria-hidden>
                      {isSelected && <Icon name="check" size={16} />}
                    </span>
                    <div>
                      <span className="dnds-skill__name">{skill}</span>
                      {isFromBg && <span className="dnds-skill__src">antecedente</span>}
                    </div>
                  </div>
                  <div className="dnds-skill__r">
                    {/* Atributo governante */}
                    <span className="wz-tag">{ABILITY_SHORT[abilityKey]}</span>
                    {/* Modificador do atributo */}
                    <span className="dnds-skill__mod">{signed(mod(score))}</span>
                    {isSelected && <span className="wz-tag wz-tag--accent">+{PROF_BONUS} prof.</span>}
                    {/* Total */}
                    <span className="dnds-skill__tot">{signed(totalBonus)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── AbilityCard ────────────────────────────────────────────────────── */

function AbilityCard({
  abilityKey, base, racial, final, onInc, onDec,
}: {
  abilityKey: AbilityKey;
  base:       number;
  racial:     number;
  final:      number;
  onInc?:     () => void;
  onDec?:     () => void;
}) {
  const showControls = onInc !== undefined || onDec !== undefined;
  const m = Math.floor((final - 10) / 2);
  const isHigh = base >= 14;

  return (
    <div className="dnds-attr" data-high={(isHigh && showControls) || undefined}>
      {/* Header: abbrev + full name. A descrição do atributo vem como tooltip —
          o jogador entende para que serve cada um sem precisar do livro. */}
      <div title={ABILITY_DESC[abilityKey]}>
        <p className="dnds-attr__short">{ABILITY_SHORT[abilityKey]}</p>
        <p className="dnds-attr__name">{ABILITY_LABELS[abilityKey]}</p>
      </div>

      {/* Base value + controls */}
      <div className="dnds-attr__base">
        {showControls && (
          <button type="button" className="dnds-attr__btn" onClick={onDec} disabled={!onDec}>−</button>
        )}
        <span className="dnds-attr__val">{base}</span>
        {showControls && (
          <button type="button" className="dnds-attr__btn" onClick={onInc} disabled={!onInc}>+</button>
        )}
      </div>

      {/* Racial bonus */}
      {racial > 0 ? (
        <span className="wz-tag wz-tag--accent">+{racial} racial</span>
      ) : <span style={{ height: 20 }} />}

      <div className="dnds-attr__rule" />

      {/* Final value + modifier */}
      <div className="dnds-attr__final">
        <b>{final}</b>
        <span className="dnds-attr__mod" data-neg={m < 0 || undefined}>
          {m >= 0 ? `+${m}` : `${m}`}
        </span>
      </div>
    </div>
  );
}
