"use client";

import { useState, useMemo, useEffect } from "react";
import {
  OCCUPATIONS, calcOccupationPoints, getSkillBase, getSkillsForEra,
  type Occupation,
} from "@/lib/cthulhu/data";
import { StepHeading } from "@/components/creation/WizardShell";
import type { WizardData } from "../CthulhuWizard";
import "./cthulhu-steps.css";

interface Props {
  data: Partial<WizardData>;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepSkills({ data, onChange }: Props) {
  const attrs = data.attrs!;
  const era   = data.era ?? "1920s";

  const [selectedOccId, setSelectedOccId] = useState(data.occupationId ?? "");
  const [occPoints,  setOccPoints]  = useState<Record<string, number>>(data.occupationSkills ?? {});
  const [intPoints,  setIntPoints]  = useState<Record<string, number>>(data.interestSkills   ?? {});
  const [freeSlots,  setFreeSlots]  = useState<string[]>([]); // free occupation skill choices

  const availableSkills = useMemo(() => getSkillsForEra(era), [era]);

  const selectedOcc = OCCUPATIONS.find((o) => o.id === selectedOccId) ?? null;

  const totalOccPoints    = selectedOcc ? calcOccupationPoints(selectedOcc.formula, attrs) : 0;
  const usedOccPoints     = Object.values(occPoints).reduce((a, b) => a + b, 0);
  const remainingOccPoints = totalOccPoints - usedOccPoints;

  const totalIntPoints     = attrs.int * 2;
  const usedIntPoints      = Object.values(intPoints).reduce((a, b) => a + b, 0);
  const remainingIntPoints = totalIntPoints - usedIntPoints;

  function skillBase(id: string) {
    const s = availableSkills.find((sk) => sk.id === id);
    if (!s) return 0;
    return getSkillBase(s, attrs.edu, attrs.des);
  }

  function skillTotal(id: string) {
    return skillBase(id) + (occPoints[id] ?? 0) + (intPoints[id] ?? 0);
  }

  function adjustOcc(id: string, delta: number) {
    const current  = occPoints[id] ?? 0;
    const newVal   = Math.max(0, current + delta);
    const wouldUse = usedOccPoints - current + newVal;
    if (wouldUse > totalOccPoints) return;
    setOccPoints((p) => ({ ...p, [id]: newVal }));
  }

  function adjustInt(id: string, delta: number) {
    if (id === "mythos") return;
    const current = intPoints[id] ?? 0;
    const newVal  = Math.max(0, current + delta);
    const wouldUse = usedIntPoints - current + newVal;
    if (wouldUse > totalIntPoints) return;
    setIntPoints((p) => ({ ...p, [id]: newVal }));
  }

  function onOccInput(id: string, raw: string) {
    const newVal = Math.max(0, parseInt(raw) || 0);
    const wouldUse = usedOccPoints - (occPoints[id] ?? 0) + newVal;
    if (wouldUse > totalOccPoints) return;
    setOccPoints((p) => ({ ...p, [id]: newVal }));
  }

  function onIntInput(id: string, raw: string) {
    if (id === "mythos") return;
    const newVal = Math.max(0, parseInt(raw) || 0);
    const wouldUse = usedIntPoints - (intPoints[id] ?? 0) + newVal;
    if (wouldUse > totalIntPoints) return;
    setIntPoints((p) => ({ ...p, [id]: newVal }));
  }

  const creditPoints = occPoints["nivel_credito"] ?? 0;

  function adjustCredit(delta: number) {
    if (!selectedOcc) return;
    const current = occPoints["nivel_credito"] ?? 0;
    const newVal  = Math.max(0, Math.min(selectedOcc.creditRange[1], current + delta));
    const wouldUse = usedOccPoints - current + newVal;
    if (wouldUse > totalOccPoints) return;
    setOccPoints((p) => ({ ...p, nivel_credito: newVal }));
  }

  function setCreditDirect(raw: string) {
    if (!selectedOcc) return;
    const newVal   = Math.max(0, Math.min(selectedOcc.creditRange[1], parseInt(raw) || 0));
    const current  = occPoints["nivel_credito"] ?? 0;
    const wouldUse = usedOccPoints - current + newVal;
    if (wouldUse > totalOccPoints) return;
    setOccPoints((p) => ({ ...p, nivel_credito: newVal }));
  }

  function selectOcc(occ: Occupation) {
    setSelectedOccId(occ.id);
    setOccPoints({});
    setFreeSlots(Array(occ.freeSkillCount).fill(""));
  }

  function setFreeSlot(idx: number, skillId: string) {
    const old = freeSlots[idx];
    if (old && old !== skillId) {
      // Remove points from old free slot if any
      setOccPoints((p) => { const n = { ...p }; delete n[old]; return n; });
    }
    setFreeSlots((prev) => {
      const next = [...prev];
      next[idx] = skillId;
      return next;
    });
  }

  const allOccSkills = useMemo(() => {
    if (!selectedOcc) return [];
    return [
      ...selectedOcc.fixedSkills,
      ...freeSlots.filter(Boolean),
    ];
  }, [selectedOcc, freeSlots]);

  useEffect(() => {
    onChange({ occupationId: selectedOccId, occupationSkills: occPoints, interestSkills: intPoints });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedOccId, occPoints, intPoints]);

  const formulaLabel = (f: string) => f.replace("×", " × ").replace("+", " + ");

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Etapa 2"
        title={<>Ocupação e <em>Perícias</em></>}
        lead="Escolha uma ocupação e distribua os pontos entre as perícias profissionais. Depois aplique os pontos de interesses pessoais."
      />

      <div>
        <p className="wz-label">Escolher Ocupação</p>
        <div className="wz-grid" style={{ "--wz-min": "200px" } as React.CSSProperties}>
          {OCCUPATIONS.map((occ) => {
            const pts = calcOccupationPoints(occ.formula, attrs);
            const sel = selectedOccId === occ.id;
            return (
              <button
                key={occ.id}
                type="button"
                className="wz-choice"
                aria-pressed={sel}
                onClick={() => selectOcc(occ)}
              >
                <span className="wz-choice__title">{occ.name}</span>
                <span className="wz-choice__desc">{occ.desc}</span>
                <span className="wz-choice__meta">
                  {formulaLabel(occ.formula)} = <b>{pts} pts</b>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {selectedOcc && (
        <>
          {freeSlots.length > 0 && (
            <div>
              <p className="wz-label">
                Escolhas Livres ({freeSlots.length} perícia{freeSlots.length > 1 ? "s" : ""})
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {freeSlots.map((slot, idx) => (
                  <select
                    key={idx}
                    className="ct-select"
                    value={slot}
                    onChange={(e) => setFreeSlot(idx, e.target.value)}
                  >
                    <option value="">— Escolher perícia livre {idx + 1} —</option>
                    {availableSkills
                      .filter((s) => s.id !== "mythos" && !selectedOcc.fixedSkills.includes(s.id) && !freeSlots.filter((_, i) => i !== idx).includes(s.id))
                      .map((s) => <option key={s.id} value={s.id}>{s.name}</option>)
                    }
                  </select>
                ))}
              </div>
            </div>
          )}

          {/* Nível de crédito: alocação obrigatória da ocupação */}
          {(() => {
            const min = selectedOcc.creditRange[0];
            const max = selectedOcc.creditRange[1];
            const below = creditPoints < min;
            const above = creditPoints > max;
            const bad   = below || above;
            const tier  = creditTierLabel(creditPoints);
            return (
              <div className="ct-paper ct-credit" data-state={bad ? "bad" : creditPoints >= min ? "ok" : "idle"}>
                <div>
                  <div className="ct-field__name">
                    Nível de Crédito{" "}
                    <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0, color: "var(--text-subtle)" }}>
                      (obrigatório: {min}–{max})
                    </span>
                  </div>
                  <div className="ct-credit__status">
                    {below ? `mínimo ${min} pts obrigatório` : above ? `máximo ${max} pts excedido` : tier !== "—" ? `${tier} — padrão de vida` : "aloque pontos abaixo"}
                  </div>
                </div>
                <div className="ct-stepper">
                  <button type="button" className="ct-stepper__btn" onClick={() => adjustCredit(-5)}>−</button>
                  <input
                    className="ct-num"
                    type="number"
                    value={creditPoints}
                    min={0}
                    max={max}
                    data-bad={bad}
                    data-active={!bad && creditPoints >= min}
                    onChange={(e) => setCreditDirect(e.target.value)}
                  />
                  <button type="button" className="ct-stepper__btn" onClick={() => adjustCredit(5)}>+</button>
                </div>
              </div>
            );
          })()}

          <SectionWithBadge
            label="Pontos Ocupacionais"
            sub={`${selectedOcc.name} — ${formulaLabel(selectedOcc.formula)} = ${totalOccPoints} pts`}
            remaining={remainingOccPoints}
          >
            <SkillGrid
              skills={availableSkills.filter((s) => allOccSkills.includes(s.id))}
              points={occPoints}
              skillBase={skillBase}
              skillTotal={skillTotal}
              onAdjust={adjustOcc}
              onInput={onOccInput}
            />
          </SectionWithBadge>

          <SectionWithBadge
            label="Interesses Pessoais"
            sub={`INT × 2 = ${attrs.int} × 2 = ${totalIntPoints} pts — distribua em qualquer perícia`}
            remaining={remainingIntPoints}
          >
            <SkillGrid
              skills={availableSkills.filter((s) => s.id !== "mythos" && s.id !== "nivel_credito")}
              points={intPoints}
              skillBase={skillBase}
              skillTotal={skillTotal}
              onAdjust={adjustInt}
              onInput={onIntInput}
            />
          </SectionWithBadge>
        </>
      )}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function creditTierLabel(cr: number): string {
  if (cr <= 0) return "—";
  if (cr < 10)  return "Pobre";
  if (cr < 50)  return "Médio";
  if (cr < 90)  return "Abastado";
  if (cr < 100) return "Rico";
  return "Ricaço";
}

// ─── SectionWithBadge ─────────────────────────────────────────────────────────

function SectionWithBadge({
  label, sub, remaining, children,
}: {
  label: string; sub: string; remaining: number;
  children: React.ReactNode;
}) {
  const state = remaining < 0 ? "over" : remaining === 0 ? "done" : "idle";
  return (
    <div>
      <div className="ct-section-head">
        <div>
          <div className="ct-field__name">{label}</div>
          <div className="ct-section-sub">{sub}</div>
        </div>
        <div className="ct-remaining" data-state={state}>
          {remaining} pts restantes
        </div>
      </div>
      {children}
    </div>
  );
}

// ─── SkillGrid ────────────────────────────────────────────────────────────────

interface SkillGridProps {
  skills: ReturnType<typeof getSkillsForEra>;
  points: Record<string, number>;
  skillBase:  (id: string) => number;
  skillTotal: (id: string) => number;
  onAdjust: (id: string, delta: number) => void;
  onInput:  (id: string, raw: string) => void;
}

function SkillGrid({ skills, points, skillBase, skillTotal, onAdjust, onInput }: SkillGridProps) {
  return (
    <div className="ct-skill-grid">
      {skills.map((skill) => {
        const added = points[skill.id] ?? 0;
        const hasPoints = added > 0;

        return (
          <div key={skill.id} className="ct-skill" data-on={hasPoints}>
            <span className="ct-skill__name">{skill.name}</span>
            <span className="ct-skill__base">{skillBase(skill.id)}</span>
            <span className="ct-skill__base" style={{ minWidth: 0 }}>+</span>
            <button type="button" className="ct-stepper__btn" onClick={() => onAdjust(skill.id, -5)}>−</button>
            <input
              className="ct-num"
              type="number"
              value={added}
              min={0}
              data-active={hasPoints}
              onChange={(e) => onInput(skill.id, e.target.value)}
            />
            <button type="button" className="ct-stepper__btn" onClick={() => onAdjust(skill.id, 5)}>+</button>
            <span className="ct-skill__total">{skillTotal(skill.id)}%</span>
          </div>
        );
      })}
    </div>
  );
}
