"use client";

import { Icon } from "@/components/ui/Icon";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import { originPowerOptions, originOpenPowers } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Intro } from "./Intro";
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

export function StepOrigin({ originId, originSkillChoices, originPowerChoices, classFixedSkills, noOrigin, onChange }: Props) {
  if (noOrigin) {
    return (
      <div className="wz-stack">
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
    <div className="wz-stack">
      <Intro title="Origem" text="O que seu personagem fazia antes de se tornar aventureiro. Concede itens e dois benefícios à sua escolha entre as perícias e os poderes da origem (duas perícias, dois poderes ou um de cada)." />

      <div className="wz-grid" style={{ "--wz-min": "190px" } as React.CSSProperties}>
        {ORIGINS.map((o) => {
          const isSel = originId === o.id;
          return (
            <button key={o.id} onClick={() => pick(o.id)} aria-pressed={isSel} className="wz-choice tm-opt">
              <span className="wz-choice__check"><Icon name="check" size={16} /></span>
              <span className="wz-choice__title">{o.name}</span>
              <span className="wz-choice__desc">{o.description}</span>
            </button>
          );
        })}
      </div>

      {origin && (
        <div className="wz-detail">
          <div>
            <h3 className="tm-detail-title">{origin.name}</h3>
            <p className="tm-text" style={{ marginTop: 4 }}>{origin.description}</p>
          </div>

          <div>
            <p className="wz-label">Itens</p>
            <p className="tm-text tm-text--strong">{origin.items}</p>
          </div>

          {origin.mestreEscolhe ? (
            <div>
              <p className="wz-label">Poder da origem — {origin.uniquePower.name}</p>
              <p className="tm-text">{origin.uniquePower.description}</p>
              <p className="tm-text tm-text--subtle" style={{ marginTop: 8 }}>Nesta origem o mestre escolhe a perícia e o poder; você recebe o poder único automaticamente.</p>
            </div>
          ) : (
            <>
              <span className="wz-counter" data-done={full ? "" : undefined} style={{ alignSelf: "flex-start" }}>Benefícios escolhidos: {used}/{need}</span>

              <div>
                <p className="wz-label">Perícias</p>
                <div className="wz-chips">
                  {origin.skillPool.map((id) => {
                    const sel = originSkillChoices.includes(id);
                    const locked = classFixedSkills.includes(id);
                    const off = !sel && (full || locked);
                    return (
                      <button key={id} onClick={() => toggleSkill(id)} disabled={off} aria-pressed={sel} className="wz-chip">
                        {SKILL_BY_ID[id]?.name ?? id}{origin.skillSpecialty?.[id] ? ` (${origin.skillSpecialty[id]})` : ""}{locked ? " (classe)" : ""}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="wz-label">Poderes</p>
                <div className="tm-col">
                  {powerOpts.map((o) => {
                    const sel = originPowerChoices.includes(o.id);
                    const off = !sel && full;
                    return (
                      <button key={o.id} onClick={() => togglePower(o.id)} disabled={off} aria-pressed={sel}
                        className="wz-choice tm-opt tm-opt--compact" style={{ height: "auto" }}>
                        <span className="wz-choice__check"><Icon name="check" size={16} /></span>
                        <span className="wz-choice__title">{o.name}{o.unique ? " · poder único da origem" : ""}</span>
                        {o.description && <span className="wz-choice__desc">{o.description}</span>}
                      </button>
                    );
                  })}
                  {openPowers.length > 0 && (
                    <select className="ui-input" value={openChosen} onChange={(e) => setOpenPower(e.target.value)} aria-label="Poder à escolha">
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
