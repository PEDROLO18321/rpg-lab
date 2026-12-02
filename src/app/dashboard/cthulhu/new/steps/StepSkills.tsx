"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  OCCUPATIONS, calcOccupationPoints, getSkillBase, getSkillsForEra,
  type Occupation,
} from "@/lib/cthulhu/data";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import type { WizardData } from "../CthulhuWizard";
import { OCCUPATION_GLYPH } from "./glyphs";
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
  // Perícias livres da ocupação. Ao voltar para este passo, reconstrói a partir
  // das perícias que já têm pontos ocupacionais e não são fixas — antes elas
  // sumiam da tela e os pontos continuavam contando escondidos.
  const [freeSlots,  setFreeSlots]  = useState<string[]>(() => {
    const occ = OCCUPATIONS.find((o) => o.id === data.occupationId);
    if (!occ) return [];
    const extra = Object.keys(data.occupationSkills ?? {})
      .filter((k) => k !== "nivel_credito" && !occ.fixedSkills.includes(k));
    return Array.from({ length: occ.freeSkillCount }, (_, i) => extra[i] ?? "");
  });

  const pageRef = useRef<HTMLElement>(null);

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
    // Reclicar na ocupação já escolhida não pode zerar os pontos distribuídos.
    if (occ.id === selectedOccId) return;
    setSelectedOccId(occ.id);
    setOccPoints({});
    setFreeSlots(Array(occ.freeSkillCount).fill(""));
    setTimeout(() => revealPage(pageRef.current), 60);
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
  const skillName = (id: string) => availableSkills.find((s) => s.id === id)?.name ?? id;

  // Nível de crédito: alocação obrigatória da ocupação. Bloco (e não componente)
  // para o campo numérico não remontar e perder o foco a cada tecla.
  const creditBlock = selectedOcc ? (() => {
    const min = selectedOcc.creditRange[0];
    const max = selectedOcc.creditRange[1];
    const below = creditPoints < min;
    const above = creditPoints > max;
    const bad   = below || above;
    const tier  = creditTierLabel(creditPoints);
    return (
      <CodexSection
        title="Nível de Crédito"
        badge="Obrigatório"
        act
        aside={
          <span className="wz-counter" data-done={!bad || undefined}>
            {creditPoints} · faixa {min} a {max}
          </span>
        }
        note="O Nível de Crédito define o padrão de vida e o dinheiro inicial. Os pontos saem do total ocupacional."
      >
        <div className="ct-credit" data-state={bad ? "bad" : "ok"}>
          <p className="ct-credit__status">
            {below ? `Mínimo de ${min} pts obrigatório` : above ? `Máximo de ${max} pts excedido` : tier !== "—" ? `${tier} — padrão de vida` : "Aloque pontos"}
          </p>
          <div className="ct-stepper">
            <button type="button" className="ct-stepper__btn" onClick={() => adjustCredit(-5)} aria-label="Diminuir Nível de Crédito">−</button>
            <input
              className="ct-num"
              type="number"
              value={creditPoints}
              min={0}
              max={max}
              aria-label="Nível de Crédito"
              data-bad={bad}
              data-active={!bad && creditPoints >= min}
              onChange={(e) => setCreditDirect(e.target.value)}
            />
            <button type="button" className="ct-stepper__btn" onClick={() => adjustCredit(5)} aria-label="Aumentar Nível de Crédito">+</button>
          </div>
        </div>
      </CodexSection>
    );
  })() : null;

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 2 · Ocupação"
        title={<>Ocupação e <em>Perícias</em></>}
        lead="Escolha uma ocupação e distribua os pontos entre as perícias profissionais. Depois aplique os pontos de interesses pessoais."
      />

      <Codex
        label="Ocupações"
        count={OCCUPATIONS.length}
        options={OCCUPATIONS.map((occ) => (
          <CodexOption
            key={occ.id}
            glyph={OCCUPATION_GLYPH[occ.id] ?? "briefcase"}
            name={occ.name}
            meta={`${formulaLabel(occ.formula)} = ${calcOccupationPoints(occ.formula, attrs)} pts`}
            selected={selectedOccId === occ.id}
            onSelect={() => selectOcc(occ)}
          />
        ))}
      >
        {selectedOcc ? (
          <article key={selectedOcc.id} ref={pageRef} className="cx-page" aria-label={selectedOcc.name}>
            <CodexHero
              emblem={<Glyph name={OCCUPATION_GLYPH[selectedOcc.id] ?? "briefcase"} size={76} on />}
              kicker="Ocupação"
              name={selectedOcc.name}
              desc={selectedOcc.desc}
              facts={[
                { k: "Pontos", v: `${formulaLabel(selectedOcc.formula)} = ${totalOccPoints}`, accent: true },
                { k: "Crédito", v: `${selectedOcc.creditRange[0]} a ${selectedOcc.creditRange[1]}` },
                { k: "Perícias fixas", v: String(selectedOcc.fixedSkills.length) },
                { k: "Livres", v: String(selectedOcc.freeSkillCount) },
              ]}
            />
            <div className="cx-body">
              <CodexSection title="Perícias da ocupação" note="Estas perícias recebem os pontos ocupacionais.">
                <div className="wz-chips">
                  {selectedOcc.fixedSkills.map((id) => <span key={id} className="wz-tag wz-tag--accent">{skillName(id)}</span>)}
                </div>
              </CodexSection>

              {freeSlots.length > 0 && (
                <CodexSection
                  title="Escolhas livres"
                  act
                  aside={
                    <span className="wz-counter" data-done={freeSlots.every(Boolean) || undefined}>
                      {freeSlots.filter(Boolean).length}/{freeSlots.length} escolhida{freeSlots.length > 1 ? "s" : ""}
                    </span>
                  }
                  note={`Escolha ${freeSlots.length} perícia${freeSlots.length > 1 ? "s" : ""} livre${freeSlots.length > 1 ? "s" : ""} para receber pontos ocupacionais.`}
                >
                  <div className="ct-free">
                    {freeSlots.map((slot, idx) => (
                      <select
                        key={idx}
                        className="ct-select"
                        value={slot}
                        aria-label={`Perícia livre ${idx + 1}`}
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
                </CodexSection>
              )}

              {creditBlock}

              <CodexSection
                title="Pontos Ocupacionais"
                badge="Obrigatório"
                act
                aside={
                  <span className="wz-counter" data-done={remainingOccPoints === 0 || undefined}>
                    {remainingOccPoints} pts restantes
                  </span>
                }
                note={`${selectedOcc.name} — ${formulaLabel(selectedOcc.formula)} = ${totalOccPoints} pts`}
              >
                <SkillGrid
                  skills={availableSkills.filter((s) => allOccSkills.includes(s.id))}
                  points={occPoints}
                  skillBase={skillBase}
                  skillTotal={skillTotal}
                  onAdjust={adjustOcc}
                  onInput={onOccInput}
                />
              </CodexSection>

              <CodexSection
                title="Interesses Pessoais"
                badge="Obrigatório"
                act
                aside={
                  <span className="wz-counter" data-done={remainingIntPoints === 0 || undefined}>
                    {remainingIntPoints} pts restantes
                  </span>
                }
                note={`INT × 2 = ${attrs.int} × 2 = ${totalIntPoints} pts — distribua em qualquer perícia`}
              >
                <SkillGrid
                  skills={availableSkills.filter((s) => s.id !== "mythos" && s.id !== "nivel_credito")}
                  points={intPoints}
                  skillBase={skillBase}
                  skillTotal={skillTotal}
                  onAdjust={adjustInt}
                  onInput={onIntInput}
                />
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="briefcase" title="Escolha uma ocupação">
            <p>
              A ocupação define como o investigador ganha a vida: quantos pontos ele tem para as perícias
              profissionais, a faixa de Nível de Crédito e quais perícias são do ofício. Escolha uma das{" "}
              {OCCUPATIONS.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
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
            <span className="ct-skill__name">
              {skill.name}
              <small>base {skillBase(skill.id)}%</small>
            </span>
            <button type="button" className="ct-stepper__btn" onClick={() => onAdjust(skill.id, -5)} aria-label={`Diminuir ${skill.name}`}>−</button>
            <input
              className="ct-num"
              type="number"
              value={added}
              min={0}
              aria-label={`Pontos em ${skill.name}`}
              data-active={hasPoints}
              onChange={(e) => onInput(skill.id, e.target.value)}
            />
            <button type="button" className="ct-stepper__btn" onClick={() => onAdjust(skill.id, 5)} aria-label={`Aumentar ${skill.name}`}>+</button>
            <span className="ct-skill__total">{skillTotal(skill.id)}%</span>
          </div>
        );
      })}
    </div>
  );
}
