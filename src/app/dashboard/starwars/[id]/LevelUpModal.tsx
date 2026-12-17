"use client";

import { useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { KeyRound, Plus } from "lucide-react";
import { CLASSES, CLASS_BY_ID, ARCHETYPE_LABEL } from "@/lib/starwars/classes";
import {
  canCombineClasses, canUnlockPathClass, PATH_CLASS_UNLOCK_LEVEL, CLASS_LEVEL_CAP, BONUS_LEVEL_ID, MAX_LEVEL,
  countExpertSkills, expertSkillsRequiredForNewClass, isFreeMulticlassWindow, isMilestone5, isMilestone10,
  levelUpGain, ppLevelUpGain, type MandatoryChoiceKind, POOL_CLASS_IDS, getRemainingPoolAbilities,
} from "@/lib/starwars/leveling";
import { getAvailableAbilities } from "@/lib/starwars/powers/registry";
import { GENERAL_POWERS, GENERAL_POWER_BY_ID } from "@/lib/starwars/powers/generalPowers";
import type { ChosenPower } from "@/lib/starwars/powers/types";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, SKILL_GRADE_LABEL, nextSkillGrade, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SKILLS, SKILL_BY_ID } from "@/lib/starwars/skills";
import { Button, Field, Input, Note } from "@/components/kit";
import { LevelUpDone, LevelUpShell, LvAttr, LvChip, LvFeature, LvOption, LvSection, type LevelGain } from "@/components/levelup/LevelUpShell";
import { abilityFacts, signed, type Ability } from "../_ficha/model";
import type { SheetState } from "../_ficha/state";

/** Senha (sem acento, sem diferenciar maiúsculas) → classe de Profecia que ela libera. */
const PROPHECY_PASSWORDS: Record<string, string> = {
  luz: "cantico_alvorecer",
  sombra: "litania_queda",
};
const normalizeWord = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").trim().toLowerCase();

// Funções, não componentes: só desenham as opções da etapa em que aparecem.
function abilityGrid(abilities: Ability[], level: number, value: string | null, onPick: (name: string) => void) {
  return (
    <div className={abilities.length > 6 ? "lv-grid lv-grid--scroll" : "lv-grid"}>
      {abilities.map((a) => <LvOption key={a.name} on={value === a.name} onClick={() => onPick(a.name)} name={a.name} note={abilityFacts(a, level)}>{a.description}</LvOption>)}
    </div>
  );
}
function attrGrid(attrs: Record<AttrKey, number>, value: AttrKey | null, onPick: (k: AttrKey) => void) {
  return (
    <div className="lv-attrs" style={{ "--n": ATTR_KEYS.length } as CSSProperties}>
      {ATTR_KEYS.map((k) => <LvAttr key={k} on={value === k} onClick={() => onPick(k)} abbr={ATTR_ABBR[k]} name={ATTR_LABEL[k]} value={attrs[k]} next={attrs[k] + 1} />)}
    </div>
  );
}
function skillChips(gradeOf: (id: string) => SkillGrade, value: string | null, onPick: (id: string) => void) {
  return (
    <div className="lv-chips">
      {SKILLS.map((s) => {
        const next = nextSkillGrade(gradeOf(s.id));
        return next && (
          <LvChip key={s.id} on={value === s.id} onClick={() => onPick(s.id)} tooltip={`${SKILL_GRADE_LABEL[gradeOf(s.id)]} → ${SKILL_GRADE_LABEL[next]}`}>
            {s.name} · {SKILL_GRADE_LABEL[next]}
          </LvChip>
        );
      })}
    </div>
  );
}
const one = (v: unknown): [number, number] => [v ? 1 : 0, 1];

interface Summary { newLevel: number; pvGain: number; peGain: number; ppGain: number }

export function LevelUpModal({ characterId, sheet, onClose, onDone }: {
  characterId: string; sheet: SheetState; onClose: () => void; onDone: () => void;
}) {
  const router = useRouter();
  const classLevels = sheet.classes;
  const existingClassIds = Object.keys(classLevels);
  const expertCount = countExpertSkills(sheet.skills);
  const pathReady = canUnlockPathClass(classLevels);

  const [unlockedProphecies, setUnlockedProphecies] = useState(sheet.unlockedProphecies);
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

  // Habilidade de Classe: escolha obrigatória, prioridade 1. Nas classes de Pool, "disponível"
  // é tudo que já abriu (pool 1/6/11/16, nunca fecha) e ainda não foi escolhido nessa classe.
  // Nas classes especiais (sistema antigo), continua sendo match exato do nível.
  const nextAbilities = !isNewClass && !isBonus && cls
    ? (POOL_CLASS_IDS.has(classId)
        ? getRemainingPoolAbilities(classId, toLevelInClass, sheet.classPowers as ChosenPower[])
        : getAvailableAbilities(classId, toLevelInClass).filter((a) => a.level === toLevelInClass))
    : [];
  const gradeNow = (id: string): SkillGrade => sheet.skills[id] ?? "inexperiente";
  const canRaiseSkill = SKILLS.some((s) => nextSkillGrade(gradeNow(s.id)) !== null);
  const openPowers = GENERAL_POWERS.filter((p) => !sheet.generalPowers.includes(p.id));

  const mandatoryKind: MandatoryChoiceKind = nextAbilities.length > 0 ? "habilidade_classe" : canRaiseSkill ? "grau_pericia" : "atributo";

  const classOptions = CLASSES.filter((c) => !existingClassIds.includes(c.id))
    .filter((c) => !c.isPathClass || pathReady)
    .filter((c) => !c.isPropheticClass || unlockedProphecies.includes(c.id))
    .map((c) => {
      const combinable = existingClassIds.every((eid) => canCombineClasses(eid, c.id));
      const special = !!c.isPathClass || !!c.isPropheticClass;
      const locked = !combinable ? "Não combina com a sua classe" : !special && !canAddNewClass ? `Precisa de ${expertRequired} perícias Expert` : undefined;
      return { c, special, locked };
    });
  const lockedProphecyIds = Object.values(PROPHECY_PASSWORDS).filter((id) => !unlockedProphecies.includes(id));

  async function tryUnlockProphecy(prophecyClassId: string) {
    const typed = normalizeWord(passwordInputs[prophecyClassId] ?? "");
    if (PROPHECY_PASSWORDS[typed] !== prophecyClassId) {
      setPasswordError((e) => ({ ...e, [prophecyClassId]: "Senha errada. Confira e tente de novo." }));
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

  function pickClass(id: string, adding = false) {
    setAddingClass(adding);
    setClassId(id);
    setClassPowerName(null); setMandatorySkillId(null); setMandatoryAttrKey(null);
    setMilestoneSkillId(null); setMilestonePowerId(null); setMilestoneAttrKey(null); setMulticlassAttrKey(null);
  }

  // A perícia da escolha obrigatória já conta um grau acima no bônus do múltiplo de 5.
  const gradeAfter = (id: string): SkillGrade =>
    mandatoryKind === "grau_pericia" && id === mandatorySkillId ? nextSkillGrade(gradeNow(id)) ?? gradeNow(id) : gradeNow(id);
  const hasMilestoneSkill = SKILLS.some((s) => nextSkillGrade(gradeAfter(s.id)) !== null);

  const pending = isNewClass
    ? (!cls ? "a nova classe" : !classPowerName ? "a habilidade inicial" : !multiclassAttrKey ? "o atributo que sobe" : null)
    : mandatoryKind === "habilidade_classe" && !classPowerName ? "a habilidade de classe"
    : mandatoryKind === "grau_pericia" && !mandatorySkillId ? "a perícia que sobe"
    : mandatoryKind === "atributo" && !mandatoryAttrKey ? "o atributo que sobe"
    : milestone5 && hasMilestoneSkill && !milestoneSkillId ? "mais uma perícia"
    : milestone5 && openPowers.length > 0 && !milestonePowerId ? "o poder geral"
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
      if (!res.ok) throw new Error(json.error ?? "Não foi possível evoluir. Tente de novo.");
      setSummary(json.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível evoluir. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  // Atributo que sobe agora já vale na conta dos vitais, como no servidor.
  const attrPicks = isNewClass ? [multiclassAttrKey] : [mandatoryKind === "atributo" ? mandatoryAttrKey : null, milestone10 ? milestoneAttrKey : null];
  const attrAfter = (k: AttrKey) => sheet[k] + attrPicks.filter((x) => x === k).length;
  const className = isBonus ? "Nível bônus" : cls?.name ?? "Nova classe";

  const gainsOf = (pv: number, pe: number, pp: number): LevelGain[] => [
    { label: "Vida", value: sheet.pvMax + pv, delta: signed(pv), tone: "hp" },
    { label: "Energia da Força", value: sheet.peMax + pe, delta: signed(pe), tone: "energy" },
    { label: "Poder", value: sheet.ppMax + pp, delta: signed(pp), tone: "mind" },
  ];

  if (summary) {
    const ability = [...nextAbilities, ...newClassFirstAbilities].find((a) => a.name === classPowerName);
    const power = milestone5 && !isNewClass && milestonePowerId ? GENERAL_POWER_BY_ID[milestonePowerId] : undefined;
    const raised = isNewClass ? [] : [mandatoryKind === "grau_pericia" ? mandatorySkillId : null, milestone5 ? milestoneSkillId : null].filter((id): id is string => !!id);
    return (
      <LevelUpDone
        system="starwars" kicker={className} value={String(summary.newLevel)} title={isNewClass ? "Nova classe aberta" : `Nível ${summary.newLevel} alcançado`}
        gains={gainsOf(summary.pvGain, summary.peGain, summary.ppGain)} onClose={onDone}
      >
        <ul className="lv-feats">
          {ability && <LvFeature name={ability.name}>{ability.description}</LvFeature>}
          {raised.length > 0 && <LvFeature name="Perícias que subiram">{raised.map((id) => SKILL_BY_ID[id].name).join(", ")}</LvFeature>}
          {power && <LvFeature name={power.name}>{power.description}</LvFeature>}
          {ATTR_KEYS.filter((k) => attrAfter(k) > sheet[k]).map((k) => <LvFeature key={k} name={ATTR_LABEL[k]}>{sheet[k]} → {attrAfter(k)}</LvFeature>)}
        </ul>
      </LevelUpDone>
    );
  }

  const vitals = cls ? levelUpGain(classId, attrAfter("vig"), attrAfter("sen"), toLevelInClass) : { pv: 0, pe: 0 };
  const gains = isNewClass && !cls ? undefined : gainsOf(vitals.pv, vitals.pe, isNewClass ? cls?.ppModifier ?? 0 : ppLevelUpGain(attrAfter("pre")));
  const option = ({ c, locked }: (typeof classOptions)[number]) => (
    <LvOption key={c.id} on={classId === c.id} disabled={!!locked} locked={locked} onClick={() => pickClass(c.id, true)} name={c.name} note={ARCHETYPE_LABEL[c.archetype]}>{c.description}</LvOption>
  );

  return (
    <LevelUpShell
      system="starwars" kicker={`${className} · subir de nível`} from={`Nível ${fromLevel}`} to={String(toLevel)} gains={gains}
      pending={pending} confirmLabel={isNewClass ? "Adicionar classe" : `Evoluir para o nível ${toLevel}`} savingLabel="Evoluindo…"
      canConfirm={pending === null && !saving} saving={saving} error={error} onConfirm={submit} onClose={onClose}
    >
      <LvSection title="Quem recebe o nível?">
        <div className="lv-chips">
          {existingClassIds.map((cid) => {
            const atCap = (classLevels[cid] ?? 0) >= CLASS_LEVEL_CAP;
            return (
              <LvChip key={cid} on={classId === cid} disabled={atCap} tooltip={atCap ? `Esta classe já está no nível ${CLASS_LEVEL_CAP}, o máximo` : undefined} onClick={() => pickClass(cid)}>
                {CLASS_BY_ID[cid]?.name ?? cid} · nível {classLevels[cid]}
              </LvChip>
            );
          })}
          <LvChip on={isBonus} onClick={() => pickClass(BONUS_LEVEL_ID)}>Nível bônus</LvChip>
          <LvChip on={addingClass} onClick={() => pickClass("", true)}><Plus size={14} aria-hidden /> Outra classe</LvChip>
        </div>
        {isBonus && <Note>O nível bônus conta no total (até {MAX_LEVEL}), mas não pertence a classe nenhuma: sem Vida, Energia nem habilidade de classe.</Note>}
      </LvSection>

      {addingClass && (
        <>
          <LvSection
            title="Nova classe" count={one(cls)} picked={cls?.name}
            hint={freeWindow ? "Neste nível a nova classe é livre." : expertRequired > 0 ? `Exige ${expertRequired} perícias no grau Expert. Você tem ${expertCount}.` : undefined}
          >
            <div className="lv-grid lv-grid--scroll">{classOptions.filter((o) => !o.special).map(option)}</div>
          </LvSection>
          <LvSection
            title="Caminho e profecia"
            hint={pathReady ? undefined : `O Lado da Luz, O Equilíbrio e O Lado Negro abrem com nível ${PATH_CLASS_UNLOCK_LEVEL} em Padawan Jedi, Acólito Sith ou Andarilho da Força.`}
          >
            <div className="lv-grid">{classOptions.filter((o) => o.special).map(option)}</div>
            {lockedProphecyIds.map((id) => (
              <form key={id} className="wx-secret" onSubmit={(e) => { e.preventDefault(); tryUnlockProphecy(id); }}>
                <Field label={`Senha de ${CLASS_BY_ID[id]?.name ?? id}`} error={passwordError[id] ?? undefined} htmlFor={`sw-pw-${id}`}>
                  <Input id={`sw-pw-${id}`} value={passwordInputs[id] ?? ""} autoComplete="off" onChange={(e) => setPasswordInputs((p) => ({ ...p, [id]: e.target.value }))} />
                </Field>
                <Button type="submit" variant="secondary" icon={<KeyRound />}>Revelar</Button>
              </form>
            ))}
          </LvSection>
        </>
      )}

      {isNewClass && cls && (
        <>
          <LvSection title={`Habilidade inicial de ${cls.name}`} count={one(classPowerName)} picked={classPowerName ?? undefined}>
            {abilityGrid(newClassFirstAbilities, toLevel, classPowerName, setClassPowerName)}
          </LvSection>
          <LvSection title="Qual atributo sobe?" count={one(multiclassAttrKey)}>{attrGrid(sheet, multiclassAttrKey, setMulticlassAttrKey)}</LvSection>
        </>
      )}

      {!isNewClass && mandatoryKind === "habilidade_classe" && (
        <LvSection title="Nova habilidade de classe" count={one(classPowerName)} picked={classPowerName ?? undefined}>
          {abilityGrid(nextAbilities, toLevel, classPowerName, setClassPowerName)}
        </LvSection>
      )}
      {!isNewClass && mandatoryKind === "grau_pericia" && (
        <LvSection title="Qual perícia sobe de grau?" count={one(mandatorySkillId)}>
          {skillChips(gradeNow, mandatorySkillId, (id) => { setMandatorySkillId(id); if (id === milestoneSkillId) setMilestoneSkillId(null); })}
        </LvSection>
      )}
      {!isNewClass && mandatoryKind === "atributo" && (
        <LvSection title="Qual atributo sobe?" hint="Todas as perícias já estão no grau máximo, então o ganho vai para um atributo." count={one(mandatoryAttrKey)}>
          {attrGrid(sheet, mandatoryAttrKey, setMandatoryAttrKey)}
        </LvSection>
      )}

      {!isNewClass && milestone5 && hasMilestoneSkill && (
        <LvSection title="Perícia extra" hint="Bônus dos níveis múltiplos de 5." count={one(milestoneSkillId)}>
          {skillChips(gradeAfter, milestoneSkillId, setMilestoneSkillId)}
        </LvSection>
      )}
      {!isNewClass && milestone5 && openPowers.length > 0 && (
        <LvSection title="Poder geral" hint="Bônus dos níveis múltiplos de 5." count={one(milestonePowerId)} picked={milestonePowerId ? GENERAL_POWER_BY_ID[milestonePowerId]?.name : undefined}>
          <div className="lv-grid lv-grid--scroll">
            {openPowers.map((p) => (
              <LvOption
                key={p.id} on={milestonePowerId === p.id} onClick={() => setMilestonePowerId(p.id)} name={p.name} tag={`${p.cost} PP`}
                note={`${p.tier === "basico" ? "Básico" : "Avançado"}${p.prerequisite ? ` · Requer ${p.prerequisite}` : ""}`}
              >
                {p.description}
              </LvOption>
            ))}
          </div>
        </LvSection>
      )}
      {!isNewClass && milestone10 && (
        <LvSection title="Atributo extra" hint="Bônus dos níveis múltiplos de 10." count={one(milestoneAttrKey)}>
          {attrGrid(sheet, milestoneAttrKey, setMilestoneAttrKey)}
        </LvSection>
      )}
    </LevelUpShell>
  );
}
