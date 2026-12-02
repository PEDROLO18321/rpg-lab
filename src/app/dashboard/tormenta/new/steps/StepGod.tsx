"use client";

import { useRef } from "react";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import type { IconName } from "@/components/ui/Icon";
import { CLASS_BY_ID } from "@/lib/tormenta/classes";
import { RACE_BY_ID } from "@/lib/tormenta/races";
import { GODS, GOD_BY_ID, poderesDoDeus, podeSerDevoto } from "@/lib/tormenta/gods";
import { grantedPowerCount } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { GOD_GLYPH } from "./glyphs";
import { OptionButton } from "./OptionButton";
import "./tormenta-steps.css";

interface Props {
  raceId: string | null;
  classId: string | null;
  godId: string | null;
  grantedPowerChoices: string[];
  onChange: (p: Partial<WizardData>) => void;
}

function poderesLabel(classId: string): string {
  return grantedPowerCount(classId, "x") === 2 ? "2 poderes" : "1 poder";
}

/** Mesmo desenho do CodexOption, mas aceita ficar indisponível (raça e classe não servem ao deus). */
function GodOption({ glyph, name, meta, selected, disabled, title, onSelect }: {
  glyph: IconName;
  name: string;
  meta: string;
  selected: boolean;
  disabled?: boolean;
  title?: string;
  onSelect: () => void;
}) {
  return (
    <button type="button" className="cx-opt tdx-opt" aria-pressed={selected} disabled={disabled} title={title} onClick={onSelect}>
      <Glyph name={glyph} size={40} on={selected} />
      <span className="cx-opt__text">
        <span className="cx-opt__name">{name}</span>
        <span className="cx-opt__meta">{meta}</span>
      </span>
    </button>
  );
}

export function StepGod({ raceId, classId, godId, grantedPowerChoices, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const race = raceId ? RACE_BY_ID[raceId] : undefined;

  if (!cls || !race) {
    return (
      <div className="wz-stack">
        <StepHeading kicker="Passo 3 · Deuses" title={<>Escolha o seu <em>Deus</em></>} lead="Escolha raça e classe antes." />
        <CodexEmpty glyph="sun" title="Raça e classe primeiro">
          <p>A devoção depende da raça e da classe: volte aos passos anteriores e escolha as duas.</p>
        </CodexEmpty>
      </div>
    );
  }

  const god = godId ? GOD_BY_ID[godId] : undefined;
  const need = grantedPowerCount(cls.id, godId);
  const mustHaveGod = !!cls.godChoice && !cls.godChoice.allowNone;
  const noneMeta = cls.id === "clerigo" ? "Clérigo do Panteão"
    : cls.id === "paladino" ? "Paladino do bem"
    : "Não sou devoto";
  const noneLabel = cls.id === "clerigo" ? "Nenhum deus: clérigo do Panteão, sem poderes concedidos."
    : cls.id === "paladino" ? "Nenhum deus: paladino do bem, sem poderes concedidos."
    : "Nenhum: você não é devoto.";

  const gods = GODS.map((g) => ({ g, ok: podeSerDevoto(g.id, race.id, cls.id) }))
    .sort((a, b) => Number(b.ok) - Number(a.ok));

  function togglePower(id: string) {
    if (grantedPowerChoices.includes(id)) onChange({ grantedPowerChoices: grantedPowerChoices.filter((x) => x !== id) });
    else if (need === 1) onChange({ grantedPowerChoices: [id] });
    else if (grantedPowerChoices.length < need) onChange({ grantedPowerChoices: [...grantedPowerChoices, id] });
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 3 · Deuses"
        title={<>Escolha o seu <em>Deus</em></>}
        lead={`Ser devoto é opcional (exceto para druidas). O devoto segue as obrigações e restrições do deus e recebe poderes concedidos: ${cls.name} escolhe ${poderesLabel(cls.id)} entre os do deus. Humanos e clérigos podem servir qualquer deus; as demais raças e classes, só os que as aceitam.`}
      />

      <Codex
        label="Deuses"
        count={GODS.length}
        options={
          <>
            {!mustHaveGod && (
              <GodOption
                glyph="close"
                name="Nenhum deus"
                meta={noneMeta}
                selected={!godId}
                onSelect={() => onChange({ godId: null, grantedPowerChoices: [] })}
              />
            )}
            {gods.map(({ g, ok }) => (
              <GodOption
                key={g.id}
                glyph={GOD_GLYPH[g.id] ?? "sun"}
                name={g.name}
                meta={ok ? g.title : "Não aceita sua combinação"}
                selected={godId === g.id}
                disabled={!ok}
                title={ok ? undefined : `${race.name} ${cls.name} não pode ser devoto de ${g.name}`}
                onSelect={() => {
                  if (godId === g.id) return;
                  onChange({ godId: g.id, grantedPowerChoices: [] });
                  setTimeout(() => revealPage(pageRef.current), 60);
                }}
              />
            ))}
          </>
        }
      >
        {god ? (
          <article key={god.id} ref={pageRef} className="cx-page" aria-label={god.name}>
            <CodexHero
              emblem={<Glyph name={GOD_GLYPH[god.id] ?? "sun"} size={76} on />}
              kicker={god.title}
              name={god.name}
              desc={god.description}
              facts={[
                { k: "Símbolo", v: god.symbol },
                { k: "Energia", v: god.energyChannel, accent: true },
                { k: "Arma", v: god.favoredWeapon },
              ]}
            />
            <div className="cx-body">
              <CodexSection
                act
                title="Poderes concedidos"
                badge="Obrigatório"
                aside={<span className="wz-counter" data-done={grantedPowerChoices.length === need ? "" : undefined}>{grantedPowerChoices.length}/{need}</span>}
                note={`Escolha ${need}.`}
              >
                <div className="tdx-picks">
                  {poderesDoDeus(god.id).map((p) => {
                    const sel = grantedPowerChoices.includes(p.id);
                    return (
                      <OptionButton
                        key={p.id}
                        on={sel}
                        onClick={() => togglePower(p.id)}
                        disabled={!sel && need > 1 && grantedPowerChoices.length >= need}
                        title={p.name}
                        sub={p.description}
                        meta={p.prerequisite && p.prerequisite !== "—" ? `Pré-requisito: ${p.prerequisite}` : undefined}
                      />
                    );
                  })}
                </div>
              </CodexSection>

              <CodexSection title="Crenças e objetivos">
                <p className="tdx-text">{god.beliefs}</p>
              </CodexSection>

              <CodexSection title="Obrigações e restrições" note={god.devotos.note}>
                <p className="tdx-text tdx-text--strong">{god.edict}</p>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="sun" title={mustHaveGod ? "Escolha um deus" : "Escolha um deus, ou nenhum"}>
            <p>
              Cada deus pede obrigações e concede poderes. Escolha um dos {GODS.length} ao lado.
              {!mustHaveGod && <> {noneLabel}</>}
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
