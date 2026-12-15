"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { Minus, Plus } from "lucide-react";
import {
  OCCUPATIONS, calcOccupationPoints, getSkillBase, getSkillsForEra,
  type Occupation,
} from "@/lib/cthulhu/data";
import { Badge, IconButton, Input, Meter, Note, Panel, Pick, Select, Stat } from "@/components/kit";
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
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <Panel eyebrow="Etapa 2" title="Qual é o ofício dele?">
        <p className="k-text" style={{ marginBottom: "var(--sp-4)" }}>
          A ocupação decide quantos pontos você tem para as perícias do ofício, a faixa de Nível de Crédito e quais perícias entram na conta.
          Escolha uma das {OCCUPATIONS.length}.
        </p>
        <div className="cf-occ k-stagger">
          {OCCUPATIONS.map((occ, i) => (
            <Pick key={occ.id} selected={selectedOccId === occ.id} onClick={() => selectOcc(occ)} style={{ "--i": Math.min(i, 12) } as React.CSSProperties}>
              <span className="cf-occ__name">{occ.name}</span>
              <span className="cf-occ__pts">{formulaLabel(occ.formula)} = {calcOccupationPoints(occ.formula, attrs)} pts</span>
            </Pick>
          ))}
        </div>
      </Panel>

      {selectedOcc ? (
        <div ref={detailRef} key={selectedOcc.id} className="k-stack" style={{ "--k-gap": "var(--sp-6)", scrollMarginTop: 80 } as React.CSSProperties}>
          <Panel tone="glow" eyebrow="Ocupação escolhida" title={selectedOcc.name}>
            <p className="k-text" style={{ marginBottom: "var(--sp-4)" }}>{selectedOcc.desc}</p>
            <div className="k-grid" style={{ "--k-min": "130px" } as React.CSSProperties}>
              <Stat accent label="Pontos de ofício" value={totalOccPoints} sub={formulaLabel(selectedOcc.formula)} />
              <Stat label="Faixa de crédito" value={`${creditMin}–${creditMax}`} />
              <Stat label="Perícias fixas" value={selectedOcc.fixedSkills.length} />
              <Stat label="Escolhas livres" value={selectedOcc.freeSkillCount} />
            </div>
            <div className="k-row" style={{ marginTop: "var(--sp-4)" }}>
              {selectedOcc.fixedSkills.map((id) => <Badge key={id} tone="accent">{skillName(id)}</Badge>)}
            </div>
          </Panel>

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
            <Panel
              title="Perícias à sua escolha"
              actions={<Badge tone={freeSlots.every(Boolean) ? "good" : "neutral"}>{freeSlots.filter(Boolean).length}/{freeSlots.length}</Badge>}
            >
              <p className="k-text" style={{ marginBottom: "var(--sp-3)" }}>
                Esta ocupação deixa {freeSlots.length} {freeSlots.length > 1 ? "perícias" : "perícia"} por sua conta. Elas passam a receber pontos de ofício.
              </p>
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
            </Panel>
          )}

          <Panel title="Nível de Crédito" actions={<Badge tone={creditBad ? "bad" : "good"}>{creditBad ? "fora da faixa" : creditTierLabel(creditPoints)}</Badge>}>
            <p className="k-text" style={{ marginBottom: "var(--sp-3)" }}>
              O crédito define o padrão de vida e o dinheiro com que o investigador começa. Os pontos saem do total de ofício.
            </p>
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
          </Panel>

          <Panel title="Pontos de ofício" actions={<Badge tone={remainingOccPoints === 0 ? "good" : "accent"}>{remainingOccPoints} sobrando</Badge>}>
            <SkillGrid
              skills={availableSkills.filter((s) => allOccSkills.includes(s.id))}
              points={occPoints}
              skillBase={skillBase}
              skillTotal={skillTotal}
              onAdjust={adjustOcc}
              onInput={onOccInput}
            />
          </Panel>

          <Panel
            title="Interesses pessoais"
            actions={<Badge tone={remainingIntPoints === 0 ? "good" : "accent"}>{remainingIntPoints} sobrando</Badge>}
          >
            <p className="k-text" style={{ marginBottom: "var(--sp-3)" }}>
              INT × 2 = {attrs.int} × 2 = {totalIntPoints} pontos, em qualquer perícia, menos Mythos.
            </p>
            <SkillGrid
              skills={availableSkills.filter((s) => s.id !== "mythos" && s.id !== "nivel_credito")}
              points={intPoints}
              skillBase={skillBase}
              skillTotal={skillTotal}
              onAdjust={adjustInt}
              onInput={onIntInput}
            />
          </Panel>
        </div>
      ) : (
        <Note>Nenhuma ocupação escolhida ainda. Toque numa das cartas acima para liberar a distribuição de pontos.</Note>
      )}
    </div>
  );
}

// ─── Auxiliares ───────────────────────────────────────────────────────────────

function creditTierLabel(cr: number): string {
  if (cr <= 0) return "Sem crédito";
  if (cr < 10)  return "Pobre";
  if (cr < 50)  return "Médio";
  if (cr < 90)  return "Abastado";
  if (cr < 100) return "Rico";
  return "Ricaço";
}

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
