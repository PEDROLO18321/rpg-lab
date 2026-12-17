"use client";

import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaList } from "@/components/mesa/MesaList";
import { OrdemMasterDiceRoller } from "./OrdemMasterDiceRoller";
import {
  listCampaigns, lastCampaigns, createCampaign, deleteCampaign, TIER_LABEL,
  type CampaignSummary, type Tier,
} from "@/lib/ordem/ordemCampaignClient";

const TIERS: { value: Tier; label: string }[] = [
  { value: "1", label: "1º Círculo (NEX 5-35%)" },
  { value: "2", label: "2º Círculo (NEX 40-65%)" },
  { value: "3", label: "3º Círculo (NEX 70-95%)" },
  { value: "4", label: "4º Círculo (NEX 99%)" },
];

export default function MesasOrdemPage() {
  return (
    <>
      <MesaList<CampaignSummary>
        eyebrow="Ordem Paranormal · Mestre"
        title="Suas mesas"
        lead="Cada mesa é uma operação em campo: agentes, ameaças do Outro Lado, sanidade e prestígio sob o seu controle."
        namePlaceholder="Ex.: Operação Vão Sangrento"
        emptyHint="Crie uma mesa para reunir iniciativa, relógios, pistas e o estado da Membrana em um só lugar."
        choice={{ label: "Círculo da operação", initial: "1", options: TIERS }}
        tagOf={(c) => TIER_LABEL[c.tier]}
        hrefOf={(id) => `/dashboard/ordem/mestre/operacao/${id}`}
        list={listCampaigns}
        last={lastCampaigns}
        create={(name, tier) => createCampaign(name, { tier: tier as Tier })}
        remove={deleteCampaign}
      />
      <DiceDrawer><OrdemMasterDiceRoller /></DiceDrawer>
    </>
  );
}
