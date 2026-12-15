"use client";

import { useId, useState } from "react";
import { Check, NotebookPen, Save } from "lucide-react";
import { Badge, Button, Panel, Textarea } from "@/components/kit";
import type { CyberpunkApi } from "@/lib/cyberpunk/useCyberpunkCampaign";
import { ToolHead } from "./mesa-parts";

export function SessionNotes({ api }: { api: CyberpunkApi }) {
  const fieldId = useId();
  const [value, setValue] = useState(api.campaign.notes ?? "");
  const [saved, setSaved] = useState(true);
  const [failed, setFailed] = useState(false);

  function commit(v: string) {
    api.patch({ notes: v }).then(() => { setSaved(true); setFailed(false); }).catch(() => { setSaved(false); setFailed(true); });
  }

  return (
    <div className="cpm-tool">
      <ToolHead
        icon={<NotebookPen />}
        title="Notas da mesa"
        lead="Um bloco livre para segredos, ganchos e o que os jogadores prometeram. Salva sozinho quando você sai do campo."
        actions={
          failed ? <Badge tone="bad">Não salvou</Badge>
          : saved ? <Badge tone="good" icon={<Check />}>Salvo</Badge>
          : <Badge tone="gold">Editando…</Badge>
        }
      />
      <Panel pad="tight">
        <Textarea
          id={fieldId}
          aria-label="Notas da mesa"
          className="cpm-notes"
          value={value}
          onChange={(e) => { setValue(e.target.value); setSaved(false); }}
          onBlur={(e) => commit(e.target.value)}
          placeholder={"Anote aqui o que não pode se perder.\n\n• Segredos que os jogadores já descobriram\n• NPCs que vão voltar\n• O que foi entregue ou perdido\n• Ganchos para a próxima sessão"}
        />
        <div className="k-row k-row--between" style={{ marginTop: "var(--sp-3)" }}>
          <span className="k-small">{value.length} caracteres</span>
          <Button size="sm" icon={<Save />} disabled={saved} onClick={() => commit(value)}>Salvar agora</Button>
        </div>
      </Panel>
    </div>
  );
}
