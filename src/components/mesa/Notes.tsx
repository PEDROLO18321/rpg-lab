"use client";

import { useState } from "react";
import { Check, CircleDashed, FileText } from "lucide-react";
import { Textarea } from "@/components/kit";
import { ToolHead } from "./MesaFrame";

/** Caderno do mestre. Grava ao sair do campo; o selo mostra se já foi. */
export function Notes({ api, lead, placeholder }: {
  api: { campaign: { notes: string | null }; patch: (d: { notes: string }) => Promise<void> };
  lead: string; placeholder: string;
}) {
  const [value, setValue] = useState(api.campaign.notes ?? "");
  const [saved, setSaved] = useState(true);
  const commit = (v: string) => api.patch({ notes: v }).then(() => setSaved(true)).catch(() => setSaved(false));

  return (
    <div className="mesa-tool">
      <ToolHead
        icon={<FileText />}
        title="Notas"
        lead={lead}
        actions={
          <span className="mesa-saved" data-saved={saved} role="status">
            {saved ? <Check aria-hidden /> : <CircleDashed aria-hidden />}
            {saved ? "Tudo salvo" : "Salva ao sair do campo"}
          </span>
        }
      />
      <Textarea
        aria-label="Notas do mestre" className="mesa-textarea-lg" rows={16} value={value} placeholder={placeholder}
        onChange={(e) => { setValue(e.target.value); setSaved(false); }}
        onBlur={(e) => commit(e.target.value)}
      />
      <p className="k-small" style={{ textAlign: "right" }}>{value.length} caracteres</p>
    </div>
  );
}
