"use client";

import { useState } from "react";
import {
  getWeaponsForEra, WEAPON_CATEGORY_LABELS,
  type WeaponCategory,
} from "@/lib/cthulhu/data";
import { Badge, Field, Panel, Pick, Stat, Textarea } from "@/components/kit";
import type { WizardData } from "../CthulhuWizard";
import "../forja.css";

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

  // Dinheiro e patrimônio pela Tabela II (NC×2 / NC×50).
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
      if (wCost > remaining) return; // não cabe no bolso
      const next = [...weapons, id];
      setWeapons(next);
      onChange({ weapons: next });
    }
  }

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <Panel
        eyebrow="Etapa 4"
        title="Quanto ele tem no bolso"
        actions={<Badge tone="accent">{tier.label} · NC {creditPoints}</Badge>}
      >
        <p className="k-text" style={{ marginBottom: "var(--sp-4)" }}>
          {tier.desc} Itens comuns dentro desse padrão de vida você simplesmente possui, sem precisar comprar.
        </p>
        <div className="k-grid" style={{ "--k-min": "150px" } as React.CSSProperties}>
          <Stat accent label="Dinheiro (NC × 2)" value={`$${money}`} />
          <Stat accent label="Patrimônio (NC × 50)" value={`$${assets.toLocaleString("pt-BR")}`} />
          <Stat label="Gasto em armas" value={`$${selectedTotal.toFixed(0)}`} />
          <Stat label="Saldo" value={`$${remaining.toFixed(0)}`} sub={remaining < 0 ? "estourou o orçamento" : undefined} />
        </div>
        <ul className="cf-rows" style={{ marginTop: "var(--sp-4)" }}>
          <li><span>Moradia</span><b>{tier.acomodacao}</b></li>
          <li><span>Transporte</span><b>{tier.viagem}</b></li>
        </ul>
      </Panel>

      <Panel
        title="Armas"
        actions={<Badge tone={weapons.length > 0 ? "good" : "neutral"}>{weapons.length} {weapons.length === 1 ? "escolhida" : "escolhidas"}</Badge>}
      >
        <p className="k-text" style={{ marginBottom: "var(--sp-4)" }}>
          Dano com <b>+DX</b> soma o dano extra do investigador na hora de rolar. Lista da era {era === "modern" ? "moderna" : "dos anos 1920"}.
        </p>
        <div className="k-stack" style={{ "--k-gap": "var(--sp-5, 20px)" } as React.CSSProperties}>
          {CATEGORY_ORDER.map((cat) => {
            const list = eraWeapons.filter((w) => w.category === cat && !FREE_WEAPON_IDS.includes(w.id));
            if (!list.length) return null;
            return (
              <div key={cat} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                <span className="k-eyebrow">{WEAPON_CATEGORY_LABELS[cat]}</span>
                <div className="cf-weapons">
                  {list.map((w) => {
                    const on = weapons.includes(w.id);
                    const wCostStr = (era === "modern" ? w.costModern : w.cost1920) ?? "";
                    const wCost = parseCost(wCostStr);
                    const canAfford = on || wCost === 0 || wCost <= remaining;
                    return (
                      <Pick key={w.id} selected={on} onClick={() => toggleWeapon(w.id)} disabled={!on && !canAfford}>
                        <span className="cf-weapon__top">
                          <span>{w.name}</span>
                          <span className="cf-weapon__dmg">{w.damage}{w.addDB ? "+DX" : ""}{w.halfDB ? "+½DX" : ""}</span>
                        </span>
                        <span className="cf-weapon__meta">
                          <span>{w.range} · {w.attacks} atq{w.ammo ? ` · ${w.ammo} mun.` : ""}</span>
                          {wCostStr && <span>{wCostStr}</span>}
                        </span>
                      </Pick>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Outros pertences">
        <Field label="Lista livre" htmlFor="cf-equip" hint="Um item por linha. Só vale anotar o que for especial.">
          <Textarea
            id="cf-equip" value={equip} onChange={(e) => handleEquip(e.target.value)} rows={6}
            placeholder={"Lanterna elétrica\nKit de primeiros socorros\nCâmera fotográfica\nMunição extra (.38)\n..."}
          />
        </Field>
      </Panel>
    </div>
  );
}
