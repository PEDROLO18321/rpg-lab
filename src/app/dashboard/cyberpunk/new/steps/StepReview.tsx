"use client";

import { Pencil } from "lucide-react";
import { STATS, STARTING_ROLE_RANK, getRole, getSkillDef } from "@/lib/cyberpunk/data";
import { validateCompletePackage } from "@/lib/cyberpunk/creation";
import { Badge, Button, Note, Orb, Panel, Stat } from "@/components/kit";
import { StepHead } from "../ForgeFrame";
import { derived, equipmentBudget, equipmentCost, finalSkills, resolveEquipment, languageKey, type WizardData } from "../wizardModel";
import { FALLBACK_ROLE_ICON, ROLE_ICON } from "./glyphs";

// Índices das etapas da Forja, para os botões "Mudar".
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
  const RoleIcon = ROLE_ICON[data.role] ?? FALLBACK_ROLE_ICON;
  const problems = reviewProblems(data);
  const stats = data.stats;
  const d = stats ? derived(stats, data) : null;
  const eq = resolveEquipment(data);
  const skills = Object.entries(finalSkills(data)).sort((a, b) => skillLabel(a[0]).localeCompare(skillLabel(b[0]), "pt"));
  const lp = data.lifepath;
  const lifeLine = [lp.origin, lp.language && `idioma ${lp.language}`, lp.personality, lp.goal].filter(Boolean).join(" · ");

  return (
    <>
      <StepHead
        n={6} title="Conferência"
        lead="Dê uma última olhada. Depois de criada, a ficha continua editável em qualquer detalhe."
      />

      {problems.length > 0 && (
        <Note tone="bad">
          <b>Antes de forjar, resolva:</b>
          <ul className="cpf-problems">{problems.map((p) => <li key={p}>{p}</li>)}</ul>
        </Note>
      )}

      <Panel tone="glow">
        <div className="cpf-review-top">
          <span className="cpf-role__icon" style={{ width: 64, height: 64 }}><RoleIcon aria-hidden /></span>
          <div className="cpf-review-top__id">
            <span className="k-eyebrow">Grau {STARTING_ROLE_RANK} · {METHOD_NAME[data.method]}</span>
            <h3 className="cpf-review-top__name">{data.name.trim() || "Sem nome ainda"}</h3>
            <p className="k-text">{role?.name} · {role?.abilityName}</p>
          </div>
          <EditButton step={STEP.role} label="nome e papel" onEdit={onEdit} />
        </div>
        {stats && d && (
          <div className="k-grid" style={{ "--k-min": "150px", marginTop: "var(--sp-5, 20px)" } as React.CSSProperties}>
            <Stat accent label="HP" value={d.hp} />
            <Stat accent label="Humanidade" value={`${d.humanity}/${d.humanityMax}`} />
            <Stat label="Salvaguarda" value={stats.body} />
          </div>
        )}
      </Panel>

      {stats && (
        <Panel title="Atributos" actions={<EditButton step={STEP.stats} label="atributos" onEdit={onEdit} />}>
          <div className="cpf-orbs">
            {STATS.map((s) => <Orb key={s.key} label={`${s.short} · ${s.name}`} value={stats[s.key]} />)}
          </div>
        </Panel>
      )}

      <Panel title={`Perícias (${skills.length})`} actions={<EditButton step={STEP.skills} label="perícias" onEdit={onEdit} />}>
        <div className="cpf-chips">
          {skills.map(([k, v]) => <Badge key={k} tone="accent">{skillLabel(k)} {v}</Badge>)}
        </div>
      </Panel>

      <div className="k-grid" style={{ "--k-min": "300px" } as React.CSSProperties}>
        <Panel title="Equipamento" actions={<EditButton step={STEP.equip} label="equipamento" onEdit={onEdit} />}>
          <div className="cpf-chips">
            <Badge>{eq.weapons.length} arma(s)</Badge>
            <Badge>{eq.gear.length} item(ns)</Badge>
            <Badge>{eq.cyberware.length} peça(s) de ciberware</Badge>
            {(eq.armorHead || eq.armorBody || eq.shield) && <Badge>armadura</Badge>}
          </div>
        </Panel>

        {(lp.origin || lp.personality) && (
          <Panel title="Passado" actions={<EditButton step={STEP.lifepath} label="passado" onEdit={onEdit} />}>
            <p className="k-text">{lifeLine}</p>
          </Panel>
        )}
      </div>
    </>
  );
}

function EditButton({ step, label, onEdit }: { step: number; label: string; onEdit?: (step: number) => void }) {
  if (!onEdit) return null;
  return (
    <Button variant="ghost" size="sm" icon={<Pencil />} aria-label={`Mudar ${label}`} onClick={() => onEdit(step)}>
      Mudar
    </Button>
  );
}
