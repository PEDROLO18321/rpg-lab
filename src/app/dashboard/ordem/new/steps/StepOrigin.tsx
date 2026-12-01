"use client";

import type { OrdemWizardData } from "../CharacterWizard";
import { Intro } from "./StepAttrs";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { SKILLS, SKILL_BY_ID } from "@/lib/ordem/data";
import { PARANORMAL_POWERS } from "@/lib/ordem/abilities";
import { Icon } from "@/components/ui/Icon";
import "./ordem-steps.css";

interface Props {
  data: OrdemWizardData;
  onChange: (p: Partial<OrdemWizardData>) => void;
}

export function StepOrigin({ data, onChange }: Props) {
  const selected = ORIGIN_BY_ID[data.originId];
  const open = !!selected;

  function toggle(id: string) {
    if (data.originId === id) onChange({ originId: "", originSkills: [], paranormalPowerId: "" });
    else onChange({ originId: id, originSkills: [], paranormalPowerId: "" });
  }

  function toggleAnySkill(id: string, max: number) {
    const has = data.originSkills.includes(id);
    if (has) onChange({ originSkills: data.originSkills.filter((s) => s !== id) });
    else if (data.originSkills.length < max) onChange({ originSkills: [...data.originSkills, id] });
  }

  return (
    <div className="wz-stack">
      <Intro
        title="Origem"
        text="A origem é o passado do seu agente antes da Ordem. Ela concede duas perícias treinadas e um poder único. Clique para ver os detalhes; clique de novo para desmarcar."
      />

      <div className={`os-origin${open ? " os-origin--open" : ""}`}>
        {/* Lista de origens — largura anima suavemente ao abrir o detalhe */}
        <div className="os-origin__list" style={{ flex: open ? "0 1 330px" : "1 1 100%" }}>
          <div className="wz-grid" style={{ "--wz-min": open ? "140px" : "170px", gap: 10 } as React.CSSProperties}>
            {ORIGINS.map((o) => {
              const isSel = data.originId === o.id;
              const skillNames = o.chooseAny
                ? `${o.chooseAny} perícias à escolha`
                : o.skills.map((s) => SKILL_BY_ID[s]?.name ?? s).join(", ");
              return (
                <button key={o.id} type="button" className="wz-choice" aria-pressed={isSel} onClick={() => toggle(o.id)}>
                  <span className="wz-choice__title">{o.name}</span>
                  <span className="wz-choice__desc" style={{ fontSize: "0.72rem", color: "var(--text-subtle)" }}>{skillNames}</span>
                  <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detalhe à direita */}
        {selected && (
          <aside key={selected.id} className="wz-detail os-origin__detail">
            <div>
              <span className="wz-label">Origem</span>
              <h3 style={{ margin: 0, fontFamily: "var(--font-cinzel), serif", fontSize: "1.5rem", fontWeight: 700, color: "var(--accent-light)", lineHeight: 1.1 }}>
                {selected.name}
              </h3>
            </div>

            <p className="os-text">{selected.description}</p>

            {/* Perícias concedidas */}
            <div>
              <p className="wz-label">Perícias treinadas</p>
              {selected.chooseAny ? (
                <>
                  <p className="os-text" style={{ marginBottom: 8 }}>
                    Escolha {selected.chooseAny} ({data.originSkills.length}/{selected.chooseAny})
                  </p>
                  <div className="wz-chips" style={{ gap: 6 }}>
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
                </>
              ) : (
                <div className="wz-chips" style={{ gap: 6 }}>
                  {selected.skills.map((id) => (
                    <span key={id} className="wz-tag wz-tag--accent" style={{ padding: "4px 11px", fontSize: "0.74rem" }}>
                      {SKILL_BY_ID[id]?.name ?? id}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Poder */}
            <div className="os-power">
              <span className="os-power__k">Poder · {selected.powerName}</span>
              <p className="os-power__v">{selected.powerDesc}</p>
            </div>

            {/* Seleção de poder paranormal (Cultista Arrependido) */}
            {selected.id === "cultista-arrependido" && (
              <div>
                <p className="wz-label">Poder Paranormal · escolha 1</p>
                <p className="os-note" style={{ marginBottom: 10 }}>
                  Sua ligação com o Outro Lado lhe concede um poder paranormal. Em troca, sua Sanidade inicial é reduzida à metade.
                </p>
                <div className="os-pp-list">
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
                        <span className="wz-choice__title" style={{ fontSize: "0.86rem" }}>{pp.name}</span>
                        <span className="os-pp__el">
                          {pp.element}{pp.prerequisite ? ` · req. ${pp.prerequisite}` : ""}
                        </span>
                        <span className="wz-choice__desc" style={{ fontSize: "0.74rem" }}>{pp.description}</span>
                        <span className="os-pp__aff"><strong>Afinidade:</strong> {pp.affinity}</span>
                        <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
