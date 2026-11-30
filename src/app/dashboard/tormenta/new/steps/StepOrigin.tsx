"use client";

import { ORIGINS, ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import { originPowerOptions, originOpenPowers } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { ACCENT, ACCENT_LIGHT, ACCENT_DIM, ACCENT_BORD } from "../CharacterWizard";
import { Intro } from "./Intro";

interface Props {
  originId: string | null;
  originSkillChoices: string[];
  originPowerChoices: string[];
  /** Perícias que a classe já treina (não contam como benefício da origem). */
  classFixedSkills: string[];
  noOrigin: boolean;
  onChange: (p: Partial<WizardData>) => void;
}

export function StepOrigin({ originId, originSkillChoices, originPowerChoices, classFixedSkills, noOrigin, onChange }: Props) {
  if (noOrigin) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <Intro title="Origem" text="Sua raça não recebe origem. Avance para o próximo passo." />
      </div>
    );
  }

  const origin = originId ? ORIGIN_BY_ID[originId] : undefined;
  const need = origin?.benefitCount ?? 0;
  const used = originSkillChoices.length + originPowerChoices.length;
  const full = used >= need;
  const powerOpts = origin ? originPowerOptions(origin) : [];
  const openPowers = origin ? originOpenPowers(origin) : [];
  const openChosen = originPowerChoices.find((id) => openPowers.some((p) => p.id === id)) ?? "";

  function pick(id: string) {
    if (originId === id) return;
    onChange({ originId: id, originSkillChoices: [], originPowerChoices: [] });
  }

  function toggleSkill(id: string) {
    if (originSkillChoices.includes(id)) onChange({ originSkillChoices: originSkillChoices.filter((s) => s !== id) });
    else if (!full) onChange({ originSkillChoices: [...originSkillChoices, id] });
  }

  function togglePower(id: string) {
    if (originPowerChoices.includes(id)) onChange({ originPowerChoices: originPowerChoices.filter((s) => s !== id) });
    else if (!full) onChange({ originPowerChoices: [...originPowerChoices, id] });
  }

  function setOpenPower(id: string) {
    const rest = originPowerChoices.filter((x) => x !== openChosen);
    if (!id) onChange({ originPowerChoices: rest });
    else if (rest.length + originSkillChoices.length < need) onChange({ originPowerChoices: [...rest, id] });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Intro title="Origem" text="O que seu personagem fazia antes de se tornar aventureiro. Concede itens e dois benefícios à sua escolha entre as perícias e os poderes da origem (duas perícias, dois poderes ou um de cada)." />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(190px, 100%), 1fr))", gap: 10 }}>
        {ORIGINS.map((o) => {
          const isSel = originId === o.id;
          return (
            <button key={o.id} onClick={() => pick(o.id)}
              style={{ textAlign: "left", padding: "12px 14px", background: isSel ? ACCENT_DIM : "var(--surface)", border: `1px solid ${isSel ? ACCENT_BORD : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: "pointer", transition: "all 0.15s", minWidth: 0 }}>
              <p style={{ fontSize: "0.85rem", fontWeight: 700, color: isSel ? ACCENT_LIGHT : "var(--text)" }}>{o.name}</p>
              <p style={{ fontSize: "0.74rem", color: "var(--text-muted)", marginTop: 3, lineHeight: 1.4 }}>{o.description}</p>
            </button>
          );
        })}
      </div>

      {origin && (
        <div style={{ background: "var(--surface)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xl)", padding: "clamp(14px, 4vw, 24px)", display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1rem", fontWeight: 700, color: ACCENT_LIGHT }}>{origin.name}</h3>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 4 }}>{origin.description}</p>
          </div>

          <div>
            <p style={labelStyle}>Itens</p>
            <p style={{ fontSize: "0.82rem", color: "var(--text)" }}>{origin.items}</p>
          </div>

          {origin.mestreEscolhe ? (
            <div>
              <p style={labelStyle}>Poder da origem — {origin.uniquePower.name}</p>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{origin.uniquePower.description}</p>
              <p style={{ fontSize: "0.76rem", color: "var(--text-subtle)", marginTop: 8 }}>Nesta origem o mestre escolhe a perícia e o poder; você recebe o poder único automaticamente.</p>
            </div>
          ) : (
            <>
              <p style={{ fontSize: "0.8rem", fontWeight: 700, color: full ? "#7dc864" : ACCENT_LIGHT }}>Benefícios escolhidos: {used}/{need}</p>

              <div>
                <p style={labelStyle}>Perícias</p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                  {origin.skillPool.map((id) => {
                    const sel = originSkillChoices.includes(id);
                    const locked = classFixedSkills.includes(id);
                    const off = !sel && (full || locked);
                    return (
                      <button key={id} onClick={() => toggleSkill(id)} disabled={off}
                        style={{ padding: "5px 12px", background: sel ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${sel ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-full)", color: sel ? ACCENT_LIGHT : "var(--text)", fontSize: "0.78rem", fontWeight: 600, cursor: off ? "not-allowed" : "pointer", opacity: off ? 0.4 : 1 }}>
                        {SKILL_BY_ID[id]?.name ?? id}{origin.skillSpecialty?.[id] ? ` (${origin.skillSpecialty[id]})` : ""}{locked ? " (classe)" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p style={labelStyle}>Poderes</p>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {powerOpts.map((o) => {
                    const sel = originPowerChoices.includes(o.id);
                    const off = !sel && full;
                    return (
                      <button key={o.id} onClick={() => togglePower(o.id)} disabled={off}
                        style={{ textAlign: "left", padding: "10px 12px", background: sel ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${sel ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: off ? "not-allowed" : "pointer", opacity: off ? 0.45 : 1, minWidth: 0 }}>
                        <p style={{ fontSize: "0.84rem", fontWeight: 700, color: sel ? ACCENT_LIGHT : "var(--text)" }}>{o.name}{o.unique ? " · poder único da origem" : ""}</p>
                        {o.description && <p style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: 2 }}>{o.description}</p>}
                      </button>
                    );
                  })}
                  {openPowers.length > 0 && (
                    <select value={openChosen} onChange={(e) => setOpenPower(e.target.value)} aria-label="Poder à escolha"
                      style={{ width: "100%", maxWidth: "100%", padding: "8px 10px", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--text)", fontSize: "0.8rem" }}>
                      <option value="">{origin.anyCombatPower ? "Um poder de combate" : "Um poder da Tormenta"} à escolha…</option>
                      {openPowers.map((p) => <option key={p.id} value={p.id} disabled={!openChosen && full}>{p.name}</option>)}
                    </select>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { fontSize: "0.68rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 };
