"use client";

import { useRef } from "react";
import { SPECIES, TIER_LABEL, TIER_DESCRIPTION, type Species } from "@/lib/starwars/species";
import { SKILL_BY_ID } from "@/lib/starwars/skills";
import { NAMES_BY_SPECIES, pickRandom } from "@/lib/starwars/names";
import { ATTR_KEYS, ATTR_LABEL, ATTR_ABBR, type AttrKey } from "@/lib/starwars/data";
import type { WizardData } from "../CharacterWizard";
import { StepHeading } from "@/components/creation/WizardShell";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { Button } from "@/components/ui/Button";
import { SPECIES_GLYPH } from "./glyphs";
import "./starwars-steps.css";

interface Props {
  charName: string;
  speciesId: string | null;
  humanChoice: { plus2: AttrKey[]; plus1: AttrKey[]; minus1: AttrKey[] };
  onChange: (p: Partial<WizardData>) => void;
}

const KINDS = [
  { kind: "plus2", label: "+2", value: 2 },
  { kind: "plus1", label: "+1", value: 1 },
  { kind: "minus1", label: "−1", value: -1 },
] as const;

function formatBonus(b: Partial<Record<AttrKey, number>>): string {
  return ATTR_KEYS.filter((k) => b[k]).map((k) => `${(b[k] ?? 0) > 0 ? "+" : ""}${b[k]} ${ATTR_ABBR[k]}`).join(" · ");
}

const SPECIES_SORTED = [...SPECIES].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

export function StepSpecies({ charName, speciesId, humanChoice, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const species: Species | undefined = speciesId ? SPECIES.find((s) => s.id === speciesId) : undefined;
  const names = speciesId ? NAMES_BY_SPECIES[speciesId] : undefined;

  function pick(id: string) {
    if (speciesId === id) return;
    onChange({ speciesId: id, humanChoice: { plus2: [], plus1: [], minus1: [] } });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  function pickRandomName() {
    if (!names) return;
    onChange({ charName: pickRandom([...names.male, ...names.female]) });
  }

  function toggleHuman(kind: "plus2" | "plus1" | "minus1", k: AttrKey) {
    if (!species?.attrFreeChoice) return;
    const cur = humanChoice[kind];
    const already = cur.includes(k);
    const otherKeys = [...humanChoice.plus2, ...humanChoice.plus1, ...humanChoice.minus1].filter((x) => !(already && x === k));
    if (!already && otherKeys.includes(k)) return;
    const max = species.attrFreeChoice[kind];
    const next = already ? cur.filter((x) => x !== k) : cur.length < max ? [...cur, k] : cur;
    onChange({ humanChoice: { ...humanChoice, [kind]: next } });
  }

  const free = species?.attrFreeChoice;
  const picked = humanChoice.plus2.length + humanChoice.plus1.length + humanChoice.minus1.length;
  const needed = free ? free.plus2 + free.plus1 + free.minus1 : 0;

  // Bônus final da espécie: fixo, ou o que o jogador distribuiu no caso do Humano.
  const total: Partial<Record<AttrKey, number>> = { ...(species?.attrBonus ?? {}) };
  if (free) {
    for (const { kind, value } of KINDS) {
      for (const k of humanChoice[kind]) total[k] = (total[k] ?? 0) + value;
    }
  }

  return (
    <div className="wz-stack">
      <StepHeading
        kicker="Passo 1 · Espécie"
        title={<>Escolha a <em>Espécie</em> do seu personagem</>}
        lead="Sua espécie define perícias iniciais, modificador de atributo e o perfil de vida/energia. São 35 espécies jogáveis na galáxia."
      />

      <Codex
        label="Espécies"
        count={SPECIES.length}
        options={SPECIES_SORTED.map((s) => (
          <CodexOption
            key={s.id}
            glyph={SPECIES_GLYPH[s.id] ?? "user"}
            name={s.name}
            meta={TIER_LABEL[s.tier]}
            selected={speciesId === s.id}
            onSelect={() => pick(s.id)}
          />
        ))}
      >
        {species ? (
          <article key={species.id} ref={pageRef} className="cx-page" aria-label={species.name}>
            <CodexHero
              emblem={<Glyph name={SPECIES_GLYPH[species.id] ?? "user"} size={76} on />}
              kicker="Espécie"
              name={species.name}
              desc={species.description}
              facts={[
                { k: "Perfil", v: TIER_LABEL[species.tier], accent: true },
                { k: "Bônus de atributo", v: free ? "À escolha" : formatBonus(species.attrBonus) },
                { k: "Perícias iniciais", v: species.initialSkills.map((id) => SKILL_BY_ID[id]?.name ?? id).join(", ") },
              ]}
            />
            <div className="cx-body">
              <blockquote className="cx-quote">{species.appearance}</blockquote>

              <CodexSection title="Bônus de atributo" note={free ? "Some o que você distribuir abaixo." : undefined}>
                <div className="wz-abil sw-abil">
                  {ATTR_KEYS.map((k) => {
                    const v = total[k] ?? 0;
                    return (
                      <div key={k} className="wz-abil__cell" data-on={v > 0 || undefined} data-neg={v < 0 || undefined}>
                        <span className="wz-abil__k">{ATTR_ABBR[k]}</span>
                        <span className="wz-abil__v">{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : "—"}</span>
                      </div>
                    );
                  })}
                </div>
              </CodexSection>

              {free && (
                <CodexSection
                  act
                  title="Atributos livres"
                  badge="Obrigatório"
                  aside={<span className="wz-counter" data-done={picked === needed ? "" : undefined}>{picked}/{needed}</span>}
                  note={`Escolha livre: +2 em ${free.plus2}, +1 em ${free.plus1}, −1 em ${free.minus1} atributo(s). Um atributo só pode receber um ajuste.`}
                >
                  <div className="sw-free">
                    {KINDS.map(({ kind, label }) => (
                      <div key={kind} className="sw-free__row">
                        <span className="sw-free__k">{label} <small>{humanChoice[kind].length}/{free[kind]}</small></span>
                        <div className="wz-chips" role="group" aria-label={`Atributos com ${label}`}>
                          {ATTR_KEYS.map((k) => (
                            <button key={k} type="button" className="wz-chip wz-chip--sm" aria-pressed={humanChoice[kind].includes(k)} onClick={() => toggleHuman(kind, k)}>
                              {ATTR_LABEL[k]}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </CodexSection>
              )}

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
                    placeholder={names ? `Ex.: ${names.male[0]}` : "Digite um nome..."}
                    maxLength={60}
                  />
                  {names && (
                    <Button type="button" variant="secondary" icon="dice" onClick={pickRandomName}>Aleatório</Button>
                  )}
                </div>
                {names && (
                  <div className="cx-sugg">
                    {nameRow("Masculinos", names.male.slice(0, 10), (n) => onChange({ charName: n }), charName)}
                    {nameRow("Femininos", names.female.slice(0, 10), (n) => onChange({ charName: n }), charName)}
                    {names.family && nameRow("Sobrenomes", names.family, (n) => onChange({ charName: charName ? `${charName} ${n}` : n }))}
                  </div>
                )}
              </CodexSection>

              <CodexSection title={`Perfil ${TIER_LABEL[species.tier]}`}>
                <p className="sw-text">{TIER_DESCRIPTION[species.tier]}</p>
              </CodexSection>

              <CodexSection title="Perícias iniciais" note="Já vêm treinadas (Iniciante), sem gastar escolha.">
                <div className="wz-chips">
                  {species.initialSkills.map((id) => (
                    <span key={id} className="wz-tag wz-tag--accent">{SKILL_BY_ID[id]?.name ?? id}</span>
                  ))}
                </div>
              </CodexSection>
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="orbit" title="Escolha uma espécie">
            <p>
              Cada espécie dá perícias iniciais, ajustes de atributo e o perfil de vida e energia.
              Escolha uma das {SPECIES.length} ao lado para ver tudo aqui.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}

// Função e não componente: o campo de nome não pode remontar a cada tecla.
function nameRow(label: string, items: string[], onPick: (n: string) => void, current?: string) {
  return (
    <>
      <span>{label}</span>
      <div className="wz-chips">
        {items.map((n) => (
          <button key={n} type="button" className="wz-chip wz-chip--sm" aria-pressed={current === undefined ? undefined : current === n} onClick={() => onPick(n)}>
            {n}
          </button>
        ))}
      </div>
    </>
  );
}
