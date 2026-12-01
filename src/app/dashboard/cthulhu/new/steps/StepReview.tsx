"use client";

import {
  ATTR_ABBR, ATTR_LABELS, SKILLS, OCCUPATIONS,
  calcPV, calcPM, calcMOV, calcDamageBonus, calcCorpo,
  getSkillBase, WEAPONS,
  type AttrKey,
} from "@/lib/cthulhu/data";

function creditTierLabel(cr: number): string {
  if (cr <= 0) return "Pobretão";
  if (cr < 10)  return "Pobre";
  if (cr < 50)  return "Médio";
  if (cr < 90)  return "Abastado";
  if (cr < 100) return "Rico";
  return "Ricaço";
}
import { StepHeading } from "@/components/creation/WizardShell";
import type { WizardData } from "../CthulhuWizard";
import "./cthulhu-steps.css";

const ATTR_KEYS: AttrKey[] = ["for", "con", "tam", "des", "apa", "int", "pod", "edu"];

interface Props {
  data: Partial<WizardData>;
}

export function StepReview({ data }: Props) {
  if (!data.attrs || !data.name) {
    return (
      <div className="ct-empty">
        Dados incompletos. Volte e preencha as etapas anteriores.
      </div>
    );
  }

  const attrs = data.attrs;
  const age   = data.age ?? 25;
  const occ   = OCCUPATIONS.find((o) => o.id === data.occupationId);
  const era   = data.era === "modern" ? "Moderno" : "Anos 1920";

  const allSkillPoints: Record<string, number> = {};
  for (const [k, v] of Object.entries(data.occupationSkills ?? {})) allSkillPoints[k] = (allSkillPoints[k] ?? 0) + v;
  for (const [k, v] of Object.entries(data.interestSkills   ?? {})) allSkillPoints[k] = (allSkillPoints[k] ?? 0) + v;

  const notableSkills = SKILLS
    .filter((s) => (allSkillPoints[s.id] ?? 0) > 0)
    .map((s) => ({
      ...s,
      added: allSkillPoints[s.id] ?? 0,
      total: getSkillBase(s, attrs.edu, attrs.des) + (allSkillPoints[s.id] ?? 0),
    }))
    .sort((a, b) => b.total - a.total);

  const bg = data.background ?? {};

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Etapa 5"
        title={<>Revisão e <em>Criação</em></>}
        lead="Confirme os dados do seu investigador antes de criar."
      />

      <Card title="Identidade">
        <Row label="Nome"           value={data.name} />
        <Row label="Ocupação"       value={occ?.name ?? data.occupationId ?? "—"} />
        <Row label="Era"            value={era} />
        <Row label="Idade"          value={`${age} anos`} />
        <Row label="Nível de Crédito" value={`${data.occupationSkills?.nivel_credito ?? 0} — ${creditTierLabel(data.occupationSkills?.nivel_credito ?? 0)}`} />
      </Card>

      <Card title="Atributos">
        <div className="ct-mini-grid">
          {ATTR_KEYS.map((k) => (
            <div key={k} className="ct-mini">
              <span className="ct-mini__k"><b>{ATTR_ABBR[k]}</b>{ATTR_LABELS[k]}</span>
              <span className="ct-mini__v">{attrs[k]}</span>
            </div>
          ))}
          <div className="ct-mini">
            <span className="ct-mini__k"><b className="is-muted">SORTE</b>Sorte</span>
            <span className="ct-mini__v">{attrs.sorte}</span>
          </div>
        </div>

        <div className="ct-mini-grid ct-mini-grid--stats">
          {[
            { l: "PV Máx",      v: calcPV(attrs) },
            { l: "PM Máx",      v: calcPM(attrs) },
            { l: "Sanidade",    v: attrs.pod },
            { l: "Movimento",   v: calcMOV(attrs, age) },
            { l: "Dano Extra",  v: calcDamageBonus(attrs) },
            { l: "Corpo",       v: `${calcCorpo(attrs) > 0 ? "+" : ""}${calcCorpo(attrs)}` },
          ].map(({ l, v }) => (
            <div key={l} className="wz-stat wz-stat--accent">
              <div className="wz-stat__k">{l}</div>
              <div className="wz-stat__v">{v}</div>
            </div>
          ))}
        </div>
      </Card>

      {notableSkills.length > 0 && (
        <Card title={`Perícias Distribuídas (${notableSkills.length})`}>
          <div className="ct-mini-grid ct-mini-grid--sm">
            {notableSkills.map((s) => (
              <div key={s.id} className="ct-mini">
                <span className="ct-mini__k">{s.name}</span>
                <span className="ct-mini__v ct-mini__v--accent">{s.total}%</span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {Object.values(bg).some(Boolean) && (
        <Card title="Antecedentes">
          {Object.entries(bg).filter(([, v]) => v).map(([k, v]) => (
            <div key={k}>
              <div className="ct-bg-k">{k.replace(/([A-Z])/g, " $1").trim()}</div>
              <p className="ct-bg-v">{v as string}</p>
            </div>
          ))}
        </Card>
      )}

      {(data.weapons?.length ?? 0) > 0 && (
        <Card title="Armas">
          {WEAPONS.filter((w) => data.weapons?.includes(w.id)).map((w) => (
            <Row key={w.id} label={w.name} value={`${w.damage}${w.addDB ? "+DX" : ""}${w.halfDB ? "+½DX" : ""}`} />
          ))}
        </Card>
      )}

      {data.equipment?.trim() && (
        <Card title="Equipamento e Posses">
          <pre className="ct-pre">{data.equipment.trim()}</pre>
        </Card>
      )}
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="ct-paper ct-panel">
      <div className="ct-panel__head">
        <span className="ct-panel__title">{title}</span>
      </div>
      <div className="ct-panel__body ct-review-rows">{children}</div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="ct-row">
      <span className="ct-row__k">{label}</span>
      <span className="ct-row__v">{value}</span>
    </div>
  );
}
