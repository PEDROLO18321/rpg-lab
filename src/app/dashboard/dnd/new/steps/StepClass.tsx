"use client";

import { useState, useRef } from "react";
import { CLASSES } from "@/lib/dnd/classes";
import type { DndClass } from "@/lib/dnd/classes";
import type { WizardData } from "../CharacterWizard";
import { Tilt3D } from "@/components/ui/Tilt3D";
import { HitDie3D } from "@/components/three/HitDie3D";
import { ClassOrb, ClassOrbsStage } from "@/components/three/ClassOrb";
import { smoothScrollTo } from "@/lib/smoothScroll";
import { StepHeading } from "@/components/creation/WizardShell";
import { Icon } from "@/components/ui/Icon";
import "./dnd-steps-a.css";

const CLASS_ABBREV: Record<string, string> = {
  barbaro: "BAR", bardo: "BRD", bruxo: "BRX",
  clerigo: "CLR", druida: "DRU", feiticeiro: "FTC",
  guerreiro: "GUE", ladino: "LAD", mago: "MAG",
  monge: "MON", paladino: "PAL", ranger: "RNG",
};

function ClassBadge({ id, size = 40 }: { id: string; size?: number }) {
  const abbrev = CLASS_ABBREV[id] ?? id.slice(0, 3).toUpperCase();
  return (
    <div className={`dnds-badge${size > 44 ? "" : " dnds-badge--sm"}`} style={{ width: size, height: size }}>
      {abbrev}
    </div>
  );
}

interface Props {
  selected:    string | null;
  subclassId?: string;
  onChange:    (partial: Partial<WizardData>) => void;
}

export function StepClass({ selected, subclassId, onChange }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);

  const selectedSubclassId = subclassId ?? "";
  const cls: DndClass | undefined = CLASSES.find((c) => c.id === selected);

  function selectClass(classId: string) {
    onChange({ classId, subclassId: "", selectedSkills: [] });
    setTimeout(() => {
      if (detailRef.current) smoothScrollTo(detailRef.current);
    }, 50);
  }

  return (
    <div className="wz-stack">
      {/* Canvas WebGL único compartilhado por todos os orbes da grade */}
      <ClassOrbsStage />
      <StepHeading
        kicker="Passo 2 · Classe"
        title={<>Escolha a <em>Classe</em> do seu personagem</>}
        lead="A classe define seu papel, habilidades e progressão durante as aventuras."
      />

      {/* Class grid */}
      <div className="wz-grid" style={{ "--wz-min": "130px" } as React.CSSProperties}>
        {CLASSES.map((c) => {
          const isSelected = selected === c.id;
          const isHovered  = hovered === c.id;
          return (
            <Tilt3D key={c.id}>
              <button
                type="button"
                className="wz-choice wz-choice--center"
                aria-pressed={isSelected}
                onClick={() => selectClass(c.id)}
                onMouseEnter={() => setHovered(c.id)}
                onMouseLeave={() => setHovered(null)}
                style={{ padding: "18px 12px", gap: 8 }}
              >
                {/* Esfera 3D em idle; ao selecionar vira o dado de vida */}
                <ClassOrb
                  classId={c.id}
                  sides={c.hitDie}
                  size={48}
                  selected={isSelected}
                  hovered={isHovered}
                  fallback={<ClassBadge id={c.id} size={40} />}
                />
                <span className="wz-choice__title" style={{ fontSize: "0.85rem" }}>{c.name}</span>
                <span className="wz-tag">D{c.hitDie}</span>
              </button>
            </Tilt3D>
          );
        })}
      </div>

      {/* Detail panel */}
      {cls && (
        <div ref={detailRef} className="wz-detail">
          {/* Header */}
          <div className="dnds-head">
            <HitDie3D sides={cls.hitDie} size={64} fallback={<ClassBadge id={cls.id} size={56} />} />
            <div className="dnds-head__text">
              <h3 className="dnds-head__title">{cls.name}</h3>
              <p className="dnds-head__desc">{cls.description}</p>
            </div>
          </div>

          {/* Flavor */}
          <p className="dnds-flavor">{cls.flavor}</p>

          {/* Stats chips */}
          <div className="wz-grid" style={{ "--wz-min": "140px", gap: 10 } as React.CSSProperties}>
            <StatChip label="Dado de Vida" value={`D${cls.hitDie}`} accent />
            <StatChip label="Atributos Primários" value={cls.primaryAbilities.join(", ")} />
            <StatChip label="Saves" value={cls.savingThrows.join(", ")} />
            {cls.spellcasting && cls.spellcastingAbility && (
              <StatChip label="Atrib. Magia" value={cls.spellcastingAbility} accent />
            )}
          </div>

          {/* Proficiencies */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <ProfRow label="Armaduras" items={cls.armorProficiencies} />
            <ProfRow label="Armas" items={cls.weaponProficiencies} />
            {cls.toolProficiencies.length > 0 && (
              <ProfRow label="Ferramentas" items={cls.toolProficiencies} />
            )}
            <div className="dnds-section">
              <p className="wz-label">Perícias — escolha {cls.skillCount}</p>
              <div className="wz-chips">
                {cls.skillChoices.map((sk) => (
                  <span key={sk} className="wz-tag">{sk}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Key features — level 1 only */}
          <div className="dnds-section">
            <p className="wz-label">Habilidades de Classe · Nível 1</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {cls.keyFeatures.filter((f) => {
                const m = f.match(/\((\d+)°\)/);
                return !m || parseInt(m[1]) <= 1;
              }).map((f) => {
                const [title, ...rest] = f.split(" — ");
                return (
                  <div key={f} className="dnds-feature">
                    <b>{title}</b>
                    {rest.length > 0 && <span>— {rest.join(" — ")}</span>}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Starting equipment */}
          <div className="dnds-section">
            <p className="wz-label">Equipamento Inicial</p>
            <ul className="dnds-list">
              {cls.startingEquipment.map((eq) => (
                <li key={eq}>{eq}</li>
              ))}
            </ul>
          </div>

          {/* Subclass selection */}
          {cls.subclasses && cls.subclasses.length > 0 && (
            <SubclassSelector
              subclasses={cls.subclasses}
              selectedId={selectedSubclassId}
              onSelect={(id) => onChange({ subclassId: id })}
            />
          )}

        </div>
      )}
    </div>
  );
}

function StatChip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`wz-stat${accent ? " wz-stat--accent" : ""}`}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v" style={{ fontSize: "0.9rem" }}>{value}</span>
    </div>
  );
}

function ProfRow({ label, items }: { label: string; items: string[] }) {
  return (
    <div className="dnds-section">
      <p className="wz-label">{label}</p>
      <div className="wz-chips">
        {items.length === 0
          ? <span style={{ fontSize: "0.76rem", color: "var(--text-subtle)" }}>—</span>
          : items.map((item) => <span key={item} className="wz-tag">{item}</span>)
        }
      </div>
    </div>
  );
}

function SubclassSelector({
  subclasses, selectedId, onSelect,
}: {
  subclasses: DndClass["subclasses"];
  selectedId: string;
  onSelect:   (id: string) => void;
}) {
  const selectedSub = subclasses.find((s) => s.id === selectedId);

  return (
    <div className="dnds-section" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      <p className="wz-label" style={{ margin: 0 }}>
        Subclasse <span className="dnds-req">*<small>obrigatória</small></span>
      </p>

      <div className="wz-grid" style={{ "--wz-min": "190px", gap: 10 } as React.CSSProperties}>
        {subclasses.map((sub) => {
          const isSelected = selectedId === sub.id;
          return (
            <button
              key={sub.id}
              type="button"
              className="wz-choice"
              aria-pressed={isSelected}
              onClick={() => onSelect(sub.id)}
              style={{ padding: "14px 16px", paddingRight: 44 }}
            >
              <span className="wz-choice__check" aria-hidden>
                <Icon name="check" size={16} />
              </span>
              <span className="wz-choice__title" style={{ fontSize: "0.88rem" }}>{sub.name}</span>
              <span className="wz-choice__desc">{sub.description}</span>
            </button>
          );
        })}
      </div>

      {selectedSub && (
        <div className="dnds-box dnds-box--accent" style={{ display: "flex", flexDirection: "column", gap: 16, padding: "20px 22px" }}>
          <div>
            <p className="dnds-box__title">{selectedSub.name}</p>
            <p className="dnds-box__text">{selectedSub.description}</p>
          </div>
          <div>
            <p className="wz-label">Habilidades</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {selectedSub.features.map((f) => {
                const [title, ...rest] = f.split(" — ");
                return (
                  <div key={f} className="dnds-box">
                    <p className="dnds-box__title">{title}</p>
                    {rest.length > 0 && <p className="dnds-box__text">{rest.join(" — ")}</p>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
