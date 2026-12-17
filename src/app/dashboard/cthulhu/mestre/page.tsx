"use client";

import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaList } from "@/components/mesa/MesaList";
import { GuardianDiceRoller } from "./GuardianDiceRoller";
import {
  listCampaigns, lastCampaigns, createCampaign, deleteCampaign, ERA_LABEL,
  type CthulhuCampaignSummary, type Era,
} from "@/lib/cthulhu/cthulhuCampaignClient";

const ERAS: { value: Era; label: string }[] = [
  { value: "1920s", label: "Anos 1920" },
  { value: "modern", label: "Moderno" },
  { value: "outro", label: "Outra era" },
];

export default function MesasCthulhuPage() {
  return (
    <>
      <MesaList<CthulhuCampaignSummary>
        eyebrow="Call of Cthulhu · Guardião"
        title="Suas mesas"
        lead="Cada mesa é um cenário em andamento: investigadores, pistas, sanidade e as criaturas que se escondem no escuro."
        namePlaceholder="Ex.: O farol que não apaga"
        emptyHint="Crie uma mesa para reunir iniciativa, pistas, relógios e insanidade dos investigadores em um só lugar."
        choice={{ label: "Era", initial: "1920s", options: ERAS }}
        tagOf={(c) => ERA_LABEL[c.era] ?? c.era}
        hrefOf={(id) => `/dashboard/cthulhu/mestre/cenario/${id}`}
        list={listCampaigns}
        last={lastCampaigns}
        create={(name, era) => createCampaign(name, { era: era as Era })}
        remove={deleteCampaign}
      />
      <DiceDrawer><GuardianDiceRoller /></DiceDrawer>
    </>
  );
}
