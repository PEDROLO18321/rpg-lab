import type { ReactNode } from "react";
import "./dash.css";

/** Seção do Salão e das bases: título sobre a linha do acento, ação à direita. */
export function Section({ id, title, action, children }: { id?: string; title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="ds-sec">
      <header className="ds-sec__head"><h2>{title}</h2>{action}</header>
      {children}
    </section>
  );
}
