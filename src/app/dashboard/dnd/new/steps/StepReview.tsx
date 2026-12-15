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
import { Button, Badge, Note, Orb, Stat } from "@/components/kit";
import { ArrowLeft, Sword } from "lucide-react";
import { Block, Feats, Hero, Tags } from "../forge-ui";
import { CLASS_GLYPH } from "./glyphs";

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

  const ClassIcon = CLASS_GLYPH[data.classId ?? ""] ?? Sword;

  return (
    <div className="dfg-step">
      <Hero
        icon={ClassIcon}
        kicker="Ficha de nível 1"
        name={data.charName?.trim() || "Sem nome"}
        desc={subtitle || undefined}
        facts={cls && hp !== null ? [
          { k: "Pontos de vida", v: hp, accent: true },
          { k: "Classe de armadura", v: ac, accent: true },
          { k: "Proficiência", v: `+${PROF_BONUS}` },
          { k: "Deslocamento", v: `${(subrace?.speed ?? race?.speed ?? 9).toLocaleString("pt-BR")} m` },
          { k: "Percepção passiva", v: passivePerception },
          { k: "Dado de vida", v: `d${cls.hitDie}` },
        ] : undefined}
      />

      {!race || !cls || !bg ? <Note tone="bad">Falta escolher raça, classe ou antecedente. Volte às etapas anteriores para completar.</Note> : null}

      <Block title="Atributos" aside={<EditButton step={STEP.attrs} label="atributos" onEdit={onEdit} />}>
        <div className="dfg-orbs">
          {ABILITIES.map((k) => {
            const racial = racialBonus[k] ?? 0;
            return (
              <Orb
                key={k}
                label={`${ABILITY_SHORT[k]}${racial > 0 ? ` · +${racial} racial` : ""}`}
                value={finalScores[k]}
                mod={signed(mod(finalScores[k]))}
                title={ABILITY_NAME[k]}
              />
            );
          })}
        </div>
      </Block>

      <div className="dfg-cols">
        {cls && (
          <Block title="Testes de resistência" aside={<EditButton step={STEP.cls} label="classe" onEdit={onEdit} />}>
            <ul className="dfg-saves">
              {SAVE_NAMES.map(({ label, key }) => {
                const prof  = cls.savingThrows.includes(label);
                return (
                  <li key={key} data-prof={prof || undefined}>
                    <span>{label}</span>
                    <b className="k-num">{signed(mod(finalScores[key]) + (prof ? PROF_BONUS : 0))}</b>
                  </li>
                );
              })}
            </ul>
          </Block>
        )}
        {cls && (
          <Block title="Perícias treinadas" aside={<EditButton step={STEP.attrs} label="perícias" onEdit={onEdit} />}>
            {allSkills.length === 0 ? (
              <p className="k-small">Nenhuma selecionada.</p>
            ) : (
              <ul className="dfg-saves">
                {allSkills.map((skill) => {
                  const abilityKey = SKILL_MAP[skill] ?? "str";
                  return (
                    <li key={skill} data-prof>
                      <span>{skill}{bgSkills.includes(skill) && <small>antecedente</small>}</span>
                      <b className="k-num">{signed(mod(finalScores[abilityKey]) + PROF_BONUS)}</b>
                    </li>
                  );
                })}
              </ul>
            )}
          </Block>
        )}
      </div>

      <div className="dfg-cols">
        {race && (
          <Block title="Traços da raça" badge={raceName} aside={<EditButton step={STEP.race} label="raça" onEdit={onEdit} />}>
            <Feats items={[...race.traits, ...(subrace?.traits ?? [])].map((t) => { const [name, text] = splitFeat(t); return { name, text }; })} />
            <Tags items={[`Tamanho: ${race.size}`, ...race.languages]} />
          </Block>
        )}
        {cls && (
          <Block title="Habilidades da classe" badge={`${cls.name} · nível 1`} aside={<EditButton step={STEP.cls} label="classe" onEdit={onEdit} />}>
            <Feats items={level1ClassFeatures.map((t) => { const [name, text] = splitFeat(t); return { name, text }; })} />
            {subclass && <Feats items={[{ name: subclass.name, text: subclass.description, tag: "Subclasse" }]} />}
          </Block>
        )}
      </div>

      {bg && (
        <Block title={bg.name} badge="Antecedente" note={bg.description} aside={<EditButton step={STEP.bg} label="antecedente" onEdit={onEdit} />}>
          <Feats items={[{ name: bg.feature, text: bg.featureDesc }]} />
          <Tags items={bg.skills} tone="accent" />
        </Block>
      )}

      {(cantrips.length > 0 || spells1.length > 0) && (
        <Block title="Magias" aside={<EditButton step={STEP.spells} label="magias" onEdit={onEdit} />}>
          {cantrips.length > 0 && <><p className="k-eyebrow">Truques</p><Tags items={cantrips.map((s) => s.name)} tone="accent" /></>}
          {spells1.length > 0 && <><p className="k-eyebrow">1º nível</p><Tags items={spells1.map((s) => s.name)} tone="accent" /></>}
        </Block>
      )}

      {(cls || bg) && (
        <Block title="Equipamento" aside={<EditButton step={STEP.equip} label="equipamento" onEdit={onEdit} />}>
          {useGold ? (
            <Badge tone="gold">Riqueza inicial: {goldAmt ? `${goldAmt} po` : cls?.startingGold}</Badge>
          ) : (
            <Feats items={(resolvedItems.length > 0 ? resolvedItems : [...(cls?.startingEquipment ?? []), ...(bg?.startingEquipment ?? [])]).map((name) => ({ name }))} />
          )}
        </Block>
      )}

      {hasDesc && (
        <Block title="Descrição" aside={<EditButton step={STEP.desc} label="descrição" onEdit={onEdit} />}>
          {hasAppearance && (
            <div className="k-grid" style={{ "--k-min": "120px" } as React.CSSProperties}>
              {desc.age && <Stat label="Idade" value={desc.age} />}
              {desc.height && <Stat label="Altura" value={desc.height} />}
              {desc.weight && <Stat label="Peso" value={desc.weight} />}
              {desc.eyes && <Stat label="Olhos" value={desc.eyes} />}
              {desc.skin && <Stat label="Pele" value={desc.skin} />}
              {desc.hair && <Stat label="Cabelo" value={desc.hair} />}
            </div>
          )}
          {desc.personalityTrait && <Quote k="Traço" v={desc.personalityTrait} />}
          {desc.ideal && <Quote k="Ideal" v={desc.ideal} />}
          {desc.bond && <Quote k="Vínculo" v={desc.bond} />}
          {desc.flaw && <Quote k="Fraqueza" v={desc.flaw} />}
          {desc.backstory && <Quote k="História" v={desc.backstory} />}
          {langs.length > 0 && <><p className="k-eyebrow">Idiomas adicionais</p><Tags items={langs} tone="accent" /></>}
        </Block>
      )}

      <Note tone="good">Conferiu tudo? Use “Criar personagem” na barra de baixo para gravar a ficha.</Note>
    </div>
  );
}

/* ── helpers ── */

// Sem onEdit (revisão somente leitura) o botão simplesmente não existe.
function EditButton({ step, label, onEdit }: { step: number; label: string; onEdit?: (step: number) => void }) {
  if (!onEdit) return null;
  return (
    <Button variant="ghost" size="sm" icon={<ArrowLeft />} aria-label={`Voltar para ${label}`} onClick={() => onEdit(step)}>
      Ajustar
    </Button>
  );
}

// Traços vêm como texto corrido: "Nome — efeito" ou "Nome (detalhe)" viram título + descrição.
function splitFeat(t: string): [string, string | undefined] {
  const cut = t.indexOf(" — ");
  if (cut > 0) return [t.slice(0, cut), t.slice(cut + 3)];
  const m = t.match(/^(.*?)\s*\((.*)\)\s*$/);
  return m ? [m[1], m[2]] : [t, undefined];
}

function Quote({ k, v }: { k: string; v: string }) {
  return (
    <div className="k-stack" style={{ "--k-gap": "4px" } as React.CSSProperties}>
      <span className="k-eyebrow">{k}</span>
      <blockquote className="dfg-quote">{v}</blockquote>
    </div>
  );
}
