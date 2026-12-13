"use client";

import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import "./ordem-steps.css";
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
import { RITUALS } from "@/lib/ordem/rituals";
import { PARANORMAL_POWER_BY_ID } from "@/lib/ordem/abilities";
import { CodexSection, Glyph } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import type { IconName } from "@/components/ui/Icon";
import { CLASS_GLYPH, ORIGIN_GLYPH } from "./glyphs";

interface Props {
  data: OrdemWizardData;
  /** Recebe o id do passo (a lista de passos muda com a classe, então índice não serve). */
  onEdit?: (stepId: string) => void;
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
  const hasEquip = data.weapons.length > 0 || data.protections.length > 0 || data.generalItems.length > 0;
  const pp = data.originId === "cultista-arrependido" && data.paranormalPowerId
    ? PARANORMAL_POWER_BY_ID[data.paranormalPowerId]
    : undefined;

  const crests: { glyph: IconName; kind: string; name: string | undefined }[] = [
    { glyph: ORIGIN_GLYPH[data.originId] ?? "user", kind: "Origem", name: origin?.name },
    { glyph: (data.classId && CLASS_GLYPH[data.classId]) || "sword", kind: "Classe", name: cls?.name },
  ];

  return (
    <div className="wz-stack">
      <Intro
        kicker="Dossiê do agente · Revisão"
        title={<>Revisão do <em>Agente</em></>}
        text="Confira seu agente antes de recrutá-lo. PV (Pontos de Vida), PE (Pontos de Esforço), Sanidade e Defesa já foram calculados para você."
      />

      {/* Cabeçalho da ficha */}
      <header className="os-rv-hero">
        <div className="os-rv-hero__top">
          <div className="os-rv-hero__id">
            <span className="os-rv-hero__kicker">Ficha · NEX 5%</span>
            <h3 className="os-rv-hero__name">
              {data.name || <span className="os-rv-hero__noname">Sem nome</span>}
            </h3>
            <p className="os-rv-hero__sub">
              {[cls?.name, origin?.name, "NEX 5%"].filter(Boolean).join(" · ")}
            </p>
          </div>
          <ul className="os-rv-crests">
            {crests.map((c) => (
              <li key={c.kind} className="os-rv-crest">
                <Glyph name={c.glyph} size={64} on />
                <span className="os-rv-crest__k">{c.kind}</span>
                <span className="os-rv-crest__v">{c.name ?? "—"}</span>
              </li>
            ))}
          </ul>
        </div>

        <dl className="os-rv-stats">
          <Vital k="pv" label="PV" value={vitals?.pvMax ?? 0} />
          <Vital k="pe" label="PE" value={vitals?.peMax ?? 0} />
          <Vital k="san" label="Sanidade" value={vitals?.sanMax ?? 0} />
          <Vital k="def" label="Defesa" value={defense} />
          <Vital k="mov" label="Deslocamento" value={`${BASE_MOVEMENT}m`} />
          <Vital k="load" label="Carga" value={`${load.used}/${load.capacity}`} warn={load.overloaded} />
        </dl>
      </header>

      {/* Atributos */}
      <CodexSection title="Atributos" aside={<EditButton stepId="attrs" label="atributos" onEdit={onEdit} />}>
        <div className="os-rv-attrs">
          {ATTR_KEYS.map((k) => (
            <div key={k} className="os-rv-attr">
              <span className="os-rv-attr__k">{ATTR_ABBR[k]}</span>
              <span className="os-rv-attr__v" data-zero={data.attrs[k] === 0 ? "" : undefined}>{data.attrs[k]}</span>
              <span className="os-rv-attr__n">{ATTR_LABEL[k]}</span>
            </div>
          ))}
        </div>
      </CodexSection>

      <div className="os-rv-two">
        <div className="os-rv-col">
          <CodexSection
            title="Perícias treinadas"
            badge={String(trained.length)}
            aside={<EditButton stepId="skills" label="perícias" onEdit={onEdit} />}
          >
            <div className="wz-chips">
              {trained.map((id) => (
                <span key={id} className="wz-tag wz-tag--accent">{SKILL_BY_ID[id]?.name ?? id}</span>
              ))}
            </div>
          </CodexSection>

          {hasEquip && (
            <CodexSection title="Equipamento" aside={<EditButton stepId="equipment" label="equipamento" onEdit={onEdit} />}>
              <div className="wz-chips">
                {data.weapons.map((c) => {
                  const w = WEAPON_BY_ID[c.id];
                  const cat = w ? configuredCategory(w.category, c) : 0;
                  return <span key={c.id} className="wz-tag">{`${w?.name ?? c.id}${modSuffix(c, cat)}`}</span>;
                })}
                {data.protections.map((c) => {
                  const p = PROTECTION_BY_ID[c.id];
                  const cat = p ? configuredCategory(p.category, c) : 0;
                  return <span key={c.id} className="wz-tag">{`${p?.name ?? c.id}${modSuffix(c, cat)}`}</span>;
                })}
                {data.generalItems.map((c) => {
                  const g = GENERAL_BY_ID[c.id];
                  const cat = g ? configuredCategory(g.category, c) : 0;
                  return <span key={c.id} className="wz-tag">{`${g?.name ?? c.id}${modSuffix(c, cat)}`}</span>;
                })}
              </div>
            </CodexSection>
          )}
        </div>

        <div className="os-rv-col">
          {origin && (
            <CodexSection
              title="Poder de origem"
              badge={origin.powerName}
              aside={<EditButton stepId="origin" label="origem" onEdit={onEdit} />}
            >
              <ul className="cx-feats cx-feats--1">
                <li className="cx-feat"><div><b>{origin.powerName}</b><span>{origin.powerDesc}</span></div></li>
              </ul>
            </CodexSection>
          )}

          {pp && (
            <CodexSection title="Poder paranormal" badge={pp.name} aside={<EditButton stepId="origin" label="poder paranormal" onEdit={onEdit} />}>
              <ul className="cx-feats cx-feats--1">
                <li className="cx-feat"><div><b>{pp.name}</b><span>{pp.description}</span></div></li>
              </ul>
              <p className="os-rv-warn">Sanidade inicial reduzida à metade (Traços do Outro Lado).</p>
            </CodexSection>
          )}

          {data.startingRituals.length > 0 && (
            <CodexSection
              title="Rituais iniciais"
              badge={String(data.startingRituals.length)}
              aside={<EditButton stepId="rituais" label="rituais" onEdit={onEdit} />}
            >
              <ul className="os-rv-rituals">
                {data.startingRituals.map((id) => {
                  const r = RITUALS.find((x) => x.id === id);
                  if (!r) return null;
                  return (
                    <li key={id} className="os-review-ritual">
                      <span className="os-review-ritual__n">{r.name}</span>
                      <span className="os-review-ritual__el">{r.element}</span>
                      <span className="os-review-ritual__m">{r.execution} · {r.range}</span>
                    </li>
                  );
                })}
              </ul>
            </CodexSection>
          )}
        </div>
      </div>

      {/* Conceito */}
      {Object.values(data.background).some((v) => v.trim()) && (
        <CodexSection title="Conceito" aside={<EditButton stepId="background" label="conceito" onEdit={onEdit} />}>
          <div className="os-rv-concept">
            {data.background.appearance && <Quote k="Aparência" v={data.background.appearance} />}
            {data.background.personality && <Quote k="Personalidade" v={data.background.personality} />}
            {data.background.history && <Quote k="História" v={data.background.history} long />}
            {data.background.objective && <Quote k="Objetivo" v={data.background.objective} />}
          </div>
        </CodexSection>
      )}
    </div>
  );
}

const ROMAN_REVIEW = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function modSuffix(c: ConfiguredItem, cat: number): string {
  const n = c.mods.length + c.curses.length;
  if (n === 0) return "";
  return ` · Cat ${ROMAN_REVIEW[cat] ?? cat} (${n} mod${n > 1 ? "s" : ""})`;
}

// Sem onEdit (revisão somente leitura) o botão simplesmente não existe.
function EditButton({ stepId, label, onEdit }: { stepId: string; label: string; onEdit?: (stepId: string) => void }) {
  if (!onEdit) return null;
  return (
    <Button variant="ghost" size="sm" icon="arrowLeft" aria-label={`Editar ${label}`} onClick={() => onEdit(stepId)}>
      Editar
    </Button>
  );
}

function Vital({ k, label, value, warn }: { k: string; label: string; value: number | string; warn?: boolean }) {
  return (
    <div className="os-rv-stat" data-k={k} data-warn={warn ? "" : undefined}>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Quote({ k, v, long }: { k: string; v: string; long?: boolean }) {
  return (
    <div className="os-rv-q" data-long={long ? "" : undefined}>
      <span className="os-rv-q__k">{k}</span>
      <blockquote className="cx-quote">{v}</blockquote>
    </div>
  );
}
