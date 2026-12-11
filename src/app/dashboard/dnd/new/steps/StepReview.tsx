"use client";

import { RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { resolveBackground } from "@/lib/dnd/backgrounds";
import { resolveEquipment } from "@/lib/dnd/equipmentParser";
import { computeArmorAC } from "@/lib/dnd/items";
import { SPELLS } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { AbilityKey } from "@/lib/dnd/races";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import type { IconName } from "@/components/ui/Icon";
import { BACKGROUND_GLYPH, CLASS_GLYPH, RACE_GLYPH } from "./glyphs";
import "./dnd-review.css";

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];
const ABILITY_SHORT: Record<AbilityKey, string> = {
  str: "FOR", dex: "DES", con: "CON", int: "INT", wis: "SAB", cha: "CAR",
};
const ABILITY_NAME: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição", int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};
const SAVE_NAMES: { label: string; key: AbilityKey }[] = [
  { label: "Força",        key: "str" },
  { label: "Destreza",     key: "dex" },
  { label: "Constituição", key: "con" },
  { label: "Inteligência", key: "int" },
  { label: "Sabedoria",    key: "wis" },
  { label: "Carisma",      key: "cha" },
];
const SKILL_MAP: Record<string, AbilityKey> = {
  "Atletismo": "str",
  "Acrobacia": "dex", "Furtividade": "dex", "Prestidigitação": "dex",
  "Arcanismo": "int", "História": "int", "Investigação": "int", "Natureza": "int", "Religião": "int",
  "Adestrar Animais": "wis", "Intuição": "wis", "Medicina": "wis", "Percepção": "wis", "Sobrevivência": "wis",
  "Atuação": "cha", "Enganação": "cha", "Intimidação": "cha", "Persuasão": "cha",
};
const PROF_BONUS = 2;
const ALIGNMENT_LABELS: Record<string, string> = {
  lg: "Leal e Bom", ng: "Neutro e Bom", cg: "Caótico e Bom",
  ln: "Leal e Neutro", nn: "Neutro", cn: "Caótico e Neutro",
  le: "Leal e Mau", ne: "Neutro e Mau", ce: "Caótico e Mau",
};

// Índices dos passos do assistente, para os botões "Editar".
const STEP = { race: 0, cls: 1, bg: 2, attrs: 3, desc: 4, equip: 5, spells: 6 } as const;

function mod(score: number) { return Math.floor((score - 10) / 2); }
function signed(n: number)  { return n >= 0 ? `+${n}` : `${n}`; }

function isLevel1Feature(f: string) {
  const m = f.match(/\((\d+)°\)/);
  return !m || parseInt(m[1]) <= 1;
}

interface Props {
  data: Partial<WizardData>;
  onEdit?: (step: number) => void;
}

export function StepReview({ data, onEdit }: Props) {
  const race    = RACES.find((r) => r.id === data.raceId);
  const subrace = race?.subraces.find((s) => s.id === data.subraceId);
  const cls     = CLASSES.find((c) => c.id === data.classId);
  const bg      = resolveBackground(data.backgroundId, data.customBackground);

  // Racial bonus
  const racialBonus: Partial<Record<AbilityKey, number>> = {};
  if (race)    for (const [k, v] of Object.entries(race.baseBonus)  as [AbilityKey, number][]) racialBonus[k] = (racialBonus[k] ?? 0) + v;
  if (subrace) for (const [k, v] of Object.entries(subrace.bonus)   as [AbilityKey, number][]) racialBonus[k] = (racialBonus[k] ?? 0) + v;
  // +1 escolhidos no passo Raça (Meio-Elfo): o servidor soma ao salvar
  for (const [k, v] of Object.entries(data.racialAbilityBonuses ?? {}) as [AbilityKey, number][]) racialBonus[k] = (racialBonus[k] ?? 0) + v;

  const bases = data.abilityBases ?? {} as Record<AbilityKey, number>;
  const finalScores: Record<AbilityKey, number> = ABILITIES.reduce((acc, k) => ({
    ...acc,
    [k]: (bases[k] ?? 8) + (racialBonus[k] ?? 0),
  }), {} as Record<AbilityKey, number>);

  const classSkills = data.selectedSkills ?? [];
  const bgSkills    = bg?.skills ?? [];
  const allSkills   = [...new Set([...bgSkills, ...classSkills])];

  const passivePerception = 10 + mod(finalScores.wis) + (allSkills.includes("Percepção") ? PROF_BONUS : 0);

  const conMod = mod(finalScores.con);
  const dexMod = mod(finalScores.dex);
  const wisMod = mod(finalScores.wis);
  // +1 PV da Tenacidade Anã (Anão da Colina), como o servidor salva
  const hp     = cls ? Math.max(1, cls.hitDie + conMod + (data.subraceId === "anao-colina" ? 1 : 0)) : null;

  const resolvedItems = resolveEquipment(
    cls?.startingEquipment ?? [],
    bg?.startingEquipment  ?? [],
    data.equipmentChoices ?? {},
  );
  const unarmoredBase = data.classId === "barbaro" ? 10 + dexMod + conMod
                       : data.classId === "monge"   ? 10 + dexMod + wisMod
                       : 10 + dexMod;
  const ac = computeArmorAC(resolvedItems, dexMod, unarmoredBase);

  const raceName = race ? (subrace ? `${race.name} (${subrace.name})` : race.name) : "—";
  const desc = data.desc ?? {};

  const level1ClassFeatures = cls?.keyFeatures.filter(isLevel1Feature) ?? [];

  const subclass = cls && data.subclassId ? cls.subclasses?.find((s) => s.id === data.subclassId) : undefined;
  const langs = data.selectedLanguages ?? [];

  const cantrips = data.classId && SPELLCASTING[data.classId]
    ? (data.selectedCantrips ?? []).map((id) => SPELLS.find((s) => s.id === id)).filter((s) => !!s)
    : [];
  const spells1 = data.classId && SPELLCASTING[data.classId]
    ? (data.selectedSpells ?? []).map((id) => SPELLS.find((s) => s.id === id)).filter((s) => !!s)
    : [];

  const ec = data.equipmentChoices ?? {};
  const useGold = ec["useGold"] === "true";
  const goldAmt = ec["rolledGold"];

  const hasAppearance = !!(desc.age || desc.height || desc.weight || desc.eyes || desc.skin || desc.hair);
  const hasDesc = Object.keys(desc).some((k) => !!(desc as Record<string, string>)[k]);

  // Subtítulo da ficha: raça · classe · antecedente · alinhamento.
  const subtitle = [
    raceName !== "—" ? raceName : null,
    cls ? (subclass ? `${cls.name} (${subclass.name})` : cls.name) : null,
    bg?.name,
    desc.alignment ? (ALIGNMENT_LABELS[desc.alignment] ?? desc.alignment) : null,
  ].filter(Boolean).join(" · ");

  const crests: { glyph: IconName; kind: string; name: string | undefined }[] = [
    { glyph: (data.raceId && RACE_GLYPH[data.raceId]) || "sparkles", kind: "Raça", name: race?.name },
    { glyph: (data.classId && CLASS_GLYPH[data.classId]) || "sword", kind: "Classe", name: cls?.name },
    { glyph: (data.backgroundId && BACKGROUND_GLYPH[data.backgroundId]) || "spellbook", kind: "Antecedente", name: bg?.name },
  ];

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 8 · Revisão"
        title={<>Revisão do <em>Personagem</em></>}
        lead="Resumo completo da ficha de nível 1. Confirme antes de criar o personagem."
      />

      {/* Cabeçalho da ficha */}
      <header className="drv-hero">
        <div className="drv-hero__top">
          <div className="drv-hero__id">
            <span className="drv-hero__kicker">Ficha · Nível 1</span>
            <h3 className="drv-hero__name">
              {data.charName || <span className="drv-hero__noname">Sem nome</span>}
            </h3>
            {subtitle && <p className="drv-hero__sub">{subtitle}</p>}
          </div>
          <ul className="drv-crests">
            {crests.map((c) => (
              <li key={c.kind} className="drv-crest">
                <Glyph name={c.glyph} size={64} on />
                <span className="drv-crest__k">{c.kind}</span>
                <span className="drv-crest__v">{c.name ?? "—"}</span>
              </li>
            ))}
          </ul>
        </div>

        {cls && hp !== null && (
          <dl className="drv-stats">
            <Stat k="Pontos de Vida" v={String(hp)} accent />
            <Stat k="Classe de Armadura" v={String(ac)} accent />
            <Stat k="Proficiência" v={`+${PROF_BONUS}`} />
            <Stat k="Deslocamento" v={`${(subrace?.speed ?? race?.speed ?? 9).toLocaleString("pt-BR")} m`} />
            <Stat k="Percepção Passiva" v={String(passivePerception)} />
            <Stat k="Dado de Vida" v={`d${cls.hitDie}`} />
          </dl>
        )}
      </header>

      {/* Atributos */}
      <CodexSection title="Atributos" aside={<EditButton step={STEP.attrs} label="atributos" onEdit={onEdit} />}>
        <div className="drv-abils">
          {ABILITIES.map((k) => {
            const score  = finalScores[k];
            const m      = mod(score);
            const racial = racialBonus[k] ?? 0;
            return (
              <div key={k} className="drv-abil">
                <span className="drv-abil__k">{ABILITY_SHORT[k]}</span>
                <span className="drv-abil__v">{score}</span>
                <span className="drv-abil__m" data-pos={m >= 0 ? "" : undefined}>{signed(m)}</span>
                <span className="drv-abil__n">{ABILITY_NAME[k]}</span>
                {racial > 0 ? <span className="wz-tag wz-tag--accent">+{racial} racial</span> : <span className="drv-abil__gap" aria-hidden />}
              </div>
            );
          })}
        </div>
      </CodexSection>

      <div className="drv-two">
        <div className="drv-col">
          {cls && (
            <CodexSection title="Testes de Resistência" aside={<EditButton step={STEP.cls} label="classe" onEdit={onEdit} />}>
              <ul className="drv-rows">
                {SAVE_NAMES.map(({ label, key }) => {
                  const prof  = cls.savingThrows.includes(label);
                  const bonus = mod(finalScores[key]) + (prof ? PROF_BONUS : 0);
                  return (
                    <li key={key} className="drv-row" data-on={prof ? "" : undefined}>
                      <span>{label}</span>
                      <b>{signed(bonus)}</b>
                    </li>
                  );
                })}
              </ul>
            </CodexSection>
          )}

          {cls && (
            <CodexSection title="Perícias" badge="com proficiência" aside={<EditButton step={STEP.attrs} label="perícias" onEdit={onEdit} />}>
              {allSkills.length === 0 ? (
                <p className="drv-none">Nenhuma selecionada</p>
              ) : (
                <ul className="drv-rows">
                  {allSkills.map((skill) => {
                    const abilityKey = SKILL_MAP[skill] ?? "str";
                    const bonus      = mod(finalScores[abilityKey]) + PROF_BONUS;
                    const fromBg     = bgSkills.includes(skill);
                    return (
                      <li key={skill} className="drv-row" data-on="">
                        <span>
                          {skill}
                          {fromBg && <small>antecedente</small>}
                        </span>
                        <b>{signed(bonus)}</b>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CodexSection>
          )}
        </div>

        <div className="drv-col">
          {race && (
            <CodexSection title="Traços Raciais" badge={raceName} aside={<EditButton step={STEP.race} label="raça" onEdit={onEdit} />}>
              <Feats items={[...race.traits, ...(subrace?.traits ?? [])]} />
              <div className="wz-chips">
                <span className="wz-tag">Deslocamento: {(subrace?.speed ?? race.speed).toLocaleString("pt-BR")} m</span>
                <span className="wz-tag">Tamanho: {race.size}</span>
                {race.languages.map((l) => <span key={l} className="wz-tag">{l}</span>)}
              </div>
            </CodexSection>
          )}

          {cls && (
            <CodexSection title="Características de Classe" badge={`${cls.name} · nível 1`} aside={<EditButton step={STEP.cls} label="classe" onEdit={onEdit} />}>
              <div className="wz-chips">
                <span className="wz-tag wz-tag--accent">Dado de Vida: d{cls.hitDie}</span>
                {cls.savingThrows.map((s) => <span key={s} className="wz-tag wz-tag--accent">Save: {s}</span>)}
                {cls.armorProficiencies.length > 0 && (
                  <span className="wz-tag wz-tag--accent">Armaduras: {cls.armorProficiencies.join(", ")}</span>
                )}
              </div>
              <Feats items={level1ClassFeatures} />
            </CodexSection>
          )}

          {cls && subclass && (
            <CodexSection title="Subclasse" badge={cls.name} aside={<EditButton step={STEP.cls} label="subclasse" onEdit={onEdit} />}>
              <ul className="cx-feats cx-feats--1">
                <li className="cx-feat"><div><b>{subclass.name}</b><span>{subclass.description}</span></div></li>
              </ul>
            </CodexSection>
          )}

          {bg && (
            <CodexSection title="Antecedente" badge={bg.name} aside={<EditButton step={STEP.bg} label="antecedente" onEdit={onEdit} />} note={bg.description}>
              <ul className="cx-feats cx-feats--1">
                <li className="cx-feat"><div><b>{bg.feature}</b><span>{bg.featureDesc}</span></div></li>
              </ul>
              <div className="wz-chips">
                {bg.skills.map((s) => <span key={s} className="wz-tag wz-tag--accent">{s}</span>)}
              </div>
            </CodexSection>
          )}
        </div>
      </div>

      {(cantrips.length > 0 || spells1.length > 0) && (
        <CodexSection title="Magias" aside={<EditButton step={STEP.spells} label="magias" onEdit={onEdit} />}>
          {cantrips.length > 0 && (
            <div className="drv-group">
              <p className="drv-group__k">Truques</p>
              <div className="wz-chips">
                {cantrips.map((s) => <span key={s.id} className="wz-tag wz-tag--accent">{s.name}</span>)}
              </div>
            </div>
          )}
          {spells1.length > 0 && (
            <div className="drv-group">
              <p className="drv-group__k">Magias de 1° Nível</p>
              <div className="wz-chips">
                {spells1.map((s) => <span key={s.id} className="wz-tag wz-tag--accent">{s.name}</span>)}
              </div>
            </div>
          )}
        </CodexSection>
      )}

      {(cls || bg) && (
        <CodexSection title="Equipamento Inicial" aside={<EditButton step={STEP.equip} label="equipamento" onEdit={onEdit} />}>
          {useGold ? (
            <div className="drv-gold">
              <span className="drv-gold__v">Riqueza inicial: {goldAmt ? `${goldAmt} po` : cls?.startingGold}</span>
              <span className="drv-gold__n">Equipamento a ser comprado com as moedas de ouro.</span>
            </div>
          ) : resolvedItems.length > 0 ? (
            <ItemList items={resolvedItems} />
          ) : (
            <ItemList items={[...(cls?.startingEquipment ?? []), ...(bg?.startingEquipment ?? [])]} />
          )}
        </CodexSection>
      )}

      {hasDesc && (
        <CodexSection title="Descrição" aside={<EditButton step={STEP.desc} label="descrição" onEdit={onEdit} />}>
          {hasAppearance && (
            <dl className="cx-facts drv-looks">
              {desc.age    && <Look k="Idade"  v={desc.age} />}
              {desc.height && <Look k="Altura" v={desc.height} />}
              {desc.weight && <Look k="Peso"   v={desc.weight} />}
              {desc.eyes   && <Look k="Olhos"  v={desc.eyes} />}
              {desc.skin   && <Look k="Pele"   v={desc.skin} />}
              {desc.hair   && <Look k="Cabelo" v={desc.hair} />}
            </dl>
          )}
          {desc.personalityTrait && <Quote k="Traço"    v={desc.personalityTrait} />}
          {desc.ideal            && <Quote k="Ideal"    v={desc.ideal} />}
          {desc.bond             && <Quote k="Vínculo"  v={desc.bond} />}
          {desc.flaw             && <Quote k="Fraqueza" v={desc.flaw} />}
          {desc.backstory        && <Quote k="História" v={desc.backstory} long />}
        </CodexSection>
      )}

      {langs.length > 0 && (
        <CodexSection title="Idiomas Adicionais" aside={<EditButton step={STEP.desc} label="idiomas" onEdit={onEdit} />}>
          <div className="wz-chips">
            {langs.map((l) => <span key={l} className="wz-tag wz-tag--accent">{l}</span>)}
          </div>
        </CodexSection>
      )}

      <div className="wz-callout">
        <div>
          Tudo certo? Clique em{" "}
          <strong>Criar Personagem</strong> para salvar.
        </div>
      </div>
    </div>
  );
}

/* ── helpers ── */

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
    <div className="drv-stat" data-accent={accent || undefined}>
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

// Traços vêm como texto corrido: "Nome — efeito" ou "Nome (detalhe)" viram título + descrição.
function splitFeat(t: string): [string, string | null] {
  const cut = t.indexOf(" — ");
  if (cut > 0) return [t.slice(0, cut), t.slice(cut + 3)];
  const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? [m[1], m[2]] : [t, null];
}

function Feats({ items }: { items: string[] }) {
  return (
    <ul className="cx-feats cx-feats--1">
      {items.map((t, i) => {
        const [name, detail] = splitFeat(t);
        return (
          <li key={i} className="cx-feat">
            <div>
              <b>{name}</b>
              {detail && <span>{detail}</span>}
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function ItemList({ items }: { items: string[] }) {
  return (
    <ul className="cx-feats">
      {items.map((item, i) => (
        <li key={i} className="cx-feat"><div><b>{item}</b></div></li>
      ))}
    </ul>
  );
}

function Look({ k, v }: { k: string; v: string }) {
  return (
    <div className="cx-fact">
      <dt>{k}</dt>
      <dd>{v}</dd>
    </div>
  );
}

function Quote({ k, v, long }: { k: string; v: string; long?: boolean }) {
  return (
    <div className="drv-q">
      <span className="drv-q__k">{k}</span>
      <blockquote className="cx-quote" data-long={long || undefined}>{v}</blockquote>
    </div>
  );
}
