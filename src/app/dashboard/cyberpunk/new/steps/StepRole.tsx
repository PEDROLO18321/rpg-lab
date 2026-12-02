"use client";

import { useRef } from "react";
import { ROLES, ROLE_KITS, ROLE_SKILL_PACKAGES, STARTING_ROLE_RANK, getSkillDef, type RoleKey } from "@/lib/cyberpunk/data";
import { CYBERWARE_MAP } from "@/lib/cyberpunk/cyberware";
import { WEAPONS_MAP } from "@/lib/cyberpunk/weapons";
import { Field } from "@/components/ui/Field";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, Glyph, revealPage } from "@/components/creation/Codex";
import { labelStyle } from "../../ui";
import { statsForMethod, type WizardData } from "../wizardModel";
import { randomCyberpunkName } from "@/lib/cyberpunk/names";
import { Button } from "@/components/ui/Button";
import { ROLE_GLYPH } from "./glyphs";
import "./cyberpunk-steps.css";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

function skillName(key: string): string {
  const def = getSkillDef(key);
  return def ? def.name.replace(/ \(especificar\)/, "") : key;
}

export function StepRole({ data, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  // O papel já nasce escolhido (Solo), então a página nunca fica vazia.
  const role = ROLES.find((r) => r.key === data.role) ?? ROLES[0];
  const nameOk = data.name.trim().length > 0;

  function pick(key: RoleKey) {
    // Os d10 já rolados continuam valendo: o papel novo só troca a tabela lida.
    onChange({ role: key, skills: data.method === "complete" ? data.skills : {}, choices: {}, kitSel: {}, stats: data.method === "complete" ? data.stats : statsForMethod(data, data.method, key) });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  const kit = ROLE_KITS[role.key];
  const topSkills = Object.entries(ROLE_SKILL_PACKAGES[role.key])
    .sort((a, b) => b[1] - a[1] || skillName(a[0]).localeCompare(skillName(b[0]), "pt"))
    .slice(0, 6);
  const kitWeapons = kit.weapons.map((w) => WEAPONS_MAP[w.key]?.name).filter((n): n is string => !!n);
  const kitCyber = kit.cyberware.map((c) => CYBERWARE_MAP[c.key]?.name).filter((n): n is string => !!n);

  return (
    <div className="wz-stack cps">
      <StepHeading
        kicker="Passo 1 · Papel"
        title={<>Nome e <em>papel</em></>}
        lead="O papel define o que seu edgerunner faz melhor e dá uma habilidade exclusiva. Todo personagem inicial começa com Grau 4 nela."
      />

      <CodexSection
        act title="Nome do edgerunner" badge="Obrigatório"
        aside={<span className="wz-counter" data-done={nameOk ? "" : undefined}>{nameOk ? "Nome definido" : "Falta o nome"}</span>}
      >
        <div className="cps-name">
          <Field label="Nome do edgerunner" style={labelStyle}>
            <input
              className="ui-input"
              value={data.name} maxLength={60} placeholder="Ex.: Ravi Okafor"
              onChange={(e) => onChange({ name: e.target.value })}
            />
          </Field>
          <Button type="button" variant="secondary" icon="dice" onClick={() => onChange({ name: randomCyberpunkName() })}>
            Sortear
          </Button>
        </div>
      </CodexSection>

      <Codex
        label="Papéis"
        count={ROLES.length}
        options={ROLES.map((r) => (
          <CodexOption
            key={r.key}
            glyph={ROLE_GLYPH[r.key] ?? "user"}
            name={r.name}
            meta={r.abilityName}
            selected={data.role === r.key}
            onSelect={() => pick(r.key as RoleKey)}
          />
        ))}
      >
        <article key={role.key} ref={pageRef} className="cx-page" aria-label={role.name}>
          <CodexHero
            emblem={<Glyph name={ROLE_GLYPH[role.key] ?? "user"} size={76} on />}
            kicker="Papel"
            name={role.name}
            desc={role.nameEn !== role.name ? role.nameEn : undefined}
            facts={[
              { k: "Habilidade", v: role.abilityName, accent: true },
              { k: "Grau inicial", v: String(STARTING_ROLE_RANK) },
            ]}
          />
          <div className="cx-body">
            <CodexSection title="Habilidade de papel">
              <ul className="cx-feats cx-feats--1">
                <li className="cx-feat">
                  <div>
                    <b>{role.abilityName}</b>
                    <span>{role.abilityShort}</span>
                  </div>
                </li>
              </ul>
            </CodexSection>

            <CodexSection title="Perícias de destaque" note="As maiores do pacote fixo deste papel (métodos Streetrat e Edgerunner).">
              <div className="wz-chips">
                {topSkills.map(([k, lvl]) => (
                  <span key={k} className="wz-tag wz-tag--accent">{skillName(k)} {lvl}</span>
                ))}
              </div>
            </CodexSection>

            <CodexSection title="Kit inicial" note="Entra de graça nos métodos Streetrat e Edgerunner; você ajusta no passo de equipamento.">
              <dl className="cx-dl">
                <dt>Armas</dt>
                <dd>{kitWeapons.map((n) => <span key={n} className="wz-tag">{n}</span>)}</dd>
                <dt>Ciberware</dt>
                <dd>{kitCyber.map((n) => <span key={n} className="wz-tag">{n}</span>)}</dd>
              </dl>
            </CodexSection>
          </div>
        </article>
      </Codex>
    </div>
  );
}
