"use client";

import { Icon } from "@/components/ui/Icon";
import "../../tormenta-responsive.css";
import { useRef } from "react";
import { RACES, RACE_BY_ID, activeAttrChoice, getRaceTraits, raceSize, raceSpeed, type RaceTrait } from "@/lib/tormenta/races";
import { ATTR_KEYS, ATTR_LABEL, type AttrKey } from "@/lib/tormenta/data";
import { toRaceChoices, raceTraitChoices } from "@/lib/tormenta/creation";
import { randomTormentaName } from "@/lib/tormenta/names";
import { smoothScrollTo } from "@/lib/smoothScroll";
import type { WizardData } from "../CharacterWizard";
import { ACCENT, ACCENT_LIGHT, ACCENT_DIM, ACCENT_BORD } from "../CharacterWizard";
import { Intro } from "./Intro";

interface Props {
  raceId: string | null;
  raceVariantId: string | null;
  racialAttrChoices: AttrKey[];
  raceOption: number | null;
  raceSize: string | null;
  raceTraitPicks: Record<string, string[]>;
  charName: string;
  onChange: (p: Partial<WizardData>) => void;
}

function formatBonus(b: Partial<Record<AttrKey, number>>): string {
  return ATTR_KEYS.filter((k) => b[k]).map((k) => `${(b[k] ?? 0) > 0 ? "+" : ""}${b[k]} ${ATTR_LABEL[k]}`).join(", ");
}

export function StepRace({ raceId, raceVariantId, racialAttrChoices, raceOption, raceSize: sizeChoice, raceTraitPicks, charName, onChange }: Props) {
  const race = raceId ? RACE_BY_ID[raceId] : undefined;
  const detailRef = useRef<HTMLDivElement>(null);
  const choices = toRaceChoices({ raceVariantId, racialAttrChoices, raceOption, raceSize: sizeChoice });
  const choice = race ? activeAttrChoice(race, choices) : undefined;
  const variant = race?.variants?.find((v) => v.id === raceVariantId);
  const traits = race ? getRaceTraits(race, raceVariantId) : [];
  const traitChoices = race ? raceTraitChoices(race, raceVariantId) : [];

  function pick(id: string) {
    if (raceId === id) return;
    const r = RACE_BY_ID[id];
    onChange({
      raceId: id, raceVariantId: "", racialAttrChoices: [], raceOption: null,
      raceSize: r?.sizeOptions ? r.size : null, raceTraitPicks: {},
      // A devoção depende da raça (podeSerDevoto); Golem não tem origem.
      godId: null, grantedPowerChoices: [],
      ...(r?.noOrigin ? { originId: "", originSkillChoices: [], originPowerChoices: [] } : {}),
    });
    setTimeout(() => {
      if (detailRef.current) smoothScrollTo(detailRef.current);
    }, 50);
  }

  function toggleAttrChoice(k: AttrKey) {
    if (!choice) return;
    const chosen = racialAttrChoices.includes(k);
    if (chosen) {
      onChange({ racialAttrChoices: racialAttrChoices.filter((x) => x !== k) });
    } else if (racialAttrChoices.length < choice.count) {
      onChange({ racialAttrChoices: [...racialAttrChoices, k] });
    }
  }

  function toggleTraitPick(t: RaceTrait, name: string) {
    const n = t.pick ?? 1;
    const cur = raceTraitPicks[t.name] ?? [];
    const next = cur.includes(name) ? cur.filter((x) => x !== name)
      : n === 1 ? [name]
      : cur.length < n ? [...cur, name] : cur;
    onChange({ raceTraitPicks: { ...raceTraitPicks, [t.name]: next } });
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      <Intro title="Raça" text={`A raça define sua herança, ajustes de atributo e habilidades inatas. São ${RACES.length} raças, do Livro Básico (Jogo do Ano) e de Ameaças de Arton. Os ajustes somam direto no valor do atributo.`} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(140px, 100%), 1fr))", gap: 10 }}>
        {RACES.map((r) => {
          const isSel = raceId === r.id;
          return (
            <button key={r.id} onClick={() => pick(r.id)}
              style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "16px 10px", background: isSel ? ACCENT_DIM : "var(--surface)", border: `1px solid ${isSel ? ACCENT_BORD : "var(--border)"}`, borderRadius: "var(--radius-xl)", cursor: "pointer", transition: "all 0.15s", boxShadow: isSel ? `0 0 24px ${ACCENT_DIM}` : "none", minWidth: 0 }}>
              <span style={{ fontSize: "1.6rem" }}>{r.icon}</span>
              <span style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "0.8rem", fontWeight: 700, color: isSel ? ACCENT_LIGHT : "var(--text)", textAlign: "center", overflowWrap: "anywhere" }}>{r.name}</span>
              <span style={{ fontSize: "0.62rem", color: "var(--text-subtle)", textTransform: "uppercase", letterSpacing: "0.04em" }}>{r.source === "Ameaças" ? "Ameaças" : r.rarity}</span>
            </button>
          );
        })}
      </div>

      {race && (
        <div ref={detailRef} style={{ background: "var(--surface)", border: `1px solid ${ACCENT_BORD}`, borderRadius: "var(--radius-xl)", padding: "clamp(14px, 4vw, 24px)", display: "flex", flexDirection: "column", gap: 18, minWidth: 0 }}>
          <div>
            <h3 style={{ fontFamily: "var(--font-cinzel), serif", fontSize: "1.1rem", fontWeight: 700, color: ACCENT_LIGHT }}>{race.icon} {race.name}</h3>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: 4 }}>{race.description}</p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <Chip label="Tamanho" value={raceSize(race, choices)} />
            <Chip label="Deslocamento" value={`${raceSpeed(race, choices)}m`} />
            {Object.keys(race.attrBonus).length > 0 && <Chip label="Atributos" value={formatBonus(race.attrBonus)} accent />}
            {variant && Object.keys(variant.attrBonus).length > 0 && <Chip label={variant.name} value={formatBonus(variant.attrBonus)} accent />}
            <Chip label="Fonte" value={`${race.source}${race.page ? ` p. ${race.page}` : ""}`} />
          </div>
          {race.noOrigin && <p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Esta raça não recebe origem: o passo de Origem é pulado.</p>}
          {race.notes && <p style={{ fontSize: "0.74rem", color: "var(--text-subtle)" }}>{race.notes}</p>}

          {race.variants && (
            <div>
              <p style={labelStyle}>{race.variantLabel ?? "Variante"}{race.variantOptional ? " (opcional)" : ""}</p>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {race.variantOptional && (
                  <OptionButton on={!raceVariantId} onClick={() => onChange({ raceVariantId: "", racialAttrChoices: [], raceTraitPicks: {} })}
                    title={`${race.name} comum`} />
                )}
                {race.variants.map((v) => (
                  <OptionButton key={v.id} on={raceVariantId === v.id} onClick={() => onChange({ raceVariantId: v.id, racialAttrChoices: [], raceTraitPicks: {} })}
                    title={[
                      v.name,
                      Object.keys(v.attrBonus).length ? formatBonus(v.attrBonus) : "",
                      v.attrChoiceBonus ? `+${v.attrChoiceBonus.amount} em ${v.attrChoiceBonus.count} à escolha` : "",
                      v.size ?? "",
                    ].filter(Boolean).join(" · ")}
                    sub={v.traits.map((t) => t.name).join(", ")} />
                ))}
              </div>
            </div>
          )}

          {race.sizeOptions && !variant?.size && (
            <div>
              <p style={labelStyle}>Tamanho</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {race.sizeOptions.map((o) => (
                  <Pill key={o.size} on={(sizeChoice ?? race.size) === o.size} onClick={() => onChange({ raceSize: o.size })}>
                    {o.size}{o.attrBonus ? ` (${formatBonus(o.attrBonus)})` : ""}
                  </Pill>
                ))}
              </div>
            </div>
          )}

          {race.attrChoiceAlternatives && !variant?.attrChoiceBonus && (
            <div>
              <p style={labelStyle}>Ajuste de atributos</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {race.attrChoiceAlternatives.map((alt, i) => (
                  <Pill key={i} on={(raceOption ?? 0) === i} onClick={() => onChange({ raceOption: i, racialAttrChoices: [] })}>
                    +{alt.amount} em {alt.count} atributo{alt.count > 1 ? "s" : ""}
                  </Pill>
                ))}
              </div>
            </div>
          )}

          {choice && (
            <div>
              <p style={labelStyle}>
                +{choice.amount} em {choice.count} atributo{choice.count > 1 ? "s" : ""} à escolha ({racialAttrChoices.length}/{choice.count})
                {choice.exclude?.length ? ` · exceto ${choice.exclude.map((k) => ATTR_LABEL[k]).join(", ")}` : ""}
              </p>
              <div className="tm-race-attr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                {ATTR_KEYS.filter((k) => !(choice.exclude ?? []).includes(k)).map((k) => {
                  const chosen = racialAttrChoices.includes(k);
                  const maxed = !chosen && racialAttrChoices.length >= choice.count;
                  return (
                    <button key={k} onClick={() => toggleAttrChoice(k)} disabled={maxed}
                      style={{ padding: "9px 6px", background: chosen ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${chosen ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius)", cursor: maxed ? "not-allowed" : "pointer", opacity: maxed ? 0.4 : 1, color: chosen ? ACCENT_LIGHT : "var(--text)", fontSize: "0.78rem", fontWeight: 700, minWidth: 0, overflowWrap: "anywhere" }}>
                      {ATTR_LABEL[k]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p style={labelStyle}>Habilidades Raciais</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {traits.map((t) => {
                const tc = traitChoices.find((x) => x.name === t.name);
                const picks = raceTraitPicks[t.name] ?? [];
                return (
                  <div key={t.name}>
                    <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text)" }}>{t.name}. </span>
                    <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>{t.description}</span>
                    {tc && (
                      <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-subtle)" }}>Escolha {tc.pick} ({picks.length}/{tc.pick})</span>
                        {tc.options!.map((o) => (
                          <OptionButton key={o.name} on={picks.includes(o.name)} onClick={() => toggleTraitPick(tc, o.name)} title={o.name} sub={o.description} />
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <p style={labelStyle}>
              Nome do Personagem <span style={{ color: ACCENT_LIGHT }}>*</span>
            </p>
            <div style={{ display: "flex", gap: 10 }}>
              <input type="text" value={charName} onChange={(e) => onChange({ charName: e.target.value })} placeholder="Nome do herói" maxLength={60}
                style={{ flex: 1, minWidth: 0, background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "10px 14px", color: "var(--text)", fontSize: "0.9rem", outline: "none" }} />
              {/* Só o dado: com o texto "Aleatório" o botão estourava a caixa no celular. */}
              <button type="button" onClick={() => onChange({ charName: randomTormentaName() })}
                aria-label="Nome aleatório" title="Nome aleatório"
                style={{ flex: "none", width: 46, display: "grid", placeItems: "center", background: "var(--surface-2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "1.25rem", lineHeight: 1, cursor: "pointer" }}>
                <span aria-hidden><Icon name="dice" size={16} /></span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const labelStyle: React.CSSProperties = { fontSize: "0.72rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 8 };

function OptionButton({ on, onClick, title, sub }: { on: boolean; onClick: () => void; title: string; sub?: string }) {
  return (
    <button onClick={onClick}
      style={{ textAlign: "left", padding: "12px 14px", background: on ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${on ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius-lg)", cursor: "pointer", minWidth: 0 }}>
      <p style={{ fontSize: "0.85rem", fontWeight: 700, color: on ? ACCENT_LIGHT : "var(--text)", overflowWrap: "anywhere" }}>{title}</p>
      {sub && <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: 2 }}>{sub}</p>}
    </button>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick}
      style={{ padding: "7px 12px", background: on ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${on ? ACCENT : "var(--border)"}`, borderRadius: "var(--radius)", cursor: "pointer", color: on ? ACCENT_LIGHT : "var(--text)", fontSize: "0.78rem", fontWeight: 700 }}>
      {children}
    </button>
  );
}

function Chip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ background: accent ? ACCENT_DIM : "var(--surface-2)", border: `1px solid ${accent ? ACCENT_BORD : "var(--border)"}`, borderRadius: "var(--radius)", padding: "6px 12px", maxWidth: "100%" }}>
      <span style={{ fontSize: "0.62rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", marginRight: 6 }}>{label}</span>
      <span style={{ fontSize: "0.8rem", fontWeight: 700, color: accent ? ACCENT_LIGHT : "var(--text)", overflowWrap: "anywhere" }}>{value}</span>
    </div>
  );
}
