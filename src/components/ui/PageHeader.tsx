import type { ReactNode } from "react";
import "./page-header.css";

interface PageHeaderProps {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
  /** Botões à direita (alinhamento "start") ou abaixo (centralizado). */
  actions?: ReactNode;
  align?: "start" | "center";
}

// Eyebrow + título + subtítulo + ações num bloco só, para as telas de lista e de
// escolha não reescreverem o mesmo cabeçalho. O destaque do título é um
// <span className="ui-hl"> passado dentro de `title`.
export function PageHeader({ eyebrow, title, subtitle, actions, align = "start" }: PageHeaderProps) {
  return (
    <header className={`ui-pagehead ui-pagehead--${align}`}>
      <div className="ui-pagehead__text">
        <p className="ui-eyebrow">{eyebrow}</p>
        <h1 className="ui-pagehead__title">{title}</h1>
        {subtitle && <p className="ui-pagehead__sub">{subtitle}</p>}
      </div>
      {actions && <div className="ui-pagehead__actions">{actions}</div>}
    </header>
  );
}
