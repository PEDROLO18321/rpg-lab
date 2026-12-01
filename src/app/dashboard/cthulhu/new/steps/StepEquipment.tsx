"use client";

import { useState } from "react";
import {
  getWeaponsForEra, WEAPON_CATEGORY_LABELS,
  type WeaponCategory,
} from "@/lib/cthulhu/data";
import { StepHeading } from "@/components/creation/WizardShell";
import type { WizardData } from "../CthulhuWizard";
import "./cthulhu-steps.css";

interface CreditTierInfo {
  label: string;
  desc: string;
  acomodacao: string;
  viagem: string;
}

function getCreditTier(cr: number): CreditTierInfo {
  if (cr <= 0) return {
    label: "Pobretão",
    desc: "Sem moradia fixa.",
    acomodacao: "Vive na rua.",
    viagem: "A pé ou de carona.",
  };
  if (cr < 10) return {
    label: "Pobre",
    desc: "Subsistência básica, um teto e refeições escassas.",
    acomodacao: "Albergue sujo ou cortiço.",
    viagem: "Transporte público mais barato disponível.",
  };
  if (cr < 50) return {
    label: "Médio",
    desc: "Conforto razoável, três refeições por dia.",
    acomodacao: "Casa ou apartamento comum, alugado ou próprio.",
    viagem: "Transporte padrão; carro confiável (era moderna).",
  };
  if (cr < 90) return {
    label: "Abastado",
    desc: "Boa qualidade de vida, viagens e diversões regulares.",
    acomodacao: "Casa confortável ou apartamento de alto padrão.",
    viagem: "Primeira classe; automóvel de qualidade.",
  };
  if (cr < 100) return {
    label: "Rico",
    desc: "Riqueza considerável, poucos limites financeiros.",
    acomodacao: "Casa própria de luxo ou suíte em hotel de primeira.",
    viagem: "Qualquer meio de transporte; carro de luxo.",
  };
  return {
    label: "Ricaço",
    desc: "Extravagância sem limites, fortunas imensas.",
    acomodacao: "Mansão, palácio ou o melhor hotel disponível.",
    viagem: "Avião ou navio particular, comboio privado.",
  };
}

const CATEGORY_ORDER: WeaponCategory[] = ["corpo", "arremesso", "pistola", "rifle", "espingarda"];
const FREE_WEAPON_IDS = ["desarmado", "pedra"];

interface Props {
  data: Partial<WizardData>;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepEquipment({ data, onChange }: Props) {
  const era = data.era ?? "1920s";
  const [equip, setEquip]     = useState(data.equipment ?? "");
  const [weapons, setWeapons] = useState<string[]>(() => {
    const existing = data.weapons ?? [];
    const missing  = FREE_WEAPON_IDS.filter((id) => !existing.includes(id));
    return [...existing, ...missing];
  });

  const creditPoints = data.occupationSkills?.nivel_credito ?? 0;
  const tier = getCreditTier(creditPoints);
  const eraWeapons = getWeaponsForEra(era);

  // money / assets per Tabela II (NC×2 / NC×50)
  const money  = creditPoints * 2;
  const assets = creditPoints * 50;

  function handleEquip(v: string) {
    setEquip(v);
    onChange({ equipment: v });
  }

  function parseCost(s: string | undefined): number {
    if (!s) return 0;
    const n = parseFloat(s.replace(/[^0-9.]/g, ""));
    return isNaN(n) ? 0 : n;
  }

  const costKey = era === "modern" ? "costModern" : "cost1920";
  const selectedTotal = eraWeapons
    .filter((w) => weapons.includes(w.id))
    .reduce((sum, w) => sum + parseCost(w[costKey as keyof typeof w] as string), 0);
  const remaining = money - selectedTotal;

  function toggleWeapon(id: string) {
    if (weapons.includes(id)) {
      const next = weapons.filter((w) => w !== id);
      setWeapons(next);
      onChange({ weapons: next });
    } else {
      const w = eraWeapons.find((x) => x.id === id);
      const wCost = parseCost(w?.[costKey as keyof typeof w] as string);
      if (wCost > remaining) return; // can't afford
      const next = [...weapons, id];
      setWeapons(next);
      onChange({ weapons: next });
    }
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Etapa 4"
        title={<><em>Equipamento</em> e Posses</>}
        lead="Selecione armas e anote itens. Itens dentro do padrão de vida não precisam ser detalhados — você simplesmente os possui."
      />

      <div className="ct-paper ct-panel">
        <div className="ct-panel__head">
          <span className="ct-panel__title">Padrão de Vida</span>
          <span className="wz-tag wz-tag--accent">{tier.label} · NC {creditPoints}</span>
        </div>
        <div className="ct-panel__body">
          <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", margin: 0, lineHeight: 1.6 }}>
            {tier.desc}
          </p>
          <div className="ct-info-grid">
            <InfoBox label="Dinheiro" value={`$${money}`} hint="NC × 2 — para compras" />
            <InfoBox label="Patrimônio" value={`$${assets.toLocaleString("pt-BR")}`} hint="NC × 50" />
            <InfoBox label="Acomodação" value={tier.acomodacao} />
            <InfoBox label="Transporte" value={tier.viagem} />
          </div>
          <div className="ct-budget" data-bad={remaining < 0}>
            <span className="ct-budget__k">Gasto em armas:</span>
            <span className="ct-budget__v">${selectedTotal.toFixed(0)}</span>
            <span className="ct-budget__k ct-budget__sep">Saldo:</span>
            <span className="ct-budget__v ct-budget__v--end">${remaining.toFixed(0)}</span>
          </div>
        </div>
      </div>

      <div>
        <p className="wz-label">
          Armas ({weapons.length} selecionada{weapons.length === 1 ? "" : "s"})
        </p>
        <div style={{ fontSize: "0.78rem", color: "var(--text-subtle)", marginBottom: 14 }}>
          Dano com <em>+DX</em> recebe seu Dano Extra ao rolar na ficha. Lista da Era {era === "modern" ? "Moderna" : "1920"}.
        </div>

        <div className="ct-weapons">
          {CATEGORY_ORDER.map((cat) => {
            const list = eraWeapons.filter((w) => w.category === cat && !FREE_WEAPON_IDS.includes(w.id));
            if (!list.length) return null;
            return (
              <div key={cat}>
                <div className="ct-weapon-cat">{WEAPON_CATEGORY_LABELS[cat]}</div>
                <div className="ct-weapon-grid">
                  {list.map((w) => {
                    const on = weapons.includes(w.id);
                    const wCostStr = (era === "modern" ? w.costModern : w.cost1920) ?? "";
                    const wCost = parseCost(wCostStr);
                    const canAfford = on || wCost === 0 || wCost <= remaining;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        className="wz-choice"
                        aria-pressed={on}
                        onClick={() => toggleWeapon(w.id)}
                        disabled={!on && !canAfford}
                      >
                        <span className="ct-weapon-line">
                          <span className="wz-choice__title" style={{ fontSize: "0.86rem" }}>
                            {on ? "✓ " : ""}{w.name}
                          </span>
                          <span className="ct-weapon-dmg">
                            {w.damage}{w.addDB ? "+DX" : ""}{w.halfDB ? "+½DX" : ""}
                          </span>
                        </span>
                        <span className="ct-weapon-line ct-weapon-line--meta">
                          <span>{w.range} · {w.attacks} atq{w.ammo ? ` · ${w.ammo} mun.` : ""}</span>
                          {wCostStr && <span className="ct-cost" data-bad={!on && !canAfford}>{wCostStr}</span>}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <label className="ct-field">
        <span className="ct-field__title">Outros Itens e Equipamentos</span>
        <span className="ct-field__hint">
          Liste itens especiais ou pertences relevantes (um por linha). Itens comuns dentro do padrão de vida são gratuitos.
        </span>
        <textarea
          className="ui-input"
          value={equip}
          onChange={(e) => handleEquip(e.target.value)}
          rows={6}
          placeholder={"Lanterna elétrica\nKit de primeiros socorros\nCâmera fotográfica\nMunição extra (.38)\n..."}
          style={{ padding: "12px 16px", minHeight: 96, resize: "vertical" }}
        />
      </label>
    </div>
  );
}

function InfoBox({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="ct-info">
      <div className="ct-info__k">
        {label}{hint ? <span> ({hint})</span> : null}
      </div>
      <div className="ct-info__v">{value}</div>
    </div>
  );
}
