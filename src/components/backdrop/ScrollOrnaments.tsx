import { DieOutline, type Die } from "./DieOutline";

// Enfeites do início (/), com e sem login: os outros dados de RPG, no mesmo traço do
// d20 do topo, cada um dentro de dois círculos. Ficam nas laterais, alternando os
// lados ao longo da página, e se desenham conforme entram na tela (CSS em
// backdrop.css, com animação ligada à rolagem). Sem suporte a isso, ficam parados.

const ORNAMENTS: { die: Die; top: string; side: "left" | "right"; size: number }[] = [
  { die: "d12", top: "20%", side: "right", size: 340 },
  { die: "d8", top: "37%", side: "left", size: 300 },
  { die: "d6", top: "54%", side: "right", size: 270 },
  { die: "d10", top: "70%", side: "left", size: 320 },
  { die: "d4", top: "86%", side: "right", size: 250 },
];

export function ScrollOrnaments() {
  return (
    <div className="orn-layer no-print" aria-hidden>
      {ORNAMENTS.map((o) => (
        <div key={o.die} className="orn" data-side={o.side} style={{ top: o.top, width: o.size }}>
          <DieOutline die={o.die} rings />
        </div>
      ))}
    </div>
  );
}
