"use client";

import { Dices } from "lucide-react";
import { ROLES, ROLE_KITS, ROLE_SKILL_PACKAGES, STARTING_ROLE_RANK, getSkillDef, type RoleKey } from "@/lib/cyberpunk/data";
import { CYBERWARE_MAP } from "@/lib/cyberpunk/cyberware";
import { WEAPONS_MAP } from "@/lib/cyberpunk/weapons";
import { randomCyberpunkName } from "@/lib/cyberpunk/names";
import { Badge, Button, Field, Input, Panel, Pick } from "@/components/kit";
import { StepHead } from "../ForgeFrame";
import { statsForMethod, type WizardData } from "../wizardModel";
import { FALLBACK_ROLE_ICON, ROLE_ICON } from "./glyphs";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

function skillName(key: string): string {
  const def = getSkillDef(key);
  return def ? def.name.replace(/ \(especificar\)/, "") : key;
}

export function StepRole({ data, onChange }: Props) {
  // O papel já nasce escolhido (Solo), então o painel de detalhe nunca fica vazio.
  const role = ROLES.find((r) => r.key === data.role) ?? ROLES[0];
  const RoleIcon = ROLE_ICON[role.key] ?? FALLBACK_ROLE_ICON;

  function pick(key: RoleKey) {
    // Os d10 já rolados continuam valendo: o papel novo só troca a tabela lida.
    onChange({
      role: key,
      skills: data.method === "complete" ? data.skills : {},
      choices: {}, kitSel: {},
      stats: data.method === "complete" ? data.stats : statsForMethod(data, data.method, key),
    });
  }

  const kit = ROLE_KITS[role.key];
  const topSkills = Object.entries(ROLE_SKILL_PACKAGES[role.key])
    .sort((a, b) => b[1] - a[1] || skillName(a[0]).localeCompare(skillName(b[0]), "pt"))
    .slice(0, 6);
  const kitWeapons = kit.weapons.map((w) => WEAPONS_MAP[w.key]?.name).filter((n): n is string => !!n);
  const kitCyber = kit.cyberware.map((c) => CYBERWARE_MAP[c.key]?.name).filter((n): n is string => !!n);

  return (
    <>
      <StepHead
        n={1} title="Nome e papel"
        lead={`O papel diz o que seu edgerunner faz melhor e dá uma habilidade que só ele tem. Todo personagem novo começa no Grau ${STARTING_ROLE_RANK} dela.`}
      />

      <Panel title="Como as ruas te chamam?" actions={<Badge tone={data.name.trim() ? "good" : "bad"}>{data.name.trim() ? "Nome definido" : "Falta o nome"}</Badge>}>
        <div className="cpf-inline">
          <Field label="Nome do edgerunner" htmlFor="cp-forge-name">
            <Input id="cp-forge-name" value={data.name} maxLength={60} placeholder="Ex.: Ravi Okafor" onChange={(e) => onChange({ name: e.target.value })} />
          </Field>
          <Button icon={<Dices />} onClick={() => onChange({ name: randomCyberpunkName() })}>Sortear nome</Button>
        </div>
      </Panel>

      <div className="k-split" style={{ "--k-aside": "400px" } as React.CSSProperties}>
        <div className="k-grid k-stagger" style={{ "--k-min": "230px", "--k-gap": "var(--sp-3)" } as React.CSSProperties} role="group" aria-label="Papéis">
          {ROLES.map((r, i) => {
            const Icon = ROLE_ICON[r.key] ?? FALLBACK_ROLE_ICON;
            return (
              <Pick key={r.key} selected={data.role === r.key} onClick={() => pick(r.key as RoleKey)} className="cpf-role" style={{ "--i": i } as React.CSSProperties}>
                <span className="cpf-role__icon"><Icon aria-hidden /></span>
                <span className="cpf-role__text">
                  <span className="cpf-role__name">{r.name}</span>
                  <span className="cpf-role__ability">{r.abilityName}</span>
                </span>
              </Pick>
            );
          })}
        </div>

        <aside className="cpf-aside" aria-label={`Detalhes de ${role.name}`}>
          <Panel tone="glow" as="div">
            <div className="k-stack">
              <div className="k-row">
                <span className="cpf-role__icon" style={{ width: 52, height: 52 }}><RoleIcon aria-hidden /></span>
                <div className="k-stack" style={{ "--k-gap": "2px" } as React.CSSProperties}>
                  <span className="k-eyebrow">Papel</span>
                  <h3 className="k-h2">{role.name}</h3>
                </div>
              </div>

              <div>
                <p className="k-field__label">Habilidade de papel</p>
                <p className="k-h3" style={{ color: "var(--accent-light)", marginTop: 4 }}>{role.abilityName}</p>
                <p className="k-text">{role.abilityShort}</p>
              </div>

              <div>
                <p className="k-field__label">Perícias que mais pesam</p>
                <div className="cpf-chips" style={{ marginTop: 6 }}>
                  {topSkills.map(([k, lvl]) => <Badge key={k} tone="accent">{skillName(k)} {lvl}</Badge>)}
                </div>
                <p className="k-small" style={{ marginTop: 6 }}>Do pacote fixo dos métodos Streetrat e Edgerunner.</p>
              </div>

              <dl className="cpf-kv">
                <dt>Armas</dt>
                <dd className="cpf-chips">{kitWeapons.map((n) => <Badge key={n}>{n}</Badge>)}</dd>
                <dt>Ciberware</dt>
                <dd className="cpf-chips">{kitCyber.map((n) => <Badge key={n}>{n}</Badge>)}</dd>
              </dl>
              <p className="k-small">O kit entra de graça nos métodos Streetrat e Edgerunner; você ajusta na etapa de equipamento.</p>
            </div>
          </Panel>
        </aside>
      </div>
    </>
  );
}
