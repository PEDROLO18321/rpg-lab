"use client";

import { CharacterCardShell } from "./CharacterCardShell";

interface Props {
  id: string;
  name: string;
  race: string | null;
  className: string | null;
  level: number;
  portraitUrl?: string | null;
}

// Cartão do D&D: adaptador fino sobre a casca comum.
export function CharacterCard({ id, name, race, className, level, portraitUrl }: Props) {
  return (
    <CharacterCardShell
      system="dnd"
      id={id}
      name={name}
      subtitle={[race, className].filter(Boolean).join(" · ")}
      emptySubtitle="Sem ficha ainda"
      footerLabel="Nível"
      footerValue={level}
      menuLabel="Opções do personagem"
      portraitUrl={portraitUrl}
    />
  );
}
