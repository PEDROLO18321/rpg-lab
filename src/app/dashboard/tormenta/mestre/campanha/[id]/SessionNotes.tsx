"use client";

import { useId, useState } from "react";
import { NotebookPen } from "lucide-react";
import { Badge, Textarea } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { ToolHead } from "../../mesa-ui";

export function SessionNotes({ api }: { api: TormentaApi }) {
  const [value, setValue] = useState(api.campaign.notes ?? "");
  const [saved, setSaved] = useState(true);
  const areaId = useId();

  function commit(v: string) { api.patch({ notes: v }).then(() => setSaved(true)).catch(() => setSaved(false)); }

  return (
    <div className="mz-tool">
      <ToolHead
        icon={<NotebookPen />}
        title="Caderno do mestre"
        lead="Rascunho livre para a mesa: anote durante o jogo, o texto é gravado ao sair do campo."
        actions={<Badge tone={saved ? "good" : "gold"}>{saved ? "Gravado" : "Alterações pendentes"}</Badge>}
      />
      <label className="mz-sr" htmlFor={areaId}>Anotações da mesa</label>
      <Textarea
        id={areaId}
        className="mz-notes"
        value={value}
        onChange={(e) => { setValue(e.target.value); setSaved(false); }}
        onBlur={(e) => commit(e.target.value)}
        placeholder={"Segredos descobertos\nNPCs que apareceram\nItens entregues ou perdidos\nGanchos para a próxima sessão"}
      />
      <p className="k-small mz-end">{value.length} caracteres</p>
    </div>
  );
}
