"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Minus, Plus } from "lucide-react";
import {
  OCCUPATIONS, calcOccupationPoints, getSkillBase, getSkillsForEra,
  type Occupation,
} from "@/lib/cthulhu/data";
import { Badge, IconButton, Input, Meter, Pick, Select } from "@/components/kit";
import { Block, Counter, Facts, StepIntro, Tags } from "@/components/creation/forge-ui";
import { creditTier } from "../../_ficha/model";
import type { WizardData } from "../CthulhuWizard";
import "../forja.css";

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
  // Perícias livres da ocupação. Ao voltar para esta etapa, reconstrói a partir
  // das perícias que já têm pontos de ofício e não são fixas — antes elas
  // sumiam da tela e os pontos continuavam contando escondidos.
  const [freeSlots,  setFreeSlots]  = useState<string[]>(() => {
    const occ = OCCUPATIONS.find((o) => o.id === data.occupationId);
    if (!occ) return [];
    const extra = Object.keys(data.occupationSkills ?? {})
      .filter((k) => k !== "nivel_credito" && !occ.fixedSkills.includes(k));
    return Array.from({ length: occ.freeSkillCount }, (_, i) => extra[i] ?? "");
  });

  const detailRef = useRef<HTMLDivElement>(null);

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
    setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  }

  function setFreeSlot(idx: number, skillId: string) {
    const old = freeSlots[idx];
    if (old && old !== skillId) {
      // Pontos que estavam na perícia livre trocada não ficam órfãos.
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

  const creditMin = selectedOcc?.creditRange[0] ?? 0;
  const creditMax = selectedOcc?.creditRange[1] ?? 0;
  const creditBad = creditPoints < creditMin || creditPoints > creditMax;

  return (
    <div className="dfg-step">
      <StepIntro title="Qual é o ofício dele?" lead="A ocupação decide quantos pontos de perícia você tem, quais perícias entram na conta e a faixa de Nível de Crédito." />
      <Block title="Ocupação" aside={<Badge>{OCCUPATIONS.length} opções</Badge>}>
        <div className="cf-occ k-stagger">
          {OCCUPATIONS.map((occ, i) => (
            <Pick key={occ.id} selected={selectedOccId === occ.id} onClick={() => selectOcc(occ)} style={{ "--i": Math.min(i, 12) } as React.CSSProperties}>
              <span className="cf-occ__name">{occ.name}</span>
              <span className="cf-occ__pts">{formulaLabel(occ.formula)} = {calcOccupationPoints(occ.formula, attrs)} pts</span>
            </Pick>
          ))}
        </div>
      </Block>

      {selectedOcc && (
        <div ref={detailRef} key={selectedOcc.id} className="dfg-step" style={{ scrollMarginTop: 80 }}>
          <Block title={selectedOcc.name} badge="Ocupação escolhida">
            <p className="k-text">{selectedOcc.desc}</p>
            <Facts items={[
              { k: "Pontos de ofício", v: totalOccPoints, accent: true },
              { k: "Conta", v: formulaLabel(selectedOcc.formula) },
              { k: "Faixa de crédito", v: `${creditMin}–${creditMax}` },
            ]} />
            <Tags items={selectedOcc.fixedSkills.map(skillName)} tone="accent" />
          </Block>

          <div className="cf-budget" role="status" aria-label="Pontos restantes">
            <div data-done={remainingOccPoints === 0 || undefined} data-bad={remainingOccPoints < 0 || undefined}>
              <span className="cf-budget__k">Ofício</span>
              <span className="cf-budget__v">{remainingOccPoints} de {totalOccPoints}</span>
            </div>
            <div data-done={remainingIntPoints === 0 || undefined}>
              <span className="cf-budget__k">Interesses</span>
              <span className="cf-budget__v">{remainingIntPoints} de {totalIntPoints}</span>
            </div>
            <div data-done={!creditBad || undefined} data-bad={creditBad || undefined}>
              <span className="cf-budget__k">Crédito</span>
              <span className="cf-budget__v">{creditPoints} ({creditMin}–{creditMax})</span>
            </div>
          </div>

          {freeSlots.length > 0 && (
            <Block
              title="Perícias à sua escolha"
              aside={<Counter n={freeSlots.filter(Boolean).length} of={freeSlots.length} />}
              note={`Esta ocupação deixa ${freeSlots.length} ${freeSlots.length > 1 ? "perícias" : "perícia"} por sua conta. Elas passam a receber pontos de ofício.`}
            >
              <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
                {freeSlots.map((slot, idx) => (
                  <Select key={idx} value={slot} aria-label={`Perícia livre ${idx + 1}`} onChange={(e) => setFreeSlot(idx, e.target.value)}>
                    <option value="">Escolher perícia {idx + 1}…</option>
                    {availableSkills
                      .filter((s) => s.id !== "mythos" && !selectedOcc.fixedSkills.includes(s.id) && !freeSlots.filter((_, i) => i !== idx).includes(s.id))
                      .map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </Select>
                ))}
              </div>
            </Block>
          )}

          <Block title="Nível de Crédito" aside={<Badge tone={creditBad ? "bad" : "good"}>{creditBad ? "fora da faixa" : creditTier(creditPoints)}</Badge>} note="O crédito define o padrão de vida e o dinheiro com que o investigador começa. Os pontos saem do total de ofício.">
            <div className="cf-credit">
              <IconButton label="Diminuir Nível de Crédito em 5" onClick={() => adjustCredit(-5)}><Minus /></IconButton>
              <Input
                numeric type="number" min={0} max={creditMax} value={creditPoints}
                aria-label="Nível de Crédito" aria-invalid={creditBad}
                onChange={(e) => setCreditDirect(e.target.value)}
              />
              <IconButton label="Aumentar Nível de Crédito em 5" onClick={() => adjustCredit(5)}><Plus /></IconButton>
              <span className="k-small">
                {creditPoints < creditMin ? `Mínimo de ${creditMin} pontos.` : creditPoints > creditMax ? `Máximo de ${creditMax} pontos.` : "Dentro da faixa da ocupação."}
              </span>
            </div>
          </Block>

          <Block title="Pontos de ofício" aside={<Badge tone={remainingOccPoints === 0 ? "good" : "accent"}>{remainingOccPoints} sobrando</Badge>}>
            <SkillGrid
              skills={availableSkills.filter((s) => allOccSkills.includes(s.id))}
              points={occPoints}
              skillBase={skillBase}
              skillTotal={skillTotal}
              onAdjust={adjustOcc}
              onInput={onOccInput}
            />
          </Block>

          <Block
            title="Interesses pessoais"
            aside={<Badge tone={remainingIntPoints === 0 ? "good" : "accent"}>{remainingIntPoints} sobrando</Badge>}
            note={`Inteligência × 2 = ${totalIntPoints} pontos, em qualquer perícia, menos Mythos.`}
          >
            <SkillGrid
              skills={availableSkills.filter((s) => s.id !== "mythos" && s.id !== "nivel_credito")}
              points={intPoints}
              skillBase={skillBase}
              skillTotal={skillTotal}
              onAdjust={adjustInt}
              onInput={onIntInput}
            />
          </Block>
        </div>
      )}
    </div>
  );
}

// ─── Auxiliares ───────────────────────────────────────────────────────────────

interface SkillGridProps {
  skills: ReturnType<typeof getSkillsForEra>;
  points: Record<string, number>;
  skillBase:  (id: string) => number;
  skillTotal: (id: string) => number;
  onAdjust: (id: string, delta: number) => void;
  onInput:  (id: string, raw: string) => void;
}

// Módulo-nível de propósito: declarado dentro do passo, remontaria a cada tecla
// e o campo numérico perderia o foco.
function SkillGrid({ skills, points, skillBase, skillTotal, onAdjust, onInput }: SkillGridProps) {
  return (
    <div className="cf-skills">
      {skills.map((skill) => {
        const added = points[skill.id] ?? 0;
        const total = skillTotal(skill.id);
        return (
          <div key={skill.id} className="cf-skill" data-on={added > 0 || undefined}>
            <span className="cf-skill__name">
              {skill.name}
              <small className="cf-skill__base">base {skillBase(skill.id)}%</small>
            </span>
            <span className="cf-skill__ctl">
              <IconButton size="sm" label={`Diminuir ${skill.name}`} onClick={() => onAdjust(skill.id, -5)}><Minus /></IconButton>
              <Input numeric type="number" min={0} value={added} aria-label={`Pontos em ${skill.name}`} onChange={(e) => onInput(skill.id, e.target.value)} />
              <IconButton size="sm" label={`Aumentar ${skill.name}`} onClick={() => onAdjust(skill.id, 5)}><Plus /></IconButton>
              <span className="cf-skill__total">{total}%</span>
            </span>
            <Meter value={Math.min(total, 100)} max={100} />
          </div>
        );
      })}
    </div>
  );
}
