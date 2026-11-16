"use client";

import { CharacterCardShell } from "./CharacterCardShell";

interface Props {
  id: string;
  name: string;
  race: string | null;
  className: string | null;
  level: number;
  pvCurrent: number;
  pvMax: number;
  portraitUrl?: string | null;
}

// Cartão do Tormenta 20: adaptador fino sobre a casca comum.
export function TormentaCharacterCard({ id, name, race, className, level, pvCurrent, pvMax, portraitUrl }: Props) {
  return (
    <CharacterCardShell
      system="tormenta"
      id={id}
      name={name}
      subtitle={[race, className].filter(Boolean).join(" · ")}
      emptySubtitle="Sem ficha ainda"
      vital={{ label: "PV", current: pvCurrent, max: pvMax }}
      footerLabel="Nível"
      footerValue={level}
      menuLabel="Opções do personagem"
      portraitUrl={portraitUrl}
    />
  );
}
