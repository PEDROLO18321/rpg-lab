"use client";

import { Clues } from "@/components/mesa/Clues";
import type { OperacaoApi } from "@/lib/ordem/useOperacao";

export function OrdemClues({ api }: { api: OperacaoApi }) {
  return <Clues api={api} who="os agentes" titlePlaceholder="Ex.: Bilhete rasgado" sourcePlaceholder="Ex.: Cena do crime, informante"
    contentPlaceholder="Ex.: Um endereço escrito à mão, com data de ontem" />;
}
