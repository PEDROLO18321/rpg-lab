import type { ReactNode } from "react";

// Cabeçalho comum das etapas da Forja. Fica num arquivo próprio para que cada
// etapa importe só dele, sem puxar outra etapa junto.
export function StepIntro({ eyebrow, title, lead }: { eyebrow: string; title: ReactNode; lead: ReactNode }) {
  return (
    <header className="of-intro">
      <span className="k-eyebrow">{eyebrow}</span>
      <h2 className="k-h1 of-intro__title">{title}</h2>
      <p className="k-lead">{lead}</p>
    </header>
  );
}
