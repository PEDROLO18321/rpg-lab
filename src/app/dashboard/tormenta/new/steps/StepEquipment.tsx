"use client";

import { Check } from "lucide-react";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { WEAPONS, ARMORS, DEFAULT_STARTING_KIT, STARTING_MONEY_DICE } from "@/lib/tormenta/items";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Escolha, Etapa, Grade } from "../forja-ui";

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
    <Etapa
      titulo={<>O que vai na <span className="k-hl">mochila</span>?</>}
      lead="Todo personagem sabe usar armas simples e armaduras leves. Escolha a arma inicial e, se a classe tiver proficiência, uma armadura e um escudo."
    >
      <Bloco titulo="Kit de aventureiro" nota={`Dinheiro inicial: ${STARTING_MONEY_DICE} T$, rolado quando o herói é criado.`}>
        <ul className="tf-chips" style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {DEFAULT_STARTING_KIT.map((item) => (
            <li key={item} className="k-badge k-badge--good"><Check aria-hidden />{item}</li>
          ))}
        </ul>
      </Bloco>

      <Bloco titulo="Arma inicial" atual={weaponId ? 1 : 0} total={1}>
        <Grade min={200}>
          {weaponOptions.map((w) => (
            <Escolha
              key={w.id}
              on={weaponId === w.id}
              onClick={() => onChange({ weaponId: w.id })}
              titulo={w.name}
              meta={`${w.damage} ${w.damageType ?? ""} · crítico ${w.critical}${w.range ? ` · ${w.range}` : ""}`}
            />
          ))}
        </Grade>
      </Bloco>

      <Bloco titulo="Armadura" opcional>
        <Grade min={200}>
          <Escolha on={!armorId} onClick={() => onChange({ armorId: "" })} titulo="Sem armadura" />
          {armorOptions.map((a) => (
            <Escolha key={a.id} on={armorId === a.id} onClick={() => onChange({ armorId: a.id })} titulo={a.name} meta={`+${a.defenseBonus} Defesa · penalidade ${a.armorPenalty}`} />
          ))}
        </Grade>
      </Bloco>

      {hasEscudo && (
        <Bloco titulo="Escudo" opcional>
          <Grade min={200}>
            <Escolha on={!shieldId} onClick={() => onChange({ shieldId: "" })} titulo="Sem escudo" />
            {shieldOptions.map((s) => (
              <Escolha key={s.id} on={shieldId === s.id} onClick={() => onChange({ shieldId: s.id })} titulo={s.name} meta={`+${s.defenseBonus} Defesa · penalidade ${s.armorPenalty}`} />
            ))}
          </Grade>
        </Bloco>
      )}
    </Etapa>
  );
}
