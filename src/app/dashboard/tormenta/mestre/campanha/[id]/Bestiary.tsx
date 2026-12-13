"use client";

import { NpcList } from "@/components/npc/NpcTab";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { TORMENTA_NPC } from "./NpcCreator";
import { OfficialBestiary } from "./OfficialBestiary";

export function Bestiary({ api }: { api: TormentaApi }) {
  return (
    <div>
      <div style={{ padding: "14px 18px", background: "color-mix(in srgb, var(--accent) 8%, transparent)", border: "1px solid var(--border-accent)", borderRadius: "var(--radius-lg)", marginBottom: 20 }}>
        <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", lineHeight: 1.6 }}>
          Use esta aba para criaturas e monstros de Arton. NPCs sociais (aldeões, nobres, mercadores) ficam na aba <strong style={{ color: "var(--accent-light)" }}>NPCs</strong> — ambas compartilham a mesma lista, então tudo aparece nas duas abas.
        </p>
      </div>

      <div style={{ marginBottom: 28 }}><OfficialBestiary api={api} /></div>

      <NpcList api={api} config={TORMENTA_NPC} />
    </div>
  );
}
