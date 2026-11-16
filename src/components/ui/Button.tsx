import Link from "next/link";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import "./ui.css";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface Common {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconRight?: IconName;
  /** Ocupa a largura toda (formulários, celular). */
  block?: boolean;
  className?: string;
  children: ReactNode;
}

type ButtonOnly = Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof Common> & { href?: undefined; loading?: boolean };
type LinkOnly = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof Common> & { href: string };

const ICON_SIZE = { sm: 16, md: 16, lg: 20 } as const;

// Um só componente para botão e link: "Criar personagem" é navegação, mas tem
// que parecer (e ser tocado) igual a "Salvar". Rota interna usa next/link
// (prefetch); âncora de página (#x) e URL externa caem no <a> simples.
export function Button(props: (Common & ButtonOnly) | (Common & LinkOnly)) {
  const { variant = "primary", size = "md", icon, iconRight, block, className, children, ...rest } = props;
  const cls = ["ui-btn", `ui-btn--${variant}`, `ui-btn--${size}`, block && "ui-btn--block", className]
    .filter(Boolean).join(" ");
  const px = ICON_SIZE[size];

  if (rest.href !== undefined) {
    const { href, ...anchor } = rest as LinkOnly;
    const content = (
      <>
        {icon && <Icon name={icon} size={px} />}
        {children}
        {iconRight && <Icon name={iconRight} size={px} />}
      </>
    );
    return href.startsWith("/") ? (
      <Link href={href} className={cls} {...anchor}>{content}</Link>
    ) : (
      <a href={href} className={cls} {...anchor}>{content}</a>
    );
  }

  const { loading, disabled, type = "button", ...btn } = rest as ButtonOnly;
  return (
    <button type={type} className={cls} disabled={disabled || loading} aria-busy={loading || undefined} {...btn}>
      {loading ? <span className="ui-btn__spin" aria-hidden /> : icon && <Icon name={icon} size={px} />}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={px} />}
    </button>
  );
}
