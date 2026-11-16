"use client";

import { CharacterCardShell } from "./CharacterCardShell";

interface Props {
  id: string;
  name: string;
  occupation: string | null;
  era: string | null;
  age: number | null;
  sanCurrent: number;
  sanMax: number;
  portraitUrl?: string | null;
}

// Cartão do Call of Cthulhu: adaptador fino sobre a casca comum.
export function InvestigatorCard({ id, name, occupation, era, age, sanCurrent, sanMax, portraitUrl }: Props) {
  const eraLabel = era === "1920s" ? "Anos 1920" : era === "modern" ? "Moderno" : null;
  return (
    <CharacterCardShell
      system="cthulhu"
      id={id}
      name={name}
      subtitle={[occupation, age ? `${age} anos` : null].filter(Boolean).join(" · ")}
      emptySubtitle="Sem ocupação ainda"
      chip={eraLabel}
      vital={{ label: "Sanidade", current: sanCurrent, max: sanMax }}
      footerLabel="Ver ficha"
      menuLabel="Opções do investigador"
      portraitUrl={portraitUrl}
    />
  );
}
