"use client";

import { useId } from "react";
import type { DescData, WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";

interface Props { desc: Partial<DescData>; onChange: (p: Partial<WizardData>) => void }

function Field({ label, value, onChange, area }: { label: string; value: string; onChange: (v: string) => void; area?: boolean }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="wz-label">{label}</label>
      {area ? (
        <textarea id={id} className="ui-input" value={value} onChange={(e) => onChange(e.target.value)} rows={4} style={{ padding: "12px 16px", minHeight: 96, resize: "vertical" }} />
      ) : (
        <input id={id} className="ui-input" value={value} onChange={(e) => onChange(e.target.value)} />
      )}
    </div>
  );
}

export function StepDesc({ desc, onChange }: Props) {
  function set(k: keyof DescData, v: string) {
    onChange({ desc: { ...desc, [k]: v } });
  }

  return (
    <div className="wz-stack">
      <StepHeading kicker="Etapa 7 de 8" title="Descrição" lead="Organização, aparência, personalidade, história e objetivo do personagem — opcional, mas ajuda o mestre e o grupo." />
      <div className="wz-card" style={{ gap: 20 }}>
        <Field label="Organização (facção, ordem, tripulação)" value={desc.organization ?? ""} onChange={(v) => set("organization", v)} />
        <Field label="Aparência" value={desc.appearance ?? ""} onChange={(v) => set("appearance", v)} area />
        <Field label="Personalidade" value={desc.personality ?? ""} onChange={(v) => set("personality", v)} area />
        <Field label="História" value={desc.history ?? ""} onChange={(v) => set("history", v)} area />
        <Field label="Objetivo" value={desc.objective ?? ""} onChange={(v) => set("objective", v)} area />
      </div>
    </div>
  );
}
