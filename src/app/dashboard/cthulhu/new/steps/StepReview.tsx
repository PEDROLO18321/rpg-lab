"use client";

import {
  ATTR_ABBR, ATTR_LABELS, SKILLS, OCCUPATIONS,
  calcPV, calcPM, calcMOV, calcDamageBonus, calcCorpo,
  getSkillBase, WEAPONS, half, fifth,
  type AttrKey,
} from "@/lib/cthulhu/data";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import type { IconName } from "@/components/ui/Icon";
import type { WizardData } from "../CthulhuWizard";
import { ATTR_GLYPH, ERA_GLYPH, OCCUPATION_GLYPH } from "./glyphs";
import "./cthulhu-steps.css";

function creditTierLabel(cr: number): string {
  if (cr <= 0) return "Pobretão";
  if (cr < 10)  return "Pobre";
  if (cr < 50)  return "Médio";
  if (cr < 90)  return "Abastado";
  if (cr < 100) return "Rico";
  return "Ricaço";
}

const ATTR_KEYS: AttrKey[] = ["for", "con", "tam", "des", "apa", "int", "pod", "edu"];

// Índices dos passos do assistente, para os botões "Editar".
const STEP = { attrs: 0, skills: 1, bg: 2, equip: 3 } as const;

const BG_LABELS: Record<string, string> = {
  personalDescription:  "Descrição Pessoal",
  ideology:             "Ideologia / Crenças",
  significantPeople:    "Pessoas Significativas",
  meaningfulLocations:  "Locais Importantes",
  treasuredPossessions: "Pertences Queridos",
  traits:               "Características",
  backstory:            "História",
  injuries:             "Ferimentos e Cicatrizes",
};

interface Props {
  data: Partial<WizardData>;
  onEdit?: (step: number) => void;
}

export function StepReview({ data, onEdit }: Props) {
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
  const credit = data.occupationSkills?.nivel_credito ?? 0;
  const tier   = creditTierLabel(credit);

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

  const subtitle = [occ?.name ?? data.occupationId, era, `${age} anos`].filter(Boolean).join(" · ");

  const crests: { glyph: IconName; kind: string; name: string }[] = [
    { glyph: (data.occupationId && OCCUPATION_GLYPH[data.occupationId]) || "briefcase", kind: "Ocupação", name: occ?.name ?? "—" },
    { glyph: ERA_GLYPH[data.era ?? "1920s"] ?? "hourglass", kind: "Era", name: era },
    { glyph: "banknote", kind: "Crédito", name: `${credit} · ${tier}` },
  ];

  const stats = [
    { k: "PV Máximo",  v: String(calcPV(attrs)), accent: true },
    { k: "PM Máximo",  v: String(calcPM(attrs)), accent: true },
    { k: "Sanidade",   v: String(attrs.pod) },
    { k: "Movimento",  v: String(calcMOV(attrs, age)) },
    { k: "Dano Extra", v: calcDamageBonus(attrs) },
    { k: "Corpo",      v: `${calcCorpo(attrs) > 0 ? "+" : ""}${calcCorpo(attrs)}` },
  ];

  const cells: { key: string; abbr: string; name: string; val: number }[] = [
    ...ATTR_KEYS.map((k) => ({ key: k as string, abbr: ATTR_ABBR[k], name: ATTR_LABELS[k], val: attrs[k] })),
    { key: "sorte", abbr: "SORTE", name: "Sorte", val: attrs.sorte },
  ];

  const weapons = WEAPONS.filter((w) => data.weapons?.includes(w.id));
  const bgEntries = Object.entries(bg).filter(([, v]) => v);

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 5 · Revisão"
        title={<>Revisão e <em>Criação</em></>}
        lead="Confirme os dados do seu investigador antes de criar."
      />

      {/* Cabeçalho da ficha */}
      <header className="rv-hero">
        <div className="rv-hero__top">
          <div className="rv-hero__id">
            <span className="rv-hero__kicker">Ficha · Investigador</span>
            <h3 className="rv-hero__name">{data.name}</h3>
            <p className="rv-hero__sub">{subtitle}</p>
          </div>
          <ul className="rv-crests">
            {crests.map((c) => (
              <li key={c.kind} className="rv-crest">
                <Glyph name={c.glyph} size={64} on />
                <span className="rv-crest__k">{c.kind}</span>
                <span className="rv-crest__v">{c.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <dl className="rv-stats">
          {stats.map((s) => (
            <div key={s.k} className="rv-stat" data-accent={s.accent || undefined}>
              <dt>{s.k}</dt>
              <dd>{s.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      <CodexSection title="Atributos" aside={<EditButton step={STEP.attrs} label="atributos" onEdit={onEdit} />}>
        <div className="rv-abils">
          {cells.map((c) => (
            <div key={c.key} className="rv-abil">
              <Glyph name={ATTR_GLYPH[c.key]} size={32} />
              <span className="rv-abil__k">{c.abbr}</span>
              <span className="rv-abil__v">{c.val}</span>
              <span className="rv-abil__f">½ {half(c.val)} · ⅕ {fifth(c.val)}</span>
              <span className="rv-abil__n">{c.name}</span>
            </div>
          ))}
        </div>
      </CodexSection>

      <div className="rv-two">
        <div className="rv-col">
          <CodexSection title="Identidade" aside={<EditButton step={STEP.attrs} label="identidade" onEdit={onEdit} />}>
            <ul className="rv-rows rv-rows--1">
              <Row label="Nome" value={data.name} />
              <Row label="Era" value={era} />
              <Row label="Idade" value={`${age} anos`} />
            </ul>
          </CodexSection>

          <CodexSection title="Ocupação" badge={occ?.name} aside={<EditButton step={STEP.skills} label="ocupação" onEdit={onEdit} />}>
            <ul className="rv-rows rv-rows--1">
              <Row label="Ocupação" value={occ?.name ?? data.occupationId ?? "—"} />
              <Row label="Nível de Crédito" value={`${credit} — ${tier}`} />
            </ul>
          </CodexSection>

          {weapons.length > 0 && (
            <CodexSection title="Armas" badge={String(weapons.length)} aside={<EditButton step={STEP.equip} label="armas" onEdit={onEdit} />}>
              <ul className="rv-rows rv-rows--1">
                {weapons.map((w) => (
                  <Row key={w.id} label={w.name} value={`${w.damage}${w.addDB ? "+DX" : ""}${w.halfDB ? "+½DX" : ""}`} />
                ))}
              </ul>
            </CodexSection>
          )}

          {data.equipment?.trim() && (
            <CodexSection title="Equipamento e Posses" aside={<EditButton step={STEP.equip} label="equipamento" onEdit={onEdit} />}>
              <pre className="ct-pre">{data.equipment.trim()}</pre>
            </CodexSection>
          )}
        </div>

        <div className="rv-col">
          {notableSkills.length > 0 && (
            <CodexSection
              title="Perícias Distribuídas"
              badge={String(notableSkills.length)}
              aside={<EditButton step={STEP.skills} label="perícias" onEdit={onEdit} />}
            >
              <ul className="rv-rows">
                {notableSkills.map((s) => (
                  <li key={s.id} className="rv-row" data-on="">
                    <span>{s.name}</span>
                    <b>{s.total}%</b>
                  </li>
                ))}
              </ul>
            </CodexSection>
          )}

          {bgEntries.length > 0 && (
            <CodexSection title="Antecedentes" aside={<EditButton step={STEP.bg} label="antecedentes" onEdit={onEdit} />}>
              {bgEntries.map(([k, v]) => (
                <div key={k} className="rv-q">
                  <span className="rv-q__k">{BG_LABELS[k] ?? k}</span>
                  <blockquote className="cx-quote" data-long>{v as string}</blockquote>
                </div>
              ))}
            </CodexSection>
          )}
        </div>
      </div>

      <div className="wz-callout">
        <div>
          Tudo certo? Clique em{" "}
          <strong>Criar Investigador</strong> para salvar.
        </div>
      </div>
    </div>
  );
}

// Sem onEdit (revisão somente leitura) o botão simplesmente não existe.
function EditButton({ step, label, onEdit }: { step: number; label: string; onEdit?: (step: number) => void }) {
  if (!onEdit) return null;
  return (
    <Button variant="ghost" size="sm" icon="arrowLeft" aria-label={`Editar ${label}`} onClick={() => onEdit(step)}>
      Editar
    </Button>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <li className="rv-row">
      <span>{label}</span>
      <b>{value}</b>
    </li>
  );
}
