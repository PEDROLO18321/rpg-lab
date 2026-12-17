"use client";

import { Badge, Chip, Panel } from "@/components/kit";
import { CLASSES, CLASS_BY_ID } from "@/lib/tormenta/classes";
import { MAGIC_SCHOOLS } from "@/lib/tormenta/spells";
import { SKILL_BY_ID } from "@/lib/tormenta/data";
import type { WizardData } from "../CharacterWizard";
import { Bloco, Citacao, Detalhe, Escolha, Etapa, Fatos, Grade, Habilidades } from "../forja-ui";

interface Props {
  classId: string | null;
  pathId: string | null;
  schoolsChosen: string[];
  onChange: (p: Partial<WizardData>) => void;
}

function skillLabel(id: string): string {
  if (id.includes("|")) return id.split("|").map((x) => SKILL_BY_ID[x]?.name ?? x).join(" ou ");
  return SKILL_BY_ID[id]?.name ?? id;
}

export function StepClass({ classId, pathId, schoolsChosen, onChange }: Props) {
  const cls = classId ? CLASS_BY_ID[classId] : undefined;
  const schoolMax = cls?.spellcasting?.schoolChoiceCount;

  function pick(id: string) {
    if (classId === id) return;
    onChange({ classId: id, pathId: "", schoolsChosen: [], godId: null, grantedPowerChoices: [], classFixedChoice: {}, classSkillChoices: [], selectedSpells: [] });
  }

  function toggleSchool(school: string) {
    if (!cls?.spellcasting?.schoolChoiceCount) return;
    if (schoolsChosen.includes(school)) onChange({ schoolsChosen: schoolsChosen.filter((s) => s !== school), selectedSpells: [] });
    else if (schoolsChosen.length < cls.spellcasting.schoolChoiceCount) onChange({ schoolsChosen: [...schoolsChosen, school], selectedSpells: [] });
  }

  return (
    <Etapa
      titulo={<>Qual é a sua <span className="k-hl">classe</span>?</>}
      lead={`A classe define o papel do herói na mesa: PV, PM, perícias e as habilidades do 1º nível. Fantasia Épica tem ${CLASSES.length} classes. A devoção a um deus fica para a próxima etapa.`}
    >
      <Panel title="Classe" eyebrow={`${CLASSES.length} opções`} pad="tight">
        <Grade min={170}>
          {CLASSES.map((c) => (
            <Escolha key={c.id} on={classId === c.id} onClick={() => pick(c.id)} titulo={c.name} meta={`PV ${c.pvBase} · PM ${c.pmPerLevel}/nível`} />
          ))}
        </Grade>
      </Panel>

      {cls && (
        <Detalhe key={cls.id} eyebrow={cls.spellcasting ? "Classe conjuradora" : "Classe"} nome={cls.name} descricao={cls.description}>
          <Fatos
            itens={[
              { k: "PV no 1º nível", v: `${cls.pvBase} + Con`, hot: true },
              { k: "PV por nível", v: `+${cls.pvPerLevel} + Con` },
              {
                k: "PM por nível",
                v: `${cls.pmPerLevel}${cls.spellcasting ? " + atributo-chave" : cls.id === "paladino" ? " + Carisma (Abençoado)" : ""}`,
                hot: !!cls.spellcasting,
              },
            ]}
          />
          <Citacao>{cls.flavor}</Citacao>

          {cls.paths && (
            <Bloco titulo="Caminho" atual={pathId ? 1 : 0} total={1} nota="Esta escolha é permanente.">
              <Grade min={220}>
                {cls.paths.map((p) => (
                  <Escolha key={p.id} on={pathId === p.id} onClick={() => onChange({ pathId: p.id, selectedSpells: [] })} titulo={p.name} texto={p.description} />
                ))}
              </Grade>
            </Bloco>
          )}

          {schoolMax && (
            <Bloco titulo="Escolas de magia" atual={schoolsChosen.length} total={schoolMax} nota="Esta escolha é permanente.">
              <div className="tf-chips">
                {MAGIC_SCHOOLS.map((s) => {
                  const sel = schoolsChosen.includes(s);
                  return (
                    <Chip key={s} on={sel} disabled={!sel && schoolsChosen.length >= schoolMax} onClick={() => toggleSchool(s)}>{s}</Chip>
                  );
                })}
              </div>
            </Bloco>
          )}

          <Bloco titulo="O que você ganha no 1º nível">
            <Habilidades itens={cls.level1Features} />
          </Bloco>

          <Bloco titulo="Perícias e proficiências">
            <div className="k-stack">
              <p className="k-small">Perícias fixas</p>
              <div className="tf-chips">{cls.skillsFixed.map((id) => <Badge key={id} tone="accent">{skillLabel(id)}</Badge>)}</div>
              <p className="k-small">À escolha: +{cls.skillChoiceCount}, definidas na etapa de Atributos.</p>
              <p className="k-small">Proficiências</p>
              {cls.proficiencies.length === 0
                ? <p className="k-text">Nenhuma além de armas simples e armaduras leves.</p>
                : <div className="tf-chips">{cls.proficiencies.map((p) => <Badge key={p}>{p}</Badge>)}</div>}
            </div>
          </Bloco>
        </Detalhe>
      )}
    </Etapa>
  );
}
