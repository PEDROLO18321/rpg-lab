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
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { ATTR_GLYPH } from "./glyphs";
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
  const fixedChoices = cls ? cls.skillsFixed.filter((f) => f.includes("|")) : [];
  const fixedDone = fixedChoices.filter((f) => classFixedChoice[f]).length;
  const spent = Math.max(0, Math.min(POINT_BUY_TOTAL, pointBuyCost(attrBases)));
  const classPicks = cls?.skillChoiceCount ?? 0;
  const trainedNames = [...resolvedClassFixed, ...originSkillChoices].map((id) => SKILL_BY_ID[id]?.name ?? id);
  const assignedCount = Object.keys(attrRollAssign).length;

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 5 · Atributos & Perícias"
        title={<>Distribua os <em>Atributos</em></>}
        lead={`No Tormenta 20 (Jogo do Ano) o número do atributo já é o bônus que você soma nos testes. Todos começam em 0: distribua ${POINT_BUY_TOTAL} pontos (valores de ${POINT_BUY_MIN} a ${POINT_BUY_MAX}; baixar para ${POINT_BUY_MIN} devolve 1 ponto) ou role os dados. Depois, escolha as perícias da classe e, se tiver Inteligência positiva, uma perícia extra por ponto.`}
      />

      <div className="tat-layout">
        <div className="tat-main">
          <CodexSection title="Método de distribuição">
            <div className="wz-seg" role="group" aria-label="Método de distribuição">
              {(["pontos", "rolagem"] as AttrMethod[]).map((m) => (
                <button key={m} type="button" className="wz-seg__btn" aria-pressed={attrMethod === m} onClick={() => setMethod(m)}>
                  {m === "pontos" ? "Compra por pontos" : "Rolagem (4d6)"}
                </button>
              ))}
            </div>
            {attrMethod === "rolagem" && (
              <>
                <div className="tat-roll">
                  <Button variant="primary" size="md" icon="dice" onClick={roll}>
                    {attrRolls.length ? "Rolar de novo" : "Rolar atributos"}
                  </Button>
                  {attrRolls.map((v, i) => <span key={i} className="wz-tag wz-tag--accent">{sign(v)}</span>)}
                </div>
                <p className="cx-sec__note">
                  Role 4d6 e descarte o menor, seis vezes. Conversão: {ROLL_TO_ATTR.map((r) => `${r.max >= 99 ? `${r.min}+` : r.min === 0 ? `até ${r.max}` : `${r.min}–${r.max}`} = ${sign(r.attr)}`).join(" · ")}. Se a soma ficar abaixo de 6, rerrola o menor. Distribua os valores como quiser.
                </p>
              </>
            )}
          </CodexSection>

          {attrMethod === "pontos" && (
            <div className="tat-budget" data-done={remaining === 0 || undefined} data-over={remaining < 0 || undefined}>
              <div className="tat-budget__num">
                <b>{remaining}</b>
                <span>de {POINT_BUY_TOTAL} pontos restantes</span>
              </div>
              <div className="tat-budget__bar" role="img" aria-label={`${spent} de ${POINT_BUY_TOTAL} pontos gastos`}>
                {Array.from({ length: POINT_BUY_TOTAL }, (_, i) => <i key={i} data-on={i < spent || undefined} />)}
              </div>
              <div className="tat-budget__costs">
                <span>Custo por valor:</span>
                {COST_VALUES.map((v) => (
                  <span key={v} className="wz-tag">{sign(v)} → {POINT_BUY_COST[v]} pt</span>
                ))}
              </div>
            </div>
          )}

          <div className="tat-attrs">
            {ATTR_KEYS.map((key) => {
              const val = attrBases[key];
              const racial = finalAttrs[key] - val;
              const idx = attrRollAssign[key];
              const high = finalAttrs[key] >= 2;
              return (
                <div key={key} className="tat-attr" data-high={high || undefined}>
                  <div className="tat-attr__top">
                    <Glyph name={ATTR_GLYPH[key]} size={32} on={high} />
                    <div className="tat-attr__id">
                      <span className="tat-attr__short">{ATTR_ABBR[key]}</span>
                      <span className="tat-attr__name">{ATTR_LABEL[key]}</span>
                    </div>
                  </div>

                  <div className="tat-attr__final">
                    <b>{sign(finalAttrs[key])}</b>
                    <small>valor final</small>
                  </div>

                  <div className="tat-attr__ctl">
                    {attrMethod === "pontos" ? (
                      <>
                        <button type="button" className="tat-attr__btn" onClick={() => setAttr(key, -1)} disabled={val <= POINT_BUY_MIN} aria-label={`Diminuir ${ATTR_LABEL[key]}`}>
                          <span aria-hidden>−</span>
                        </button>
                        <span className="tat-attr__base"><small>base</small>{sign(val)}</span>
                        <button type="button" className="tat-attr__btn" onClick={() => setAttr(key, 1)}
                          disabled={val >= POINT_BUY_MAX || pointBuyCost({ ...attrBases, [key]: val + 1 }) > POINT_BUY_TOTAL}
                          aria-label={`Aumentar ${ATTR_LABEL[key]}`}>
                          <span aria-hidden>+</span>
                        </button>
                      </>
                    ) : (
                      <select className="ui-input" value={idx ?? ""} onChange={(e) => assign(key, e.target.value === "" ? null : Number(e.target.value))} disabled={attrRolls.length === 0}
                        aria-label={`Valor rolado para ${ATTR_LABEL[key]}`}>
                        <option value="">—</option>
                        {attrRolls.map((v, i) => (
                          <option key={i} value={i} disabled={usedIdx.has(i) && idx !== i}>{sign(v)}</option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div className="tat-attr__foot">
                    {racial !== 0 && <span className="wz-tag wz-tag--accent">{sign(racial)} raça</span>}
                  </div>
                </div>
              );
            })}
          </div>

          {cls && fixedChoices.length > 0 && (
            <CodexSection
              act
              title="Perícia fixa com escolha"
              badge="Obrigatório"
              aside={<span className="wz-counter" data-done={fixedDone === fixedChoices.length ? "" : undefined}>{fixedDone}/{fixedChoices.length}</span>}
            >
              <div className="tat-fixed">
                {fixedChoices.map((f) => {
                  const chosen = classFixedChoice[f];
                  return (
                    <div key={f} className="tat-fixed__row">
                      <span>Escolha:</span>
                      {f.split("|").map((opt) => {
                        const on = chosen === opt;
                        const taken = !on && (originSkillChoices.includes(opt) || classSkillChoices.includes(opt) || intBonusSkillChoices.includes(opt));
                        return (
                          <button key={opt} type="button" onClick={() => onChange({ classFixedChoice: { [f]: opt } })} disabled={taken} aria-pressed={on} className="wz-chip">
                            {SKILL_BY_ID[opt]?.name ?? opt}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </CodexSection>
          )}

          {cls && (
            <CodexSection
              act
              title={`Perícias de classe: escolha ${classPicks}`}
              badge={cls.name}
              aside={<span className="wz-counter" data-done={classSkillChoices.length === classPicks ? "" : undefined}>{classSkillChoices.length}/{classPicks} escolhidas</span>}
              note="Bônus no 1º nível = metade do nível (0) + atributo + treino (+2 se treinada)."
            >
              <SkillGrid ids={cls.skillChoices} selected={classSkillChoices} allSelected={allSelected} max={classPicks} finalAttrs={finalAttrs} onToggle={toggleClassSkill} />
            </CodexSection>
          )}

          {intPicks > 0 && (
            <CodexSection
              act
              title={`Perícias extras por Inteligência: escolha ${intPicks}`}
              badge="Obrigatório"
              aside={<span className="wz-counter" data-done={intBonusSkillChoices.length === intPicks ? "" : undefined}>{intBonusSkillChoices.length}/{intPicks} escolhidas</span>}
              note="Uma perícia extra por ponto de Inteligência final, de qualquer lista."
            >
              <SkillGrid ids={Object.keys(SKILL_BY_ID)} selected={intBonusSkillChoices} allSelected={allSelected} max={intPicks} finalAttrs={finalAttrs} onToggle={toggleIntSkill} />
            </CodexSection>
          )}

          <CodexSection title="Já treinadas" note="Vêm da classe e da origem e não podem ser trocadas aqui.">
            <div className="tdx-chipset">
              {trainedNames.length === 0 && <span className="tdx-text tdx-text--subtle">Nenhuma</span>}
              {trainedNames.map((n, i) => <span key={`${n}-${i}`} className="wz-tag wz-tag--accent">{n}</span>)}
            </div>
          </CodexSection>
        </div>

        <aside className="tat-side" aria-label="Resumo">
          <div className="tat-sum">
            <h4 className="tat-sum__title">Resumo</h4>

            {attrMethod === "pontos" ? (
              <div className="tat-sum__big" data-done={remaining === 0 || undefined} data-over={remaining < 0 || undefined}>
                <span>Pontos restantes</span>
                <b>{remaining}</b>
              </div>
            ) : (
              <div className="tat-sum__big" data-done={assignedCount === 6 || undefined}>
                <span>Valores atribuídos</span>
                <b>{assignedCount}/6</b>
              </div>
            )}

            <ul className="tat-sum__rows">
              {ATTR_KEYS.map((k) => (
                <li key={k}>
                  <span>{ATTR_LABEL[k]}</span>
                  <b>{sign(finalAttrs[k])}</b>
                </li>
              ))}
            </ul>

            {cls && (
              <ul className="tat-sum__rows">
                <li data-done={classSkillChoices.length === classPicks || undefined}>
                  <span>Perícias de classe</span>
                  <b>{classSkillChoices.length}/{classPicks}</b>
                </li>
                {intPicks > 0 && (
                  <li data-done={intBonusSkillChoices.length === intPicks || undefined}>
                    <span>Extras de Inteligência</span>
                    <b>{intBonusSkillChoices.length}/{intPicks}</b>
                  </li>
                )}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function SkillGrid({ ids, selected, allSelected, max, finalAttrs, onToggle }: {
  ids: string[]; selected: string[]; allSelected: Set<string>; max: number; finalAttrs: TormentaAttrs; onToggle: (id: string) => void;
}) {
  return (
    <div className="tat-skills">
      {ids.map((id) => {
        const s = SKILL_BY_ID[id];
        const sel = selected.includes(id);
        const locked = allSelected.has(id) && !sel;
        const maxed = !sel && selected.length >= max;
        const bonus = s ? skillBonus(1, finalAttrs[s.attr], true) : 0;
        return (
          <button key={id} type="button" className="tat-skill" aria-pressed={sel} onClick={() => onToggle(id)} disabled={maxed || locked}>
            <span className="tat-skill__box" aria-hidden>{(sel || locked) && <Icon name="check" size={16} />}</span>
            <span className="tat-skill__name">
              {s?.name ?? id}
              {locked && <small>já treinada</small>}
            </span>
            <span className="tat-skill__attr">{s ? ATTR_ABBR[s.attr] : ""}</span>
            <span className="tat-skill__tot">{sign(bonus)}</span>
          </button>
        );
      })}
    </div>
  );
}
