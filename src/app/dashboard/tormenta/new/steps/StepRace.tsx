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
import { Intro } from "./Intro";
import "./tormenta-steps.css";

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
    <div className="wz-stack">
      <Intro title="Raça" text={`A raça define sua herança, ajustes de atributo e habilidades inatas. São ${RACES.length} raças, do Livro Básico (Jogo do Ano) e de Ameaças de Arton. Os ajustes somam direto no valor do atributo.`} />

      <div className="wz-grid" style={{ "--wz-min": "140px" } as React.CSSProperties}>
        {RACES.map((r) => {
          const isSel = raceId === r.id;
          return (
            <button key={r.id} onClick={() => pick(r.id)} aria-pressed={isSel} className="wz-choice wz-choice--center">
              <span className="wz-choice__check"><Icon name="check" size={16} /></span>
              <span className="tm-race-icon">{r.icon}</span>
              <span className="wz-choice__title" style={{ overflowWrap: "anywhere" }}>{r.name}</span>
              <span className="wz-choice__meta" style={{ textTransform: "uppercase" }}>{r.source === "Ameaças" ? "Ameaças" : r.rarity}</span>
            </button>
          );
        })}
      </div>

      {race && (
        <div ref={detailRef} className="wz-detail">
          <div>
            <h3 className="tm-detail-title">{race.icon} {race.name}</h3>
            <p className="tm-text" style={{ marginTop: 4 }}>{race.description}</p>
          </div>

          <div className="tm-row">
            <Chip label="Tamanho" value={raceSize(race, choices)} />
            <Chip label="Deslocamento" value={`${raceSpeed(race, choices)}m`} />
            {Object.keys(race.attrBonus).length > 0 && <Chip label="Atributos" value={formatBonus(race.attrBonus)} accent />}
            {variant && Object.keys(variant.attrBonus).length > 0 && <Chip label={variant.name} value={formatBonus(variant.attrBonus)} accent />}
            <Chip label="Fonte" value={`${race.source}${race.page ? ` p. ${race.page}` : ""}`} />
          </div>
          {race.noOrigin && <p className="tm-text">Esta raça não recebe origem: o passo de Origem é pulado.</p>}
          {race.notes && <p className="tm-text tm-text--subtle">{race.notes}</p>}

          {race.variants && (
            <div>
              <p className="wz-label">{race.variantLabel ?? "Variante"}{race.variantOptional ? " (opcional)" : ""}</p>
              <div className="tm-col">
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
              <p className="wz-label">Tamanho</p>
              <div className="wz-chips">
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
              <p className="wz-label">Ajuste de atributos</p>
              <div className="wz-chips">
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
              <p className="wz-label">
                +{choice.amount} em {choice.count} atributo{choice.count > 1 ? "s" : ""} à escolha ({racialAttrChoices.length}/{choice.count})
                {choice.exclude?.length ? ` · exceto ${choice.exclude.map((k) => ATTR_LABEL[k]).join(", ")}` : ""}
              </p>
              <div className="tm-race-attr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 8 }}>
                {ATTR_KEYS.filter((k) => !(choice.exclude ?? []).includes(k)).map((k) => {
                  const chosen = racialAttrChoices.includes(k);
                  const maxed = !chosen && racialAttrChoices.length >= choice.count;
                  return (
                    <button key={k} onClick={() => toggleAttrChoice(k)} disabled={maxed} aria-pressed={chosen}
                      className="wz-chip" style={{ justifyContent: "center", overflowWrap: "anywhere" }}>
                      {ATTR_LABEL[k]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="wz-label">Habilidades Raciais</p>
            <div className="tm-col">
              {traits.map((t) => {
                const tc = traitChoices.find((x) => x.name === t.name);
                const picks = raceTraitPicks[t.name] ?? [];
                return (
                  <div key={t.name}>
                    <span className="tm-text tm-text--strong" style={{ fontWeight: 700 }}>{t.name}. </span>
                    <span className="tm-text">{t.description}</span>
                    {tc && (
                      <div className="tm-col" style={{ gap: 6, marginTop: 8 }}>
                        <span className="wz-counter" data-done={picks.length >= (tc.pick ?? 0) ? "" : undefined} style={{ alignSelf: "flex-start" }}>Escolha {tc.pick} ({picks.length}/{tc.pick})</span>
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
            <p className="wz-label">
              Nome do Personagem <span className="tm-req">*</span>
            </p>
            <div className="tm-input-row">
              <input type="text" className="ui-input" value={charName} onChange={(e) => onChange({ charName: e.target.value })} placeholder="Nome do herói" maxLength={60} />
              {/* Só o dado: com o texto "Aleatório" o botão estourava a caixa no celular. */}
              <button type="button" className="tm-dice-btn" onClick={() => onChange({ charName: randomTormentaName() })}
                aria-label="Nome aleatório" title="Nome aleatório">
                <span aria-hidden><Icon name="dice" size={20} /></span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OptionButton({ on, onClick, title, sub }: { on: boolean; onClick: () => void; title: string; sub?: string }) {
  return (
    <button onClick={onClick} aria-pressed={on} className="wz-choice tm-opt tm-opt--compact" style={{ height: "auto" }}>
      <span className="wz-choice__check"><Icon name="check" size={16} /></span>
      <span className="wz-choice__title">{title}</span>
      {sub && <span className="wz-choice__desc">{sub}</span>}
    </button>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={on} className="wz-chip">
      {children}
    </button>
  );
}

function Chip({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className={`wz-stat${accent ? " wz-stat--accent" : ""}`} style={{ maxWidth: "100%" }}>
      <span className="wz-stat__k">{label}</span>
      <span className="wz-stat__v" style={{ fontSize: "0.88rem", overflowWrap: "anywhere" }}>{value}</span>
    </div>
  );
}
