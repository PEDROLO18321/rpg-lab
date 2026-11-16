"use client";

import { CharacterCardShell } from "./CharacterCardShell";

interface Props {
  id: string;
  name: string;
  className: string | null;
  origin: string | null;
  nex: number;
  sanCurrent: number;
  sanMax: number;
  portraitUrl?: string | null;
}

const CLASS_LABEL: Record<string, string> = {
  combatente: "Combatente",
  especialista: "Especialista",
  ocultista: "Ocultista",
};

// Cartão da Ordem Paranormal: adaptador fino sobre a casca comum.
export function AgentCard({ id, name, className, origin, nex, sanCurrent, sanMax, portraitUrl }: Props) {
  const classLabel = className ? CLASS_LABEL[className] ?? className : null;
  return (
    <CharacterCardShell
      system="ordem"
      id={id}
      name={name}
      subtitle={[classLabel, origin].filter(Boolean).join(" · ")}
      emptySubtitle="Sem classe ainda"
      chip={`NEX ${nex}%`}
      vital={{ label: "Sanidade", current: sanCurrent, max: sanMax }}
      footerLabel="Ver ficha"
      menuLabel="Opções do agente"
      portraitUrl={portraitUrl}
    />
  );
}
