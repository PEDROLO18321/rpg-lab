"use client";

import { CharacterCardShell } from "./CharacterCardShell";

interface Props {
  id: string;
  name: string;
  roleName: string | null;
  roleRank: number;
  hpCurrent: number;
  hpMax: number;
  humanity: number;
  humanityMax: number;
  portraitUrl?: string | null;
}

// Cartão do Cyberpunk RED: adaptador fino sobre a casca comum.
export function CyberpunkCharacterCard({ id, name, roleName, roleRank, hpCurrent, hpMax, humanity, humanityMax, portraitUrl }: Props) {
  // Humanidade pode ficar negativa (ciberpsicose); abaixo de 30% o número avisa.
  const humPct = Math.max(0, Math.min(100, (humanity / Math.max(1, humanityMax)) * 100));
  return (
    <CharacterCardShell
      system="cyberpunk"
      id={id}
      name={name}
      subtitle={roleName ? `${roleName} · Grau ${roleRank}` : null}
      emptySubtitle="Sem ficha ainda"
      vital={{ label: "HP", current: hpCurrent, max: hpMax }}
      footerLabel="Humanidade"
      footerValue={`${humanity}/${humanityMax}`}
      footerWarn={humPct < 30}
      menuLabel="Opções do personagem"
      portraitUrl={portraitUrl}
    />
  );
}
