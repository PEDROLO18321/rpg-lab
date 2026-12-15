"use client";

import type { CSSProperties, ReactNode } from "react";
import { Pencil, ScrollText } from "lucide-react";
import { RACE_BY_ID, raceSpeed, getRaceTraits } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { GOD_BY_ID, GRANTED_POWERS } from "@/lib/tormenta/gods";
import { WEAPON_BY_ID, ARMOR_BY_ID, computeTormentaDefense } from "@/lib/tormenta/items";
import { SPELL_BY_ID } from "@/lib/tormenta/spells";
import { ATTR_KEYS, ATTR_LABEL, SKILLS, skillBonus } from "@/lib/tormenta/data";
import { ZERO_ATTRS, computeVitals, finalAttrsFor, originPowerOptions, resolveClassFixedSkills, resolveKeyAttribute, toRaceChoices } from "@/lib/tormenta/creation";
import { POWER_BY_ID } from "@/lib/tormenta/powers/registry";
import { Badge, Button, Empty, Monogram, Orb, Panel, Stat } from "@/components/kit";
import type { WizardData } from "../CharacterWizard";
import { Citacao, Etapa, Habilidades } from "../forja-ui";

const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

// Índices das etapas do assistente, para os botões "Ajustar".
const STEP = { race: 0, cls: 1, god: 2, origin: 3, attrs: 4, spells: 5, equip: 6, desc: 7 } as const;

interface Props {
  data: Partial<WizardData>;
  onEdit?: (step: number) => void;
}

const TITULO = <>Está tudo <span className="k-hl">certo</span>?</>;

export function StepReview({ data, onEdit }: Props) {
  const race = data.raceId ? RACE_BY_ID[data.raceId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;
  const god = data.godId ? GOD_BY_ID[data.godId] : undefined;

  if (!race || !cls || (!origin && !race.noOrigin)) {
    return (
      <Etapa titulo={TITULO} lead="Confira a ficha antes de forjar o herói.">
        <Empty icon={<ScrollText />} title="Ainda falta coisa">
          Complete as etapas anteriores para ver o resumo do herói.
        </Empty>
      </Etapa>
    );
  }

  const finalAttrs = finalAttrsFor(data.attrBases ?? ZERO_ATTRS, race.id, data);
  const keyAttr = resolveKeyAttribute(cls.id, data.pathId);
  const vitals = computeVitals(cls.id, finalAttrs.con, keyAttr ? finalAttrs[keyAttr] : 0);
  const defense = computeTormentaDefense(finalAttrs.des, data.armorId || null, data.shieldId || null);

  const classFixed = resolveClassFixedSkills(cls.id, data.classFixedChoice ?? {});
  const trained = new Set([...classFixed, ...(data.classSkillChoices ?? []), ...(data.originSkillChoices ?? []), ...(data.intBonusSkillChoices ?? [])]);

  const originOpts = origin ? originPowerOptions(origin) : [];
  const powers = [
    ...(data.grantedPowerChoices ?? []).map((id) => GRANTED_POWERS[id]?.name ?? id),
    ...(data.originPowerChoices ?? []).map((id) => originOpts.find((o) => o.id === id)?.name ?? POWER_BY_ID[id]?.name ?? id),
    ...(origin?.mestreEscolhe ? [origin.uniquePower.name] : []),
  ];

  const weapon = data.weaponId ? WEAPON_BY_ID[data.weaponId] : undefined;
  const armor = data.armorId ? ARMOR_BY_ID[data.armorId] : undefined;
  const shield = data.shieldId ? ARMOR_BY_ID[data.shieldId] : undefined;
  const spells = (data.selectedSpells ?? []).map((id) => SPELL_BY_ID[id]).filter(Boolean);
  const variant = race.variants?.find((v) => v.id === data.raceVariantId);
  const raceTraits = getRaceTraits(race, data.raceVariantId);
  const gear = [weapon?.name, armor?.name, shield?.name].filter((x): x is string => !!x);
  const desc = data.desc ?? {};
  const descFields: [string, string | undefined][] = [
    ["Aparência", desc.appearance], ["Personalidade", desc.personality], ["História", desc.history], ["Objetivo", desc.objective],
  ];
  const filledDesc = descFields.filter(([, v]) => !!v?.trim());

  const subtitle = [
    variant ? `${race.name} (${variant.name})` : race.name,
    cls.name,
    origin?.name,
    god ? `Devoto de ${god.name}` : null,
  ].filter(Boolean).join(" · ");

  // Sem onEdit (revisão somente leitura) o botão simplesmente não existe.
  const ajustar = (step: number, label: string): ReactNode =>
    onEdit ? <Button size="sm" variant="ghost" icon={<Pencil />} aria-label={`Ajustar ${label}`} onClick={() => onEdit(step)}>Ajustar</Button> : undefined;

  return (
    <Etapa titulo={TITULO} lead="Esta é a ficha de 1º nível como ela será salva. Qualquer detalhe pode ser ajustado voltando à etapa dele.">
      <Panel tone="glow" pad="normal">
        <div className="k-stack">
          <div className="tf-hero">
            <Monogram name={data.charName || "?"} size={72} />
            <div className="tf-hero__id">
              <span className="k-eyebrow">Nível 1</span>
              <h3 className="tf-hero__name">{data.charName || "Herói sem nome"}</h3>
              <p className="k-text">{subtitle}</p>
            </div>
          </div>
          <div className="tf-stats">
            <Stat label="PV" value={vitals.pvMax} accent />
            <Stat label="PM" value={vitals.pmMax} accent />
            <Stat label="Defesa" value={defense} />
            <Stat label="Desloc." value={`${raceSpeed(race, toRaceChoices(data))} m`} />
          </div>
        </div>
      </Panel>

      <Panel title="Atributos" actions={ajustar(STEP.attrs, "atributos")} pad="tight">
        <div className="tf-orbs">
          {ATTR_KEYS.map((k) => <Orb key={k} label={ATTR_LABEL[k]} value={sign(finalAttrs[k])} />)}
        </div>
      </Panel>

      <div className="tf-review">
        <Panel title="Perícias" eyebrow="metade do nível + atributo + treino" actions={ajustar(STEP.attrs, "perícias")} pad="tight">
          <ul className="tf-rows">
            {SKILLS.map((s) => {
              const t = trained.has(s.id);
              if (s.trainedOnly && !t) return null;
              return (
                <li key={s.id} data-on={t || undefined}>
                  <span>{s.name}</span>
                  <b>{sign(skillBonus(1, finalAttrs[s.attr], t))}</b>
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="k-stack">
          <Panel title="Herança racial" eyebrow={race.name} actions={ajustar(STEP.race, "raça")} pad="tight">
            <Habilidades itens={raceTraits} />
          </Panel>
          <Panel title="Ofício" eyebrow={`${cls.name} · nível 1`} actions={ajustar(STEP.cls, "classe")} pad="tight">
            <Habilidades itens={cls.level1Features} />
          </Panel>
          {origin && (
            <Panel title="Origem" eyebrow={origin.name} actions={ajustar(STEP.origin, "origem")} pad="tight">
              <div className="k-stack">
                <p className="k-text">{origin.items}</p>
                {powers.length > 0 && <div className="tf-chips">{powers.map((p) => <Badge key={p} tone="accent">{p}</Badge>)}</div>}
              </div>
            </Panel>
          )}
          {god && (
            <Panel title="Devoção" eyebrow={god.name} actions={ajustar(STEP.god, "deus")} pad="tight">
              <p className="k-text">{god.title}</p>
            </Panel>
          )}
        </div>
      </div>

      {spells.length > 0 && (
        <Panel title="Magias conhecidas" actions={ajustar(STEP.spells, "magias")} pad="tight">
          <div className="tf-chips">{spells.map((s) => <Badge key={s!.id} tone="accent">{s!.name}</Badge>)}</div>
        </Panel>
      )}

      <Panel title="Equipamento" actions={ajustar(STEP.equip, "equipamento")} pad="tight">
        <div className="tf-chips">
          {gear.length === 0 && <span className="k-text">Nenhuma arma ou armadura escolhida.</span>}
          {gear.map((g) => <Badge key={g} tone="accent">{g}</Badge>)}
        </div>
      </Panel>

      {filledDesc.length > 0 && (
        <Panel title="História" actions={ajustar(STEP.desc, "história")} pad="tight">
          <div className="k-stack">
            {filledDesc.map(([k, v]) => (
              <div key={k} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
                <span className="k-eyebrow">{k}</span>
                <Citacao>{v}</Citacao>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </Etapa>
  );
}
