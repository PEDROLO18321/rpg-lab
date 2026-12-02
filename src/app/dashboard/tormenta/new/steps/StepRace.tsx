"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { RACES, RACE_BY_ID, activeAttrChoice, getRaceTraits, raceSize, raceSpeed, type Race } from "@/lib/tormenta/races";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/tormenta/data";
import { toRaceChoices, raceTraitChoices } from "@/lib/tormenta/creation";
import { randomTormentaName } from "@/lib/tormenta/names";
import type { WizardData } from "../CharacterWizard";
import { RACE_GLYPH } from "./glyphs";
import { OptionButton } from "./OptionButton";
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

/** Rótulo curto de raridade para o cartão da grade. */
function rarityLabel(r: Race): string {
  if (r.source === "Ameaças") return "Ameaças";
  return r.rarity.charAt(0).toUpperCase() + r.rarity.slice(1);
}

export function StepRace({ raceId, raceVariantId, racialAttrChoices, raceOption, raceSize: sizeChoice, raceTraitPicks, charName, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const race = raceId ? RACE_BY_ID[raceId] : undefined;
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
    setTimeout(() => revealPage(pageRef.current), 60);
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

  function toggleTraitPick(traitName: string, pickCount: number | undefined, name: string) {
    const n = pickCount ?? 1;
    const cur = raceTraitPicks[traitName] ?? [];
    const next = cur.includes(name) ? cur.filter((x) => x !== name)
      : n === 1 ? [name]
      : cur.length < n ? [...cur, name] : cur;
    onChange({ raceTraitPicks: { ...raceTraitPicks, [traitName]: next } });
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 1 · Raça"
        title={<>Escolha a <em>Raça</em> do seu herói</>}
        lead={`A raça define sua herança, ajustes de atributo e habilidades inatas. São ${RACES.length} raças, do Livro Básico (Jogo do Ano) e de Ameaças de Arton. Os ajustes somam direto no valor do atributo.`}
      />

      <Codex
        label="Raças"
        count={RACES.length}
        options={RACES.map((r) => (
          <CodexOption
            key={r.id}
            glyph={RACE_GLYPH[r.id] ?? "user"}
            name={r.name}
            meta={rarityLabel(r)}
            selected={raceId === r.id}
            onSelect={() => pick(r.id)}
          />
        ))}
      >
        {race ? (
          <article key={race.id} ref={pageRef} className="cx-page" aria-label={race.name}>
            <CodexHero
              emblem={<Glyph name={RACE_GLYPH[race.id] ?? "user"} size={76} on />}
              kicker={race.source === "Ameaças" ? "Raça de Ameaças de Arton" : `Raça ${race.rarity}`}
              name={race.name}
              desc={race.description}
              facts={[
                { k: "Tamanho", v: raceSize(race, choices) },
                { k: "Deslocamento", v: `${raceSpeed(race, choices)} m` },
                ...(Object.keys(race.attrBonus).length > 0 ? [{ k: "Atributos", v: formatBonus(race.attrBonus), accent: true }] : []),
                ...(variant && Object.keys(variant.attrBonus).length > 0 ? [{ k: variant.name, v: formatBonus(variant.attrBonus), accent: true }] : []),
                { k: "Fonte", v: `${race.source}${race.page ? ` p. ${race.page}` : ""}` },
              ]}
            />
            <div className="cx-body">
              {(race.noOrigin || race.notes) && (
                <blockquote className="cx-quote">
                  {race.noOrigin && <>Esta raça não recebe origem: o passo de Origem é pulado. </>}
                  {race.notes}
                </blockquote>
              )}

              {race.variants && (
                <CodexSection
                  act
                  title={race.variantLabel ?? "Variante"}
                  badge={race.variantOptional ? "Opcional" : "Obrigatório"}
                  aside={
                    <span className="wz-counter" data-done={race.variantOptional || raceVariantId ? "" : undefined}>
                      {raceVariantId ? "Escolhida" : race.variantOptional ? "Opcional" : "0/1"}
                    </span>
                  }
                >
                  <div className="tdx-picks">
                    {race.variantOptional && (
                      <OptionButton
                        on={!raceVariantId}
                        onClick={() => onChange({ raceVariantId: "", racialAttrChoices: [], raceTraitPicks: {} })}
                        title={`${race.name} comum`}
                      />
                    )}
                    {race.variants.map((v) => (
                      <OptionButton
                        key={v.id}
                        on={raceVariantId === v.id}
                        onClick={() => onChange({ raceVariantId: v.id, racialAttrChoices: [], raceTraitPicks: {} })}
                        title={[
                          v.name,
                          Object.keys(v.attrBonus).length ? formatBonus(v.attrBonus) : "",
                          v.attrChoiceBonus ? `+${v.attrChoiceBonus.amount} em ${v.attrChoiceBonus.count} à escolha` : "",
                          v.size ?? "",
                        ].filter(Boolean).join(" · ")}
                        sub={v.traits.map((t) => t.name).join(", ")}
                      />
                    ))}
                  </div>
                </CodexSection>
              )}

              {race.sizeOptions && !variant?.size && (
                <CodexSection title="Tamanho">
                  <div className="tdx-chipset">
                    {race.sizeOptions.map((o) => (
                      <button
                        key={o.size}
                        type="button"
                        className="wz-chip"
                        aria-pressed={(sizeChoice ?? race.size) === o.size}
                        onClick={() => onChange({ raceSize: o.size })}
                      >
                        {o.size}{o.attrBonus ? ` (${formatBonus(o.attrBonus)})` : ""}
                      </button>
                    ))}
                  </div>
                </CodexSection>
              )}

              {race.attrChoiceAlternatives && !variant?.attrChoiceBonus && (
                <CodexSection title="Ajuste de atributos">
                  <div className="tdx-chipset">
                    {race.attrChoiceAlternatives.map((alt, i) => (
                      <button
                        key={i}
                        type="button"
                        className="wz-chip"
                        aria-pressed={(raceOption ?? 0) === i}
                        onClick={() => onChange({ raceOption: i, racialAttrChoices: [] })}
                      >
                        +{alt.amount} em {alt.count} atributo{alt.count > 1 ? "s" : ""}
                      </button>
                    ))}
                  </div>
                </CodexSection>
              )}

              {choice && (
                <CodexSection
                  act
                  title={`+${choice.amount} em ${choice.count} atributo${choice.count > 1 ? "s" : ""} à escolha`}
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={racialAttrChoices.length >= choice.count ? "" : undefined}>{racialAttrChoices.length}/{choice.count}</span>}
                  note={choice.exclude?.length ? `Exceto ${choice.exclude.map((k) => ATTR_LABEL[k]).join(", ")}.` : undefined}
                >
                  <div className="tdx-abil">
                    {ATTR_KEYS.filter((k) => !(choice.exclude ?? []).includes(k)).map((k) => {
                      const chosen = racialAttrChoices.includes(k);
                      const maxed = !chosen && racialAttrChoices.length >= choice.count;
                      return (
                        <button
                          key={k}
                          type="button"
                          className="wz-abil__cell"
                          aria-pressed={chosen}
                          aria-label={`${ATTR_LABEL[k]} +${choice.amount}`}
                          disabled={maxed}
                          onClick={() => toggleAttrChoice(k)}
                        >
                          <span className="wz-abil__k">{ATTR_ABBR[k]}</span>
                          <span className="wz-abil__v">{chosen ? `+${choice.amount}` : "+0"}</span>
                        </button>
                      );
                    })}
                  </div>
                </CodexSection>
              )}

              {traitChoices.map((tc) => {
                const picks = raceTraitPicks[tc.name] ?? [];
                const need = tc.pick ?? 0;
                return (
                  <CodexSection
                    key={tc.name}
                    act
                    title={tc.name}
                    badge="Obrigatório"
                    aside={<span className="wz-counter" data-done={picks.length >= need ? "" : undefined}>Escolha {need} ({picks.length}/{need})</span>}
                  >
                    <div className="tdx-picks">
                      {tc.options!.map((o) => (
                        <OptionButton key={o.name} on={picks.includes(o.name)} onClick={() => toggleTraitPick(tc.name, tc.pick, o.name)} title={o.name} sub={o.description} />
                      ))}
                    </div>
                  </CodexSection>
                );
              })}

              <CodexSection
                act
                title="Nome do personagem"
                badge="Obrigatório"
                aside={<span className="wz-counter" data-done={charName.trim() ? "" : undefined}>{charName.trim() ? "Pronto" : "Vazio"}</span>}
              >
                <div className="cx-name">
                  <input
                    type="text"
                    className="ui-input"
                    aria-label="Nome do personagem"
                    value={charName}
                    onChange={(e) => onChange({ charName: e.target.value })}
                    placeholder="Nome do herói"
                    maxLength={60}
                  />
                  <Button type="button" variant="secondary" icon="dice" aria-label="Nome aleatório" onClick={() => onChange({ charName: randomTormentaName() })}>
                    Sortear
                  </Button>
                </div>
              </CodexSection>

              <CodexSection title="Habilidades raciais">
                <ul className="cx-feats cx-feats--1">
                  {traits.map((t) => (
                    <li key={t.name} className="cx-feat">
                      <div>
                        <b>{t.name}</b>
                        <span>{t.description}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="sparkles" title="Escolha uma raça">
            <p>
              Cada raça dá ajustes de atributo, deslocamento, tamanho e habilidades inatas.
              Escolha uma das {RACES.length} ao lado para ver tudo aqui.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
