"use client";

import type { CSSProperties } from "react";
import { Dices, Minus, Plus } from "lucide-react";
import { Badge, Button, Chip, IconButton, Meter, Orb, Panel, Segmented, Select } from "@/components/kit";
import {
  ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, pointBuyCost, POINT_BUY_COST, POINT_BUY_TOTAL, POINT_BUY_MIN, POINT_BUY_MAX,
  ROLL_TO_ATTR, SKILL_BY_ID, rollToAttr, roll4d6DropLowest, rollSetValid, skillBonus,
  type AttrKey, type TormentaAttrs,
} from "@/lib/tormenta/data";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ZERO_ATTRS, type AttrMethod } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Etapa } from "../forja-ui";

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
    if (classSkillChoices.includes(id)) onChange({ classSkillChoices: classSkillChoices.filter((s) => s !== id) });
    else if (classSkillChoices.length < cls.skillChoiceCount) onChange({ classSkillChoices: [...classSkillChoices, id] });
  }

  function toggleIntSkill(id: string) {
    if (intBonusSkillChoices.includes(id)) onChange({ intBonusSkillChoices: intBonusSkillChoices.filter((s) => s !== id) });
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
    <Etapa
      titulo={<>Força, <span className="k-hl">talento</span> e treino</>}
      lead={`Em Fantasia Épica o número do atributo já é o bônus que você soma nos testes. Todos começam em 0: gaste ${POINT_BUY_TOTAL} pontos (valores de ${POINT_BUY_MIN} a ${POINT_BUY_MAX}; baixar para ${POINT_BUY_MIN} devolve 1 ponto) ou role os dados. Depois escolha as perícias da classe e, com Inteligência positiva, uma perícia extra por ponto.`}
    >
      <Panel title="Como definir os atributos" pad="tight">
        <div className="k-stack">
          <Segmented<AttrMethod>
            label="Método de distribuição"
            value={attrMethod}
            onChange={setMethod}
            options={[{ id: "pontos", label: "Compra por pontos" }, { id: "rolagem", label: "Rolagem (4d6)" }]}
          />

          {attrMethod === "pontos" ? (
            <>
              <Meter
                label="Pontos restantes"
                value={Math.max(0, remaining)}
                max={POINT_BUY_TOTAL}
                tone={remaining === 0 ? "good" : remaining < 0 ? "bad" : "accent"}
                display={`${remaining} de ${POINT_BUY_TOTAL}`}
                size="lg"
              />
              <div className="tf-costs" aria-label={`${spent} de ${POINT_BUY_TOTAL} pontos gastos`}>
                <span>Custo por valor:</span>
                {COST_VALUES.map((v) => <Badge key={v}>{sign(v)} custa {POINT_BUY_COST[v]}</Badge>)}
              </div>
            </>
          ) : (
            <>
              <div className="tf-rolls">
                <Button variant="primary" icon={<Dices />} onClick={roll}>{attrRolls.length ? "Rolar de novo" : "Rolar os dados"}</Button>
                {attrRolls.map((v, i) => <Badge key={i} tone="accent">{sign(v)}</Badge>)}
              </div>
              <p className="k-small">
                Role 4d6 e descarte o menor, seis vezes. Conversão: {ROLL_TO_ATTR.map((r) => `${r.max >= 99 ? `${r.min}+` : r.min === 0 ? `até ${r.max}` : `${r.min}–${r.max}`} = ${sign(r.attr)}`).join(" · ")}. Se a soma ficar abaixo de 6, o menor valor é rerrolado. Distribua os resultados como quiser ({assignedCount}/6 atribuídos).
              </p>
            </>
          )}
        </div>
      </Panel>

      <div className="tf-attrs k-stagger">
        {ATTR_KEYS.map((key, i) => {
          const val = attrBases[key];
          const racial = finalAttrs[key] - val;
          const idx = attrRollAssign[key];
          return (
            <div key={key} className="tf-attr" style={{ "--i": i } as CSSProperties}>
              <Orb label={ATTR_LABEL[key]} value={sign(finalAttrs[key])} mod={racial !== 0 ? `${sign(racial)} raça` : undefined} />
              <div className="tf-attr__ctl">
                {attrMethod === "pontos" ? (
                  <>
                    <IconButton label={`Diminuir ${ATTR_LABEL[key]}`} onClick={() => setAttr(key, -1)} disabled={val <= POINT_BUY_MIN}><Minus /></IconButton>
                    <span className="tf-attr__base"><small>base</small>{sign(val)}</span>
                    <IconButton
                      label={`Aumentar ${ATTR_LABEL[key]}`}
                      onClick={() => setAttr(key, 1)}
                      disabled={val >= POINT_BUY_MAX || pointBuyCost({ ...attrBases, [key]: val + 1 }) > POINT_BUY_TOTAL}
                    ><Plus /></IconButton>
                  </>
                ) : (
                  <Select
                    value={idx ?? ""}
                    onChange={(e) => assign(key, e.target.value === "" ? null : Number(e.target.value))}
                    disabled={attrRolls.length === 0}
                    aria-label={`Valor rolado para ${ATTR_LABEL[key]}`}
                  >
                    <option value="">—</option>
                    {attrRolls.map((v, n) => <option key={n} value={n} disabled={usedIdx.has(n) && idx !== n}>{sign(v)}</option>)}
                  </Select>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {cls && fixedChoices.length > 0 && (
        <Bloco titulo="Perícia fixa com escolha" atual={fixedDone} total={fixedChoices.length}>
          <div className="k-stack">
            {fixedChoices.map((f) => (
              <div key={f} className="tf-chips">
                <span className="k-small">Treine uma:</span>
                {f.split("|").map((opt) => {
                  const on = classFixedChoice[f] === opt;
                  const taken = !on && (originSkillChoices.includes(opt) || classSkillChoices.includes(opt) || intBonusSkillChoices.includes(opt));
                  return (
                    <Chip key={opt} on={on} disabled={taken} onClick={() => onChange({ classFixedChoice: { [f]: opt } })}>
                      {SKILL_BY_ID[opt]?.name ?? opt}
                    </Chip>
                  );
                })}
              </div>
            ))}
          </div>
        </Bloco>
      )}

      {cls && (
        <Bloco
          titulo={`Perícias da classe: escolha ${classPicks}`}
          atual={classSkillChoices.length}
          total={classPicks}
          nota="Bônus no 1º nível = metade do nível (0) + atributo + treino (+2 se treinada)."
        >
          <SkillGrid ids={cls.skillChoices} selected={classSkillChoices} allSelected={allSelected} max={classPicks} finalAttrs={finalAttrs} onToggle={toggleClassSkill} />
        </Bloco>
      )}

      {intPicks > 0 && (
        <Bloco
          titulo={`Perícias extras de Inteligência: escolha ${intPicks}`}
          atual={intBonusSkillChoices.length}
          total={intPicks}
          nota="Uma perícia extra por ponto de Inteligência final, de qualquer lista."
        >
          <SkillGrid ids={Object.keys(SKILL_BY_ID)} selected={intBonusSkillChoices} allSelected={allSelected} max={intPicks} finalAttrs={finalAttrs} onToggle={toggleIntSkill} />
        </Bloco>
      )}

      <Bloco titulo="Já treinadas" nota="Vêm da classe e da origem e não podem ser trocadas aqui.">
        <div className="tf-chips">
          {trainedNames.length === 0 && <span className="k-text">Nenhuma ainda.</span>}
          {trainedNames.map((n, i) => <Badge key={`${n}-${i}`} tone="accent">{n}</Badge>)}
        </div>
      </Bloco>
    </Etapa>
  );
}

function SkillGrid({ ids, selected, allSelected, max, finalAttrs, onToggle }: {
  ids: string[]; selected: string[]; allSelected: Set<string>; max: number; finalAttrs: TormentaAttrs; onToggle: (id: string) => void;
}) {
  return (
    <div className="tf-skills">
      {ids.map((id) => {
        const s = SKILL_BY_ID[id];
        const sel = selected.includes(id);
        const locked = allSelected.has(id) && !sel;
        const bonus = s ? skillBonus(1, finalAttrs[s.attr], true) : 0;
        return (
          <Chip key={id} on={sel} disabled={(!sel && selected.length >= max) || locked} onClick={() => onToggle(id)}>
            <span>{s?.name ?? id}{locked && " (já treinada)"}</span>
            <small>{s ? ATTR_ABBR[s.attr] : ""} {sign(bonus)}</small>
          </Chip>
        );
      })}
    </div>
  );
}
