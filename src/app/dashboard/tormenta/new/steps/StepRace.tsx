"use client";

import { Dices } from "lucide-react";
import { Button, Chip, Input, Panel } from "@/components/kit";
import { RACES, RACE_BY_ID, activeAttrChoice, getRaceTraits, raceSize, raceSpeed, type Race } from "@/lib/tormenta/races";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/tormenta/data";
import { toRaceChoices, raceTraitChoices } from "@/lib/tormenta/creation";
import { randomTormentaName } from "@/lib/tormenta/names";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Citacao, Detalhe, Escolha, Etapa, Fatos, Grade, Habilidades } from "../forja-ui";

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

function rarityLabel(r: Race): string {
  if (r.source === "Ameaças") return "Ameaças";
  return r.rarity.charAt(0).toUpperCase() + r.rarity.slice(1);
}

export function StepRace({ raceId, raceVariantId, racialAttrChoices, raceOption, raceSize: sizeChoice, raceTraitPicks, charName, onChange }: Props) {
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
  }

  function toggleAttrChoice(k: AttrKey) {
    if (!choice) return;
    if (racialAttrChoices.includes(k)) onChange({ racialAttrChoices: racialAttrChoices.filter((x) => x !== k) });
    else if (racialAttrChoices.length < choice.count) onChange({ racialAttrChoices: [...racialAttrChoices, k] });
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
    <Etapa
      titulo={<>Quem é o seu <span className="k-hl">herói</span>?</>}
      lead={`Dê um nome e escolha a raça. São ${RACES.length} opções entre o Livro Básico e Ameaças de Arton; os ajustes somam direto no valor do atributo.`}
    >
      <Bloco titulo="Nome do personagem" atual={charName.trim() ? 1 : 0} total={1}>
        <div className="tf-name">
          <Input
            aria-label="Nome do personagem"
            value={charName}
            onChange={(e) => onChange({ charName: e.target.value })}
            placeholder="Como o bardo vai gritar o seu nome na taverna?"
            maxLength={60}
          />
          <Button icon={<Dices />} onClick={() => onChange({ charName: randomTormentaName() })}>Sortear nome</Button>
        </div>
      </Bloco>

      <Panel title="Raça" eyebrow={`${RACES.length} opções`} pad="tight">
        <Grade min={150}>
          {RACES.map((r) => (
            <Escolha key={r.id} on={raceId === r.id} onClick={() => pick(r.id)} titulo={r.name} meta={rarityLabel(r)} />
          ))}
        </Grade>
      </Panel>

      {race && (
        <Detalhe
          key={race.id}
          eyebrow={race.source === "Ameaças" ? "Raça de Ameaças de Arton" : `Raça ${race.rarity}`}
          nome={race.name}
          descricao={race.description}
        >
          <Fatos
            itens={[
              { k: "Tamanho", v: raceSize(race, choices) },
              { k: "Deslocamento", v: `${raceSpeed(race, choices)} m` },
              ...(Object.keys(race.attrBonus).length > 0 ? [{ k: "Atributos", v: formatBonus(race.attrBonus), hot: true }] : []),
              ...(variant && Object.keys(variant.attrBonus).length > 0 ? [{ k: variant.name, v: formatBonus(variant.attrBonus), hot: true }] : []),
              { k: "Fonte", v: `${race.source}${race.page ? ` p. ${race.page}` : ""}` },
            ]}
          />
          {(race.noOrigin || race.notes) && (
            <Citacao>
              {race.noOrigin && <>Esta raça não recebe origem, então a etapa de Origem é pulada. </>}
              {race.notes}
            </Citacao>
          )}

          {race.variants && (
            <Bloco
              titulo={race.variantLabel ?? "Variante"}
              atual={race.variantOptional || raceVariantId ? 1 : 0}
              total={1}
              opcional={race.variantOptional}
            >
              <Grade min={200}>
                {race.variantOptional && (
                  <Escolha
                    on={!raceVariantId}
                    onClick={() => onChange({ raceVariantId: "", racialAttrChoices: [], raceTraitPicks: {} })}
                    titulo={`${race.name} comum`}
                  />
                )}
                {race.variants.map((v) => (
                  <Escolha
                    key={v.id}
                    on={raceVariantId === v.id}
                    onClick={() => onChange({ raceVariantId: v.id, racialAttrChoices: [], raceTraitPicks: {} })}
                    titulo={[
                      v.name,
                      Object.keys(v.attrBonus).length ? formatBonus(v.attrBonus) : "",
                      v.attrChoiceBonus ? `+${v.attrChoiceBonus.amount} em ${v.attrChoiceBonus.count} à escolha` : "",
                      v.size ?? "",
                    ].filter(Boolean).join(" · ")}
                    texto={v.traits.map((t) => t.name).join(", ")}
                  />
                ))}
              </Grade>
            </Bloco>
          )}

          {race.sizeOptions && !variant?.size && (
            <Bloco titulo="Tamanho">
              <div className="tf-chips">
                {race.sizeOptions.map((o) => (
                  <Chip key={o.size} on={(sizeChoice ?? race.size) === o.size} onClick={() => onChange({ raceSize: o.size })}>
                    {o.size}{o.attrBonus ? ` (${formatBonus(o.attrBonus)})` : ""}
                  </Chip>
                ))}
              </div>
            </Bloco>
          )}

          {race.attrChoiceAlternatives && !variant?.attrChoiceBonus && (
            <Bloco titulo="Como distribuir o ajuste">
              <div className="tf-chips">
                {race.attrChoiceAlternatives.map((alt, i) => (
                  <Chip key={i} on={(raceOption ?? 0) === i} onClick={() => onChange({ raceOption: i, racialAttrChoices: [] })}>
                    +{alt.amount} em {alt.count} atributo{alt.count > 1 ? "s" : ""}
                  </Chip>
                ))}
              </div>
            </Bloco>
          )}

          {choice && (
            <Bloco
              titulo={`+${choice.amount} em ${choice.count} atributo${choice.count > 1 ? "s" : ""} à escolha`}
              atual={racialAttrChoices.length}
              total={choice.count}
              nota={choice.exclude?.length ? `Não vale para ${choice.exclude.map((k) => ATTR_LABEL[k]).join(", ")}.` : undefined}
            >
              <div className="tf-chips">
                {ATTR_KEYS.filter((k) => !(choice.exclude ?? []).includes(k)).map((k) => {
                  const chosen = racialAttrChoices.includes(k);
                  const maxed = !chosen && racialAttrChoices.length >= choice.count;
                  return (
                    <Chip key={k} on={chosen} disabled={maxed} aria-label={`${ATTR_LABEL[k]} +${choice.amount}`} onClick={() => toggleAttrChoice(k)}>
                      {ATTR_ABBR[k]} {chosen ? `+${choice.amount}` : ""}
                    </Chip>
                  );
                })}
              </div>
            </Bloco>
          )}

          {traitChoices.map((tc) => {
            const picks = raceTraitPicks[tc.name] ?? [];
            const need = tc.pick ?? 0;
            return (
              <Bloco key={tc.name} titulo={tc.name} atual={picks.length} total={need} nota={`Escolha ${need}.`}>
                <Grade min={220}>
                  {tc.options!.map((o) => (
                    <Escolha key={o.name} on={picks.includes(o.name)} onClick={() => toggleTraitPick(tc.name, tc.pick, o.name)} titulo={o.name} texto={o.description} />
                  ))}
                </Grade>
              </Bloco>
            );
          })}

          <Bloco titulo="Habilidades raciais">
            <Habilidades itens={traits} />
          </Bloco>
        </Detalhe>
      )}
    </Etapa>
  );
}
