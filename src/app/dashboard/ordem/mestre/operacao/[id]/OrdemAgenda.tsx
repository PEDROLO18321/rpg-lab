"use client";

import { Agenda } from "@/components/mesa/Agenda";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

export function OrdemAgenda({ api }: { api: OperacaoApi }) {
  return <Agenda api={api} lead="Marque quando a equipe volta à mesa. A data aparece no topo da operação." />;
}
