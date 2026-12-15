"use client";

import { Pencil } from "lucide-react";
import {
  ATTR_ABBR, ATTR_LABELS, SKILLS, OCCUPATIONS,
  calcPV, calcPM, calcMOV, calcDamageBonus, calcCorpo,
  getSkillBase, WEAPONS, half, fifth,
  type AttrKey,
} from "@/lib/cthulhu/data";
import { Badge, Button, Note, Orb, Panel, Stat } from "@/components/kit";
import type { WizardData } from "../CthulhuWizard";
import "../forja.css";

function creditTierLabel(cr: number): string {
  if (cr <= 0) return "Pobretão";
  if (cr < 10)  return "Pobre";
  if (cr < 50)  return "Médio";
  if (cr < 90)  return "Abastado";
  if (cr < 100) return "Rico";
  return "Ricaço";
}

const ATTR_KEYS: AttrKey[] = ["for", "con", "tam", "des", "apa", "int", "pod", "edu"];

// Índices das etapas do assistente, para os botões "Corrigir".
const STEP = { attrs: 0, skills: 1, bg: 2, equip: 3 } as const;

const BG_LABELS: Record<string, string> = {
  personalDescription:  "Aparência e jeito",
  ideology:             "No que acredita",
  significantPeople:    "Quem importa",
  meaningfulLocations:  "Lugares que marcaram",
  treasuredPossessions: "Objeto de estimação",
  traits:               "Mania ou marca registrada",
  backstory:            "Como chegou até aqui",
  injuries:             "Cicatrizes e traumas",
};

interface Props {
  data: Partial<WizardData>;
  onEdit?: (step: number) => void;
}

export function StepReview({ data, onEdit }: Props) {
  if (!data.attrs || !data.name) {
    return <Note tone="bad">Faltam dados do investigador. Volte às etapas anteriores e complete o que estiver pendente.</Note>;
  }

  const attrs = data.attrs;
  const age   = data.age ?? 25;
  const occ   = OCCUPATIONS.find((o) => o.id === data.occupationId);
  const era   = data.era === "modern" ? "Moderno" : "Anos 1920";
  const credit = data.occupationSkills?.nivel_credito ?? 0;
  const tier   = creditTierLabel(credit);

  const allSkillPoints: Record<string, number> = {};
  for (const [k, v] of Object.entries(data.occupationSkills ?? {})) allSkillPoints[k] = (allSkillPoints[k] ?? 0) + v;
  for (const [k, v] of Object.entries(data.interestSkills   ?? {})) allSkillPoints[k] = (allSkillPoints[k] ?? 0) + v;

  const notableSkills = SKILLS
    .filter((s) => (allSkillPoints[s.id] ?? 0) > 0)
    .map((s) => ({
      ...s,
      total: getSkillBase(s, attrs.edu, attrs.des) + (allSkillPoints[s.id] ?? 0),
    }))
    .sort((a, b) => b.total - a.total);

  const bg = data.background ?? {};
  const weapons = WEAPONS.filter((w) => data.weapons?.includes(w.id));
  const bgEntries = Object.entries(bg).filter(([, v]) => v);

  const edit = (step: number, label: string) =>
    onEdit ? (
      <Button variant="ghost" size="sm" icon={<Pencil />} aria-label={`Corrigir ${label}`} onClick={() => onEdit(step)}>Corrigir</Button>
    ) : null;

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <Panel tone="glow" eyebrow="Etapa 5 · Conferência" title={data.name} actions={edit(STEP.attrs, "identidade")}>
        <div className="k-row" style={{ marginBottom: "var(--sp-4)" }}>
          <Badge tone="accent">{occ?.name ?? data.occupationId ?? "Sem ocupação"}</Badge>
          <Badge>{era}</Badge>
          <Badge>{age} anos</Badge>
          <Badge tone="gold">Crédito {credit} · {tier}</Badge>
        </div>
        <div className="k-grid k-stagger" style={{ "--k-min": "130px" } as React.CSSProperties}>
          {[
            { k: "Pontos de Vida", v: String(calcPV(attrs)), accent: true },
            { k: "Pontos de Magia", v: String(calcPM(attrs)), accent: true },
            { k: "Sanidade", v: String(attrs.pod) },
            { k: "Sorte", v: String(attrs.sorte) },
            { k: "Movimento", v: String(calcMOV(attrs, age)) },
            { k: "Dano extra", v: calcDamageBonus(attrs) },
            { k: "Corpo", v: `${calcCorpo(attrs) > 0 ? "+" : ""}${calcCorpo(attrs)}` },
          ].map((s, i) => (
            <div key={s.k} style={{ "--i": i } as React.CSSProperties}><Stat label={s.k} value={s.v} accent={s.accent} /></div>
          ))}
        </div>
      </Panel>

      <Panel title="Características" actions={edit(STEP.attrs, "características")}>
        <div className="cf-orbs">
          {ATTR_KEYS.map((k) => (
            <Orb key={k} label={ATTR_ABBR[k]} value={attrs[k]} mod={`½ ${half(attrs[k])} · ⅕ ${fifth(attrs[k])}`} title={ATTR_LABELS[k]} />
          ))}
        </div>
      </Panel>

      <div className="k-split" style={{ "--k-aside": "420px" } as React.CSSProperties}>
        <Panel
          title="Perícias com pontos"
          actions={<><Badge>{notableSkills.length}</Badge>{edit(STEP.skills, "perícias")}</>}
        >
          <ul className="cf-rows">
            {notableSkills.map((s) => (
              <li key={s.id}><span>{s.name}</span><b className="k-num">{s.total}%</b></li>
            ))}
          </ul>
        </Panel>

        <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
          {weapons.length > 0 && (
            <Panel title="Armas" actions={<><Badge>{weapons.length}</Badge>{edit(STEP.equip, "armas")}</>}>
              <ul className="cf-rows">
                {weapons.map((w) => (
                  <li key={w.id}><span>{w.name}</span><b>{w.damage}{w.addDB ? "+DX" : ""}{w.halfDB ? "+½DX" : ""}</b></li>
                ))}
              </ul>
            </Panel>
          )}

          {data.equipment?.trim() && (
            <Panel title="Pertences" actions={edit(STEP.equip, "pertences")}>
              <pre className="cf-pre">{data.equipment.trim()}</pre>
            </Panel>
          )}

          {bgEntries.length > 0 && (
            <Panel title="Passado" actions={edit(STEP.bg, "passado")}>
              {bgEntries.map(([k, v]) => (
                <div key={k} className="cf-quote">
                  <span className="k-field__label">{BG_LABELS[k] ?? k}</span>
                  <p>{v as string}</p>
                </div>
              ))}
            </Panel>
          )}
        </div>
      </div>
    </div>
  );
}
