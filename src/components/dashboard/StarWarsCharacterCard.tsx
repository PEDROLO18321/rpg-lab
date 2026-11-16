"use client";

import { CharacterCardShell } from "./CharacterCardShell";

interface Props {
  id: string;
  name: string;
  species: string | null;
  className: string | null;
  level: number;
  pvCurrent: number;
  pvMax: number;
  portraitUrl?: string | null;
}

// Cartão do Star Wars: adaptador fino sobre a casca comum.
export function StarWarsCharacterCard({ id, name, species, className, level, pvCurrent, pvMax, portraitUrl }: Props) {
  return (
    <CharacterCardShell
      system="starwars"
      id={id}
      name={name}
      subtitle={[species, className].filter(Boolean).join(" · ")}
      emptySubtitle="Sem ficha ainda"
      vital={{ label: "PV", current: pvCurrent, max: pvMax }}
      footerLabel="Nível"
      footerValue={level}
      menuLabel="Opções do personagem"
      portraitUrl={portraitUrl}
    />
  );
}
