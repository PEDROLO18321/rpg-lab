import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import "./ui.css";

interface EmptyStateProps {
  icon: IconName;
  title: string;
  text: string;
  /** CTA: normalmente um <Button>. */
  action?: ReactNode;
  /** Versão para dentro de um cartão da ficha: sem moldura própria e sem título de página. */
  compact?: boolean;
}

export function EmptyState({ icon, title, text, action, compact }: EmptyStateProps) {
  return (
    <div className={compact ? "ui-empty ui-empty--compact" : "ui-empty"}>
      <div className="ui-empty__icon"><Icon name={icon} size={compact ? 20 : 28} /></div>
      {compact ? <p className="ui-empty__title">{title}</p> : <h2 className="ui-empty__title">{title}</h2>}
      <p className="ui-empty__text">{text}</p>
      {action && <div className="ui-empty__action">{action}</div>}
    </div>
  );
}
