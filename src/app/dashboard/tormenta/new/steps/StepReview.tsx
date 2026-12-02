"use client";

import { RACE_BY_ID, raceSpeed, getRaceTraits } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { GOD_BY_ID, GRANTED_POWERS } from "@/lib/tormenta/gods";
import { WEAPON_BY_ID, ARMOR_BY_ID, computeTormentaDefense } from "@/lib/tormenta/items";
import { SPELL_BY_ID } from "@/lib/tormenta/spells";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, SKILLS, skillBonus } from "@/lib/tormenta/data";
import { ZERO_ATTRS, computeVitals, finalAttrsFor, originPowerOptions, resolveClassFixedSkills, resolveKeyAttribute, toRaceChoices } from "@/lib/tormenta/creation";
import { POWER_BY_ID } from "@/lib/tormenta/powers/registry";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, CodexEmpty, Glyph } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import type { IconName } from "@/components/ui/Icon";
import { CLASS_GLYPH, GOD_GLYPH, ORIGIN_GLYPH, RACE_GLYPH } from "./glyphs";
import "./tormenta-steps.css";

const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

// Índices dos passos do assistente, para os botões "Editar".
const STEP = { race: 0, cls: 1, god: 2, origin: 3, attrs: 4, spells: 5, equip: 6, desc: 7 } as const;

interface Props {
  data: Partial<WizardData>;
  onEdit?: (step: number) => void;
}

export function StepReview({ data, onEdit }: Props) {
  const race = data.raceId ? RACE_BY_ID[data.raceId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;
  const god = data.godId ? GOD_BY_ID[data.godId] : undefined;

  const heading = (
    <StepHeading
      kicker="Passo 9 · Revisão"
      title={<>Revisão do <em>Herói</em></>}
      lead="Confira tudo antes de criar seu herói."
    />
  );

  if (!race || !cls || (!origin && !race.noOrigin)) {
    return (
      <div className="wz-stack">
        {heading}
        <CodexEmpty glyph="scroll" title="Ficha incompleta">
          <p>Complete os passos anteriores para ver o resumo do seu herói.</p>
        </CodexEmpty>
      </div>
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
  const hasDesc = descFields.some(([, v]) => !!v?.trim());

  const subtitle = [
    variant ? `${race.name} (${variant.name})` : race.name,
    cls.name,
    origin?.name,
    god ? `Devoto de ${god.name}` : null,
  ].filter(Boolean).join(" · ");

  const crests: { glyph: IconName; kind: string; name: string }[] = [
    { glyph: RACE_GLYPH[race.id] ?? "user", kind: "Raça", name: race.name },
    { glyph: CLASS_GLYPH[cls.id] ?? "sword", kind: "Classe", name: cls.name },
    ...(origin ? [{ glyph: ORIGIN_GLYPH[origin.id] ?? "scroll" as IconName, kind: "Origem", name: origin.name }] : []),
    ...(god ? [{ glyph: GOD_GLYPH[god.id] ?? "sun" as IconName, kind: "Deus", name: god.name }] : []),
  ];

  return (
    <div className="wz-stack">
      {heading}

      <header className="trv-hero">
        <div className="trv-hero__top">
          <div className="trv-hero__id">
            <span className="trv-hero__kicker">Ficha · Nível 1</span>
            <h3 className="trv-hero__name">
              {data.charName || <span className="trv-hero__noname">Sem nome</span>}
            </h3>
            <p className="trv-hero__sub">{subtitle}</p>
          </div>
          <ul className="trv-crests">
            {crests.map((c) => (
              <li key={c.kind} className="trv-crest">
                <Glyph name={c.glyph} size={64} on />
                <span className="trv-crest__k">{c.kind}</span>
                <span className="trv-crest__v">{c.name}</span>
              </li>
            ))}
          </ul>
        </div>

        <dl className="trv-stats">
          <Stat k="PV" v={String(vitals.pvMax)} accent />
          <Stat k="PM" v={String(vitals.pmMax)} accent />
          <Stat k="Defesa" v={String(defense)} />
          <Stat k="Deslocamento" v={`${raceSpeed(race, toRaceChoices(data))} m`} />
        </dl>
      </header>

      <CodexSection title="Atributos" aside={<EditButton step={STEP.attrs} label="atributos" onEdit={onEdit} />}>
        <div className="trv-abils">
          {ATTR_KEYS.map((k) => (
            <div key={k} className="trv-abil">
              <span className="trv-abil__k">{ATTR_ABBR[k]}</span>
              <span className="trv-abil__v">{sign(finalAttrs[k])}</span>
              <span className="trv-abil__n">{ATTR_LABEL[k]}</span>
            </div>
          ))}
        </div>
      </CodexSection>

      <div className="trv-two">
        <div className="trv-col">
          <CodexSection title="Perícias" badge="metade do nível + atributo + treino" aside={<EditButton step={STEP.attrs} label="perícias" onEdit={onEdit} />}>
            <ul className="trv-rows">
              {SKILLS.map((s) => {
                const t = trained.has(s.id);
                if (s.trainedOnly && !t) return null;
                return (
                  <li key={s.id} className="trv-row" data-on={t ? "" : undefined}>
                    <span>{s.name}</span>
                    <b>{sign(skillBonus(1, finalAttrs[s.attr], t))}</b>
                  </li>
                );
              })}
            </ul>
          </CodexSection>
        </div>

        <div className="trv-col">
          <CodexSection title="Habilidades raciais" badge={race.name} aside={<EditButton step={STEP.race} label="raça" onEdit={onEdit} />}>
            <ul className="cx-feats cx-feats--1">
              {raceTraits.map((t) => (
                <li key={t.name} className="cx-feat"><div><b>{t.name}</b><span>{t.description}</span></div></li>
              ))}
            </ul>
          </CodexSection>

          <CodexSection title="Habilidades de classe" badge={`${cls.name} · nível 1`} aside={<EditButton step={STEP.cls} label="classe" onEdit={onEdit} />}>
            <ul className="cx-feats cx-feats--1">
              {cls.level1Features.map((f) => (
                <li key={f.name} className="cx-feat"><div><b>{f.name}</b><span>{f.description}</span></div></li>
              ))}
            </ul>
          </CodexSection>

          {origin && (
            <CodexSection title="Origem" badge={origin.name} aside={<EditButton step={STEP.origin} label="origem" onEdit={onEdit} />} note={origin.items}>
              {powers.length > 0 && (
                <div className="tdx-chipset">
                  {powers.map((p) => <span key={p} className="wz-tag wz-tag--accent">{p}</span>)}
                </div>
              )}
            </CodexSection>
          )}

          {god && (
            <CodexSection title="Devoção" badge={god.name} aside={<EditButton step={STEP.god} label="deus" onEdit={onEdit} />} note={god.title} />
          )}
        </div>
      </div>

      {spells.length > 0 && (
        <CodexSection title="Magias conhecidas" aside={<EditButton step={STEP.spells} label="magias" onEdit={onEdit} />}>
          <div className="tdx-chipset">
            {spells.map((s) => <span key={s!.id} className="wz-tag wz-tag--accent">{s!.name}</span>)}
          </div>
        </CodexSection>
      )}

      <CodexSection title="Equipamento" aside={<EditButton step={STEP.equip} label="equipamento" onEdit={onEdit} />} note={origin?.items}>
        <div className="tdx-chipset">
          {gear.length === 0 && <span className="tdx-text tdx-text--subtle">Nenhuma arma ou armadura escolhida</span>}
          {gear.map((g) => <span key={g} className="wz-tag wz-tag--accent">{g}</span>)}
        </div>
      </CodexSection>

      {hasDesc && (
        <CodexSection title="Descrição" aside={<EditButton step={STEP.desc} label="descrição" onEdit={onEdit} />}>
          {descFields.filter(([, v]) => !!v?.trim()).map(([k, v]) => (
            <div key={k} className="trv-q">
              <span className="trv-q__k">{k}</span>
              <blockquote className="cx-quote">{v}</blockquote>
            </div>
          ))}
        </CodexSection>
      )}

      <div className="wz-callout">
        <div>
          Tudo certo? Clique em <strong>Criar Herói</strong> para salvar.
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

function Stat({ k, v, accent }: { k: string; v: string; accent?: boolean }) {
  return (
    <div className="trv-stat" data-accent={accent || undefined}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}
