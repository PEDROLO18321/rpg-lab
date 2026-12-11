"use client";

import { useRef } from "react";
import { CLASSES } from "@/lib/dnd/classes";
import type { DndClass } from "@/lib/dnd/classes";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { ClassDie } from "@/components/three/ClassDie";
import { Icon } from "@/components/ui/Icon";
import { CLASS_GLYPH } from "./glyphs";
import "./dnd-codex.css";

const ABBR: Record<string, string> = {
  "Força": "FOR", "Destreza": "DES", "Constituição": "CON",
  "Inteligência": "INT", "Sabedoria": "SAB", "Carisma": "CAR",
};

/** "Nome (3°) — texto" → nível, nome sem o nível e texto. */
function parseFeature(f: string) {
  const [head, ...rest] = f.split(" — ");
  const m = head.match(/\s*\((\d+)°\)\s*$/);
  return { key: f, level: m ? parseInt(m[1]) : 1, name: m ? head.slice(0, m.index) : head, text: rest.join(" — ") };
}

/** Só o que o personagem já tem no nível 1. */
function level1Features(cls: DndClass) {
  return cls.keyFeatures.map(parseFeature).filter((f) => f.level <= 1);
}

interface Props {
  selected:    string | null;
  subclassId?: string;
  onChange:    (partial: Partial<WizardData>) => void;
}

export function StepClass({ selected, subclassId, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const cls: DndClass | undefined = CLASSES.find((c) => c.id === selected);

  function selectClass(classId: string) {
    if (classId === selected) return;
    const next = CLASSES.find((c) => c.id === classId);
    // O SRD traz uma subclasse por classe: já fica marcada.
    const onlySub = next && next.subclasses.length === 1 ? next.subclasses[0].id : "";
    onChange({ classId, subclassId: onlySub, selectedSkills: [] });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 2 · Classe"
        title={<>Escolha a <em>Classe</em> do seu personagem</>}
        lead="A classe define seu papel, habilidades e progressão durante as aventuras."
      />

      <Codex
        label="Classes"
        count={CLASSES.length}
        options={CLASSES.map((c) => (
          <CodexOption
            key={c.id}
            glyph={CLASS_GLYPH[c.id] ?? "sword"}
            name={c.name}
            meta={`d${c.hitDie} · ${c.primaryAbilities.map((a) => ABBR[a] ?? a).join(", ")}`}
            selected={selected === c.id}
            onSelect={() => selectClass(c.id)}
          />
        ))}
      >
        {cls ? (
          <article key={cls.id} ref={pageRef} className="cx-page" aria-label={cls.name}>
            <CodexHero
              emblem={
                <ClassDie
                  sides={cls.hitDie}
                  replay={cls.id}
                  size={96}
                  fallback={<Glyph name={CLASS_GLYPH[cls.id] ?? "sword"} size={76} on />}
                />
              }
              kicker={cls.spellcasting ? "Classe conjuradora" : "Classe marcial"}
              name={cls.name}
              desc={cls.description}
              facts={[
                { k: "Dado de vida", v: `d${cls.hitDie}`, accent: true },
                { k: "Atributo principal", v: cls.primaryAbilities.join(", ") },
                { k: "Resistências", v: cls.savingThrows.join(", ") },
                cls.spellcastingAbility
                  ? { k: "Conjuração", v: cls.spellcastingAbility, accent: true }
                  : { k: "Perícias", v: `${cls.skillCount} à escolha` },
              ]}
            />
            <div className="cx-body">
              <blockquote className="cx-quote">{cls.flavor}</blockquote>

              {cls.subclasses.length > 0 && (
                <SubclassPicker
                  cls={cls}
                  selectedId={subclassId ?? ""}
                  onSelect={(id) => onChange({ subclassId: id })}
                />
              )}

              <CodexSection title="Habilidades de nível 1">
                <ul className="cx-feats cx-feats--1">
                  {level1Features(cls).map((f) => (
                    <li key={f.key} className="cx-feat">
                      <div>
                        <b>{f.name}</b>
                        {f.text && <span>{f.text}</span>}
                      </div>
                    </li>
                  ))}
                </ul>
              </CodexSection>

              <CodexSection title="Proficiências">
                <dl className="cx-dl">
                  <dt>Armaduras</dt>
                  <dd>{tags(cls.armorProficiencies)}</dd>
                  <dt>Armas</dt>
                  <dd>{tags(cls.weaponProficiencies)}</dd>
                  {cls.toolProficiencies.length > 0 && (
                    <>
                      <dt>Ferramentas</dt>
                      <dd>{tags(cls.toolProficiencies)}</dd>
                    </>
                  )}
                  <dt>Perícias</dt>
                  <dd>
                    {tags(cls.skillChoices)}
                    <span className="dcx-hint">Escolha {cls.skillCount} no passo Atributos.</span>
                  </dd>
                </dl>
              </CodexSection>

              <CodexSection title="Equipamento inicial" note="As opções são escolhidas no passo Equipamento.">
                <ul className="dcx-list">
                  {cls.startingEquipment.map((eq) => <li key={eq}>{eq}</li>)}
                </ul>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="sword" title="Escolha uma classe">
            <p>
              A classe decide o dado de vida, as proficiências, as perícias e as habilidades que o
              personagem já tem no nível 1. Escolha uma das {CLASSES.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}

function tags(items: string[]) {
  if (items.length === 0) return <span className="cx-dash">Nenhuma</span>;
  return items.map((item) => <span key={item} className="wz-tag">{item}</span>);
}

function SubclassPicker({ cls, selectedId, onSelect }: {
  cls: DndClass;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const chosen = cls.subclasses.find((s) => s.id === selectedId);
  return (
    <CodexSection
      act
      title="Subclasse"
      badge={cls.subclassLevel && cls.subclassLevel > 1 ? `Entra no ${cls.subclassLevel}° nível` : "1° nível"}
      aside={<span className="wz-counter" data-done={chosen ? "" : undefined}>{chosen ? "Escolhida" : "0/1"}</span>}
    >
      <div className="dcx-picks">
        {cls.subclasses.map((sub) => (
          <button
            key={sub.id}
            type="button"
            className="wz-choice"
            aria-pressed={selectedId === sub.id}
            onClick={() => onSelect(sub.id)}
          >
            <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
            <span className="wz-choice__title">{sub.name}</span>
            <span className="wz-choice__desc">{sub.description}</span>
          </button>
        ))}
      </div>
      {chosen && chosen.features.length > 0 && (
        <div key={chosen.id} className="dcx-subfeats">
          <p className="dcx-subfeats__k">O que {chosen.name} traz ao subir de nível</p>
          <ul className="dcx-levels">
            {chosen.features.map(parseFeature).map((f) => (
              <li key={f.key}>
                <span className="dcx-levels__lv">{f.level}º</span>
                <div>
                  <b>{f.name}</b>
                  {f.text && <span>{f.text}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </CodexSection>
  );
}
