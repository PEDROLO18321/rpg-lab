import { DieOutline } from "./DieOutline";
import "./backdrop.css";

// Fundo do início (/) e da entrada (/login, /register). Só CSS e SVG, sem canvas.
// - home: luz âmbar atrás do topo, grade fina e o d20 girando devagar; fica no alto
//   da página e se desfaz ao rolar.
// - auth: preso à tela; o d20 e anéis girando em sentidos opostos em volta do cartão,
//   como um portal, com a mesma luz e a mesma grade.
export function HomeBackdrop({ variant = "home" }: { variant?: "home" | "auth" }) {
  return (
    <div className="hb no-print" data-variant={variant} aria-hidden>
      <div className="hb__glow" />
      <div className="hb__grid" />
      <DieOutline className="hb__sigil" rings dotted />
      {variant === "auth" && (
        <svg className="hb__orbit" viewBox="0 0 800 800" fill="none" stroke="currentColor">
          <circle cx="400" cy="400" r="392" strokeWidth="0.8" strokeDasharray="1 14" />
          <circle cx="400" cy="8" r="4" fill="currentColor" stroke="none" />
          <circle cx="792" cy="400" r="2.5" fill="currentColor" stroke="none" />
        </svg>
      )}
      <div className="hb__grain" />
    </div>
  );
}
