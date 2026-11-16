import type { HTMLAttributes } from "react";
import "./ui.css";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** default = só borda; elevated = sombra; highlight = halo do accent; interactive = reage a hover/foco. */
  variant?: "default" | "elevated" | "highlight" | "interactive";
  padding?: "none" | "md" | "lg";
}

export function Card({ variant = "default", padding = "md", className, children, ...rest }: CardProps) {
  const cls = [
    "ui-card",
    variant !== "default" && `ui-card--${variant}`,
    padding !== "md" && `ui-card--pad-${padding}`,
    className,
  ].filter(Boolean).join(" ");
  return <div className={cls} {...rest}>{children}</div>;
}
