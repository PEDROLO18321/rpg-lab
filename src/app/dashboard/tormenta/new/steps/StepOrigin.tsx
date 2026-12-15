"use client";

import { ScrollText } from "lucide-react";
import { Chip, Empty, Panel, Select } from "@/components/kit";
import { ORIGINS, ORIGIN_BY_ID } from "@/lib/tormenta/origins";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import { originPowerOptions, originOpenPowers } from "@/lib/tormenta/creation";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Detalhe, Escolha, Etapa, Fatos, Grade } from "../forja-ui";

interface Props {
  originId: string | null;
  originSkillChoices: string[];
  originPowerChoices: string[];
  /** Perícias que a classe já treina (não contam como benefício da origem). */
  classFixedSkills: string[];
  noOrigin: boolean;
  onChange: (p: Partial<WizardData>) => void;
}

const TITULO = <>O que ele fazia <span className="k-hl">antes</span> da aventura?</>;

export function StepOrigin({ originId, originSkillChoices, originPowerChoices, classFixedSkills, noOrigin, onChange }: Props) {
  if (noOrigin) {
    return (
      <Etapa titulo={TITULO} lead="A sua raça não recebe origem. Pode seguir para a próxima etapa.">
        <Empty icon={<ScrollText />} title="Origem dispensada">
          Raças construídas já nascem prontas: não há itens nem benefícios de origem para escolher.
        </Empty>
      </Etapa>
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
    <Etapa
      titulo={TITULO}
      lead="A origem é a vida do herói antes de virar aventureiro. Ela dá itens e dois benefícios à sua escolha entre as perícias e os poderes dela: duas perícias, dois poderes ou um de cada."
    >
      <Panel title="Origem" eyebrow={`${ORIGINS.length} opções`} pad="tight">
        <Grade min={170}>
          {ORIGINS.map((o) => (
            <Escolha
              key={o.id}
              on={originId === o.id}
              onClick={() => pick(o.id)}
              titulo={o.name}
              meta={o.mestreEscolhe ? "O mestre escolhe" : o.skillPool.slice(0, 2).map((id) => SKILL_BY_ID[id]?.name ?? id).join(" · ")}
            />
          ))}
        </Grade>
      </Panel>

      {origin && (
        <Detalhe key={origin.id} eyebrow="Origem" nome={origin.name} descricao={origin.description}>
          <Fatos
            itens={[
              { k: "Benefícios", v: origin.mestreEscolhe ? "Poder único" : `${origin.benefitCount} à escolha`, hot: true },
              { k: "Poder único", v: origin.uniquePower.name },
              { k: "Fonte", v: `${origin.source} p. ${origin.page}` },
            ]}
          />
          <Bloco titulo="Itens da origem"><p className="k-text">{origin.items}</p></Bloco>

          {origin.mestreEscolhe ? (
            <Bloco
              titulo={`Poder da origem: ${origin.uniquePower.name}`}
              nota="Nesta origem o mestre escolhe a perícia e o poder. Você recebe o poder único automaticamente."
            >
              <p className="k-text">{origin.uniquePower.description}</p>
            </Bloco>
          ) : (
            <>
              <Bloco titulo="Perícias" atual={used} total={need} nota="Perícias e poderes dividem os mesmos benefícios.">
                <div className="tf-chips">
                  {origin.skillPool.map((id) => {
                    const sel = originSkillChoices.includes(id);
                    const locked = classFixedSkills.includes(id);
                    return (
                      <Chip key={id} on={sel} disabled={!sel && (full || locked)} onClick={() => toggleSkill(id)}>
                        {SKILL_BY_ID[id]?.name ?? id}{origin.skillSpecialty?.[id] ? ` (${origin.skillSpecialty[id]})` : ""}{locked ? " (classe)" : ""}
                      </Chip>
                    );
                  })}
                </div>
              </Bloco>

              <Bloco titulo="Poderes" atual={used} total={need}>
                <Grade min={230}>
                  {powerOpts.map((o) => (
                    <Escolha
                      key={o.id}
                      on={originPowerChoices.includes(o.id)}
                      onClick={() => togglePower(o.id)}
                      disabled={!originPowerChoices.includes(o.id) && full}
                      titulo={o.name}
                      texto={o.description || undefined}
                      meta={o.unique ? "Poder único da origem" : undefined}
                    />
                  ))}
                </Grade>
                {openPowers.length > 0 && (
                  <Select value={openChosen} onChange={(e) => setOpenPower(e.target.value)} aria-label="Poder à escolha">
                    <option value="">{origin.anyCombatPower ? "Um poder de combate" : "Um poder da Tormenta"} à escolha…</option>
                    {openPowers.map((p) => <option key={p.id} value={p.id} disabled={!openChosen && full}>{p.name}</option>)}
                  </Select>
                )}
              </Bloco>
            </>
          )}
        </Detalhe>
      )}
    </Etapa>
  );
}
