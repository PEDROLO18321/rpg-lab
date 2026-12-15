import Link from "next/link";
import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { Check, Info, CircleAlert, CircleCheck } from "lucide-react";

// Peças sem estado do kit. Servem em Server e Client Components.

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

// ── Botões ──────────────────────────────────────────────────────────────────
type Variant = "primary" | "brand" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";
interface BtnLook { variant?: Variant; size?: Size; block?: boolean; icon?: ReactNode; iconEnd?: ReactNode }

function btnClass({ variant = "secondary", size = "md", block }: BtnLook, extra?: string) {
  return cx("k-btn", `k-btn--${variant}`, size !== "md" && `k-btn--${size}`, block && "k-btn--block", extra);
}

export function Button({ variant, size, block, icon, iconEnd, className, children, type = "button", ...rest }: BtnLook & ComponentProps<"button">) {
  return (
    <button type={type} className={btnClass({ variant, size, block }, className)} {...rest}>
      {icon}{children}{iconEnd}
    </button>
  );
}

export function ButtonLink({ variant, size, block, icon, iconEnd, className, children, ...rest }: BtnLook & ComponentProps<typeof Link>) {
  return (
    <Link className={btnClass({ variant, size, block }, className)} {...rest}>
      {icon}{children}{iconEnd}
    </Link>
  );
}

/** Botão só de ícone: `label` vira aria-label e title (obrigatório). */
export function IconButton({ label, size, className, children, type = "button", ...rest }: { label: string; size?: "sm" | "md" } & ComponentProps<"button">) {
  return (
    <button type={type} aria-label={label} title={label} className={cx("k-iconbtn", size === "sm" && "k-iconbtn--sm", className)} {...rest}>
      {children}
    </button>
  );
}

// ── Estrutura ───────────────────────────────────────────────────────────────
export function Page({ width = "normal", className, children, style }: { width?: "normal" | "wide" | "narrow"; className?: string; children: ReactNode; style?: CSSProperties }) {
  return <div className={cx("k-page", width !== "normal" && `k-page--${width}`, className)} style={style}>{children}</div>;
}

export function PageHead({ eyebrow, title, lead, actions }: { eyebrow?: ReactNode; title: ReactNode; lead?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="k-head">
      <div className="k-head__text">
        {eyebrow && <span className="k-eyebrow">{eyebrow}</span>}
        <h1 className="k-h1">{title}</h1>
        {lead && <p className="k-lead">{lead}</p>}
      </div>
      {actions && <div className="k-head__actions">{actions}</div>}
    </header>
  );
}

interface PanelProps {
  title?: ReactNode; eyebrow?: ReactNode; actions?: ReactNode;
  tone?: "plain" | "glow" | "ring"; pad?: "normal" | "tight" | "none";
  as?: "section" | "div" | "article" | "aside"; className?: string; style?: CSSProperties; children?: ReactNode; id?: string;
}
export function Panel({ title, eyebrow, actions, tone = "plain", pad = "normal", as: Tag = "section", className, style, children, id }: PanelProps) {
  return (
    <Tag id={id} style={style} className={cx("k-panel", pad === "normal" && "k-panel--pad", pad === "tight" && "k-panel--tight", tone === "glow" && "k-panel--glow", tone === "ring" && "k-panel--ring", className)}>
      {(title || actions || eyebrow) && (
        <div className="k-panel__head">
          <div className="k-panel__title">
            {eyebrow && <span className="k-eyebrow">{eyebrow}</span>}
            {title && <h2 className="k-h2">{title}</h2>}
          </div>
          {actions && <div className="k-row">{actions}</div>}
        </div>
      )}
      {children}
    </Tag>
  );
}

/** Painel inteiro clicável (cartão de navegação). */
export function PanelLink({ className, children, ...rest }: ComponentProps<typeof Link>) {
  return <Link className={cx("k-panel k-panel--pad k-panel--link", className)} {...rest}>{children}</Link>;
}

// ── Selo ────────────────────────────────────────────────────────────────────
export function Badge({ tone = "neutral", icon, children, className }: { tone?: "neutral" | "accent" | "good" | "bad" | "gold" | "brand"; icon?: ReactNode; children: ReactNode; className?: string }) {
  return <span className={cx("k-badge", tone !== "neutral" && `k-badge--${tone}`, className)}>{icon}{children}</span>;
}

// ── Campos ──────────────────────────────────────────────────────────────────
/** Rótulo + controle + dica/erro. O controle vem como filho (Input, Select…). */
export function Field({ label, hint, error, htmlFor, children, className }: { label: ReactNode; hint?: ReactNode; error?: ReactNode; htmlFor?: string; children: ReactNode; className?: string }) {
  return (
    <div className={cx("k-field", className)}>
      <label className="k-field__label" htmlFor={htmlFor}>{label}</label>
      {children}
      {error ? <span className="k-field__error" role="alert">{error}</span> : hint ? <span className="k-field__hint">{hint}</span> : null}
    </div>
  );
}
export function Input({ className, numeric, ...rest }: ComponentProps<"input"> & { numeric?: boolean }) {
  return <input className={cx("k-input", numeric && "k-input--num", className)} {...rest} />;
}
export function Select({ className, ...rest }: ComponentProps<"select">) {
  return <select className={cx("k-input", className)} {...rest} />;
}
export function Textarea({ className, ...rest }: ComponentProps<"textarea">) {
  return <textarea className={cx("k-input", className)} {...rest} />;
}

// ── Números ─────────────────────────────────────────────────────────────────
export function Stat({ label, value, sub, accent, onClick, title }: { label: ReactNode; value: ReactNode; sub?: ReactNode; accent?: boolean; onClick?: () => void; title?: string }) {
  const cls = cx("k-stat", accent && "k-stat--accent");
  const inner = (<><span className="k-stat__label">{label}</span><span className="k-stat__value">{value}</span>{sub != null && <span className="k-stat__sub">{sub}</span>}</>);
  return onClick
    ? <button type="button" className={cls} onClick={onClick} title={title}>{inner}</button>
    : <div className={cls} title={title}>{inner}</div>;
}

/** Atributo em orbe. `mod` aparece no selo; `onClick` torna rolável. */
export function Orb({ label, value, mod, onClick, title }: { label: ReactNode; value: ReactNode; mod?: ReactNode; onClick?: () => void; title?: string }) {
  const inner = (<><span className="k-orb__ring"><span className="k-orb__value">{value}</span></span>{mod != null && <span className="k-orb__mod">{mod}</span>}<span className="k-orb__label">{label}</span></>);
  return onClick
    ? <button type="button" className="k-orb" onClick={onClick} title={title}>{inner}</button>
    : <div className="k-orb" title={title}>{inner}</div>;
}

export function Meter({ label, value, max, tone = "accent", size, display }: { label?: ReactNode; value: number; max: number; tone?: "accent" | "good" | "warn" | "bad" | "mana" | "auto"; size?: "lg"; display?: ReactNode }) {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 0;
  const t = tone === "auto" ? (pct > 50 ? "good" : pct > 25 ? "warn" : "bad") : tone;
  return (
    <div className={cx("k-meter", t !== "accent" && `k-meter--${t}`, size === "lg" && "k-meter--lg")}>
      {(label || display !== undefined) && (
        <div className="k-meter__top">
          {label && <span className="k-meter__label">{label}</span>}
          <span className="k-meter__value">{display ?? `${value} / ${max}`}</span>
        </div>
      )}
      <div className="k-meter__track" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={value} aria-label={typeof label === "string" ? label : undefined}>
        <div className="k-meter__fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// ── Diversos ────────────────────────────────────────────────────────────────
export function Empty({ icon, title, children, action }: { icon: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="k-empty">
      <span className="k-empty__icon">{icon}</span>
      <h3 className="k-h3">{title}</h3>
      {children && <p className="k-text" style={{ maxWidth: 420 }}>{children}</p>}
      {action}
    </div>
  );
}

/** Iniciais do nome (ou retrato, se houver `src`). */
export function Monogram({ name, src, size = 48, round }: { name: string; src?: string | null; size?: number; round?: boolean }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase() ?? "").join("") || "?";
  return (
    <span className={cx("k-mono", round && "k-mono--round")} style={{ "--k-mono": `${size}px` } as CSSProperties} aria-hidden>
      {src ? <img src={src} alt="" /> : initials}
    </span>
  );
}

export function Note({ tone = "info", children }: { tone?: "info" | "good" | "bad"; children: ReactNode }) {
  const Ico = tone === "bad" ? CircleAlert : tone === "good" ? CircleCheck : Info;
  return <div className={cx("k-note", tone !== "info" && `k-note--${tone}`)} role={tone === "bad" ? "alert" : undefined}><Ico aria-hidden />{<div>{children}</div>}</div>;
}

/** Cartão selecionável (raça, classe, opção). Use aria-pressed via `selected`. */
export function Pick({ selected, className, children, ...rest }: { selected: boolean } & ComponentProps<"button">) {
  return (
    <button type="button" aria-pressed={selected} className={cx("k-pick", className)} {...rest}>
      <span className="k-pick__check" aria-hidden><Check /></span>
      {children}
    </button>
  );
}

export function Chip({ on, className, children, ...rest }: { on: boolean } & ComponentProps<"button">) {
  return <button type="button" aria-pressed={on} className={cx("k-chip", className)} {...rest}>{children}</button>;
}

export function Skeleton({ h = 16, w = "100%", style }: { h?: number | string; w?: number | string; style?: CSSProperties }) {
  return <div className="k-skel" style={{ height: h, width: w, ...style }} aria-hidden />;
}

export { cx };
