"use client";

import { Notes } from "@/components/mesa/Notes";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

export function OrdemSessionNotes({ api }: { api: OperacaoApi }) {
  return <Notes api={api} lead="Caderno só seu: segredos, decisões dos agentes, lembretes para a próxima sessão."
    placeholder={"Escreva aqui.\n\n• Pistas já entregues\n• Quem perdeu Sanidade e por quê\n• NPCs e reações\n• Próximos ganchos"} />;
}
