"use client";

import { Clues } from "@/components/mesa/Clues";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

export function CthulhuClues({ api }: { api: CthulhuApi }) {
  return <Clues api={api} who="os investigadores" titlePlaceholder="Ex.: Diário rasgado" sourcePlaceholder="Ex.: Sótão, bolso do coveiro"
    contentPlaceholder="O que quem a encontrar fica sabendo?" />;
}
