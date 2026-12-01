"use client";

import { useState, useRef } from "react";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import type { Background } from "@/lib/dnd/backgrounds";
import type { WizardData } from "../CharacterWizard";
import { BackgroundIcon3D, BackgroundIconsStage } from "@/components/three/BackgroundIcon";
import { smoothScrollTo } from "@/lib/smoothScroll";
import { StepHeading } from "@/components/creation/WizardShell";
import "./dnd-steps-a.css";

interface Props {
  selected: string | null;
  onChange: (partial: Partial<WizardData>) => void;
}

export function StepBackground({ selected, onChange }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const bg: Background | undefined = BACKGROUNDS.find((b) => b.id === selected);

  return (
    <div className="wz-stack">
      {/* Canvas WebGL único compartilhado por todos os ícones da grade */}
      <BackgroundIconsStage />
      <StepHeading
        kicker="Passo 3 · Antecedente"
        title={<>Escolha o <em>Antecedente</em> do seu personagem</>}
        lead="O antecedente reflete a origem e experiência de vida do personagem antes de se tornar um aventureiro."
      />

      {/* Background grid */}
      <div className="wz-grid" style={{ "--wz-min": "130px" } as React.CSSProperties}>
        {BACKGROUNDS.map((b) => {
          const isSelected = selected === b.id;
          const isHovered  = hovered === b.id;
          return (
            <button
              key={b.id}
              type="button"
              className="wz-choice wz-choice--center"
              aria-pressed={isSelected}
              onClick={() => {
                  onChange({ backgroundId: isSelected ? "" : b.id });
                  if (!isSelected) setTimeout(() => { if (detailRef.current) smoothScrollTo(detailRef.current); }, 50);
                }}
              onMouseEnter={() => setHovered(b.id)}
              onMouseLeave={() => setHovered(null)}
              style={{ padding: "18px 12px", gap: 8 }}
            >
              {/* Ícone 3D simbólico sempre visível; emoji 2D em mobile/fallback */}
              <BackgroundIcon3D
                backgroundId={b.id}
                size={64}
                hovered={isHovered}
                fallback={<span style={{ fontSize: "1.8rem", lineHeight: 1 }}>{b.icon}</span>}
              />
              <span className="wz-choice__title" style={{ fontSize: "0.85rem" }}>{b.name}</span>
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      {bg && (
        <div ref={detailRef} className="wz-detail">
          {/* Header */}
          <div className="dnds-head">
            <div className="dnds-badge" style={{ fontSize: "1.6rem" }}>{bg.icon}</div>
            <div className="dnds-head__text">
              <h3 className="dnds-head__title">{bg.name}</h3>
              <p className="dnds-head__desc">{bg.description}</p>
            </div>
          </div>

          {/* Flavor */}
          <p className="dnds-flavor">{bg.flavor}</p>

          {/* Proficiency chips */}
          <div className="wz-grid" style={{ "--wz-min": "160px", gap: 10 } as React.CSSProperties}>
            <InfoChip label="Perícias" value={bg.skills.join(", ")} accent />
            {bg.toolProficiencies.length > 0 && (
              <InfoChip label="Ferramentas" value={bg.toolProficiencies.join(", ")} />
            )}
            {bg.languages > 0 && (
              <InfoChip label="Idiomas" value={`+${bg.languages} à sua escolha`} />
            )}
          </div>

          {/* Feature */}
          <div className="dnds-box dnds-box--accent">
            <p className="wz-label">Característica · {bg.feature}</p>
            <p className="dnds-box__text">{bg.featureDesc}</p>
          </div>

          {/* Personality preview */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <p className="wz-label" style={{ margin: 0 }}>Características de Personalidade</p>
            <TraitList label="Traços" items={bg.personalityTraits} />
            <TraitList label="Ideais" items={bg.ideals} />
            <TraitList label="Vínculos" items={bg.bonds} />
            <TraitList label="Fraquezas" items={bg.flaws} />
          </div>
        </div>
      )}
    </div>
  );
}

function InfoChip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`wz-stat${accent ? " wz-stat--accent" : ""}`}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v" style={{ fontSize: "0.88rem" }}>{value}</span>
    </div>
  );
}

function TraitList({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="dnds-section">
      <p className="wz-label">{label}</p>
      <ul className="dnds-list">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
