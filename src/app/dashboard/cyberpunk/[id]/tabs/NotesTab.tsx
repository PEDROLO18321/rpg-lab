"use client";

import { useState } from "react";
import { Panel, Textarea } from "@/components/kit";
import { vars } from "../parts";
import { BgField } from "./LifepathTab";
import type { TabProps } from "../sheetModel";

export function NotesTab({ sh, patch }: TabProps) {
  const [text, setText] = useState(sh.notes);

  return (
    <div className="k-split" style={vars({ "--k-aside": "340px" })}>
      <Panel title="Diário de campo" eyebrow="Só você vê">
        <Textarea
          aria-label="Diário de campo"
          value={text} rows={16} style={{ minHeight: 320 }}
          placeholder="Contatos, dívidas, pistas, nomes de fixers…"
          onChange={(e) => setText(e.target.value)}
          onBlur={() => { if (text !== sh.notes) patch({ notes: text }); }}
        />
      </Panel>
      <Panel title="Visual e kit" eyebrow="Roupas e observações">
        <BgField sh={sh} patch={patch} field="notes" label="Roupas e observações" rows={6} />
      </Panel>
    </div>
  );
}
