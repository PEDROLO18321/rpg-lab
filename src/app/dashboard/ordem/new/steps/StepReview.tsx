"use client";

import { Pencil } from "lucide-react";
import { Badge, Button, Monogram, Note, Orb, Panel, Stat } from "@/components/kit";
import type { OrdemWizardData } from "../CharacterWizard";
import {
  ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, CLASS_BY_ID, SKILL_BY_ID,
  computeVitals, computeDefense, BASE_MOVEMENT,
} from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { WEAPON_BY_ID, PROTECTION_BY_ID, GENERAL_BY_ID, armorDefenseBonus, loadStatus } from "@/lib/ordem/items";
import {
  configuredCategory, weaponSpaceDelta, protectionSpaceDelta, accessorySpaceDelta, isAccessory,
  type ConfiguredItem,
} from "@/lib/ordem/modifications";
import { buildTrainedSkills } from "@/lib/ordem/creation";
import { RITUALS, ELEMENT_LABEL_PT } from "@/lib/ordem/rituals";
import { PARANORMAL_POWER_BY_ID } from "@/lib/ordem/abilities";
import { StepIntro } from "./parts";

interface Props {
  data: OrdemWizardData;
  /** Recebe o id da etapa (a lista muda com a classe, então índice não serve). */
  onEdit?: (stepId: string) => void;
}

const ROMAN_REVIEW = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function modSuffix(c: ConfiguredItem, cat: number): string {
  const n = c.mods.length + c.curses.length;
  if (n === 0) return "";
  return ` · Cat. ${ROMAN_REVIEW[cat] ?? cat} (${n} mod.)`;
}

export function StepReview({ data, onEdit }: Props) {
  const cls = data.classId ? CLASS_BY_ID[data.classId] : null;
  const origin = ORIGIN_BY_ID[data.originId];
  const vitals = cls ? computeVitals(data.classId as never, 5, data.attrs.vig, data.attrs.pre, data.originId) : null;
  const defense = computeDefense(data.attrs.agi) + armorDefenseBonus(data.protections.map((c) => c.id));
  const trained = Object.keys(buildTrainedSkills(data));

  const bonusSpaces = data.generalItems.reduce((a, c) => a + (GENERAL_BY_ID[c.id]?.capacityBonus ?? 0), 0);
  const usedSpaces = [
    ...data.weapons.map((c) => Math.max(0, (WEAPON_BY_ID[c.id]?.spaces ?? 0) + weaponSpaceDelta(c.mods))),
    ...data.protections.map((c) => Math.max(0, (PROTECTION_BY_ID[c.id]?.spaces ?? 0) + protectionSpaceDelta(c.mods))),
    ...data.generalItems.map((c) => {
      const g = GENERAL_BY_ID[c.id];
      const delta = g && isAccessory(g) ? accessorySpaceDelta(c.mods) : 0;
      return Math.max(0, (g?.spaces ?? 0) + delta);
    }),
  ].reduce((a, b) => a + b, 0);
  const load = loadStatus(usedSpaces, data.attrs.for, bonusSpaces);
  const pp = data.originId === "cultista-arrependido" && data.paranormalPowerId
    ? PARANORMAL_POWER_BY_ID[data.paranormalPowerId]
    : undefined;

  const gear: string[] = [
    ...data.weapons.map((c) => { const w = WEAPON_BY_ID[c.id]; return `${w?.name ?? c.id}${modSuffix(c, w ? configuredCategory(w.category, c) : 0)}`; }),
    ...data.protections.map((c) => { const p = PROTECTION_BY_ID[c.id]; return `${p?.name ?? c.id}${modSuffix(c, p ? configuredCategory(p.category, c) : 0)}`; }),
    ...data.generalItems.map((c) => { const g = GENERAL_BY_ID[c.id]; return `${g?.name ?? c.id}${modSuffix(c, g ? configuredCategory(g.category, c) : 0)}`; }),
  ];

  const edit = (stepId: string, label: string) =>
    onEdit ? <Button variant="ghost" size="sm" icon={<Pencil />} aria-label={`Ajustar ${label}`} onClick={() => onEdit(stepId)}>Ajustar</Button> : undefined;

  const concept: [string, string][] = ([
    ["Aparência", data.background.appearance],
    ["Personalidade", data.background.personality],
    ["História", data.background.history],
    ["Objetivo", data.background.objective],
  ] as [string, string][]).filter(([, v]) => v.trim());

  return (
    <div className="k-stack of-step">
      <StepIntro
        eyebrow="Etapa · Resumo"
        title="Conferindo o agente"
        lead="Este é o agente como ele vai nascer, com PV, PE, Sanidade e Defesa já calculados. Se algo estiver errado, use Ajustar na seção para voltar à etapa."
      />

      <Panel tone="glow">
        <div className="of-hero">
          <Monogram name={data.name || "?"} size={72} />
          <div className="k-stack of-hero__id">
            <span className="k-eyebrow">Ficha · NEX 5%</span>
            <h3 className="k-h1">{data.name || "Agente sem nome"}</h3>
            <div className="k-row">
              {cls && <Badge tone="accent">{cls.name}</Badge>}
              {origin && <Badge>{origin.name}</Badge>}
            </div>
          </div>
        </div>
        <div className="k-grid of-hero__stats" style={{ "--k-min": "110px" } as React.CSSProperties}>
          <Stat label="PV" value={vitals?.pvMax ?? 0} accent />
          <Stat label="PE" value={vitals?.peMax ?? 0} accent />
          <Stat label="Sanidade" value={vitals?.sanMax ?? 0} accent />
          <Stat label="Defesa" value={defense} />
          <Stat label="Desloc." value={`${BASE_MOVEMENT}m`} />
          <Stat label="Carga" value={`${load.used}/${load.capacity}`} />
        </div>
      </Panel>

      <Panel title="Atributos" actions={edit("attrs", "nome e atributos")}>
        <div className="of-orbs">
          {ATTR_KEYS.map((k) => <Orb key={k} label={ATTR_LABEL[k]} value={data.attrs[k]} mod={ATTR_ABBR[k]} />)}
        </div>
      </Panel>

      <div className="of-twocol">
        <div className="k-stack">
          <Panel title="Perícias treinadas" actions={<>{<Badge>{trained.length}</Badge>}{edit("skills", "perícias")}</>}>
            <div className="of-chips">
              {trained.map((id) => <Badge key={id} tone="accent">{SKILL_BY_ID[id]?.name ?? id}</Badge>)}
            </div>
          </Panel>

          {gear.length > 0 && (
            <Panel title="Equipamento" actions={edit("equipment", "equipamento")}>
              <ul className="k-list">
                {gear.map((g, i) => <li key={i} className="k-list__item">{g}</li>)}
              </ul>
            </Panel>
          )}
        </div>

        <div className="k-stack">
          {origin && (
            <Panel title={`Poder · ${origin.powerName}`} actions={edit("origin", "origem")}>
              <p className="k-text">{origin.powerDesc}</p>
            </Panel>
          )}

          {pp && (
            <Panel title={`Poder paranormal · ${pp.name}`} actions={edit("origin", "poder paranormal")}>
              <div className="k-stack">
                <p className="k-text">{pp.description}</p>
                <Note>Sanidade inicial reduzida à metade (Traços do Outro Lado).</Note>
              </div>
            </Panel>
          )}

          {data.startingRituals.length > 0 && (
            <Panel title="Rituais iniciais" actions={edit("rituais", "rituais")}>
              <ul className="k-list">
                {data.startingRituals.map((id) => {
                  const r = RITUALS.find((x) => x.id === id);
                  if (!r) return null;
                  return (
                    <li key={id} className="k-list__item">
                      <span>{r.name}</span>
                      <span className="k-small">{ELEMENT_LABEL_PT[r.element]} · {r.execution}</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          )}
        </div>
      </div>

      {concept.length > 0 && (
        <Panel title="Conceito" actions={edit("background", "conceito")}>
          <div className="of-concept-read">
            {concept.map(([k, v]) => (
              <div key={k} className="k-stack">
                <span className="k-eyebrow">{k}</span>
                <p className="k-text of-quote">{v}</p>
              </div>
            ))}
          </div>
        </Panel>
      )}
    </div>
  );
}
