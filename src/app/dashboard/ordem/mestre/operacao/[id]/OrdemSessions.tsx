"use client";

import { Sessions } from "@/components/mesa/Sessions";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

export function OrdemSessions({ api }: { api: OperacaoApi }) {
  return <Sessions api={api} who="os agentes" />;
}
