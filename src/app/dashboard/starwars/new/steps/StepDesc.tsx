"use client";

import { Field, Textarea } from "@/components/kit";
import { Block, StepIntro } from "@/components/creation/forge-ui";
import { STORY_FIELDS } from "../../_ficha/model";
import type { StepProps } from "../wizardModel";

const HINT: Record<string, string> = {
  organization: "Facção, ordem, tripulação…",
  connections: "Aliados, mentores, rivais, família, dívidas…",
};

export function StepDesc({ data, onChange }: StepProps) {
  return (
    <div className="dfg-step">
      <StepIntro title="Conte quem você é" lead="Tudo aqui é opcional, mas dá ao mestre um gancho para a sua história. Dá para completar depois, na ficha." />
      <Block title="História">
        {STORY_FIELDS.map(([k, label]) => (
          <Field key={k} label={label} htmlFor={`sw-desc-${k}`}>
            <Textarea id={`sw-desc-${k}`} rows={3} placeholder={HINT[k]} value={data.desc[k] ?? ""} onChange={(e) => onChange({ desc: { ...data.desc, [k]: e.target.value } })} />
          </Field>
        ))}
      </Block>
    </div>
  );
}
