"use client";

import { Backpack } from "lucide-react";
import { ABILITY_LABELS } from "@/lib/dnd/races";
import type { RACES } from "@/lib/dnd/races";
import { CLASSES } from "@/lib/dnd/classes";
import type { BACKGROUNDS } from "@/lib/dnd/backgrounds";
import type { AbilityKey } from "@/lib/dnd/races";
import { proficiencyBonus } from "@/lib/dnd/leveling";
import { Badge, Empty, Monogram, Orb, Panel, Stat } from "@/components/kit";
import {
  ABILITIES, ABILITY_SHORT, SKILL_MAP, SAVE_ABILITY, CURRENCY_LABEL, mod, signed,
  type DescData, type SheetRow,
} from "./sheetShared";

interface Props {
  characterName: string;
  sheet: SheetRow;
  scores: Record<AbilityKey, number>;
  raceName: string;
  race: ReturnType<typeof RACES.find>;
  subrace: { traits: string[] } | undefined;
  cls: ReturnType<typeof CLASSES.find>;
  bg: ReturnType<typeof BACKGROUNDS.find>;
  bgName: string;
  desc: DescData;
  portraitUrl: string | null;
  proficientSaves: string[];
  proficientSkills: Set<string>;
  hpCurrent: number;
  hpTemp: number;
  gp: number;
  equipment: SheetRow["equipment"];
}

// Aba "Ficha": leitura limpa do personagem, sem botões de jogo.
export function SheetView({ characterName, sheet, scores, raceName, race, subrace, cls, bg, bgName, desc, portraitUrl, proficientSaves, proficientSkills, hpCurrent, hpTemp, gp, equipment }: Props) {
  const PROF = proficiencyBonus(sheet.level);
  const passive = 10 + mod(scores.wis) + (proficientSkills.has("Percepção") ? PROF : 0);
  const cantrips = sheet.spells.filter((s) => s.level === 0);
  const leveled = sheet.spells.filter((s) => s.level > 0);

  const looks = [
    ["Idade", desc.age], ["Altura", desc.height], ["Peso", desc.weight],
    ["Olhos", desc.eyes], ["Pele", desc.skin], ["Cabelo", desc.hair],
  ].filter((x): x is [string, string] => !!x[1]);
  const persona = [
    ["Traço de personalidade", desc.personalityTrait], ["Ideal", desc.ideal],
    ["Vínculo", desc.bond], ["Fraqueza", desc.flaw],
  ].filter((x): x is [string, string] => !!x[1]);
  const coins = (["pp", "gp", "ep", "sp", "cp"] as const).map((c) => [c, c === "gp" ? gp : sheet[c]] as const);

  const traitGroups: { label: string; items: string[] }[] = [];
  if (race) traitGroups.push({ label: `Raça · ${raceName}`, items: [...race.traits, ...(subrace?.traits ?? [])] });
  for (const ce of sheet.classes) {
    const cl = CLASSES.find((c) => c.id === ce.className);
    if (!cl) continue;
    traitGroups.push({
      label: sheet.classes.length > 1 ? `${cl.name} · nível ${ce.level}` : cl.name,
      items: cl.keyFeatures.filter((f) => { const m = f.match(/\((\d+)°\)/); return !m || parseInt(m[1]) <= ce.level; }),
    });
  }
  if (sheet.features.length > 0) {
    traitGroups.push({ label: "Ganhas ao evoluir", items: sheet.features.map((f) => `${f.name}${f.source ? ` (${f.source})` : ""} — ${f.description ?? ""}`) });
  }
  if (bg) traitGroups.push({ label: `Antecedente · ${bg.name}`, items: [`${bg.feature}: ${bg.featureDesc}`] });

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-5, 20px)" } as React.CSSProperties}>
      <div className="k-grid k-stagger" style={{ "--k-min": "140px" } as React.CSSProperties}>
        <div style={{ "--i": 0 } as React.CSSProperties}><Stat accent label="Pontos de vida" value={`${hpCurrent}${hpTemp > 0 ? `+${hpTemp}` : ""}/${sheet.hpMax}`} /></div>
        <div style={{ "--i": 1 } as React.CSSProperties}><Stat label="Armadura" value={sheet.armorClass} /></div>
        <div style={{ "--i": 2 } as React.CSSProperties}><Stat label="Iniciativa" value={signed(sheet.initiative)} /></div>
        <div style={{ "--i": 3 } as React.CSSProperties}><Stat label="Deslocamento" value={`${String(sheet.speed).replace(".", ",")} m`} /></div>
        <div style={{ "--i": 4 } as React.CSSProperties}><Stat label="Percepção passiva" value={passive} /></div>
        <div style={{ "--i": 5 } as React.CSSProperties}><Stat accent label="Proficiência" value={`+${PROF}`} /></div>
      </div>

      <Panel title="Atributos" pad="tight">
        <div className="ds-orbs">
          {ABILITIES.map((k) => (
            <Orb key={k} label={ABILITY_SHORT[k]} value={scores[k]} mod={signed(mod(scores[k]))} title={ABILITY_LABELS[k]} />
          ))}
        </div>
      </Panel>

      <div className="k-split" style={{ "--k-aside": "380px" } as React.CSSProperties}>
        <div className="k-stack">
          <Panel title="Perícias" pad="tight">
            <ul className="ds-rows ds-rows--2">
              {Object.entries(SKILL_MAP).map(([skill, key]) => {
                const prof = proficientSkills.has(skill);
                return (
                  <li key={skill} data-prof={prof || undefined}>
                    <span>{skill} <small>{ABILITY_SHORT[key]}</small></span>
                    <b className="k-num">{signed(mod(scores[key]) + (prof ? PROF : 0))}</b>
                  </li>
                );
              })}
            </ul>
          </Panel>

          {(cantrips.length > 0 || leveled.length > 0) && (
            <Panel title="Magias" pad="tight">
              <div className="k-stack">
                {cantrips.length > 0 && <><p className="k-eyebrow">Truques</p><div className="k-row">{cantrips.map((s) => <Badge key={s.id} tone="accent">{s.spellName}</Badge>)}</div></>}
                {leveled.length > 0 && <><p className="k-eyebrow">Magias</p><div className="k-row">{leveled.map((s) => <Badge key={s.id} tone="accent">{s.spellName}</Badge>)}</div></>}
              </div>
            </Panel>
          )}

          {traitGroups.length > 0 && (
            <Panel title="Traços e características" pad="tight">
              <div className="k-stack">
                {traitGroups.map((g) => (
                  <div key={g.label} className="ds-trait">
                    <p className="k-eyebrow">{g.label}</p>
                    <ul className="ds-bullets">{g.items.map((t, i) => <li key={i}>{t}</li>)}</ul>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>

        <div className="k-stack">
          {(portraitUrl || looks.length > 0 || (desc.languages?.length ?? 0) > 0) && (
            <Panel title="Quem é" pad="tight">
              <div className="k-stack">
                <div className="k-row">
                  <Monogram name={characterName} src={portraitUrl} size={84} />
                  <div>
                    <b className="k-h3">{characterName}</b>
                    <p className="k-small">{[raceName, cls?.name, bgName].filter(Boolean).join(" · ")} · nível {sheet.level}</p>
                  </div>
                </div>
                {looks.length > 0 && (
                  <div className="k-grid" style={{ "--k-min": "96px", "--k-gap": "var(--sp-2)" } as React.CSSProperties}>
                    {looks.map(([l, v]) => <div key={l} className="ds-look"><span>{l}</span><b>{v}</b></div>)}
                  </div>
                )}
                {(desc.languages?.length ?? 0) > 0 && (
                  <><p className="k-eyebrow">Idiomas</p><div className="k-row">{desc.languages!.map((l) => <Badge key={l}>{l}</Badge>)}</div></>
                )}
              </div>
            </Panel>
          )}

          <Panel title="Testes de resistência" pad="tight">
            <ul className="ds-rows">
              {Object.entries(SAVE_ABILITY).map(([label, key]) => {
                const prof = proficientSaves.includes(label);
                return (
                  <li key={key} data-prof={prof || undefined}>
                    <span>{label}</span>
                    <b className="k-num">{signed(mod(scores[key]) + (prof ? PROF : 0))}</b>
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Mochila" pad="tight">
            {equipment.length > 0 ? (
              <ul className="ds-rows">
                {equipment.map((item) => (
                  <li key={item.id} data-prof={item.equipped || undefined}>
                    <span>{item.itemName}</span>
                    {item.quantity > 1 && <Badge>×{item.quantity}</Badge>}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty icon={<Backpack />} title="Mochila vazia">Adicione itens na aba Jogar ou Editar.</Empty>
            )}
          </Panel>

          <Panel title="Moedas" pad="tight">
            <div className="ds-coins">
              {coins.map(([c, v]) => <Stat key={c} label={CURRENCY_LABEL[c]} value={v} />)}
            </div>
          </Panel>
        </div>
      </div>

      {persona.length > 0 && (
        <Panel title="Personalidade" pad="tight">
          <div className="k-grid" style={{ "--k-min": "260px" } as React.CSSProperties}>
            {persona.map(([l, v]) => (
              <div key={l} className="ds-quote"><span className="k-eyebrow">{l}</span><p className="k-text">{v}</p></div>
            ))}
          </div>
        </Panel>
      )}
      {desc.backstory?.trim() && (
        <Panel title="História" pad="tight">
          <p className="k-text ds-prewrap">{desc.backstory}</p>
        </Panel>
      )}
    </div>
  );
}
