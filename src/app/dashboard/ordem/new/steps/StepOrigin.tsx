"use client";

import { useRef } from "react";
import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { SKILLS, SKILL_BY_ID } from "@/lib/ordem/data";
import { PARANORMAL_POWERS } from "@/lib/ordem/abilities";
import { Codex, CodexOption, CodexHero, CodexSection, CodexEmpty, Glyph, revealPage } from "@/components/creation/Codex";
import { Icon } from "@/components/ui/Icon";
import { ORIGIN_GLYPH } from "./glyphs";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepOrigin({ data, onChange }: Props) {
  const pageRef = useRef<HTMLElement>(null);
  const selected = ORIGIN_BY_ID[data.originId];

  function toggle(id: string) {
    if (data.originId === id) {
      onChange({ originId: "", originSkills: [], paranormalPowerId: "" });
      return;
    }
    onChange({ originId: id, originSkills: [], paranormalPowerId: "" });
    setTimeout(() => revealPage(pageRef.current), 60);
  }

  function toggleAnySkill(id: string, max: number) {
    const has = data.originSkills.includes(id);
    if (has) onChange({ originSkills: data.originSkills.filter((s) => s !== id) });
    else if (data.originSkills.length < max) onChange({ originSkills: [...data.originSkills, id] });
  }

  const skillNames = (o: (typeof ORIGINS)[number]) =>
    o.chooseAny
      ? `${o.chooseAny} perícias à escolha`
      : o.skills.map((s) => SKILL_BY_ID[s]?.name ?? s).join(", ");

  return (
    <div className="wz-stack">
      <Intro
        kicker="Dossiê do agente · Origem"
        title={<>Qual é a sua <em>Origem</em>?</>}
        text="A origem é o passado do seu agente antes da Ordem. Ela concede duas perícias treinadas e um poder único. Clique em uma origem para ver os detalhes; clique de novo para desmarcar."
      />

      <Codex
        label="Origens"
        count={ORIGINS.length}
        options={ORIGINS.map((o) => (
          <CodexOption
            key={o.id}
            glyph={ORIGIN_GLYPH[o.id] ?? "user"}
            name={o.name}
            meta={skillNames(o)}
            selected={data.originId === o.id}
            onSelect={() => toggle(o.id)}
          />
        ))}
      >
        {selected ? (
          <article key={selected.id} ref={pageRef} className="cx-page" aria-label={selected.name}>
            <CodexHero
              emblem={<Glyph name={ORIGIN_GLYPH[selected.id] ?? "user"} size={76} on />}
              kicker="Origem"
              name={selected.name}
              desc={selected.description}
              facts={[
                { k: "Poder", v: selected.powerName, accent: true },
                {
                  k: "Perícias",
                  v: selected.chooseAny
                    ? `${selected.chooseAny} à escolha`
                    : selected.skills.map((s) => SKILL_BY_ID[s]?.name ?? s).join(", "),
                },
              ]}
            />
            <div className="cx-body">
              <CodexSection title="Poder da origem">
                <div className="os-feature">
                  <span className="os-feature__k">Poder · {selected.powerName}</span>
                  <p className="os-feature__text">{selected.powerDesc}</p>
                </div>
              </CodexSection>

              {selected.chooseAny ? (
                <CodexSection
                  act
                  title="Perícias treinadas"
                  badge="Obrigatório"
                  note={`Escolha ${selected.chooseAny} perícias para o seu agente.`}
                  aside={
                    <span className="wz-counter" data-done={data.originSkills.length === selected.chooseAny ? "" : undefined}>
                      {data.originSkills.length}/{selected.chooseAny}
                    </span>
                  }
                >
                  <div className="os-skillpick">
                    {SKILLS.map((s) => {
                      const on = data.originSkills.includes(s.id);
                      const full = data.originSkills.length >= (selected.chooseAny ?? 0) && !on;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className="wz-chip wz-chip--sm"
                          aria-pressed={on}
                          onClick={() => toggleAnySkill(s.id, selected.chooseAny ?? 0)}
                          disabled={full}
                        >
                          {s.name}
                        </button>
                      );
                    })}
                  </div>
                </CodexSection>
              ) : (
                <CodexSection title="Perícias treinadas">
                  <div className="wz-chips">
                    {selected.skills.map((id) => (
                      <span key={id} className="wz-tag wz-tag--accent">{SKILL_BY_ID[id]?.name ?? id}</span>
                    ))}
                  </div>
                </CodexSection>
              )}

              {/* Cultista Arrependido: escolhe um poder paranormal */}
              {selected.id === "cultista-arrependido" && (
                <CodexSection
                  act
                  title="Poder paranormal"
                  badge="Obrigatório"
                  note="Sua ligação com o Outro Lado lhe concede um poder paranormal. Em troca, sua Sanidade inicial é reduzida à metade."
                  aside={<span className="wz-counter" data-done={data.paranormalPowerId ? "" : undefined}>{data.paranormalPowerId ? "Escolhido" : "0/1"}</span>}
                >
                  <div className="os-picks">
                    {PARANORMAL_POWERS.map((pp) => {
                      const on = data.paranormalPowerId === pp.id;
                      return (
                        <button
                          key={pp.id}
                          type="button"
                          className="wz-choice"
                          aria-pressed={on}
                          onClick={() => onChange({ paranormalPowerId: on ? "" : pp.id })}
                        >
                          <span className="wz-choice__check" aria-hidden><Icon name="check" size={16} /></span>
                          <span className="wz-choice__title">{pp.name}</span>
                          <span className="os-pp__el">
                            {pp.element}
                            {pp.prerequisite ? ` · requer ${pp.prerequisite}` : ""}
                          </span>
                          <span className="wz-choice__desc">{pp.description}</span>
                          <span className="os-pp__aff"><strong>Afinidade:</strong> {pp.affinity}</span>
                        </button>
                      );
                    })}
                  </div>
                </CodexSection>
              )}
            </div>
          </article>
        ) : (
          <CodexEmpty glyph="user" title="Escolha uma origem">
            <p>
              A origem diz quem o agente era antes da Ordem: define duas perícias treinadas e um poder
              que ele leva para a missão. Escolha uma das {ORIGINS.length} ao lado.
            </p>
          </CodexEmpty>
        )}
      </Codex>
    </div>
  );
}
