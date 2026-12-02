"use client";

import { STATS, STARTING_ROLE_RANK, getRole, getSkillDef } from "@/lib/cyberpunk/data";
import { validateCompletePackage } from "@/lib/cyberpunk/creation";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { derived, equipmentBudget, equipmentCost, finalSkills, resolveEquipment, languageKey, type WizardData } from "../wizardModel";
import { METHOD_GLYPH, ROLE_GLYPH, STAT_GLYPH } from "./glyphs";
import "./cyberpunk-steps.css";

// Índices dos passos do assistente, para os botões "Editar".
const STEP = { role: 0, stats: 1, skills: 2, lifepath: 3, equip: 4 } as const;

const METHOD_NAME = { complete: "Pacote Completo", edgerunner: "Edgerunner", streetrat: "Streetrat" } as const;

function skillLabel(key: string): string {
  const def = getSkillDef(key);
  const base = def ? def.name.replace(/ \(especificar\)/, "") : key;
  const i = key.indexOf(":");
  return i < 0 ? base : `${base}: ${key.slice(i + 1)}`;
}

/** Problemas que impedem criar. O servidor repete a conta do Pacote Completo. */
export function reviewProblems(data: WizardData): string[] {
  const out: string[] = [];
  if (!data.name.trim()) out.push("Dê um nome ao edgerunner.");
  if (!data.stats) { out.push("Defina os atributos."); return out; }
  if (data.method === "complete") {
    const free = data.lifepath.language ? languageKey(data.lifepath.language) : undefined;
    const check = validateCompletePackage({ stats: data.stats, skills: finalSkills(data), freeLanguageKey: free });
    if (!check.complete) out.push(...check.errors, ...(check.valid ? [`Gaste todos os pontos (atributos: ${check.statPointsLeft}, perícias: ${check.skillPointsLeft}).`] : []));
  }
  if (equipmentCost(data) > equipmentBudget(data)) out.push(`O equipamento passa do orçamento de ${equipmentBudget(data)} eb.`);
  return out;
}

export function StepReview({ data, onEdit }: { data: WizardData; onEdit?: (step: number) => void }) {
  const role = getRole(data.role);
  const problems = reviewProblems(data);
  const stats = data.stats;
  const d = stats ? derived(stats, data) : null;
  const eq = resolveEquipment(data);
  const skills = Object.entries(finalSkills(data)).sort((a, b) => skillLabel(a[0]).localeCompare(skillLabel(b[0]), "pt"));
  const lp = data.lifepath;
  const lifeLine = [lp.origin, lp.language && `idioma ${lp.language}`, lp.personality, lp.goal].filter(Boolean).join(" · ");

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 6 · Revisão" title={<><em>Revisão</em> do edgerunner</>}
        lead="Confira tudo antes de criar. Depois, qualquer coisa pode ser ajustada na ficha."
      />

      {problems.length > 0 && (
        <div className="wz-callout wz-callout--danger">
          <Icon name="alert" size={16} />
          <div>
            <p className="cps-cap cps-cap--danger">Ainda falta resolver</p>
            <ul className="cps-review-list">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
      )}

      <header className="cps-rv">
        <div className="cps-rv__top">
          <div className="cps-rv__id">
            <span className="cps-rv__kicker">Ficha · Grau {STARTING_ROLE_RANK}</span>
            <h3 className="cps-rv__name">
              {data.name.trim() || <span className="cps-rv__noname">Sem nome</span>}
            </h3>
            <p className="cps-rv__sub">{role?.name} · {role?.abilityName}</p>
            <EditButton step={STEP.role} label="nome e papel" onEdit={onEdit} />
          </div>
          <ul className="cps-crests">
            <li className="cps-crest">
              <Glyph name={ROLE_GLYPH[data.role] ?? "user"} size={64} on />
              <span className="cps-crest__k">Papel</span>
              <span className="cps-crest__v">{role?.name ?? "—"}</span>
            </li>
            <li className="cps-crest">
              <Glyph name={METHOD_GLYPH[data.method] ?? "dice"} size={64} on />
              <span className="cps-crest__k">Método</span>
              <span className="cps-crest__v">{METHOD_NAME[data.method]}</span>
            </li>
          </ul>
        </div>

        {stats && d && (
          <dl className="cps-rv__stats">
            <RvStat k="HP" v={String(d.hp)} accent />
            <RvStat k="Humanidade" v={`${d.humanity}/${d.humanityMax}`} accent />
            <RvStat k="Salvaguarda" v={String(stats.body)} />
          </dl>
        )}
      </header>

      {stats && (
        <CodexSection title="Atributos" aside={<EditButton step={STEP.stats} label="atributos" onEdit={onEdit} />}>
          <div className="cps-attrs">
            {STATS.map((s) => (
              <div key={s.key} className="cps-attr cps-attr--ro" data-high={stats[s.key] >= 6 ? "" : undefined}>
                <span className="cps-attr__top">
                  <Icon name={STAT_GLYPH[s.key] ?? "star"} size={20} />
                  <span className="cps-attr__id">
                    <span className="cps-attr__short">{s.short}</span>
                    <span className="cps-attr__name">{s.name}</span>
                  </span>
                </span>
                <b className="cps-attr__v">{stats[s.key]}</b>
              </div>
            ))}
          </div>
        </CodexSection>
      )}

      <CodexSection title={`Perícias (${skills.length})`} aside={<EditButton step={STEP.skills} label="perícias" onEdit={onEdit} />}>
        <div className="wz-chips">
          {skills.map(([k, v]) => <span key={k} className="wz-tag wz-tag--accent">{skillLabel(k)} {v}</span>)}
        </div>
      </CodexSection>

      <CodexSection title="Equipamento" aside={<EditButton step={STEP.equip} label="equipamento" onEdit={onEdit} />}>
        <p className="cps-review-line">
          {eq.weapons.length} arma(s) · {eq.gear.length} item(ns) · {eq.cyberware.length} peça(s) de ciberware
          {eq.armorHead || eq.armorBody || eq.shield ? " · armadura" : ""}
        </p>
      </CodexSection>

      {(lp.origin || lp.personality) && (
        <CodexSection title="Caminho de vida" aside={<EditButton step={STEP.lifepath} label="caminho de vida" onEdit={onEdit} />}>
          <p className="cps-review-line">{lifeLine}</p>
        </CodexSection>
      )}

    </div>
  );
}

function EditButton({ step, label, onEdit }: { step: number; label: string; onEdit?: (step: number) => void }) {
  if (!onEdit) return null;
  return (
    <Button variant="ghost" size="sm" icon="arrowLeft" aria-label={`Editar ${label}`} onClick={() => onEdit(step)}>
      Editar
    </Button>
  );
}

function RvStat({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="cps-rv__stat" data-accent={accent || undefined}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
