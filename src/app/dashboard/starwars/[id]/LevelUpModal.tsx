"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CLASSES, CLASS_BY_ID, ARCHETYPE_LABEL } from "@/lib/starwars/classes";
import {
  canCombineClasses, canUnlockPathClass, PATH_CLASS_UNLOCK_LEVEL, CLASS_LEVEL_CAP, BONUS_LEVEL_ID, MAX_LEVEL,
  countExpertSkills, expertSkillsRequiredForNewClass, isFreeMulticlassWindow, isMilestone5, isMilestone10,
  levelUpGain, ppLevelUpGain, type MandatoryChoiceKind, POOL_CLASS_IDS, getRemainingPoolAbilities,
} from "@/lib/starwars/leveling";
import { parseJsonField } from "@/lib/characterTransfer";
import {
  LevelUpDone, LevelUpShell, LvAttr, LvChip, LvFeature, LvOption, LvSection, type LevelGain,
} from "@/components/levelup/LevelUpShell";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { TextField } from "@/components/ui/TextField";
import { getAvailableAbilities } from "@/lib/starwars/powers/registry";
import { GENERAL_POWERS, GENERAL_POWER_BY_ID } from "@/lib/starwars/powers/generalPowers";
import type { ChosenPower } from "@/lib/starwars/powers/types";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, SKILL_GRADE_LABEL, nextSkillGrade, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SKILLS } from "@/lib/starwars/skills";

interface Props {
  characterId: string;
  sheet: Record<AttrKey, number> & {
    level: number; classes: string; skills: string | null; generalPowers: string | null; unlockedProphecies: string;
    classPowers?: string | null;
  };
  onClose: () => void;
  onDone: () => void;
}

/** Senha (sem acento, sem diferenciar maiúsculas) → classe de Profecia que ela libera. */
const PROPHECY_PASSWORDS: Record<string, string> = {
  luz: "cantico_alvorecer",
  sombra: "litania_queda",
};

/** Remove acentos (via decomposição Unicode) e normaliza caixa, pra comparar a senha digitada. */
function normalizeWord(s: string): string {
  const decomposed = Array.from(s.normalize("NFD"));
  const stripped = decomposed.filter((ch) => {
    const code = ch.codePointAt(0) ?? 0;
    return code < 0x0300 || code > 0x036f; // fora da faixa de marcas de acentuação combinantes
  });
  return stripped.join("").trim().toLowerCase();
}

type Ability = ReturnType<typeof getAvailableAbilities>[number];

function abilityNote(a: Ability): string | undefined {
  return [
    a.combat && "Combate",
    a.weaponDamage === "sabre" && (a.formTag ? "Sabre 6d6×atributo+perícia ×2" : "Sabre 6d6×atributo+perícia"),
    a.damageDice && `${a.heal ? "Cura" : "Dano"} ${a.damageDice}`,
    a.dt !== undefined && `${a.skillId ? `${SKILLS.find((s) => s.id === a.skillId)?.name} ` : ""}DT ${a.dt}`,
  ].filter(Boolean).join(" · ") || undefined;
}

function AbilityGrid({ abilities, selected, onPick }: { abilities: Ability[]; selected: string | null; onPick: (name: string) => void }) {
  return (
    <div className={abilities.length > 6 ? "lv-grid lv-grid--scroll" : "lv-grid"}>
      {abilities.map((a) => (
        <LvOption key={a.name} on={selected === a.name} onClick={() => onPick(a.name)} name={a.name} tag={`${a.peCost} PE`} note={abilityNote(a)}>
          {a.description}
        </LvOption>
      ))}
    </div>
  );
}

function AttrGrid({ attrs, value, onPick }: { attrs: Record<AttrKey, number>; value: AttrKey | null; onPick: (k: AttrKey) => void }) {
  return (
    <div className="lv-attrs">
      {ATTR_KEYS.map((k) => (
        <LvAttr key={k} on={value === k} onClick={() => onPick(k)} abbr={ATTR_ABBR[k]} name={ATTR_LABEL[k]} value={attrs[k]} next={attrs[k] + 1} />
      ))}
    </div>
  );
}

function SkillChips({ gradeOf, selected, onPick }: { gradeOf: (id: string) => SkillGrade; selected: string | null; onPick: (id: string) => void }) {
  return (
    <div className="lv-chips">
      {SKILLS.map((s) => {
        const next = nextSkillGrade(gradeOf(s.id));
        return next && (
          <LvChip key={s.id} on={selected === s.id} onClick={() => onPick(s.id)} tooltip={`${SKILL_GRADE_LABEL[gradeOf(s.id)]} → ${SKILL_GRADE_LABEL[next]}`}>
            {s.name} <small>{SKILL_GRADE_LABEL[next]}</small>
          </LvChip>
        );
      })}
    </div>
  );
}

interface Summary { newLevel: number; pvGain: number; peGain: number; ppGain: number }

const signed = (n: number) => `${n < 0 ? "−" : "+"}${Math.abs(n)}`;

export function LevelUpModal({ characterId, sheet, onClose, onDone }: Props) {
  const router = useRouter();
  const classLevels = parseJsonField<Record<string, number>>(sheet.classes, {});
  const existingClassIds = Object.keys(classLevels);
  const skills = parseJsonField<Record<string, SkillGrade>>(sheet.skills, {});
  const existingGeneralPowers = parseJsonField<string[]>(sheet.generalPowers, []);
  const existingClassPowers = parseJsonField<ChosenPower[]>(sheet.classPowers, []);
  const expertCount = countExpertSkills(skills);
  const pathReady = canUnlockPathClass(classLevels);

  const [unlockedProphecies, setUnlockedProphecies] = useState<string[]>(() => parseJsonField<string[]>(sheet.unlockedProphecies, []));
  const [passwordInputs, setPasswordInputs] = useState<Record<string, string>>({});
  const [passwordError, setPasswordError] = useState<Record<string, string | null>>({});

  const fromLevel = sheet.level;
  const toLevel = fromLevel + 1;
  const freeWindow = isFreeMulticlassWindow(fromLevel, existingClassIds.length);
  const expertRequired = expertSkillsRequiredForNewClass(fromLevel, existingClassIds.length);
  const canAddNewClass = expertCount >= expertRequired;
  const milestone5 = isMilestone5(toLevel);
  const milestone10 = isMilestone10(toLevel);

  const [classId, setClassId] = useState(() => existingClassIds.find((cid) => (classLevels[cid] ?? 0) < CLASS_LEVEL_CAP) ?? BONUS_LEVEL_ID);
  const [addingClass, setAddingClass] = useState(false);
  const [classPowerName, setClassPowerName] = useState<string | null>(null);
  const [mandatorySkillId, setMandatorySkillId] = useState<string | null>(null);
  const [mandatoryAttrKey, setMandatoryAttrKey] = useState<AttrKey | null>(null);
  const [milestoneSkillId, setMilestoneSkillId] = useState<string | null>(null);
  const [milestonePowerId, setMilestonePowerId] = useState<string | null>(null);
  const [milestoneAttrKey, setMilestoneAttrKey] = useState<AttrKey | null>(null);
  const [multiclassAttrKey, setMulticlassAttrKey] = useState<AttrKey | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  const isBonus = classId === BONUS_LEVEL_ID;
  const isNewClass = !isBonus && !existingClassIds.includes(classId);
  const cls = classId && !isBonus ? CLASS_BY_ID[classId] : undefined;
  const toLevelInClass = isBonus ? 0 : (classLevels[classId] ?? 0) + 1;

  // Habilidade de nível 1 da nova classe (fluxo de multiclasse).
  const newClassFirstAbilities = isNewClass && cls ? getAvailableAbilities(classId, 1).filter((a) => a.level === 1) : [];

  // Habilidade de Classe — escolha obrigatória, prioridade 1. Nas 13 classes de Pool, "disponível"
  // é tudo que já abriu (pool 1/6/11/16, nunca fecha) e ainda não foi escolhido nessa classe.
  // Nas classes especiais (sistema antigo), continua sendo match exato do nível.
  const isPoolClass = !isBonus && POOL_CLASS_IDS.has(classId);
  const nextAbilities = !isNewClass && !isBonus && cls
    ? (isPoolClass
        ? getRemainingPoolAbilities(classId, toLevelInClass, existingClassPowers)
        : getAvailableAbilities(classId, toLevelInClass).filter((a) => a.level === toLevelInClass))
    : [];
  const hasHabilidade = nextAbilities.length > 0;
  const nonMaxSkills = SKILLS.filter((s) => nextSkillGrade(skills[s.id] ?? "inexperiente") !== null);
  const hasPoderGeral = GENERAL_POWERS.some((p) => !existingGeneralPowers.includes(p.id));

  const mandatoryKind: MandatoryChoiceKind = hasHabilidade ? "habilidade_classe" : nonMaxSkills.length > 0 ? "grau_pericia" : "atributo";

  const selectableClasses = CLASSES.filter((c) => !existingClassIds.includes(c.id))
    .filter((c) => !c.isPathClass || pathReady)
    .filter((c) => !c.isPropheticClass || unlockedProphecies.includes(c.id))
    .map((c) => {
      const combinable = existingClassIds.every((eid) => canCombineClasses(eid, c.id));
      const special = !!c.isPathClass || !!c.isPropheticClass;
      return {
        id: c.id,
        name: c.name,
        disabled: !combinable || (!special && !canAddNewClass),
        hint: !combinable ? "Não combina com a sua classe" : `Precisa de ${expertRequired} perícias Expert`,
      };
    });
  const newClassOptions = selectableClasses.filter((c) => !CLASS_BY_ID[c.id]?.isPathClass && !CLASS_BY_ID[c.id]?.isPropheticClass);
  const specialOptions = selectableClasses.filter((c) => CLASS_BY_ID[c.id]?.isPathClass || CLASS_BY_ID[c.id]?.isPropheticClass);
  const lockedProphecyIds = Object.values(PROPHECY_PASSWORDS).filter((id) => !unlockedProphecies.includes(id));

  async function tryUnlockProphecy(prophecyClassId: string) {
    const typed = normalizeWord(passwordInputs[prophecyClassId] ?? "");
    if (PROPHECY_PASSWORDS[typed] !== prophecyClassId) {
      setPasswordError((e) => ({ ...e, [prophecyClassId]: "Senha incorreta." }));
      return;
    }
    setPasswordError((e) => ({ ...e, [prophecyClassId]: null }));
    const next = [...new Set([...unlockedProphecies, prophecyClassId])];
    setUnlockedProphecies(next);
    await fetch(`/api/starwars/characters/${characterId}`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ unlockedProphecies: next }),
    });
    router.refresh();
  }

  function pickClass(id: string) {
    setClassId(id);
    setClassPowerName(null); setMandatorySkillId(null); setMandatoryAttrKey(null);
    setMilestoneSkillId(null); setMilestonePowerId(null); setMilestoneAttrKey(null); setMulticlassAttrKey(null);
  }

  // A perícia da escolha obrigatória já conta um grau acima no bônus do múltiplo de 5.
  const gradeNow = (id: string): SkillGrade => skills[id] ?? "inexperiente";
  const gradeAfter = (id: string): SkillGrade =>
    mandatoryKind === "grau_pericia" && id === mandatorySkillId ? nextSkillGrade(gradeNow(id)) ?? gradeNow(id) : gradeNow(id);
  const hasMilestoneSkill = SKILLS.some((s) => nextSkillGrade(gradeAfter(s.id)) !== null);

  const pending = isNewClass
    ? (!cls ? "a nova classe" : !classPowerName ? "a habilidade inicial" : !multiclassAttrKey ? "o atributo que sobe" : null)
    : mandatoryKind === "habilidade_classe" && !classPowerName ? "a habilidade de classe"
    : mandatoryKind === "grau_pericia" && !mandatorySkillId ? "a perícia que sobe"
    : mandatoryKind === "atributo" && !mandatoryAttrKey ? "o atributo que sobe"
    : milestone5 && hasMilestoneSkill && !milestoneSkillId ? "mais uma perícia"
    : milestone5 && hasPoderGeral && !milestonePowerId ? "o poder geral"
    : milestone10 && !milestoneAttrKey ? "mais um atributo"
    : null;

  async function submit() {
    setSaving(true);
    setError(null);
    try {
      const body = isNewClass
        ? { classId, classPowerId: classPowerName, multiclassAttrKey }
        : {
            classId,
            classPowerId: mandatoryKind === "habilidade_classe" ? classPowerName : undefined,
            mandatorySkillId: mandatoryKind === "grau_pericia" ? mandatorySkillId : undefined,
            mandatoryAttrKey: mandatoryKind === "atributo" ? mandatoryAttrKey : undefined,
            milestoneSkillId: milestone5 ? milestoneSkillId : undefined,
            milestonePowerId: milestone5 ? milestonePowerId : undefined,
            milestoneAttrKey: milestone10 ? milestoneAttrKey : undefined,
          };
      const res = await fetch(`/api/starwars/characters/${characterId}/levelup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Erro ao subir de nível");
      setSummary(json.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao subir de nível");
    } finally {
      setSaving(false);
    }
  }

  // Atributo que sobe agora já vale na conta dos vitais, como no servidor.
  const attrPicks = isNewClass ? [multiclassAttrKey] : [mandatoryKind === "atributo" ? mandatoryAttrKey : null, milestone10 ? milestoneAttrKey : null];
  const attrAfter = (k: AttrKey) => sheet[k] + attrPicks.filter((x) => x === k).length;

  const className = isBonus ? "Nível bônus" : cls?.name ?? "Nova classe";

  if (summary) {
    const ability = [...nextAbilities, ...newClassFirstAbilities].find((a) => a.name === classPowerName);
    const power = milestone5 && !isNewClass && milestonePowerId ? GENERAL_POWER_BY_ID[milestonePowerId] : undefined;
    const raised = isNewClass ? [] : [mandatoryKind === "grau_pericia" ? mandatorySkillId : null, milestone5 ? milestoneSkillId : null].filter(Boolean);
    return (
      <LevelUpDone
        system="starwars"
        kicker={isNewClass ? "Nova classe" : "Nível alcançado"}
        value={String(summary.newLevel)}
        title={isNewClass ? className : `Nível ${summary.newLevel}`}
        gains={[
          { label: "Vida", value: signed(summary.pvGain), tone: "hp" },
          { label: "Energia da Força", value: signed(summary.peGain), tone: "energy" },
          { label: "Pontos de Poder", value: signed(summary.ppGain), tone: "mind" },
        ]}
        onClose={onDone}
      >
        <ul className="lv-feats">
          {ability && <LvFeature name={ability.name}>{ability.description}</LvFeature>}
          {raised.length > 0 && <LvFeature name="Perícias que subiram">{raised.map((id) => SKILLS.find((s) => s.id === id)?.name).join(", ")}</LvFeature>}
          {power && <LvFeature name={power.name}>{power.description}</LvFeature>}
          {ATTR_KEYS.filter((k) => attrAfter(k) > sheet[k]).map((k) => <LvFeature key={k} name={ATTR_LABEL[k]}>{sheet[k]} → {attrAfter(k)}</LvFeature>)}
        </ul>
      </LevelUpDone>
    );
  }

  const vitals = cls ? levelUpGain(classId, attrAfter("vig"), attrAfter("sen"), toLevelInClass) : { pv: 0, pe: 0 };
  const choosing = isNewClass && !cls;
  const gains: LevelGain[] = [
    { label: "Vida", value: choosing ? "—" : signed(vitals.pv), tone: "hp" },
    { label: "Energia da Força", value: choosing ? "—" : signed(vitals.pe), tone: "energy" },
    { label: "Pontos de Poder", value: choosing ? "—" : signed(isNewClass ? cls?.ppModifier ?? 0 : ppLevelUpGain(attrAfter("pre"))), tone: "mind" },
  ];

  return (
    <LevelUpShell
      system="starwars"
      kicker={`Subir de nível · ${className}`}
      from={`Nível ${fromLevel}`}
      to={String(toLevel)}
      gains={gains}
      pending={pending}
      confirmLabel={isNewClass ? "Adicionar classe" : `Subir para o nível ${toLevel}`}
      canConfirm={pending === null && !saving}
      saving={saving}
      error={error}
      onConfirm={submit}
      onClose={onClose}
    >
      <LvSection title="Classe que recebe o nível">
        <div className="lv-chips">
          {existingClassIds.map((cid) => {
            const atCap = (classLevels[cid] ?? 0) >= CLASS_LEVEL_CAP;
            return (
              <LvChip
                key={cid}
                on={classId === cid}
                disabled={atCap}
                onClick={() => { setAddingClass(false); pickClass(cid); }}
                tooltip={atCap ? `Esta classe já está no nível ${CLASS_LEVEL_CAP}, o máximo` : undefined}
              >
                {CLASS_BY_ID[cid]?.name} <small>nível {classLevels[cid]}</small>
              </LvChip>
            );
          })}
          <LvChip on={isBonus} onClick={() => { setAddingClass(false); pickClass(BONUS_LEVEL_ID); }}>Nível bônus</LvChip>
          <LvChip on={addingClass} onClick={() => { setAddingClass(true); pickClass(""); }}><Icon name="plus" size={16} />Outra classe</LvChip>
        </div>
        {isBonus && <p className="lv-note">Conta no nível total (até {MAX_LEVEL}), mas não é de nenhuma classe: sem Vida, Energia da Força nem habilidade de classe.</p>}
      </LvSection>

      {addingClass && (
        <>
          <LvSection
            title="Nova classe"
            hint={freeWindow
              ? "Neste nível a nova classe é livre."
              : expertRequired > 0 ? `Pede ${expertRequired} perícias em grau Expert. Você tem ${expertCount}.` : undefined}
          >
            <div className="lv-grid lv-grid--scroll">
              {newClassOptions.map((c) => (
                <LvOption
                  key={c.id}
                  on={classId === c.id}
                  disabled={c.disabled}
                  onClick={() => pickClass(c.id)}
                  name={c.name}
                  tag={ARCHETYPE_LABEL[CLASS_BY_ID[c.id].archetype]}
                  locked={c.disabled ? c.hint : undefined}
                />
              ))}
            </div>
          </LvSection>

          <LvSection
            title="Caminho e profecia"
            hint={pathReady ? undefined : `O Lado da Luz, O Equilíbrio e O Lado Negro abrem com nível ${PATH_CLASS_UNLOCK_LEVEL} em Padawan Jedi, Acólito Sith ou Andarilho da Força.`}
          >
            {specialOptions.length > 0 && (
              <div className="lv-grid">
                {specialOptions.map((c) => (
                  <LvOption
                    key={c.id}
                    on={classId === c.id}
                    disabled={c.disabled}
                    onClick={() => pickClass(c.id)}
                    name={c.name}
                    tag="Especial"
                    locked={c.disabled ? c.hint : undefined}
                  />
                ))}
              </div>
            )}
            {lockedProphecyIds.map((id) => (
              <form key={id} className="lv-secret" onSubmit={(e) => { e.preventDefault(); tryUnlockProphecy(id); }}>
                <TextField
                  label={`Senha de ${CLASS_BY_ID[id]?.name ?? id}`}
                  value={passwordInputs[id] ?? ""}
                  onChange={(e) => setPasswordInputs((p) => ({ ...p, [id]: e.target.value }))}
                  error={passwordError[id] ?? undefined}
                  autoComplete="off"
                />
                <Button type="submit" variant="secondary" icon="key">Revelar</Button>
              </form>
            ))}
          </LvSection>
        </>
      )}

      {isNewClass && cls && (
        <>
          <LvSection title={`Habilidade inicial de ${cls.name}`} count={[classPowerName ? 1 : 0, 1]}>
            <AbilityGrid abilities={newClassFirstAbilities} selected={classPowerName} onPick={setClassPowerName} />
          </LvSection>
          <LvSection title="Atributo que sobe" count={[multiclassAttrKey ? 1 : 0, 1]}>
            <AttrGrid attrs={sheet} value={multiclassAttrKey} onPick={setMulticlassAttrKey} />
          </LvSection>
        </>
      )}

      {!isNewClass && mandatoryKind === "habilidade_classe" && (
        <LvSection title="Habilidade de classe" count={[classPowerName ? 1 : 0, 1]} picked={classPowerName ?? undefined}>
          <AbilityGrid abilities={nextAbilities} selected={classPowerName} onPick={setClassPowerName} />
        </LvSection>
      )}
      {!isNewClass && mandatoryKind === "grau_pericia" && (
        <LvSection title="Perícia que sobe de grau" count={[mandatorySkillId ? 1 : 0, 1]}>
          <SkillChips
            gradeOf={gradeNow}
            selected={mandatorySkillId}
            onPick={(id) => { setMandatorySkillId(id); if (id === milestoneSkillId) setMilestoneSkillId(null); }}
          />
        </LvSection>
      )}
      {!isNewClass && mandatoryKind === "atributo" && (
        <LvSection title="Atributo que sobe" hint="Todas as perícias já estão no grau máximo, então sobe um atributo." count={[mandatoryAttrKey ? 1 : 0, 1]}>
          <AttrGrid attrs={sheet} value={mandatoryAttrKey} onPick={setMandatoryAttrKey} />
        </LvSection>
      )}

      {!isNewClass && milestone5 && hasMilestoneSkill && (
        <LvSection title="Mais uma perícia" hint="Bônus dos níveis múltiplos de 5." count={[milestoneSkillId ? 1 : 0, 1]}>
          <SkillChips gradeOf={gradeAfter} selected={milestoneSkillId} onPick={setMilestoneSkillId} />
        </LvSection>
      )}
      {!isNewClass && milestone5 && hasPoderGeral && (
        <LvSection
          title="Poder geral"
          hint="Bônus dos níveis múltiplos de 5."
          count={[milestonePowerId ? 1 : 0, 1]}
          picked={milestonePowerId ? GENERAL_POWER_BY_ID[milestonePowerId]?.name : undefined}
        >
          <div className="lv-grid lv-grid--scroll">
            {GENERAL_POWERS.filter((p) => !existingGeneralPowers.includes(p.id)).map((p) => (
              <LvOption
                key={p.id}
                on={milestonePowerId === p.id}
                onClick={() => setMilestonePowerId(p.id)}
                name={p.name}
                tag={`${p.tier === "basico" ? "Básico" : "Avançado"} · ${p.cost} PP`}
                note={p.prerequisite ? `Pré-requisito: ${p.prerequisite}` : undefined}
              >
                {p.description}
              </LvOption>
            ))}
          </div>
        </LvSection>
      )}
      {!isNewClass && milestone10 && (
        <LvSection title="Mais um atributo" hint="Bônus dos níveis múltiplos de 10." count={[milestoneAttrKey ? 1 : 0, 1]}>
          <AttrGrid attrs={sheet} value={milestoneAttrKey} onPick={setMilestoneAttrKey} />
        </LvSection>
      )}
    </LevelUpShell>
  );
}
