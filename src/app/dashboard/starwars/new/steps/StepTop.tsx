import type { ReactNode } from "react";
import "../forge.css";

// Cabeçalho comum das etapas da Forja: número, título curto e uma linha do que decidir.
export function StepTop({ step, title, lead }: { step: string; title: ReactNode; lead: ReactNode }) {
  return (
    <header className="swf-top">
      <span className="swf-top__step">{step}</span>
      <h2 className="k-h1">{title}</h2>
      <p className="k-lead">{lead}</p>
    </header>
  );
}
