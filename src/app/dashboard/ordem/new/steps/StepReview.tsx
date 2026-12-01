"use client";

import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import "../../ordem-responsive.css";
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

export function StepReview({ data }: { data: OrdemWizardData }) {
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

  return (
    <div className="wz-stack">
      <Intro title="Revisão" text="Confira o agente antes de recrutá-lo. Os valores derivados foram calculados automaticamente." />

      {/* Cabeçalho do dossiê */}
      <div className="os-dossier">
        <h3 className="os-dossier__name">{data.name || "Sem nome"}</h3>
        <p className="os-dossier__sub">
          {[cls?.name, origin?.name, "NEX 5%"].filter(Boolean).join(" · ")}
        </p>
      </div>

      {/* Vitais */}
      <div className="os-vitals">
        <Vital label="PV" value={vitals?.pvMax ?? 0} color="#c03030" />
        <Vital label="PE" value={vitals?.peMax ?? 0} color="var(--accent-light)" />
        <Vital label="Sanidade" value={vitals?.sanMax ?? 0} color="#c9941f" />
        <Vital label="Defesa" value={defense} color="#5a9fd4" />
        <Vital label="Deslocamento" value={`${BASE_MOVEMENT}m`} color="var(--text)" />
        <Vital label="Carga" value={`${load.used}/${load.capacity}`} color={load.overloaded ? "#e0843c" : "var(--text)"} />
      </div>

      {/* Atributos */}
      <Section title="Atributos">
        <div className="op-attr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 8 }}>
          {ATTR_KEYS.map((k) => (
            <div key={k} className="os-attr-mini">
              <p className="os-attr-mini__abbr">{ATTR_ABBR[k]}</p>
              <p className="os-attr-mini__v" data-zero={data.attrs[k] === 0 ? "" : undefined}>{data.attrs[k]}</p>
              <p className="os-attr-mini__name">{ATTR_LABEL[k]}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* Perícias */}
      <Section title={`Perícias treinadas (${trained.length})`}>
        <div className="wz-chips" style={{ gap: 6 }}>
          {trained.map((id) => (
            <span key={id} className="wz-tag wz-tag--accent" style={{ padding: "5px 12px", fontSize: "0.76rem" }}>
              {SKILL_BY_ID[id]?.name ?? id}
            </span>
          ))}
        </div>
      </Section>

      {/* Equipamento */}
      {hasEquip && (
        <Section title="Equipamento">
          <div className="wz-chips" style={{ gap: 6 }}>
            {data.weapons.map((c) => {
              const w = WEAPON_BY_ID[c.id];
              const cat = w ? configuredCategory(w.category, c) : 0;
              return <Chip key={c.id} text={`${w?.name ?? c.id}${modSuffix(c, cat)}`} />;
            })}
            {data.protections.map((c) => {
              const p = PROTECTION_BY_ID[c.id];
              const cat = p ? configuredCategory(p.category, c) : 0;
              return <Chip key={c.id} text={`${p?.name ?? c.id}${modSuffix(c, cat)}`} />;
            })}
            {data.generalItems.map((c) => {
              const g = GENERAL_BY_ID[c.id];
              const cat = g ? configuredCategory(g.category, c) : 0;
              return <Chip key={c.id} text={`${g?.name ?? c.id}${modSuffix(c, cat)}`} />;
            })}
          </div>
        </Section>
      )}

      {origin && (
        <Section title={`Poder de origem · ${origin.powerName}`}>
          <p className="os-text">{origin.powerDesc}</p>
        </Section>
      )}

      {/* Poder paranormal (Cultista Arrependido) */}
      {data.originId === "cultista-arrependido" && data.paranormalPowerId && (() => {
        const pp = PARANORMAL_POWER_BY_ID[data.paranormalPowerId];
        if (!pp) return null;
        return (
          <Section title={`Poder paranormal · ${pp.name}`}>
            <p className="os-text">{pp.description}</p>
            <p style={{ fontSize: "0.74rem", color: "#e07070", marginTop: 8, fontStyle: "italic" }}>
              Sanidade inicial reduzida à metade (Traços do Outro Lado).
            </p>
          </Section>
        );
      })()}

      {/* Rituais iniciais (Ocultista) */}
      {data.startingRituals.length > 0 && (
        <Section title={`Rituais iniciais (${data.startingRituals.length})`}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {data.startingRituals.map((id) => {
              const r = RITUALS.find((x) => x.id === id);
              if (!r) return null;
              return (
                <div key={id} className="os-review-ritual">
                  <span className="os-review-ritual__n">{r.name}</span>
                  <span className="os-review-ritual__el">{r.element}</span>
                  <span className="os-review-ritual__m">{r.execution} · {r.range}</span>
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {/* Background / conceito */}
      {Object.values(data.background).some((v) => v.trim()) && (
        <Section title="Conceito">
          <div className="wz-card">
            {data.background.appearance && (
              <BackgroundRow label="Aparência" text={data.background.appearance} />
            )}
            {data.background.personality && (
              <BackgroundRow label="Personalidade" text={data.background.personality} />
            )}
            {data.background.history && (
              <BackgroundRow label="História" text={data.background.history} />
            )}
            {data.background.objective && (
              <BackgroundRow label="Objetivo" text={data.background.objective} />
            )}
          </div>
        </Section>
      )}
    </div>
  );
}

function Vital({ label, value, color }: { label: string; value: number | string; color: string }) {
  return (
    <div className="wz-stat os-vital">
      <span className="wz-stat__v" style={{ color }}>{value}</span>
      <span className="wz-stat__k">{label}</span>
    </div>
  );
}

const ROMAN_REVIEW = ["0", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function modSuffix(c: ConfiguredItem, cat: number): string {
  const n = c.mods.length + c.curses.length;
  if (n === 0) return "";
  return ` · Cat ${ROMAN_REVIEW[cat] ?? cat} (${n} mod${n > 1 ? "s" : ""})`;
}

function Chip({ text }: { text: string }) {
  return (
    <span className="wz-tag" style={{ padding: "5px 12px", fontSize: "0.76rem", color: "var(--text)" }}>
      {text}
    </span>
  );
}

function BackgroundRow({ label, text }: { label: string; text: string }) {
  return (
    <div>
      <p className="os-concept-k">{label}</p>
      <p className="os-text">{text}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="wz-label">{title}</p>
      {children}
    </div>
  );
}
