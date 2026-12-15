"use client";

import { Clocks } from "@/components/mesa/Clocks";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

export function OrdemClocks({ api }: { api: OperacaoApi }) {
  return <Clocks api={api} labels={{ ameaca: "Ameaça", missao: "Missão", neutro: "Neutro" }}
    lead="Uma ameaça que avança, um ritual que se completa, um prazo da Ordem. Preencha uma etapa a cada passo; ao fechar, o desfecho acontece."
    namePlaceholder="Ex.: Ritual de invocação" />;
}
