"use client";

import { Icon } from "@/components/ui/Icon";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { WEAPONS, ARMORS, DEFAULT_STARTING_KIT, STARTING_MONEY_DICE } from "@/lib/tormenta/items";
import type { WizardData } from "../CharacterWizard";
import { Intro } from "./Intro";
import "./tormenta-steps.css";

interface Props {
  classId: string | null;
  weaponId: string | null;
  armorId: string | null;
  shieldId: string | null;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepEquipment({ classId, weaponId, armorId, shieldId, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const hasMarcial = cls?.proficiencies.includes("Armas marciais") ?? false;
  const hasPesada = cls?.proficiencies.includes("Armaduras pesadas") ?? false;
  const hasEscudo = cls?.proficiencies.includes("Escudos") ?? false;

  const weaponOptions = WEAPONS.filter((w) => w.category === "simples" || (hasMarcial && w.category === "marcial"));
  const armorOptions = ARMORS.filter((a) => a.category === "leve" || (hasPesada && a.category === "pesada"));
  const shieldOptions = hasEscudo ? ARMORS.filter((a) => a.category === "escudo") : [];

  return (
    <div className="wz-stack">
      <Intro title="Equipamento" text="Todo personagem sabe usar armas simples e armaduras leves. Escolha sua arma inicial e, se proficiente, uma armadura e/ou escudo." />

      <div className="wz-card" style={{ gap: 6, padding: "14px 18px" }}>
        <p className="wz-label" style={{ margin: 0 }}>Kit padrão + dinheiro</p>
        <p className="tm-text tm-text--strong">{DEFAULT_STARTING_KIT.join(", ")} · {STARTING_MONEY_DICE} T$ (rolado ao criar)</p>
      </div>

      <div>
        <p className="wz-label">
          Arma inicial <span className="tm-req">*</span>
        </p>
        <div className="wz-grid" style={{ "--wz-min": "200px", gap: 8 } as React.CSSProperties}>
          {weaponOptions.map((w) => {
            const sel = weaponId === w.id;
            return (
              <button key={w.id} onClick={() => onChange({ weaponId: w.id })} aria-pressed={sel} className="wz-choice tm-opt tm-opt--compact">
                <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                <span className="wz-choice__title">{w.name}</span>
                <span className="wz-choice__meta">{w.damage} {w.damageType ?? ""} · crítico {w.critical}{w.range ? ` · ${w.range}` : ""}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <p className="wz-label">Armadura (opcional)</p>
        <div className="wz-grid" style={{ "--wz-min": "200px", gap: 8 } as React.CSSProperties}>
          <button onClick={() => onChange({ armorId: "" })} aria-pressed={!armorId} className="wz-choice tm-opt tm-opt--compact">
            <span className="wz-choice__check"><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">Nenhuma</span>
          </button>
          {armorOptions.map((a) => {
            const sel = armorId === a.id;
            return (
              <button key={a.id} onClick={() => onChange({ armorId: a.id })} aria-pressed={sel} className="wz-choice tm-opt tm-opt--compact">
                <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                <span className="wz-choice__title">{a.name}</span>
                <span className="wz-choice__meta">+{a.defenseBonus} Defesa · penalidade {a.armorPenalty}</span>
              </button>
            );
          })}
        </div>
      </div>

      {hasEscudo && (
        <div>
          <p className="wz-label">Escudo (opcional)</p>
          <div className="wz-grid" style={{ "--wz-min": "200px", gap: 8 } as React.CSSProperties}>
            <button onClick={() => onChange({ shieldId: "" })} aria-pressed={!shieldId} className="wz-choice tm-opt tm-opt--compact">
              <span className="wz-choice__check"><Icon name="check" size={16} /></span>
              <span className="wz-choice__title">Nenhum</span>
            </button>
            {shieldOptions.map((s) => {
              const sel = shieldId === s.id;
              return (
                <button key={s.id} onClick={() => onChange({ shieldId: s.id })} aria-pressed={sel} className="wz-choice tm-opt tm-opt--compact">
                  <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                  <span className="wz-choice__title">{s.name}</span>
                  <span className="wz-choice__meta">+{s.defenseBonus} Defesa · penalidade {s.armorPenalty}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
