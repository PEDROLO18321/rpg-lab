"use client";

import { RACES, ABILITY_LABELS } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import { resolveEquipment } from "@/lib/dnd/equipmentParser";
import { computeArmorAC } from "@/lib/dnd/items";
import { SPELLS } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import type { AbilityKey } from "@/lib/dnd/races";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import "../../dnd-responsive.css";
import "./dnd-steps-b.css";

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];
const ABILITY_SHORT: Record<AbilityKey, string> = {
  str: "FOR", dex: "DES", con: "CON", int: "INT", wis: "SAB", cha: "CAR",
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

function mod(score: number) { return Math.floor((score - 10) / 2); }
function signed(n: number)  { return n >= 0 ? `+${n}` : `${n}`; }

function isLevel1Feature(f: string) {
  const m = f.match(/\((\d+)°\)/);
  return !m || parseInt(m[1]) <= 1;
}

interface Props {
  data: Partial<WizardData>;
}

export function StepReview({ data }: Props) {
  const race    = RACES.find((r) => r.id === data.raceId);
  const subrace = race?.subraces.find((s) => s.id === data.subraceId);
  const cls     = CLASSES.find((c) => c.id === data.classId);
  const bg      = BACKGROUNDS.find((b) => b.id === data.backgroundId);

  // Racial bonus
  const racialBonus: Partial<Record<AbilityKey, number>> = {};
  if (race)    for (const [k, v] of Object.entries(race.baseBonus)  as [AbilityKey, number][]) racialBonus[k] = (racialBonus[k] ?? 0) + v;
  if (subrace) for (const [k, v] of Object.entries(subrace.bonus)   as [AbilityKey, number][]) racialBonus[k] = (racialBonus[k] ?? 0) + v;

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
  const hp     = cls ? Math.max(1, cls.hitDie + conMod) : null;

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

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 8 · Revisão"
        title={<>Revisão do <em>Personagem</em></>}
        lead="Resumo completo da ficha de nível 1. Confirme antes de criar o personagem."
      />

      {/* Identity + stats */}
      <div className="wz-detail">
        <div className="dsb-who">
          <div className="wz-crest" style={{ width: 64, height: 64, fontSize: "1.2rem" }} data-on>
            {cls?.name?.slice(0, 2).toUpperCase() ?? "—"}
          </div>
          <div style={{ minWidth: 0 }}>
            <p className="dsb-who__name">
              {data.charName || <span style={{ color: "var(--text-subtle)", fontStyle: "italic" }}>Sem nome</span>}
            </p>
            <p className="dsb-who__sub">
              {[raceName, cls?.name, bg?.name].filter(Boolean).join(" · ")}
            </p>
            {desc.alignment && (
              <p className="dsb-who__align">
                {ALIGNMENT_LABELS[desc.alignment] ?? desc.alignment}
              </p>
            )}
          </div>
        </div>

        {cls && hp !== null && (
          <div className="wz-grid" style={{ "--wz-min": "110px" } as React.CSSProperties}>
            <StatChip label="PV (Nível 1)" value={String(hp)} accent />
            <StatChip label="Dado de Vida" value={`D${cls.hitDie}`} />
            <StatChip label="Classe de Armadura" value={String(ac)} />
            <StatChip label="Bônus Prof." value={`+${PROF_BONUS}`} accent />
            <StatChip label="Perc. Passiva" value={String(passivePerception)} />
            <StatChip label="Velocidade" value={`${race?.speed ?? 9} m`} />
          </div>
        )}
      </div>

      {/* Ability scores */}
      <Section label="Atributos">
        <div className="dnd-attr-view-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {ABILITIES.map((k) => {
            const score  = finalScores[k];
            const m      = mod(score);
            const racial = racialBonus[k] ?? 0;
            return (
              <div key={k} className="dsb-attr">
                <span className="dsb-attr__k">{ABILITY_SHORT[k]}</span>
                <span className="dsb-attr__v">{score}</span>
                <span className="dsb-attr__m" data-pos={m >= 0 ? "" : undefined}>{signed(m)}</span>
                <span className="dsb-attr__n">{ABILITY_LABELS[k]}</span>
                {racial > 0 && <span className="wz-tag wz-tag--accent" style={{ marginTop: 4 }}>+{racial} racial</span>}
              </div>
            );
          })}
        </div>
      </Section>

      {/* Saves + Skills */}
      {cls && (
        <div className="dsb-two">
          <section className="wz-card">
            <SubLabel>Testes de Resistência</SubLabel>
            <div className="dsb-list">
              {SAVE_NAMES.map(({ label, key }) => {
                const prof  = cls.savingThrows.includes(label);
                const bonus = mod(finalScores[key]) + (prof ? PROF_BONUS : 0);
                return (
                  <RowItem key={key} label={label} value={signed(bonus)} highlight={prof} />
                );
              })}
            </div>
          </section>

          <section className="wz-card">
            <SubLabel>Perícias com Proficiência</SubLabel>
            {allSkills.length === 0 ? (
              <p className="dsb-hint" style={{ fontStyle: "italic" }}>Nenhuma selecionada</p>
            ) : (
              <div className="dsb-list">
                {allSkills.map((skill) => {
                  const abilityKey = SKILL_MAP[skill] ?? "str";
                  const bonus      = mod(finalScores[abilityKey]) + PROF_BONUS;
                  const fromBg     = bgSkills.includes(skill);
                  return (
                    <div key={skill} className="dsb-rowitem" data-on="">
                      <span>
                        {skill}
                        {fromBg && <small>ant.</small>}
                      </span>
                      <b>{signed(bonus)}</b>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Race traits */}
      {race && (
        <Section label={`Traços Raciais — ${raceName}`}>
          <TraitList traits={[...race.traits, ...(subrace?.traits ?? [])]} />
          <div className="wz-chips" style={{ marginTop: 6 }}>
            <Tag>Velocidade: {race.speed} m</Tag>
            <Tag>Tamanho: {race.size}</Tag>
            {race.languages.map((l) => <Tag key={l}>{l}</Tag>)}
          </div>
        </Section>
      )}

      {/* Class features nível 1 */}
      {cls && (
        <Section label={`Características de Classe · ${cls.name} · Nível 1`}>
          <div className="wz-chips" style={{ marginBottom: 4 }}>
            <Tag>Dado de Vida: D{cls.hitDie}</Tag>
            {cls.savingThrows.map((s) => <Tag key={s}>Save: {s}</Tag>)}
            {cls.armorProficiencies.length > 0 && <Tag>Armaduras: {cls.armorProficiencies.join(", ")}</Tag>}
          </div>
          <TraitList traits={level1ClassFeatures} />
        </Section>
      )}

      {/* Background */}
      {bg && (
        <Section label={`Antecedente — ${bg.name}`}>
          <p className="dsb-hint">
            {bg.description}
          </p>
          <p className="dsb-hint" style={{ color: "var(--text-subtle)" }}>
            <strong style={{ color: "var(--text-muted)" }}>Característica:</strong> {bg.feature} — {bg.featureDesc}
          </p>
          <div className="wz-chips" style={{ marginTop: 4 }}>
            {bg.skills.map((s) => <Tag key={s}>{s}</Tag>)}
          </div>
        </Section>
      )}

      {/* Description */}
      {Object.keys(desc).some((k) => !!(desc as Record<string, string>)[k]) && (
        <Section label="Descrição">
          {(desc.age || desc.height || desc.weight || desc.eyes || desc.skin || desc.hair) && (
            <div className="wz-grid" style={{ "--wz-min": "140px", gap: 8, marginBottom: 12 } as React.CSSProperties}>
              {desc.age    && <DescChip label="Idade"   value={desc.age} />}
              {desc.height && <DescChip label="Altura"  value={desc.height} />}
              {desc.weight && <DescChip label="Peso"    value={desc.weight} />}
              {desc.eyes   && <DescChip label="Olhos"   value={desc.eyes} />}
              {desc.skin   && <DescChip label="Pele"    value={desc.skin} />}
              {desc.hair   && <DescChip label="Cabelo"  value={desc.hair} />}
            </div>
          )}
          {desc.personalityTrait && <PersonalityRow label="Traço"    value={desc.personalityTrait} />}
          {desc.ideal            && <PersonalityRow label="Ideal"    value={desc.ideal} />}
          {desc.bond             && <PersonalityRow label="Vínculo"  value={desc.bond} />}
          {desc.flaw             && <PersonalityRow label="Fraqueza" value={desc.flaw} />}
          {desc.backstory && (
            <div style={{ marginTop: 12 }}>
              <p className="wz-label">História</p>
              <p className="dsb-hint" style={{ lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                {desc.backstory}
              </p>
            </div>
          )}
        </Section>
      )}

      {/* Subclass */}
      {cls && data.subclassId && (() => {
        const sub = cls.subclasses?.find((s) => s.id === data.subclassId);
        if (!sub) return null;
        return (
          <Section label={`Subclasse — ${cls.name}`}>
            <p style={{ margin: 0, fontFamily: "var(--font-cinzel), serif", fontSize: "1rem", fontWeight: 700, color: "var(--accent-light)" }}>{sub.name}</p>
            <p className="dsb-hint">{sub.description}</p>
          </Section>
        );
      })()}

      {/* Languages */}
      {(() => {
        const langs = data.selectedLanguages ?? [];
        if (langs.length === 0) return null;
        return (
          <Section label="Idiomas Adicionais">
            <div className="wz-chips">
              {langs.map((l) => <Tag key={l}>{l}</Tag>)}
            </div>
          </Section>
        );
      })()}

      {/* Spells */}
      {data.classId && SPELLCASTING[data.classId] && (() => {
        const cantrips = (data.selectedCantrips ?? []).map((id) => SPELLS.find((s) => s.id === id)).filter(Boolean);
        const spells1  = (data.selectedSpells ?? []).map((id) => SPELLS.find((s) => s.id === id)).filter(Boolean);
        if (cantrips.length === 0 && spells1.length === 0) return null;
        return (
          <Section label="Magias">
            {cantrips.length > 0 && (
              <div style={{ marginBottom: 10 }}>
                <SubLabel>Truques</SubLabel>
                <div className="wz-chips">
                  {cantrips.map((s) => <Tag key={s!.id}>{s!.name}</Tag>)}
                </div>
              </div>
            )}
            {spells1.length > 0 && (
              <div>
                <SubLabel>Magias de 1° Nível</SubLabel>
                <div className="wz-chips">
                  {spells1.map((s) => <Tag key={s!.id}>{s!.name}</Tag>)}
                </div>
              </div>
            )}
          </Section>
        );
      })()}

      {/* Equipment */}
      {(cls || bg) && (() => {
        const ec = data.equipmentChoices ?? {};
        const useGold = ec["useGold"] === "true";
        const goldAmt = ec["rolledGold"];
        const resolved = resolvedItems;
        return (
          <Section label="Equipamento Inicial">
            {useGold ? (
              <div>
                <p style={{ margin: "0 0 4px", fontSize: "var(--fs-14)", color: "var(--accent-light)", fontWeight: 700 }}>
                  Riqueza inicial: {goldAmt ? `${goldAmt} po` : cls?.startingGold}
                </p>
                <p className="dsb-hint" style={{ color: "var(--text-subtle)" }}>
                  Equipamento a ser comprado com as moedas de ouro.
                </p>
              </div>
            ) : resolved.length > 0 ? (
              <div className="dsb-bullets">
                {resolved.map((item, i) => <EquipRow key={i} item={item} accent={i < (cls?.startingEquipment.length ?? 0)} />)}
              </div>
            ) : (
              <div className="dsb-bullets">
                {cls?.startingEquipment.map((item, i) => <EquipRow key={`cls-${i}`} item={item} accent />)}
                {bg?.startingEquipment.map((item, i)  => <EquipRow key={`bg-${i}`}  item={item} />)}
              </div>
            )}
          </Section>
        );
      })()}

      {/* Confirm */}
      <div className="wz-callout dsb-confirm">
        <div>
          Tudo certo? Clique em{" "}
          <strong>Criar Personagem</strong> para salvar.
        </div>
      </div>
    </div>
  );
}

/* ── helpers ── */

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="wz-card">
      <h3 className="wz-label" style={{ margin: 0 }}>{label}</h3>
      {children}
    </section>
  );
}

function SubLabel({ children }: { children: React.ReactNode }) {
  return <p className="wz-label">{children}</p>;
}

function StatChip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={accent ? "wz-stat wz-stat--accent" : "wz-stat"} style={{ textAlign: "center" }}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v" style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1.25rem" }}>{value}</span>
    </div>
  );
}

function RowItem({ label, value, highlight }: { label: string; value: string; highlight: boolean }) {
  return (
    <div className="dsb-rowitem" data-on={highlight ? "" : undefined}>
      <span>{label}</span>
      <b>{value}</b>
    </div>
  );
}

function TraitList({ traits }: { traits: string[] }) {
  return (
    <ul className="dsb-bullets" data-accent="">
      {traits.map((t, i) => <li key={i}>{t}</li>)}
    </ul>
  );
}

function Tag({ children }: { children: React.ReactNode }) {
  return <span className="wz-tag wz-tag--accent">{children}</span>;
}

function DescChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="wz-stat">
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v" style={{ fontSize: "0.88rem" }}>{value}</span>
    </div>
  );
}

function PersonalityRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="dsb-pers" style={{ marginTop: 8 }}>
      <b>{label}</b>
      <p>{value}</p>
    </div>
  );
}

function EquipRow({ item, accent }: { item: string; accent?: boolean }) {
  return (
    <ul className="dsb-bullets" data-accent={accent ? "" : undefined} style={{ margin: 0 }}>
      <li>{item}</li>
    </ul>
  );
}
