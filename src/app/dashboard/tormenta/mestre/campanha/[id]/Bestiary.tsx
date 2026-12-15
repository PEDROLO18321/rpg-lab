"use client";

import { Bug } from "lucide-react";
import { Note } from "@/components/kit";
import { NpcList } from "@/components/npc/NpcTab";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { ToolHead } from "../../mesa-ui";
import { TORMENTA_NPC } from "./NpcCreator";
import { OfficialBestiary } from "./OfficialBestiary";

export function Bestiary({ api }: { api: TormentaApi }) {
  return (
    <div className="mz-tool">
      <ToolHead icon={<Bug />} title="Bestiário" lead="Criaturas de Arton para consultar e levar ao combate. NPCs sociais ficam na aba NPCs." />
      <OfficialBestiary api={api} />
      <Note>As criaturas criadas por você aparecem aqui embaixo e também na aba NPCs: é a mesma lista.</Note>
      <NpcList api={api} config={TORMENTA_NPC} />
    </div>
  );
}
