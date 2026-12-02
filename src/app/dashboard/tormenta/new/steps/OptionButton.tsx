import { Icon } from "@/components/ui/Icon";
import "./tormenta-steps.css";

/** Cartão de escolha dentro de um bloco de decisão (variante, poder, arma...). Vive em `.tdx-picks`. */
export function OptionButton({ on, onClick, title, sub, meta, disabled }: {
  on: boolean;
  onClick: () => void;
  title: string;
  sub?: string;
  meta?: string;
  disabled?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} disabled={disabled} className="wz-choice">
      <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
      <span className="wz-choice__title">{title}</span>
      {sub && <span className="wz-choice__desc">{sub}</span>}
      {meta && <span className="wz-choice__meta">{meta}</span>}
    </button>
  );
}
