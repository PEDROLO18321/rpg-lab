"use client";

import {
  ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, pointBuyCost, POINT_BUY_COST, POINT_BUY_TOTAL, POINT_BUY_MIN, POINT_BUY_MAX,
  ROLL_TO_ATTR, SKILL_BY_ID, rollToAttr, roll4d6DropLowest, rollSetValid, skillBonus,
  type AttrKey, type TormentaAttrs,
} from "@/lib/tormenta/data";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ZERO_ATTRS, type AttrMethod } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Button } from "@/components/ui/Button";
import { Intro } from "./Intro";
import "./tormenta-steps.css";

interface Props {
  attrMethod: AttrMethod;
  attrBases: TormentaAttrs;
  attrRolls: number[];
  attrRollAssign: Partial<Record<AttrKey, number>>;
  finalAttrs: TormentaAttrs;
  classId: string | null;
  classFixedChoice: Record<string, string>;
  classSkillChoices: string[];
  originSkillChoices: string[];
  intBonusSkillChoices: string[];
  resolvedClassFixed: string[];
  onChange: (p: Partial<WizardData>) => void;
}

const COST_VALUES = Object.keys(POINT_BUY_COST).map(Number).sort((a, b) => a - b);

function d6(): number {
  return Math.floor(Math.random() * 6) + 1;
}

function rollOne(): number {
  return rollToAttr(roll4d6DropLowest([d6(), d6(), d6(), d6()]));
}

/** Seis rolagens; se a soma ficar abaixo de 6, rerrola o menor valor (regra do JdA). */
function rollSet(): number[] {
  const vals = ATTR_KEYS.map(() => rollOne());
  while (!rollSetValid(vals)) {
    const i = vals.indexOf(Math.min(...vals));
    vals[i] = rollOne();
  }
  return vals.sort((a, b) => b - a);
}

const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export function StepAttrs({ attrMethod, attrBases, attrRolls, attrRollAssign, finalAttrs, classId, classFixedChoice, classSkillChoices, originSkillChoices, intBonusSkillChoices, resolvedClassFixed, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const remaining = POINT_BUY_TOTAL - pointBuyCost(attrBases);
  const intPicks = Math.max(0, finalAttrs.int);

  function setAttr(key: AttrKey, delta: number) {
    const v = attrBases[key] + delta;
    if (v < POINT_BUY_MIN || v > POINT_BUY_MAX) return;
    const next = { ...attrBases, [key]: v };
    if (delta > 0 && pointBuyCost(next) > POINT_BUY_TOTAL) return;
    onChange({ attrBases: next, intBonusSkillChoices: [] });
  }

  function setMethod(m: AttrMethod) {
    if (m === attrMethod) return;
    onChange({ attrMethod: m, attrBases: { ...ZERO_ATTRS }, attrRolls: [], attrRollAssign: {}, intBonusSkillChoices: [] });
  }

  function roll() {
    onChange({ attrRolls: rollSet(), attrRollAssign: {}, attrBases: { ...ZERO_ATTRS }, intBonusSkillChoices: [] });
  }

  function assign(key: AttrKey, idx: number | null) {
    const next: Partial<Record<AttrKey, number>> = { ...attrRollAssign };
    if (idx === null) delete next[key];
    else {
      for (const k of ATTR_KEYS) if (next[k] === idx) delete next[k];
      next[key] = idx;
    }
    const bases = { ...ZERO_ATTRS };
    for (const k of ATTR_KEYS) if (next[k] !== undefined) bases[k] = attrRolls[next[k]!];
    onChange({ attrRollAssign: next, attrBases: bases, intBonusSkillChoices: [] });
  }

  function toggleClassSkill(id: string) {
    if (!cls) return;
    const chosen = classSkillChoices.includes(id);
    if (chosen) onChange({ classSkillChoices: classSkillChoices.filter((s) => s !== id) });
    else if (classSkillChoices.length < cls.skillChoiceCount) onChange({ classSkillChoices: [...classSkillChoices, id] });
  }

  function toggleIntSkill(id: string) {
    const chosen = intBonusSkillChoices.includes(id);
    if (chosen) onChange({ intBonusSkillChoices: intBonusSkillChoices.filter((s) => s !== id) });
    else if (intBonusSkillChoices.length < intPicks) onChange({ intBonusSkillChoices: [...intBonusSkillChoices, id] });
  }

  const allSelected = new Set([...resolvedClassFixed, ...originSkillChoices, ...classSkillChoices, ...intBonusSkillChoices]);
  const usedIdx = new Set(Object.values(attrRollAssign));

  return (
    <div className="wz-stack">
      <Intro title="Atributos & Perícias" text={`No Tormenta 20 (Jogo do Ano) o número do atributo já é o bônus que você soma nos testes. Todos começam em 0: distribua ${POINT_BUY_TOTAL} pontos (valores de ${POINT_BUY_MIN} a ${POINT_BUY_MAX}; baixar para ${POINT_BUY_MIN} devolve 1 ponto) ou role os dados. Depois, escolha as perícias da classe e, se tiver Inteligência positiva, uma perícia extra por ponto.`} />

      <div className="wz-chips">
        {(["pontos", "rolagem"] as AttrMethod[]).map((m) => (
          <button key={m} onClick={() => setMethod(m)} aria-pressed={attrMethod === m} className="wz-chip">
            {m === "pontos" ? "Compra por pontos" : "Rolagem (4d6)"}
          </button>
        ))}
      </div>

      {attrMethod === "pontos" ? (
        <div className="tm-col" style={{ gap: 12 }}>
          <div className="wz-card tm-points" style={{ flexDirection: "row", padding: "12px 18px" }}
            data-done={remaining === 0 ? "" : undefined} data-over={remaining < 0 ? "" : undefined}>
            <span className="tm-text">Pontos restantes (de {POINT_BUY_TOTAL})</span>
            <span className="tm-points__v">{remaining}</span>
          </div>
          <div className="tm-row" style={{ gap: 6 }}>
            <span className="tm-text tm-text--subtle">Custo por valor:</span>
            {COST_VALUES.map((v) => (
              <span key={v} className="wz-tag">
                {sign(v)} → {POINT_BUY_COST[v]} pt
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div className="tm-col" style={{ gap: 10 }}>
          <div className="tm-row" style={{ gap: 10 }}>
            <Button variant="primary" size="md" icon="dice" onClick={roll}>
              {attrRolls.length ? "Rolar de novo" : "Rolar atributos"}
            </Button>
            {attrRolls.length > 0 && (
              <span className="tm-text">Valores: {attrRolls.map(sign).join(", ")}</span>
            )}
          </div>
          <p className="tm-text tm-text--subtle">
            Role 4d6 e descarte o menor, seis vezes. Conversão: {ROLL_TO_ATTR.map((r) => `${r.max >= 99 ? `${r.min}+` : r.min === 0 ? `até ${r.max}` : `${r.min}–${r.max}`} = ${sign(r.attr)}`).join(" · ")}. Se a soma ficar abaixo de 6, rerrola o menor. Distribua os valores como quiser.
          </p>
        </div>
      )}

      <div className="wz-grid" style={{ "--wz-min": "150px" } as React.CSSProperties}>
        {ATTR_KEYS.map((key) => {
          const val = attrBases[key];
          const racial = finalAttrs[key] - val;
          const idx = attrRollAssign[key];
          return (
            <div key={key} className="wz-card tm-attr">
              <div>
                <p className="tm-attr__name">{ATTR_LABEL[key]}</p>
                <p className="tm-attr__abbr">{ATTR_ABBR[key]}</p>
              </div>
              {attrMethod === "pontos" ? (
                <div className="tm-row" style={{ gap: 10, flexWrap: "nowrap" }}>
                  <StepBtn label="−" onClick={() => setAttr(key, -1)} disabled={val <= POINT_BUY_MIN} />
                  <span className="tm-attr__value">{sign(val)}</span>
                  <StepBtn label="+" onClick={() => setAttr(key, 1)} disabled={val >= POINT_BUY_MAX || pointBuyCost({ ...attrBases, [key]: val + 1 }) > POINT_BUY_TOTAL} />
                </div>
              ) : (
                <select className="ui-input" value={idx ?? ""} onChange={(e) => assign(key, e.target.value === "" ? null : Number(e.target.value))} disabled={attrRolls.length === 0}
                  aria-label={`Valor rolado para ${ATTR_LABEL[key]}`}>
                  <option value="">—</option>
                  {attrRolls.map((v, i) => (
                    <option key={i} value={i} disabled={usedIdx.has(i) && idx !== i}>{sign(v)}</option>
                  ))}
                </select>
              )}
              <p className="tm-attr__final">
                base {sign(val)} · raça {sign(racial)} = <strong>{sign(finalAttrs[key])}</strong>
              </p>
            </div>
          );
        })}
      </div>

      {cls && cls.skillsFixed.some((f) => f.includes("|")) && (
        <div>
          <p className="wz-label">Perícia fixa com escolha</p>
          <div className="tm-col">
            {cls.skillsFixed.filter((f) => f.includes("|")).map((f) => {
              const opts = f.split("|");
              const chosen = classFixedChoice[f];
              return (
                <div key={f} className="tm-row">
                  <span className="tm-text">Escolha:</span>
                  {opts.map((opt) => {
                    const on = chosen === opt;
                    const taken = !on && (originSkillChoices.includes(opt) || classSkillChoices.includes(opt) || intBonusSkillChoices.includes(opt));
                    return (
                      <button key={opt} onClick={() => onChange({ classFixedChoice: { [f]: opt } })} disabled={taken} aria-pressed={on} className="wz-chip">
                        {SKILL_BY_ID[opt]?.name ?? opt}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {cls && (
        <div>
          <p className="wz-label">Perícias de classe — escolha {cls.skillChoiceCount} ({classSkillChoices.length}/{cls.skillChoiceCount})</p>
          <SkillChips ids={cls.skillChoices} selected={classSkillChoices} allSelected={allSelected} max={cls.skillChoiceCount} finalAttrs={finalAttrs} onToggle={toggleClassSkill} />
        </div>
      )}

      {intPicks > 0 && (
        <div>
          <p className="wz-label">Perícias extras por Inteligência — escolha {intPicks} ({intBonusSkillChoices.length}/{intPicks})</p>
          <SkillChips ids={Object.keys(SKILL_BY_ID)} selected={intBonusSkillChoices} allSelected={allSelected} max={intPicks} finalAttrs={finalAttrs} onToggle={toggleIntSkill} />
        </div>
      )}

      <p className="tm-text tm-text--subtle">
        Já treinadas: {[...resolvedClassFixed, ...originSkillChoices].map((id) => SKILL_BY_ID[id]?.name ?? id).join(", ") || "nenhuma"}.
        {" "}Bônus de perícia no 1º nível = metade do nível (0) + atributo + treino (+2 se treinada).
      </p>
    </div>
  );
}

function SkillChips({ ids, selected, allSelected, max, finalAttrs, onToggle }: {
  ids: string[]; selected: string[]; allSelected: Set<string>; max: number; finalAttrs: TormentaAttrs; onToggle: (id: string) => void;
}) {
  return (
    <div className="wz-chips">
      {ids.map((id) => {
        const s = SKILL_BY_ID[id];
        const sel = selected.includes(id);
        const locked = allSelected.has(id) && !sel;
        const maxed = !sel && selected.length >= max;
        const off = maxed || locked;
        const bonus = s ? skillBonus(1, finalAttrs[s.attr], true) : 0;
        return (
          <button key={id} onClick={() => onToggle(id)} disabled={off} aria-pressed={sel} className="wz-chip">
            {s?.name ?? id} <span style={{ opacity: 0.75 }}>{sign(bonus)}</span>{locked ? " ✓" : ""}
          </button>
        );
      })}
    </div>
  );
}

function StepBtn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label === "+" ? "Aumentar" : "Diminuir"} className="tm-stepper">
      {label}
    </button>
  );
}
