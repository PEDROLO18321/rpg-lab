"use client";

import { useRef } from "react";
import { Sword } from "lucide-react";
import { CLASSES } from "@/lib/dnd/classes";
import type { DndClass } from "@/lib/dnd/classes";
import { Pick } from "@/components/kit";
import { ClassDie } from "@/components/three/ClassDie";
import type { WizardData } from "../CharacterWizard";
import { Block, Counter, Facts, Feats, Hero, Opt, OptionGrid, StepIntro, Tags, Waiting, revealDetail } from "../forge-ui";
import { CLASS_GLYPH } from "./glyphs";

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
  const detailRef = useRef<HTMLDivElement>(null);
  const cls: DndClass | undefined = CLASSES.find((c) => c.id === selected);

  function selectClass(classId: string) {
    if (classId === selected) return;
    const next = CLASSES.find((c) => c.id === classId);
    // O SRD traz uma subclasse por classe: já fica marcada.
    const onlySub = next && next.subclasses.length === 1 ? next.subclasses[0].id : "";
    onChange({ classId, subclassId: onlySub, selectedSkills: [] });
    setTimeout(() => revealDetail(detailRef.current), 60);
  }

  const ClassIcon = CLASS_GLYPH[selected ?? ""] ?? Sword;
  const chosenSub = cls?.subclasses.find((s) => s.id === subclassId);

  return (
    <div className="dfg-step">
      <StepIntro
        title={<>O que ele faz <span className="k-hl">de melhor</span>?</>}
        lead="A classe define o papel na mesa: dado de vida, proficiências, perícias e as habilidades que já valem no 1º nível."
      />

      <OptionGrid label="Classes">
        {CLASSES.map((c) => (
          <Opt
            key={c.id}
            icon={CLASS_GLYPH[c.id] ?? Sword}
            name={c.name}
            meta={`d${c.hitDie} · ${c.primaryAbilities.map((a) => ABBR[a] ?? a).join(", ")}`}
            selected={selected === c.id}
            onSelect={() => selectClass(c.id)}
          />
        ))}
      </OptionGrid>

      <div ref={detailRef} className="dfg-detail">
        {cls ? (
          <div key={cls.id} className="dfg-detail__in">
            <Hero
              icon={ClassIcon}
              emblem={
                <ClassDie
                  sides={cls.hitDie}
                  replay={cls.id}
                  size={96}
                  fallback={<ClassIcon />}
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

            <blockquote className="dfg-quote">{cls.flavor}</blockquote>

            {cls.subclasses.length > 0 && (
              <Block
                title="Subclasse"
                badge={cls.subclassLevel && cls.subclassLevel > 1 ? `Entra no ${cls.subclassLevel}° nível` : "1° nível"}
                aside={<Counter n={chosenSub ? 1 : 0} of={1} />}
              >
                <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
                  {cls.subclasses.map((sub) => (
                    <Pick key={sub.id} selected={subclassId === sub.id} onClick={() => onChange({ subclassId: sub.id })}>
                      <span className="k-h3">{sub.name}</span>
                      <span className="k-text">{sub.description}</span>
                    </Pick>
                  ))}
                </div>
                {chosenSub && chosenSub.features.length > 0 && (
                  <div key={chosenSub.id} className="dfg-levels">
                    <p className="k-eyebrow">{chosenSub.name} ao longo dos níveis</p>
                    <ul className="dfg-feats">
                      {chosenSub.features.map(parseFeature).map((f) => (
                        <li key={f.key} className="dfg-feat">
                          <span className="dfg-feat__tag">{f.level}º</span>
                          <div><b>{f.name}</b>{f.text && <span>{f.text}</span>}</div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </Block>
            )}

            <div className="dfg-cols">
              <Block title="Habilidades do 1º nível">
                <Feats items={level1Features(cls).map((f) => ({ key: f.key, name: f.name, text: f.text }))} />
              </Block>

              <Block title="Proficiências" note={`Das perícias abaixo, escolha ${cls.skillCount} na etapa Atributos.`}>
                <Facts
                  items={[
                    { k: "Armaduras", v: <Tags items={cls.armorProficiencies} /> },
                    { k: "Armas", v: <Tags items={cls.weaponProficiencies} /> },
                    ...(cls.toolProficiencies.length > 0 ? [{ k: "Ferramentas", v: <Tags items={cls.toolProficiencies} /> }] : []),
                    { k: "Perícias possíveis", v: <Tags items={cls.skillChoices} /> },
                  ]}
                />
              </Block>
            </div>

            <Block title="Equipamento inicial" note="As opções de cada linha são escolhidas na etapa Equipamento.">
              <ul className="dfg-bullets">
                {cls.startingEquipment.map((eq) => <li key={eq}>{eq}</li>)}
              </ul>
            </Block>
          </div>
        ) : (
          <Waiting icon={<Sword />} title="Escolha uma classe">
            A classe decide o dado de vida, as proficiências, as perícias e as habilidades do 1º nível.
            Toque em uma das {CLASSES.length} acima.
          </Waiting>
        )}
      </div>
    </div>
  );
}
