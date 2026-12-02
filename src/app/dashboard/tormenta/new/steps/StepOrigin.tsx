"use client";

import { useRef } from "react";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import { originPowerOptions, originOpenPowers } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { ORIGIN_GLYPH } from "./glyphs";
import { OptionButton } from "./OptionButton";
import "./tormenta-steps.css";

interface Props {
  originId: string | null;
  originSkillChoices: string[];
  originPowerChoices: string[];
  /** Perícias que a classe já treina (não contam como benefício da origem). */
  classFixedSkills: string[];
  noOrigin: boolean;
  onChange: (p: Partial<WizardData>) => void;
}

const HEADING_LEAD = "O que seu personagem fazia antes de se tornar aventureiro. Concede itens e dois benefícios à sua escolha entre as perícias e os poderes da origem (duas perícias, dois poderes ou um de cada).";

export function StepOrigin({ originId, originSkillChoices, originPowerChoices, classFixedSkills, noOrigin, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);

  if (noOrigin) {
    return (
      <div className="wz-stack">
        <StepHeading
          kicker="Passo 4 · Origem"
          title={<>Sem <em>Origem</em></>}
          lead="Sua raça não recebe origem. Avance para o próximo passo."
        />
        <CodexEmpty glyph="scroll" title="Origem dispensada">
          <p>Raças construídas já nascem prontas: não há itens nem benefícios de origem para escolher.</p>
        </CodexEmpty>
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
    setTimeout(() => revealPage(pageRef.current), 60);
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
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 4 · Origem"
        title={<>Escolha a <em>Origem</em> do seu herói</>}
        lead={HEADING_LEAD}
      />

      <Codex
        label="Origens"
        count={ORIGINS.length}
        options={ORIGINS.map((o) => (
          <CodexOption
            key={o.id}
            glyph={ORIGIN_GLYPH[o.id] ?? "scroll"}
            name={o.name}
            meta={o.mestreEscolhe ? "O mestre escolhe" : o.skillPool.slice(0, 2).map((id) => SKILL_BY_ID[id]?.name ?? id).join(" · ")}
            selected={originId === o.id}
            onSelect={() => pick(o.id)}
          />
        ))}
      >
        {origin ? (
          <article key={origin.id} ref={pageRef} className="cx-page" aria-label={origin.name}>
            <CodexHero
              emblem={<Glyph name={ORIGIN_GLYPH[origin.id] ?? "scroll"} size={76} on />}
              kicker="Origem"
              name={origin.name}
              desc={origin.description}
              facts={[
                { k: "Benefícios", v: origin.mestreEscolhe ? "Poder único" : `${origin.benefitCount} à escolha`, accent: true },
                { k: "Poder único", v: origin.uniquePower.name },
                { k: "Fonte", v: `${origin.source} p. ${origin.page}` },
              ]}
            />
            <div className="cx-body">
              <CodexSection title="Itens">
                <p className="tdx-text tdx-text--strong">{origin.items}</p>
              </CodexSection>

              {origin.mestreEscolhe ? (
                <CodexSection
                  title={`Poder da origem: ${origin.uniquePower.name}`}
                  note="Nesta origem o mestre escolhe a perícia e o poder; você recebe o poder único automaticamente."
                >
                  <p className="tdx-text">{origin.uniquePower.description}</p>
                </CodexSection>
              ) : (
                <>
                  <CodexSection
                    act
                    title="Perícias"
                    badge="Obrigatório"
                    aside={<span className="wz-counter" data-done={full ? "" : undefined}>Benefícios {used}/{need}</span>}
                    note="Perícias e poderes dividem os mesmos benefícios."
                  >
                    <div className="tdx-chipset">
                      {origin.skillPool.map((id) => {
                        const sel = originSkillChoices.includes(id);
                        const locked = classFixedSkills.includes(id);
                        const off = !sel && (full || locked);
                        return (
                          <button key={id} type="button" onClick={() => toggleSkill(id)} disabled={off} aria-pressed={sel} className="wz-chip">
                            {SKILL_BY_ID[id]?.name ?? id}{origin.skillSpecialty?.[id] ? ` (${origin.skillSpecialty[id]})` : ""}{locked ? " (classe)" : ""}
                          </button>
                        );
                      })}
                    </div>
                  </CodexSection>

                  <CodexSection
                    act
                    title="Poderes"
                    badge="Obrigatório"
                    aside={<span className="wz-counter" data-done={full ? "" : undefined}>Benefícios {used}/{need}</span>}
                  >
                    <div className="tdx-picks">
                      {powerOpts.map((o) => (
                        <OptionButton
                          key={o.id}
                          on={originPowerChoices.includes(o.id)}
                          onClick={() => togglePower(o.id)}
                          disabled={!originPowerChoices.includes(o.id) && full}
                          title={`${o.name}${o.unique ? " · poder único da origem" : ""}`}
                          sub={o.description || undefined}
                        />
                      ))}
                    </div>
                    {openPowers.length > 0 && (
                      <select className="ui-input tdx-select" value={openChosen} onChange={(e) => setOpenPower(e.target.value)} aria-label="Poder à escolha">
                        <option value="">{origin.anyCombatPower ? "Um poder de combate" : "Um poder da Tormenta"} à escolha…</option>
                        {openPowers.map((p) => <option key={p.id} value={p.id} disabled={!openChosen && full}>{p.name}</option>)}
                      </select>
                    )}
                  </CodexSection>
                </>
              )}
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="scroll" title="Escolha uma origem">
            <p>
              A origem é a vida antes da aventura: dá itens, um poder único e dois benefícios à sua escolha.
              Escolha uma das {ORIGINS.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
