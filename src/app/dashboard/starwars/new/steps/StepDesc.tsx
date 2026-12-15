"use client";

import { Field, Input, Panel, Textarea } from "@/components/kit";
import type { DescData, WizardData } from "../CharacterWizard";
import { StepTop } from "./StepTop";

interface Props { desc: Partial<DescData>; onChange: (p: Partial<WizardData>) => void }

export function StepDesc({ desc, onChange }: Props) {
  function set(k: keyof DescData, v: string) {
    onChange({ desc: { ...desc, [k]: v } });
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <StepTop
        step="Etapa 7 de 8"
        title="Conte quem você é"
        lead="Tudo aqui é opcional, mas dá ao mestre e ao grupo um gancho para a sua história. Dá para voltar e completar depois, na ficha."
      />

      <Panel title="Primeira impressão">
        <div className="k-stack">
          <Field label="Organização" hint="Facção, ordem, tripulação…" htmlFor="sw-desc-org">
            <Input id="sw-desc-org" value={desc.organization ?? ""} onChange={(e) => set("organization", e.target.value)} />
          </Field>
          <div className="k-grid" style={{ "--k-min": "260px" } as React.CSSProperties}>
            <Field label="Aparência" htmlFor="sw-desc-app">
              <Textarea id="sw-desc-app" rows={4} value={desc.appearance ?? ""} onChange={(e) => set("appearance", e.target.value)} />
            </Field>
            <Field label="Personalidade" htmlFor="sw-desc-per">
              <Textarea id="sw-desc-per" rows={4} value={desc.personality ?? ""} onChange={(e) => set("personality", e.target.value)} />
            </Field>
          </div>
        </div>
      </Panel>

      <Panel title="Passado e rumo">
        <div className="k-grid" style={{ "--k-min": "260px" } as React.CSSProperties}>
          <Field label="História" htmlFor="sw-desc-his">
            <Textarea id="sw-desc-his" rows={5} value={desc.history ?? ""} onChange={(e) => set("history", e.target.value)} />
          </Field>
          <Field label="Objetivo" htmlFor="sw-desc-obj">
            <Textarea id="sw-desc-obj" rows={5} value={desc.objective ?? ""} onChange={(e) => set("objective", e.target.value)} />
          </Field>
        </div>
      </Panel>
    </div>
  );
}
