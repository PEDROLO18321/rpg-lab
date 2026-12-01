"use client";

import type { ReactNode } from "react";
import "./system-hero.css";

export interface CampaignTab<T extends string> {
  id: T;
  label: string;
  icon: ReactNode;
}

// Barra de abas das seis telas de campanha (antes, seis cópias com estilo inline).
export function CampaignTabs<T extends string>({
  tabs, value, onChange,
}: {
  tabs: readonly CampaignTab<T>[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <nav className="mt-tabs" aria-label="Ferramentas da campanha">
      {tabs.map((t) => (
        <button key={t.id} type="button" className="mt-tab" aria-pressed={value === t.id} onClick={() => onChange(t.id)}>
          {t.icon}{t.label}
        </button>
      ))}
    </nav>
  );
}
