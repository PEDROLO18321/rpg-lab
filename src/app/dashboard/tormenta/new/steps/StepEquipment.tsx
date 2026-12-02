"use client";

import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection } from "@/components/creation/Codex";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { WEAPONS, ARMORS, DEFAULT_STARTING_KIT, STARTING_MONEY_DICE } from "@/lib/tormenta/items";
import type { WizardData } from "../CharacterWizard";
import { OptionButton } from "./OptionButton";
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
      <StepHeading
        kicker="Passo 7 · Equipamento"
        title={<>Escolha seu <em>Equipamento</em></>}
        lead="Todo personagem sabe usar armas simples e armaduras leves. Escolha sua arma inicial e, se proficiente, uma armadura e/ou escudo."
      />

      <CodexSection title="Kit padrão e dinheiro" note={`Dinheiro inicial: ${STARTING_MONEY_DICE} T$ (rolado ao criar).`}>
        <ul className="teq-checks">
          {DEFAULT_STARTING_KIT.map((item) => (
            <li key={item} className="teq-check">
              <span className="teq-check__icon" aria-hidden><Icon name="check" size={16} /></span>
              {item}
            </li>
          ))}
        </ul>
      </CodexSection>

      <CodexSection
        act
        title="Arma inicial"
        badge="Obrigatório"
        aside={<span className="wz-counter" data-done={weaponId ? "" : undefined}>{weaponId ? "Escolhida" : "0/1"}</span>}
      >
        <div className="tdx-picks">
          {weaponOptions.map((w) => (
            <OptionButton
              key={w.id}
              on={weaponId === w.id}
              onClick={() => onChange({ weaponId: w.id })}
              title={w.name}
              meta={`${w.damage} ${w.damageType ?? ""} · crítico ${w.critical}${w.range ? ` · ${w.range}` : ""}`}
            />
          ))}
        </div>
      </CodexSection>

      <CodexSection title="Armadura" badge="Opcional">
        <div className="tdx-picks">
          <OptionButton on={!armorId} onClick={() => onChange({ armorId: "" })} title="Nenhuma" />
          {armorOptions.map((a) => (
            <OptionButton
              key={a.id}
              on={armorId === a.id}
              onClick={() => onChange({ armorId: a.id })}
              title={a.name}
              meta={`+${a.defenseBonus} Defesa · penalidade ${a.armorPenalty}`}
            />
          ))}
        </div>
      </CodexSection>

      {hasEscudo && (
        <CodexSection title="Escudo" badge="Opcional">
          <div className="tdx-picks">
            <OptionButton on={!shieldId} onClick={() => onChange({ shieldId: "" })} title="Nenhum" />
            {shieldOptions.map((s) => (
              <OptionButton
                key={s.id}
                on={shieldId === s.id}
                onClick={() => onChange({ shieldId: s.id })}
                title={s.name}
                meta={`+${s.defenseBonus} Defesa · penalidade ${s.armorPenalty}`}
              />
            ))}
          </div>
        </CodexSection>
      )}
    </div>
  );
}
