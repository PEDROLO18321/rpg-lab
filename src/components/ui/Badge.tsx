import type { ReactNode } from "react";
import "./ui.css";

export function Badge({ tone = "neutral", children }: { tone?: "neutral" | "accent" | "success"; children: ReactNode }) {
  return <span className={`ui-badge${tone !== "neutral" ? ` ui-badge--${tone}` : ""}`}>{children}</span>;
}
