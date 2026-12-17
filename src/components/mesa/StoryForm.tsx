"use client";

import { useState, type ReactNode } from "react";
import { BookOpen } from "lucide-react";
import { Field, Panel, Textarea } from "@/components/kit";
import { ToolHead } from "./MesaFrame";

export interface StoryField<S> { key: keyof S & string; label: string; placeholder: string; rows: number; wide?: boolean }

interface Ctx<S> { draft: S; set: (p: Partial<S>) => void; commit: (p: Partial<S>) => void }

/** Enredo da mesa: campos longos que gravam ao sair de cada um. `children` (as sessões) vem embaixo. */
export function StoryForm<S extends object>({ api, empty, fields, title, lead, extra, children }: {
  api: { campaign: { story: S | null }; patch: (d: { story: Partial<S> }) => Promise<void> };
  empty: S; fields: StoryField<S>[]; title: string; lead: string;
  extra?: (ctx: Ctx<S>) => ReactNode; children?: ReactNode;
}) {
  const [draft, setDraft] = useState<S>(api.campaign.story ?? empty);
  const set = (p: Partial<S>) => setDraft((d) => ({ ...d, ...p }));
  const commit = (p: Partial<S>) => { api.patch({ story: p }); };
  return (
    <div className="mesa-tool">
      <ToolHead icon={<BookOpen />} title={title} lead={lead} />
      <Panel title="Premissa" eyebrow="Só você vê">
        <div className="mesa-cols">
          {fields.map((f) => (
            <Field key={f.key} label={f.label} htmlFor={`story-${f.key}`} className={f.wide ? "mesa-span" : undefined}>
              <Textarea
                id={`story-${f.key}`} className="mesa-textarea" rows={f.rows} placeholder={f.placeholder}
                value={String(draft[f.key] ?? "")}
                onChange={(e) => set({ [f.key]: e.target.value } as Partial<S>)}
                onBlur={(e) => commit({ [f.key]: e.target.value } as Partial<S>)}
              />
            </Field>
          ))}
          {extra && <div className="mesa-span">{extra({ draft, set, commit })}</div>}
        </div>
      </Panel>
      {children}
    </div>
  );
}
