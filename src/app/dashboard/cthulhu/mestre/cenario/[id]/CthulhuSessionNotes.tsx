"use client";

import { Notes } from "@/components/mesa/Notes";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

export function CthulhuSessionNotes({ api }: { api: CthulhuApi }) {
  return <Notes api={api} lead="Caderno só seu: segredos, sanidade perdida, reações dos NPCs, ganchos para a próxima sessão."
    placeholder={"Escreva aqui.\n\n• Pistas já entregues\n• Quem perdeu Sanidade e por quê\n• Segredos do Mythos revelados\n• Próximos ganchos"} />;
}
