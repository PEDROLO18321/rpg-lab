"use client";

import { ROLES, type RoleKey } from "@/lib/cyberpunk/data";
import { Field } from "@/components/ui/Field";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { labelStyle } from "../../ui";
import { ROLL_RESET, type WizardData } from "../wizardModel";
import "./cyberpunk-steps.css";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepRole({ data, onChange }: Props) {
  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 1"
        title={<>Nome e <em>papel</em></>}
        lead="O papel define o que seu edgerunner faz melhor e dá uma habilidade exclusiva. Todo personagem inicial começa com Grau 4 nela."
      />

      <div className="wz-card" style={{ maxWidth: 460 }}>
        <Field label="Nome do edgerunner" style={labelStyle}>
          <input
            className="ui-input"
            value={data.name} maxLength={60} placeholder="Ex.: Ravi Okafor"
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </Field>
      </div>

      <div className="wz-grid" style={{ "--wz-min": "240px" } as React.CSSProperties}>
        {ROLES.map((r) => {
          const selected = data.role === r.key;
          return (
            <button
              key={r.key} type="button" className="wz-choice" aria-pressed={selected}
              onClick={() => onChange({ role: r.key as RoleKey, skills: data.method === "complete" ? data.skills : {}, choices: {}, kitSel: {}, ...ROLL_RESET, stats: data.method === "complete" ? data.stats : null })}
            >
              <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
              <span className="wz-choice__title">{r.name}</span>
              <span className="cps-role-ability">{r.abilityName}</span>
              <span className="wz-choice__desc">{r.abilityShort}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
