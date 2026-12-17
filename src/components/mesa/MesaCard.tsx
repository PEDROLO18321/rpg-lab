"use client";

import type { CSSProperties } from "react";
import { ArrowRight, CalendarDays, Trash2 } from "lucide-react";
import { Badge, ButtonLink, IconButton, Monogram, Panel } from "@/components/kit";
import type { CampaignCounts } from "@/lib/campaign/client";
import "./mesa.css";

/** Cartão de uma mesa na lista: brasão, números, próxima sessão e a porta de entrada. */
export function MesaCard({ mesa, href, tag, index, onDelete }: {
  mesa: { name: string; nextSessionAt: string | null; counts: CampaignCounts };
  href: string; tag?: string; index: number; onDelete: () => void;
}) {
  const { npcs, combatants, sessions } = mesa.counts;
  return (
    <Panel tone="glow" className="mesa-card" style={{ "--i": index } as CSSProperties}>
      <div className="mesa-card__top">
        <Monogram name={mesa.name} size={52} />
        <IconButton size="sm" label={`Excluir a mesa ${mesa.name}`} onClick={onDelete}><Trash2 /></IconButton>
      </div>
      <h2 className="k-h2 mesa-card__name">{mesa.name}</h2>
      <div className="k-row">
        {tag && <Badge tone="accent">{tag}</Badge>}
        <Badge>{npcs} {npcs === 1 ? "NPC" : "NPCs"}</Badge>
        <Badge>{combatants} em combate</Badge>
        <Badge>{sessions} {sessions === 1 ? "sessão" : "sessões"}</Badge>
      </div>
      <p className="k-small mesa-card__when">
        <CalendarDays aria-hidden />
        {mesa.nextSessionAt
          ? `Próxima sessão: ${new Date(mesa.nextSessionAt).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`
          : "Sem sessão marcada"}
      </p>
      <ButtonLink href={href} variant="secondary" block iconEnd={<ArrowRight />}>Abrir mesa</ButtonLink>
    </Panel>
  );
}
