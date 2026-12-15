"use client";

import { CLASS_BY_ID } from "@/lib/starwars/classes";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, SKILL_GRADE_LABEL, SKILL_GRADE_BONUS, SKILL_GRADE_ORDER, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SKILLS } from "@/lib/starwars/skills";
import { planetSkillBonus, attributeDicePool } from "@/lib/starwars/creation";
import { getAvailableMilestones } from "@/lib/starwars/powers/registry";
import { GENERAL_POWER_BY_ID } from "@/lib/starwars/powers/generalPowers";
import { ITEM_BY_ID, CATEGORY_LABEL, CATEGORY_ORDER } from "@/lib/starwars/items";
import type { PLANET_BY_ID } from "@/lib/starwars/planets";
import { Badge, Empty, Orb, Panel } from "@/components/kit";
import { Backpack } from "lucide-react";
import {
  AbilityTags, GradeDot, OwnedItem, VitalControl, resolveClassAbilities,
  type ClassPower, type EquipmentItem, type StarWarsSheetData, type VitalsNow,
} from "./sheetParts";

type Props = VitalsNow & {
  sheet: StarWarsSheetData;
  attrs: Record<AttrKey, number>;
  classLevels: Record<string, number>;
  classPowers: ClassPower[];
  generalPowerIds: string[];
  background: Record<string, string>;
  planet: (typeof PLANET_BY_ID)[string] | undefined;
  skills: Record<string, SkillGrade>;
  conditions: string[];
  equipment: EquipmentItem[];
};

const signed = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

// Leitura: o retrato do personagem de uma vez só, sem botão que mude estado.
export function FichaView({
  sheet, attrs, classLevels, classPowers, generalPowerIds, background, planet, skills, conditions, equipment,
  pvCur, peCur, ppCur, pvTemp, peTemp, ppTemp,
}: Props) {
  // Treinadas primeiro, pelo total; as sem treino ficam recolhidas.
  const rows = SKILLS.map((s) => {
    const grade = skills[s.id] ?? "inexperiente";
    return { skill: s, grade, total: SKILL_GRADE_BONUS[grade] + planetSkillBonus(sheet.planet, sheet.planetSkillChoice, s.id) };
  });
  const trained = rows.filter((r) => r.grade !== "inexperiente" || r.total !== 0).sort((a, b) => b.total - a.total);
  const untrained = rows.filter((r) => !trained.includes(r));

  const hasBackground = !!(background.history || background.objective || background.organization);
  const catalogued = (cat: string) => equipment.filter((e) => e.itemId && ITEM_BY_ID[e.itemId]?.category === cat);
  const custom = equipment.filter((e) => !e.itemId);

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
      <section className="sws-vitals" aria-label="Recursos">
        <VitalControl label="Vida" tone="auto" cur={pvCur} max={sheet.pvMax} temp={pvTemp} note={pvCur <= 0 ? "Incapacitado" : undefined} />
        <VitalControl label="Energia da Força" tone="mana" cur={peCur} max={sheet.peMax} temp={peTemp} />
        <VitalControl label="Poder" tone="warn" cur={ppCur} max={sheet.ppMax} temp={ppTemp} />
      </section>

      {(conditions.length > 0 || sheet.sabreForm) && (
        <div className="k-row">
          {sheet.sabreForm && <Badge tone="accent">Forma de sabre: {sheet.sabreForm}</Badge>}
          {conditions.map((c) => <Badge key={c} tone="bad">{c}</Badge>)}
        </div>
      )}

      <Panel title="Atributos" eyebrow="Quantos dados cada teste rola">
        <div className="sws-orbs">
          {ATTR_KEYS.map((k) => {
            const pool = attributeDicePool(attrs[k]);
            return (
              <Orb
                key={k}
                label={ATTR_ABBR[k]}
                value={attrs[k]}
                mod={`${pool.dice}d20 ${pool.take === "highest" ? "maior" : "menor"}`}
                title={`${ATTR_LABEL[k]}: rola ${pool.dice}d20 e fica com o ${pool.take === "highest" ? "maior" : "menor"}`}
              />
            );
          })}
        </div>
      </Panel>

      <div className="k-split" style={{ "--k-aside": "380px" } as React.CSSProperties}>
        <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as React.CSSProperties}>
          <Panel title="Habilidades de classe">
            {Object.keys(classLevels).length === 0 ? (
              <p className="k-text">Este personagem ainda não tem classe.</p>
            ) : (
              <div className="k-stack" style={{ "--k-gap": "var(--sp-5)" } as React.CSSProperties}>
                {Object.entries(classLevels).map(([classId, lvl]) => {
                  const abilities = resolveClassAbilities(classId, lvl, classPowers);
                  const milestones = getAvailableMilestones(classId, lvl);
                  return (
                    <div key={classId} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                      <span className="sws-group-title">{CLASS_BY_ID[classId]?.name ?? classId} · nível {lvl}</span>
                      {abilities.map((a) => (
                        <div key={a.name} className="sws-ability">
                          <div className="sws-ability__head">
                            <strong className="sws-ability__name">{a.name}{a.combat ? " (combate)" : ""}</strong>
                            <span className="k-small">nível de classe {a.level}</span>
                          </div>
                          <p className="k-text">{a.description}</p>
                          <AbilityTags a={a} />
                        </div>
                      ))}
                      {milestones.map((m) => (
                        <div key={m.name} className="sws-ability" data-milestone="true">
                          <strong className="sws-ability__name">Marco {m.level}: {m.name}</strong>
                          <p className="k-text">{m.description}</p>
                          <AbilityTags a={m} />
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            )}
          </Panel>

          {generalPowerIds.length > 0 && (
            <Panel title="Poderes gerais">
              <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                {generalPowerIds.map((id) => {
                  const p = GENERAL_POWER_BY_ID[id];
                  if (!p) return null;
                  return (
                    <div key={id} className="sws-ability">
                      <div className="sws-ability__head">
                        <strong className="sws-ability__name">{p.name}</strong>
                        <Badge tone="gold">{p.cost} PP · {p.sustain}</Badge>
                      </div>
                      <p className="k-text">{p.description}</p>
                    </div>
                  );
                })}
              </div>
            </Panel>
          )}

          <Panel title="Mochila" eyebrow={`${equipment.length} ${equipment.length === 1 ? "item" : "itens"}`}>
            {equipment.length === 0 ? (
              <Empty icon={<Backpack />} title="Mochila vazia">Adicione itens pelo modo Jogar.</Empty>
            ) : (
              <div className="k-stack">
                {CATEGORY_ORDER.filter((cat) => catalogued(cat).length > 0).map((cat) => (
                  <div key={cat} className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    <span className="sws-group-title">{CATEGORY_LABEL[cat]}</span>
                    <div className="sws-items">{catalogued(cat).map((e) => <OwnedItem key={e.id} entry={e} />)}</div>
                  </div>
                ))}
                {custom.length > 0 && (
                  <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    <span className="sws-group-title">Itens avulsos</span>
                    <div className="sws-items">{custom.map((e) => <OwnedItem key={e.id} entry={e} />)}</div>
                  </div>
                )}
              </div>
            )}
          </Panel>

          {hasBackground && (
            <Panel title="Quem é">
              <div className="k-stack">
                {background.organization && <div><span className="k-eyebrow">Organização</span><p className="k-text">{background.organization}</p></div>}
                {background.history && <div><span className="k-eyebrow">História</span><p className="k-text">{background.history}</p></div>}
                {background.objective && <div><span className="k-eyebrow">Objetivo</span><p className="k-text">{background.objective}</p></div>}
              </div>
            </Panel>
          )}
        </div>

        <aside className="k-stack" style={{ "--k-gap": "var(--sp-4)" } as React.CSSProperties}>
          <Panel title="Perícias" eyebrow={`${trained.length} treinadas`}>
            <div className="k-stack" style={{ "--k-gap": "var(--sp-3)" } as React.CSSProperties}>
              {planet && <p className="k-small"><strong style={{ color: "var(--gold)" }}>{planet.naturalAbility.name}:</strong> {planet.naturalAbility.description}</p>}
              <div className="sws-legend" aria-label="Legenda dos graus">
                {SKILL_GRADE_ORDER.map((g) => <span key={g}><GradeDot grade={g} />{SKILL_GRADE_LABEL[g]}</span>)}
              </div>
              <div className="sws-skills">
                {trained.map(({ skill, grade, total }) => (
                  <div key={skill.id} className="sws-skill" data-trained="true">
                    <GradeDot grade={grade} />
                    <span className="sws-skill__name">{skill.name}</span>
                    <span className="sws-skill__val">{signed(total)}</span>
                  </div>
                ))}
              </div>
              {untrained.length > 0 && (
                <details>
                  <summary className="k-small" style={{ cursor: "pointer", minHeight: 32 }}>Sem treino ({untrained.length})</summary>
                  <div className="sws-skills">
                    {untrained.map(({ skill, grade, total }) => (
                      <div key={skill.id} className="sws-skill">
                        <GradeDot grade={grade} />
                        <span className="sws-skill__name">{skill.name}</span>
                        <span className="sws-skill__val">{signed(total)}</span>
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
