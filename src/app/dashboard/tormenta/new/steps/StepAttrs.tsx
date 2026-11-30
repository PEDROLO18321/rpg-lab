"use client";

import {
  ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, pointBuyCost, POINT_BUY_COST, POINT_BUY_TOTAL, POINT_BUY_MIN, POINT_BUY_MAX,
  ROLL_TO_ATTR, SKILL_BY_ID, rollToAttr, roll4d6DropLowest, rollSetValid, skillBonus,
  type AttrKey, type TormentaAttrs,
} from "@/lib/tormenta/data";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ZERO_ATTRS, type AttrMethod } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { ACCENT, ACCENT_LIGHT, ACCENT_DIM, ACCENT_BORD } from "../CharacterWizard";
import { Intro } from "./Intro";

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
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
      <Intro title="Atributos & Perícias" text={`No Tormenta 20 (Jogo do Ano) o número do atributo já é o bônus que você soma nos testes. Todos começam em 0: distribua ${POINT_BUY_TOTAL} pontos (valores de ${POINT_BUY_MIN} a ${POINT_BUY_MAX}; baixar para ${POINT_BUY_MIN} devolve 1 ponto) ou role os dados. Depois, escolha as perícias da classe e, se tiver Inteligência positiva, uma perícia extra por ponto.`} />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {(["pontos", "rolagem"] as AttrMethod[]).map((m) => (
          <button key={m} onClick={() => setMethod(m)}
            style={{ padding: "8px 16px", background: attrMethod === m ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${attrMethod === m ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-full)", color: attrMethod === m ? ACCENT_LIGHT : "var(--text)", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer" }}>
            {m === "pontos" ? "Compra por pontos" : "Rolagem (4d6)"}
          </button>
        ))}
      </div>

      {attrMethod === "pontos" ? (
        <>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "12px 18px", background: remaining === 0 ? "rgba(125,200,100,0.08)" : ACCENT_DIM, border: `1px solid ${remaining === 0 ? "rgba(125,200,100,0.3)" : ACCENT_BORD}`, borderRadius: "var(--radius-lg)" }}>
            <span style={{ fontSize: "0.84rem", color: "var(--text-muted)" }}>Pontos restantes (de {POINT_BUY_TOTAL})</span>
            <span style={{ fontSize: "1.1rem", fontWeight: 800, color: remaining === 0 ? "#7dc864" : remaining < 0 ? "#f87171" : ACCENT_LIGHT }}>{remaining}</span>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
            <span style={{ fontSize: "0.72rem", color: "var(--text-subtle)" }}>Custo por valor:</span>
            {COST_VALUES.map((v) => (
              <span key={v} style={{ padding: "3px 9px", fontSize: "0.72rem", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius-full)", color: "var(--text-muted)" }}>
                {sign(v)} → {POINT_BUY_COST[v]} pt
              </span>
            ))}
          </div>
        </>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <button onClick={roll}
              style={{ padding: "9px 18px", background: `linear-gradient(135deg, ${ACCENT_LIGHT} 0%, ${ACCENT} 100%)`, border: "none", borderRadius: "var(--radius)", color: "#fff", fontSize: "0.84rem", fontWeight: 700, cursor: "pointer" }}>
              🎲 {attrRolls.length ? "Rolar de novo" : "Rolar atributos"}
            </button>
            {attrRolls.length > 0 && (
              <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Valores: {attrRolls.map(sign).join(", ")}</span>
            )}
          </div>
          <p style={{ fontSize: "0.72rem", color: "var(--text-subtle)" }}>
            Role 4d6 e descarte o menor, seis vezes. Conversão: {ROLL_TO_ATTR.map((r) => `${r.max >= 99 ? `${r.min}+` : r.min === 0 ? `até ${r.max}` : `${r.min}–${r.max}`} = ${sign(r.attr)}`).join(" · ")}. Se a soma ficar abaixo de 6, rerrola o menor. Distribua os valores como quiser.
          </p>
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))", gap: 12 }}>
        {ATTR_KEYS.map((key) => {
          const val = attrBases[key];
          const racial = finalAttrs[key] - val;
          const idx = attrRollAssign[key];
          return (
            <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: "14px 10px 12px", background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", minWidth: 0 }}>
              <div style={{ textAlign: "center" }}>
                <p style={{ fontSize: "0.86rem", fontWeight: 700, color: "var(--text)" }}>{ATTR_LABEL[key]}</p>
                <p style={{ fontSize: "0.66rem", color: "var(--text-subtle)", letterSpacing: "0.08em" }}>{ATTR_ABBR[key]}</p>
              </div>
              {attrMethod === "pontos" ? (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <StepBtn label="−" onClick={() => setAttr(key, -1)} disabled={val <= POINT_BUY_MIN} />
                  <span style={{ minWidth: 36, textAlign: "center", fontSize: "1.3rem", fontWeight: 800, color: "var(--text)", fontFamily: "var(--font-cinzel), serif" }}>{sign(val)}</span>
                  <StepBtn label="+" onClick={() => setAttr(key, 1)} disabled={val >= POINT_BUY_MAX || pointBuyCost({ ...attrBases, [key]: val + 1 }) > POINT_BUY_TOTAL} />
                </div>
              ) : (
                <select value={idx ?? ""} onChange={(e) => assign(key, e.target.value === "" ? null : Number(e.target.value))} disabled={attrRolls.length === 0}
                  aria-label={`Valor rolado para ${ATTR_LABEL[key]}`}
                  style={{ width: "100%", maxWidth: 120, padding: "6px 8px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.86rem" }}>
                  <option value="">—</option>
                  {attrRolls.map((v, i) => (
                    <option key={i} value={i} disabled={usedIdx.has(i) && idx !== i}>{sign(v)}</option>
                  ))}
                </select>
              )}
              <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", textAlign: "center" }}>
                base {sign(val)} · raça {sign(racial)} = <strong style={{ fontSize: "1rem", color: ACCENT_LIGHT }}>{sign(finalAttrs[key])}</strong>
              </p>
            </div>
          );
        })}
      </div>

      {cls && cls.skillsFixed.some((f) => f.includes("|")) && (
        <div>
          <p style={labelStyle}>Perícia fixa com escolha</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {cls.skillsFixed.filter((f) => f.includes("|")).map((f) => {
              const opts = f.split("|");
              const chosen = classFixedChoice[f];
              return (
                <div key={f} style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Escolha:</span>
                  {opts.map((opt) => {
                    const on = chosen === opt;
                    const taken = !on && (originSkillChoices.includes(opt) || classSkillChoices.includes(opt) || intBonusSkillChoices.includes(opt));
                    return (
                      <button key={opt} onClick={() => onChange({ classFixedChoice: { [f]: opt } })} disabled={taken}
                        style={{ padding: "5px 12px", fontSize: "0.78rem", fontWeight: 600, background: on ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${on ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-full)", color: on ? ACCENT_LIGHT : "var(--text)", cursor: taken ? "not-allowed" : "pointer", opacity: taken ? 0.4 : 1 }}>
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
          <p style={labelStyle}>Perícias de classe — escolha {cls.skillChoiceCount} ({classSkillChoices.length}/{cls.skillChoiceCount})</p>
          <SkillChips ids={cls.skillChoices} selected={classSkillChoices} allSelected={allSelected} max={cls.skillChoiceCount} finalAttrs={finalAttrs} onToggle={toggleClassSkill} />
        </div>
      )}

      {intPicks > 0 && (
        <div>
          <p style={labelStyle}>Perícias extras por Inteligência — escolha {intPicks} ({intBonusSkillChoices.length}/{intPicks})</p>
          <SkillChips ids={Object.keys(SKILL_BY_ID)} selected={intBonusSkillChoices} allSelected={allSelected} max={intPicks} finalAttrs={finalAttrs} onToggle={toggleIntSkill} />
        </div>
      )}

      <p style={{ fontSize: "0.76rem", color: "var(--text-subtle)" }}>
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
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
      {ids.map((id) => {
        const s = SKILL_BY_ID[id];
        const sel = selected.includes(id);
        const locked = allSelected.has(id) && !sel;
        const maxed = !sel && selected.length >= max;
        const off = maxed || locked;
        const bonus = s ? skillBonus(1, finalAttrs[s.attr], true) : 0;
        return (
          <button key={id} onClick={() => onToggle(id)} disabled={off}
            style={{ padding: "5px 12px", background: sel ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${sel ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-full)", color: sel ? ACCENT_LIGHT : locked ? "var(--text-subtle)" : "var(--text)", fontSize: "0.78rem", fontWeight: 600, cursor: off ? "not-allowed" : "pointer", opacity: off ? 0.4 : 1 }}>
            {s?.name ?? id} <span style={{ opacity: 0.75 }}>{sign(bonus)}</span>{locked ? " ✓" : ""}
          </button>
        );
      })}
    </div>
  );
}

const labelStyle: React.CSSProperties = { fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 };

function StepBtn({ label, onClick, disabled }: { label: string; onClick: () => void; disabled: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label === "+" ? "Aumentar" : "Diminuir"}
      style={{ width: 30, height: 30, borderRadius: "50%", background: disabled ? "var(--surface-2)" : ACCENT_DIM, border: `1px solid ${disabled ? "var(--border)" : ACCENT_BORD}`, color: disabled ? "var(--text-subtle)" : ACCENT_LIGHT, fontSize: "1.05rem", fontWeight: 700, cursor: disabled ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {label}
    </button>
  );
}
