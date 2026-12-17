"use client";

import { useId, useRef } from "react";
import { Dices } from "lucide-react";
import { ROLES, ROLE_KITS, ROLE_SKILL_PACKAGES, STARTING_ROLE_RANK, type RoleKey } from "@/lib/cyberpunk/data";
import { CYBERWARE_MAP } from "@/lib/cyberpunk/cyberware";
import { WEAPONS_MAP } from "@/lib/cyberpunk/weapons";
import { randomCyberpunkName } from "@/lib/cyberpunk/names";
import { Button, Field, Input } from "@/components/kit";
import { Block, Feats, Hero, Opt, OptionGrid, revealDetail, StepIntro, Tags } from "@/components/creation/forge-ui";
import { skillLabel } from "../../_ficha/state";
import { statsForMethod, type WizardData } from "../wizardModel";
import { FALLBACK_ROLE_ICON, ROLE_ICON } from "./glyphs";

interface Props {
  data: WizardData;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepRole({ data, onChange }: Props) {
  const nameId = useId();
  const detailRef = useRef<HTMLDivElement>(null);
  // O papel já nasce escolhido (Solo), então o detalhe nunca fica vazio.
  const role = ROLES.find((r) => r.key === data.role) ?? ROLES[0];

  function pick(key: RoleKey) {
    // Os d10 já rolados continuam valendo: o papel novo só troca a tabela lida.
    onChange({
      role: key,
      skills: data.method === "complete" ? data.skills : {},
      choices: {}, kitSel: {},
      stats: data.method === "complete" ? data.stats : statsForMethod(data, data.method, key),
    });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  const kit = ROLE_KITS[role.key];
  const topSkills = Object.entries(ROLE_SKILL_PACKAGES[role.key])
    .sort((a, b) => b[1] - a[1] || skillLabel(a[0]).localeCompare(skillLabel(b[0]), "pt"))
    .slice(0, 6);

  return (
    <div className="dfg-step">
      <StepIntro
        title="Quem é você na cidade?"
        lead={`O papel diz o que seu edgerunner faz melhor e dá uma habilidade que só ele tem. Todo personagem novo começa no grau ${STARTING_ROLE_RANK} dela.`}
      />

      <Block title="Nome">
        <div className="cpf-inline">
          <Field label="Nome do edgerunner" htmlFor={nameId}>
            <Input id={nameId} value={data.name} maxLength={60} placeholder="Ex.: Ravi Okafor" onChange={(e) => onChange({ name: e.target.value })} />
          </Field>
          <Button variant="secondary" icon={<Dices />} onClick={() => onChange({ name: randomCyberpunkName() })}>Sortear nome</Button>
        </div>
      </Block>

      <OptionGrid label="Papéis">
        {ROLES.map((r) => (
          <Opt key={r.key} icon={ROLE_ICON[r.key] ?? FALLBACK_ROLE_ICON} name={r.name} meta={r.abilityName} selected={data.role === r.key} onSelect={() => pick(r.key)} />
        ))}
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        <div key={role.key} className="dfg-detail__in">
          <Hero icon={ROLE_ICON[role.key] ?? FALLBACK_ROLE_ICON} kicker="Papel" name={role.name} />
          <Block title="Habilidade de papel">
            <Feats items={[{ name: role.abilityName, text: role.abilityShort, tag: `Grau ${STARTING_ROLE_RANK}` }]} />
          </Block>
          <Block title="Perícias que mais pesam" note="Do pacote fixo dos métodos Streetrat e Edgerunner.">
            <Tags items={topSkills.map(([k, lvl]) => `${skillLabel(k)} ${lvl}`)} tone="accent" />
          </Block>
          <Block title="Kit do papel" note="Entra de graça nos métodos Streetrat e Edgerunner; você ajusta na etapa de equipamento.">
            <Tags items={[...new Set([...kit.weapons.map((x) => WEAPONS_MAP[x.key]?.name), ...kit.cyberware.map((x) => CYBERWARE_MAP[x.key]?.name)].filter((n): n is string => !!n))]} />
          </Block>
        </div>
      </div>
    </div>
  );
}
