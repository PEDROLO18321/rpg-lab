"use client";

import { RACE_BY_ID, raceSpeed } from "@/lib/tormenta/races";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { GOD_BY_ID, GRANTED_POWERS } from "@/lib/tormenta/gods";
import { WEAPON_BY_ID, ARMOR_BY_ID, computeTormentaDefense } from "@/lib/tormenta/items";
import { SPELL_BY_ID } from "@/lib/tormenta/spells";
import { ATTR_KEYS, ATTR_LABEL, SKILLS, skillBonus } from "@/lib/tormenta/data";
import { ZERO_ATTRS, computeVitals, finalAttrsFor, originPowerOptions, resolveClassFixedSkills, resolveKeyAttribute, toRaceChoices } from "@/lib/tormenta/creation";
import { POWER_BY_ID } from "@/lib/tormenta/powers/registry";
import type { WizardData } from "../CharacterWizard";
import { ACCENT_LIGHT, ACCENT_DIM, ACCENT_BORD } from "../CharacterWizard";
import { Intro } from "./Intro";

const sign = (n: number) => (n > 0 ? `+${n}` : `${n}`);

export function StepReview({ data }: { data: Partial<WizardData> }) {
  const race = data.raceId ? RACE_BY_ID[data.raceId] : undefined;
  const cls = data.classId ? CLASS_BY_ID[data.classId] : undefined;
  const origin = data.originId ? ORIGIN_BY_ID[data.originId] : undefined;
  const god = data.godId ? GOD_BY_ID[data.godId] : undefined;

  if (!race || !cls || (!origin && !race.noOrigin)) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Intro title="Revisão" text="Complete os passos anteriores para ver o resumo do seu herói." />
      </div>
    );
  }

  const finalAttrs = finalAttrsFor(data.attrBases ?? ZERO_ATTRS, race.id, data);
  const keyAttr = resolveKeyAttribute(cls.id, data.pathId);
  const vitals = computeVitals(cls.id, finalAttrs.con, keyAttr ? finalAttrs[keyAttr] : 0);
  const defense = computeTormentaDefense(finalAttrs.des, data.armorId || null, data.shieldId || null);

  const classFixed = resolveClassFixedSkills(cls.id, data.classFixedChoice ?? {});
  const trained = new Set([...classFixed, ...(data.classSkillChoices ?? []), ...(data.originSkillChoices ?? []), ...(data.intBonusSkillChoices ?? [])]);

  const originOpts = origin ? originPowerOptions(origin) : [];
  const powers = [
    ...(data.grantedPowerChoices ?? []).map((id) => GRANTED_POWERS[id]?.name ?? id),
    ...(data.originPowerChoices ?? []).map((id) => originOpts.find((o) => o.id === id)?.name ?? POWER_BY_ID[id]?.name ?? id),
    ...(origin?.mestreEscolhe ? [origin.uniquePower.name] : []),
  ];

  const weapon = data.weaponId ? WEAPON_BY_ID[data.weaponId] : undefined;
  const armor = data.armorId ? ARMOR_BY_ID[data.armorId] : undefined;
  const shield = data.shieldId ? ARMOR_BY_ID[data.shieldId] : undefined;
  const spells = (data.selectedSpells ?? []).map((id) => SPELL_BY_ID[id]).filter(Boolean);
  const variant = race.variants?.find((v) => v.id === data.raceVariantId);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Intro title="Revisão" text="Confira tudo antes de criar seu herói." />

      <div style={{ background: "var(--surface)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xl)", padding: "clamp(14px, 4vw, 24px)", display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
        <div>
          <h3 style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1.2rem", fontWeight: 700, color: ACCENT_LIGHT, overflowWrap: "anywhere" }}>{data.charName || "Sem nome"}</h3>
          <p style={{ fontSize: "0.86rem", color: "var(--text-muted)", marginTop: 4 }}>
            {race.icon} {race.name}{variant ? ` (${variant.name})` : ""} · {cls.icon} {cls.name}{origin ? ` · ${origin.name}` : ""}{god ? ` · Devoto de ${god.name}` : ""}
          </p>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <Stat label="PV" value={`${vitals.pvMax}`} />
          <Stat label="PM" value={`${vitals.pmMax}`} />
          <Stat label="Defesa" value={`${defense}`} />
          <Stat label="Deslocamento" value={`${raceSpeed(race, toRaceChoices(data))}m`} />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(90px, 100%), 1fr))", gap: 8 }}>
          {ATTR_KEYS.map((k) => <Stat key={k} label={ATTR_LABEL[k]} value={sign(finalAttrs[k])} />)}
        </div>

        <div>
          <p style={labelStyle}>Perícias (metade do nível + atributo + treino)</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(150px, 100%), 1fr))", gap: "4px 12px" }}>
            {SKILLS.map((s) => {
              const t = trained.has(s.id);
              if (s.trainedOnly && !t) return null;
              return (
                <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: "0.8rem", color: t ? "var(--text)" : "var(--text-subtle)", fontWeight: t ? 700 : 400 }}>
                  <span style={{ minWidth: 0, overflowWrap: "anywhere" }}>{s.name}{t ? " ●" : ""}</span>
                  <span>{sign(skillBonus(1, finalAttrs[s.attr], t))}</span>
                </div>
              );
            })}
          </div>
        </div>

        {powers.length > 0 && (
          <div>
            <p style={labelStyle}>Poderes</p>
            <p style={{ fontSize: "0.82rem", color: "var(--text)" }}>{powers.join(", ")}</p>
          </div>
        )}

        {spells.length > 0 && (
          <div>
            <p style={labelStyle}>Magias conhecidas</p>
            <p style={{ fontSize: "0.82rem", color: "var(--text)" }}>{spells.map((s) => s!.name).join(", ")}</p>
          </div>
        )}

        <div>
          <p style={labelStyle}>Equipamento</p>
          <p style={{ fontSize: "0.82rem", color: "var(--text)" }}>
            {[weapon?.name, armor?.name, shield?.name].filter(Boolean).join(", ") || "—"}{origin ? ` · ${origin.items}` : ""}
          </p>
        </div>
      </div>
    </div>
  );
}

const labelStyle: React.CSSProperties = { fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 };

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ padding: "8px 14px", background: ACCENT_DIM, border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-lg)", minWidth: 0 }}>
      <p style={{ fontSize: "0.62rem", color: "var(--text-subtle)", fontWeight: 700, letterSpacing: "0.06em", overflowWrap: "anywhere" }}>{label}</p>
      <p style={{ fontSize: "0.9rem", fontWeight: 700, color: ACCENT_LIGHT }}>{value}</p>
    </div>
  );
}
