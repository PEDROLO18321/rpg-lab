"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, KeyRound } from "lucide-react";
import { CLASSES, CLASS_BY_ID, ARCHETYPE_LABEL } from "@/lib/starwars/classes";
import {
  canCombineClasses, canUnlockPathClass, PATH_CLASS_UNLOCK_LEVEL, CLASS_LEVEL_CAP, BONUS_LEVEL_ID, MAX_LEVEL,
  countExpertSkills, expertSkillsRequiredForNewClass, isFreeMulticlassWindow, isMilestone5, isMilestone10,
  levelUpGain, ppLevelUpGain, type MandatoryChoiceKind, POOL_CLASS_IDS, getRemainingPoolAbilities,
} from "@/lib/starwars/leveling";
import { parseJsonField } from "@/lib/characterTransfer";
import { Badge, Button, Chip, Dialog, Field, Input, Note, Panel, Pick, Stat } from "@/components/kit";
import { getAvailableAbilities } from "@/lib/starwars/powers/registry";
import { GENERAL_POWERS, GENERAL_POWER_BY_ID } from "@/lib/starwars/powers/generalPowers";
import type { ChosenPower } from "@/lib/starwars/powers/types";
import { ATTR_ABBR, ATTR_KEYS, ATTR_LABEL, SKILL_GRADE_LABEL, nextSkillGrade, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SKILLS } from "@/lib/starwars/skills";
import "./ficha.css";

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

function Block({ title, hint, done, children }: { title: string; hint?: string; done?: boolean | null; children: React.ReactNode }) {
  return (
    <Panel pad="tight" title={title} actions={done == null ? undefined : <Badge tone={done ? "good" : "accent"}>{done ? "Escolhido" : "Escolha"}</Badge>}>
      <div className="sws-lv-block">
        {hint && <p className="k-small">{hint}</p>}
        {children}
      </div>
    </Panel>
  );
}

function AbilityGrid({ abilities, selected, onPick }: { abilities: Ability[]; selected: string | null; onPick: (name: string) => void }) {
  return (
    <div className={abilities.length > 6 ? "sws-lv-opts sws-lv-opts--scroll" : "sws-lv-opts"}>
      {abilities.map((a) => (
        <Pick key={a.name} selected={selected === a.name} onClick={() => onPick(a.name)}>
          <span className="sws-lv-name">{a.name}</span>
          <span className="sws-lv-sub">{a.peCost} PE{abilityNote(a) ? ` · ${abilityNote(a)}` : ""}</span>
          <span className="sws-lv-sub">{a.description}</span>
        </Pick>
      ))}
    </div>
  );
}

function AttrGrid({ attrs, value, onPick }: { attrs: Record<AttrKey, number>; value: AttrKey | null; onPick: (k: AttrKey) => void }) {
  return (
    <div className="sws-lv-opts">
      {ATTR_KEYS.map((k) => (
        <Pick key={k} selected={value === k} onClick={() => onPick(k)}>
          <span className="sws-lv-name">{ATTR_LABEL[k]} ({ATTR_ABBR[k]})</span>
          <span className="sws-lv-sub">{attrs[k]} → {attrs[k] + 1}</span>
        </Pick>
      ))}
    </div>
  );
}

function SkillChips({ gradeOf, selected, onPick }: { gradeOf: (id: string) => SkillGrade; selected: string | null; onPick: (id: string) => void }) {
  return (
    <div className="swf-chips">
      {SKILLS.map((s) => {
        const next = nextSkillGrade(gradeOf(s.id));
        return next && (
          <Chip key={s.id} on={selected === s.id} onClick={() => onPick(s.id)} title={`${SKILL_GRADE_LABEL[gradeOf(s.id)]} → ${SKILL_GRADE_LABEL[next]}`}>
            {s.name} · {SKILL_GRADE_LABEL[next]}
          </Chip>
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

  if (summary) {
    const ability = [...nextAbilities, ...newClassFirstAbilities].find((a) => a.name === classPowerName);
    const power = milestone5 && !isNewClass && milestonePowerId ? GENERAL_POWER_BY_ID[milestonePowerId] : undefined;
    const raised = isNewClass ? [] : [mandatoryKind === "grau_pericia" ? mandatorySkillId : null, milestone5 ? milestoneSkillId : null].filter(Boolean);
    return (
      <Dialog open onClose={onDone} title={isNewClass ? `Nova classe: ${className}` : "Evolução concluída"} footer={<Button variant="primary" onClick={onDone}>Voltar à ficha</Button>}>
        <div className="k-stack">
          <div className="sws-lv-done">
            <span className="k-eyebrow">Agora no nível</span>
            <span className="sws-lv-done__n k-num k-hl">{summary.newLevel}</span>
          </div>
          <div className="sws-lv-gains">
            <Stat label="Vida" value={signed(summary.pvGain)} accent />
            <Stat label="Energia" value={signed(summary.peGain)} accent />
            <Stat label="Poder" value={signed(summary.ppGain)} accent />
          </div>
          <ul className="k-list">
            {ability && <li className="k-list__item"><span><strong>{ability.name}</strong><br /><span className="k-small">{ability.description}</span></span></li>}
            {raised.length > 0 && <li className="k-list__item"><span><strong>Perícias que subiram</strong><br /><span className="k-small">{raised.map((id) => SKILLS.find((s) => s.id === id)?.name).join(", ")}</span></span></li>}
            {power && <li className="k-list__item"><span><strong>{power.name}</strong><br /><span className="k-small">{power.description}</span></span></li>}
            {ATTR_KEYS.filter((k) => attrAfter(k) > sheet[k]).map((k) => <li key={k} className="k-list__item"><span><strong>{ATTR_LABEL[k]}</strong> {sheet[k]} → {attrAfter(k)}</span></li>)}
          </ul>
        </div>
      </Dialog>
    );
  }

  const vitals = cls ? levelUpGain(classId, attrAfter("vig"), attrAfter("sen"), toLevelInClass) : { pv: 0, pe: 0 };
  const choosing = isNewClass && !cls;
  const ppGain = choosing ? "—" : signed(isNewClass ? cls?.ppModifier ?? 0 : ppLevelUpGain(attrAfter("pre")));

  return (
    <Dialog
      open
      size="lg"
      onClose={onClose}
      title={`Evoluir: ${className}, nível ${fromLevel} → ${toLevel}`}
      footer={
        <>
          {error && <span className="k-field__error" role="alert" style={{ marginRight: "auto" }}>{error}</span>}
          {pending && !error && <span className="k-small" style={{ marginRight: "auto" }}>Falta escolher: {pending}</span>}
          <Button variant="ghost" onClick={onClose}>Agora não</Button>
          <Button variant="primary" onClick={submit} disabled={pending !== null || saving}>
            {saving ? "Evoluindo…" : isNewClass ? "Adicionar classe" : `Evoluir para o nível ${toLevel}`}
          </Button>
        </>
      }
    >
      <div className="k-stack">
        <div className="sws-lv-gains" aria-label="Ganhos deste nível">
          <Stat label="Vida" value={choosing ? "—" : signed(vitals.pv)} />
          <Stat label="Energia" value={choosing ? "—" : signed(vitals.pe)} />
          <Stat label="Poder" value={ppGain} />
        </div>

        <Block title="Quem recebe o nível?">
          <div className="swf-chips">
            {existingClassIds.map((cid) => {
              const atCap = (classLevels[cid] ?? 0) >= CLASS_LEVEL_CAP;
              return (
                <Chip
                  key={cid}
                  on={classId === cid}
                  disabled={atCap}
                  title={atCap ? `Esta classe já está no nível ${CLASS_LEVEL_CAP}, o máximo` : undefined}
                  onClick={() => { setAddingClass(false); pickClass(cid); }}
                >
                  {CLASS_BY_ID[cid]?.name} · nível {classLevels[cid]}
                </Chip>
              );
            })}
            <Chip on={isBonus} onClick={() => { setAddingClass(false); pickClass(BONUS_LEVEL_ID); }}>Nível bônus</Chip>
            <Chip on={addingClass} onClick={() => { setAddingClass(true); pickClass(""); }}><Plus aria-hidden /> Outra classe</Chip>
          </div>
          {isBonus && <Note>O nível bônus conta no total (até {MAX_LEVEL}), mas não pertence a classe nenhuma: sem Vida, Energia nem habilidade de classe.</Note>}
        </Block>

        {addingClass && (
          <>
            <Block
              title="Nova classe"
              hint={freeWindow
                ? "Neste nível a nova classe é livre."
                : expertRequired > 0 ? `Exige ${expertRequired} perícias no grau Expert. Você tem ${expertCount}.` : undefined}
            >
              <div className="sws-lv-opts sws-lv-opts--scroll">
                {newClassOptions.map((c) => (
                  <Pick key={c.id} selected={classId === c.id} disabled={c.disabled} onClick={() => pickClass(c.id)}>
                    <span className="sws-lv-name">{c.name}</span>
                    <span className="sws-lv-sub">{ARCHETYPE_LABEL[CLASS_BY_ID[c.id].archetype]}{c.disabled ? ` · ${c.hint}` : ""}</span>
                  </Pick>
                ))}
              </div>
            </Block>

            <Block
              title="Caminho e profecia"
              hint={pathReady ? undefined : `O Lado da Luz, O Equilíbrio e O Lado Negro abrem com nível ${PATH_CLASS_UNLOCK_LEVEL} em Padawan Jedi, Acólito Sith ou Andarilho da Força.`}
            >
              {specialOptions.length > 0 && (
                <div className="sws-lv-opts">
                  {specialOptions.map((c) => (
                    <Pick key={c.id} selected={classId === c.id} disabled={c.disabled} onClick={() => pickClass(c.id)}>
                      <span className="sws-lv-name">{c.name}</span>
                      <span className="sws-lv-sub">Especial{c.disabled ? ` · ${c.hint}` : ""}</span>
                    </Pick>
                  ))}
                </div>
              )}
              {lockedProphecyIds.map((id) => (
                <form key={id} className="sws-lv-secret" onSubmit={(e) => { e.preventDefault(); tryUnlockProphecy(id); }}>
                  <div style={{ flex: "1 1 200px" }}>
                    <Field label={`Senha de ${CLASS_BY_ID[id]?.name ?? id}`} error={passwordError[id] ?? undefined} htmlFor={`sw-pw-${id}`}>
                      <Input
                        id={`sw-pw-${id}`}
                        value={passwordInputs[id] ?? ""}
                        onChange={(e) => setPasswordInputs((p) => ({ ...p, [id]: e.target.value }))}
                        autoComplete="off"
                      />
                    </Field>
                  </div>
                  <Button type="submit" icon={<KeyRound />}>Revelar</Button>
                </form>
              ))}
            </Block>
          </>
        )}

        {isNewClass && cls && (
          <>
            <Block title={`Habilidade inicial de ${cls.name}`} done={!!classPowerName}>
              <AbilityGrid abilities={newClassFirstAbilities} selected={classPowerName} onPick={setClassPowerName} />
            </Block>
            <Block title="Qual atributo sobe?" done={!!multiclassAttrKey}>
              <AttrGrid attrs={sheet} value={multiclassAttrKey} onPick={setMulticlassAttrKey} />
            </Block>
          </>
        )}

        {!isNewClass && mandatoryKind === "habilidade_classe" && (
          <Block title="Nova habilidade de classe" done={!!classPowerName}>
            <AbilityGrid abilities={nextAbilities} selected={classPowerName} onPick={setClassPowerName} />
          </Block>
        )}
        {!isNewClass && mandatoryKind === "grau_pericia" && (
          <Block title="Qual perícia sobe de grau?" done={!!mandatorySkillId}>
            <SkillChips
              gradeOf={gradeNow}
              selected={mandatorySkillId}
              onPick={(id) => { setMandatorySkillId(id); if (id === milestoneSkillId) setMilestoneSkillId(null); }}
            />
          </Block>
        )}
        {!isNewClass && mandatoryKind === "atributo" && (
          <Block title="Qual atributo sobe?" hint="Todas as perícias já estão no grau máximo, então o ganho vai para um atributo." done={!!mandatoryAttrKey}>
            <AttrGrid attrs={sheet} value={mandatoryAttrKey} onPick={setMandatoryAttrKey} />
          </Block>
        )}

        {!isNewClass && milestone5 && hasMilestoneSkill && (
          <Block title="Perícia extra" hint="Bônus dos níveis múltiplos de 5." done={!!milestoneSkillId}>
            <SkillChips gradeOf={gradeAfter} selected={milestoneSkillId} onPick={setMilestoneSkillId} />
          </Block>
        )}
        {!isNewClass && milestone5 && hasPoderGeral && (
          <Block title="Poder geral" hint="Bônus dos níveis múltiplos de 5." done={!!milestonePowerId}>
            <div className="sws-lv-opts sws-lv-opts--scroll">
              {GENERAL_POWERS.filter((p) => !existingGeneralPowers.includes(p.id)).map((p) => (
                <Pick key={p.id} selected={milestonePowerId === p.id} onClick={() => setMilestonePowerId(p.id)}>
                  <span className="sws-lv-name">{p.name}</span>
                  <span className="sws-lv-sub">{p.tier === "basico" ? "Básico" : "Avançado"} · {p.cost} PP{p.prerequisite ? ` · Requer: ${p.prerequisite}` : ""}</span>
                  <span className="sws-lv-sub">{p.description}</span>
                </Pick>
              ))}
            </div>
          </Block>
        )}
        {!isNewClass && milestone10 && (
          <Block title="Atributo extra" hint="Bônus dos níveis múltiplos de 10." done={!!milestoneAttrKey}>
            <AttrGrid attrs={sheet} value={milestoneAttrKey} onPick={setMilestoneAttrKey} />
          </Block>
        )}
      </div>
    </Dialog>
  );
}
