"use client";

import { STATS, getRole, getSkillDef } from "@/lib/cyberpunk/data";
import { validateCompletePackage } from "@/lib/cyberpunk/creation";
import { Icon } from "@/components/ui/Icon";
import { StepHeading } from "@/components/creation/WizardShell";
import { derived, equipmentBudget, equipmentCost, finalSkills, resolveEquipment, languageKey, type WizardData } from "../wizardModel";
import "./cyberpunk-steps.css";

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

export function StepReview({ data }: { data: WizardData }) {
  const role = getRole(data.role);
  const problems = reviewProblems(data);
  const stats = data.stats;
  const d = stats ? derived(stats, data) : null;
  const eq = resolveEquipment(data);
  const skills = Object.entries(finalSkills(data)).sort((a, b) => skillLabel(a[0]).localeCompare(skillLabel(b[0]), "pt"));
  const lp = data.lifepath;

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 6" title={<><em>Revisão</em></>}
        lead="Confira tudo antes de criar. Depois, qualquer coisa pode ser ajustada na ficha."
      />

      {problems.length > 0 && (
        <div className="wz-callout wz-callout--danger">
          <Icon name="alert" size={16} />
          <div>
            <p className="cps-cap" style={{ color: "var(--danger)" }}>Ainda falta resolver</p>
            <ul className="cps-review-list">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
        </div>
      )}

      <Card title={data.name.trim() || "Sem nome"} lead>
        <p className="cps-review-sub">
          {role?.name} · Grau 4 · {role?.abilityName} · método {data.method === "complete" ? "Pacote Completo" : data.method === "edgerunner" ? "Edgerunner" : "Streetrat"}
        </p>
      </Card>

      {stats && d && (
        <Card title="Atributos e derivados">
          <div className="cps-results">
            {STATS.map((s) => (
              <div key={s.key} className="wz-stat wz-stat--accent" style={{ textAlign: "center" }}>
                <span className="wz-stat__k">{s.short}</span>
                <span className="wz-stat__v" style={{ fontFamily: "var(--font-cinzel), serif" }}>{stats[s.key]}</span>
              </div>
            ))}
          </div>
          <p className="cps-review-line">
            HP <b>{d.hp}</b> · Humanidade <b>{d.humanity}</b>/{d.humanityMax} · Salvaguarda <b>{stats.body}</b>
          </p>
        </Card>
      )}

      <Card title={`Perícias (${skills.length})`}>
        <p className="cps-review-line">
          {skills.map(([k, v]) => `${skillLabel(k)} ${v}`).join(" · ")}
        </p>
      </Card>

      <Card title="Equipamento">
        <p className="cps-review-line">
          {eq.weapons.length} arma(s) · {eq.gear.length} item(ns) · {eq.cyberware.length} peça(s) de ciberware
          {eq.armorHead || eq.armorBody || eq.shield ? " · armadura" : ""}
        </p>
      </Card>

      {(lp.origin || lp.personality) && (
        <Card title="Caminho de vida">
          <p className="cps-review-line">
            {[lp.origin, lp.language && `idioma ${lp.language}`, lp.personality, lp.goal].filter(Boolean).join(" · ")}
          </p>
        </Card>
      )}
    </div>
  );
}

function Card({ title, lead, children }: { title: string; lead?: boolean; children: React.ReactNode }) {
  return (
    <div className={lead ? "wz-detail" : "wz-card"} style={lead ? { gap: 8 } : undefined}>
      {lead
        ? <p className="cps-review-name">{title}</p>
        : <p className="wz-label" style={{ margin: 0 }}>{title}</p>}
      {children}
    </div>
  );
}
