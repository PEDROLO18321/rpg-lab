"use client";

import { Clocks } from "@/components/mesa/Clocks";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

export function CthulhuClocks({ api }: { api: CthulhuApi }) {
  return <Clocks api={api} labels={{ ameaca: "Ameaça", missao: "Investigação", neutro: "Neutro" }}
    lead="Um ritual que se completa, um culto que se aproxima, uma investigação que avança. Preencha uma etapa a cada passo; ao fechar, o desfecho acontece."
    namePlaceholder="Ex.: Ritual de invocação" />;
}
