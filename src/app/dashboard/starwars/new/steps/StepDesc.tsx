"use client";

import { useId } from "react";
import type { DescData, WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection } from "@/components/creation/Codex";
import "./starwars-steps.css";

interface Props { desc: Partial<DescData>; onChange: (p: Partial<WizardData>) => void }

function Field({ label, value, onChange, area, placeholder }: { label: string; value: string; onChange: (v: string) => void; area?: boolean; placeholder?: string }) {
  const id = useId();
  return (
    <div className="sw-field">
      <label htmlFor={id} className="sw-field__label">{label}</label>
      {area ? (
        <textarea id={id} className="ui-input sw-textarea" value={value} onChange={(e) => onChange(e.target.value)} rows={4} placeholder={placeholder} />
      ) : (
        <input id={id} className="ui-input" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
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
      <StepHeading
        kicker="Passo 7 · Descrição"
        title={<>Dê vida ao <em>Personagem</em></>}
        lead="Organização, aparência, personalidade, história e objetivo do personagem — opcional, mas ajuda o mestre e o grupo."
      />

      <section className="wz-card">
        <CodexSection title="Quem é">
          <Field label="Organização (facção, ordem, tripulação)" value={desc.organization ?? ""} onChange={(v) => set("organization", v)} />
          <div className="sw-grid2">
            <Field label="Aparência" value={desc.appearance ?? ""} onChange={(v) => set("appearance", v)} area />
            <Field label="Personalidade" value={desc.personality ?? ""} onChange={(v) => set("personality", v)} area />
          </div>
        </CodexSection>
      </section>

      <section className="wz-card">
        <CodexSection title="História do personagem">
          <Field label="História" value={desc.history ?? ""} onChange={(v) => set("history", v)} area />
          <Field label="Objetivo" value={desc.objective ?? ""} onChange={(v) => set("objective", v)} area />
        </CodexSection>
      </section>
    </div>
  );
}
