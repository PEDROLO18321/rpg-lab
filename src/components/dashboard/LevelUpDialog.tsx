"use client";

import { Icon } from "@/components/ui/Icon";
import { Button } from "@/components/kit";
import { TrendingUp } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  buildLevelUpPlan,
  ABILITY_MAX,
  spellChoicesOnLevelUp,
  maxSpellLevelAt,
  MULTICLASS_PROFICIENCIES,
  checkMulticlassPrereqs,
  averageHpGain,
  casterId,
  featHpPerLevel,
  featIncrease,
  needsSubclass,
  proficiencyBonus,
  MULTICLASS_SKILL,
  checkFeatPrereq,
  featPrereqLabel,
  PACT_BOONS,
  PACT_BOON_LEVEL,
  INVOCATIONS,
  invocationsKnownAt,
  checkInvocationPrereq,
  invocationPrereqLabel,
  knowsEldritchBlast,
  type PactBoonId,
} from "@/lib/dnd/leveling";
import { ALL_SKILLS } from "@/lib/dnd/skillsData";
import {
  LevelUpDone, LevelUpShell, LvAttr, LvChip, LvFeature, LvOption, LvSection, type LevelGain,
} from "@/components/levelup/LevelUpShell";
import type { LevelFeature } from "@/lib/dnd/leveling";
import { SPELLS, spellClassKey } from "@/lib/dnd/spells";
import { SPELLCASTING } from "@/lib/dnd/spellcasting";
import { useBook } from "@/lib/dnd/bookContext";
import { ABILITY_LABELS } from "@/lib/dnd/races";
import type { AbilityKey } from "@/lib/dnd/races";

const ABILITIES: AbilityKey[] = ["str", "dex", "con", "int", "wis", "cha"];

const ABILITY_NAME: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição", int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};

const modifier = (score: number) => Math.floor((score - 10) / 2);
const slotsText = (slots: Record<string, number>) =>
  Object.entries(slots).map(([lvl, n]) => `+${n} espaço(s) de ${lvl}º nível`).join(", ");

// Fora do componente: sorteio só acontece em clique.
const rollDie = (sides: number) => Math.floor(Math.random() * sides) + 1;

interface Summary {
  newLevel: number;
  hpGain: number;
  hpDie: number;
  hpMode: "average" | "roll";
  conRetroactive: number;
  newHpMax: number;
  profBonusBefore: number;
  profBonusAfter: number;
  asiApplied: Partial<Record<AbilityKey, number>>;
  features: (LevelFeature & { source?: string })[];
  slotsGained: Record<string, number>;
  newMaxSlots: Record<string, number>;
  cantripsBefore: number;
  cantripsAfter: number;
  spellsKnownBefore: number;
  spellsKnownAfter: number;
  spellsLearned: string[];
  featTaken?: string;
  pactBoonTaken?: string;
  invocationsLearned?: string[];
  newClassName?: string;
}

/** Escolhas já feitas na ficha, vindas do GET da rota de subida. */
interface LevelUpContext {
  pactBoon: PactBoonId | null;
  invocations: string[];
  feats: string[];
  classes: { id: string; subclass: string | null }[];
  proficientSkills: string[];
}

type ClassEntry = { id: string; className: string; level: number };

export function LevelUpButton({
  characterId,
  classes,
  raceKey,
  currentLevel,
  scores,
  knownSpellNames,
}: {
  characterId: string;
  classes: ClassEntry[];
  raceKey: string;
  currentLevel: number;
  scores: Record<AbilityKey, number>;
  knownSpellNames: string[];
}) {
  const router   = useRouter();
  const [open,    setOpen]    = useState(false);

  if (currentLevel >= 20 || classes.length === 0) return null;

  return (
    <>
      <Button variant="brand" icon={<TrendingUp />} onClick={() => setOpen(true)}>
        Evoluir para o nível {currentLevel + 1}
      </Button>

      {open && (
        <LevelUpModal
          characterId={characterId}
          classes={classes}
          raceKey={raceKey}
          currentLevel={currentLevel}
          scores={scores}
          knownSpellNames={knownSpellNames}
          onClose={(changed) => {
            setOpen(false);
            if (changed) router.refresh();
          }}
        />
      )}
    </>
  );
}

function LevelUpModal({
  characterId,
  classes,
  raceKey,
  currentLevel,
  scores,
  knownSpellNames,
  onClose,
}: {
  characterId: string;
  classes: ClassEntry[];
  raceKey: string;
  currentLevel: number;
  scores: Record<AbilityKey, number>;
  knownSpellNames: string[];
  onClose: (changed: boolean) => void;
}) {
  // Null = "adicionar nova classe"; string = id do DndClass a subir de nível
  const [targetClassEntryId, setTargetClassEntryId] = useState<string | null>(classes[0]?.id ?? null);
  const [newClassId,    setNewClassId]    = useState<string | null>(null);

  const [hpMode,   setHpMode]   = useState<"average" | "roll">("average");
  const [hpRoll,   setHpRoll]   = useState<number | null>(null);
  const [asiMode,  setAsiMode]  = useState<"two" | "oneone">("two");
  const [asiPick,  setAsiPick]  = useState<AbilityKey | null>(null);
  const [asiPick2, setAsiPick2] = useState<AbilityKey | null>(null);
  const [pickedCantrips, setPickedCantrips] = useState<Set<string>>(new Set());
  const [pickedSpells,   setPickedSpells]   = useState<Set<string>>(new Set());
  const [submitting, setSubmitting] = useState(false);
  const [error,      setError]      = useState<string | null>(null);
  const [summary,    setSummary]    = useState<Summary | null>(null);
  const [ctx,        setCtx]        = useState<LevelUpContext | null>(null);
  const [asiOrFeat,  setAsiOrFeat]  = useState<"asi" | "feat">("asi");
  const [featId,     setFeatId]     = useState<string | null>(null);
  const [pactBoon,   setPactBoon]   = useState<PactBoonId | null>(null);
  const [pickedInv,  setPickedInv]  = useState<Set<string>>(new Set());
  const [mcSkill,    setMcSkill]    = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/dnd/characters/${characterId}/levelup`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: LevelUpContext | null) => {
        if (alive) setCtx(data ?? { pactBoon: null, invocations: [], feats: [], classes: [], proficientSkills: [] });
      })
      .catch(() => {
        if (alive) setCtx({ pactBoon: null, invocations: [], feats: [], classes: [], proficientSkills: [] });
      });
    return () => { alive = false; };
  }, [characterId]);

  const [featAttr,   setFeatAttr]   = useState<AbilityKey | null>(null);
  const [subclassId, setSubclassId] = useState<string | null>(null);
  const book = useBook();
  const allSpells = useMemo(() => [...SPELLS, ...book.extraSpells], [book]);

  const isMulticlassMode = targetClassEntryId === null;

  // Classe/plano para o caminho de subida de nível
  const targetEntry = useMemo(
    () => classes.find((c) => c.id === targetClassEntryId) ?? null,
    [classes, targetClassEntryId]
  );
  const targetCls = useMemo(
    () => (targetEntry ? book.classes.find((c) => c.id === targetEntry.className) : null),
    [targetEntry, book]
  );
  // Subclasse: a gravada ou a escolhida agora, quando o livro traz mais de uma.
  const storedSubclass = ctx?.classes.find((c) => c.id === targetEntry?.id)?.subclass ?? null;
  const askSubclass = !!ctx && !!targetEntry && !!targetCls && needsSubclass(targetCls, targetEntry.level + 1, storedSubclass);
  const subclass = storedSubclass ?? targetCls?.subclasses.find((s) => s.id === subclassId)?.name ?? null;
  const caster = targetCls ? casterId(targetCls.id, subclass) : "";
  const plan = useMemo(() => {
    if (!targetEntry || !targetCls) return null;
    return buildLevelUpPlan(targetCls.id, raceKey, targetEntry.level, targetCls.hitDie, currentLevel, subclass, book);
  }, [targetEntry, targetCls, raceKey, currentLevel, subclass, book]);

  // Nova classe (multiclasse)
  const newCls = useMemo(
    () => (newClassId ? book.classes.find((c) => c.id === newClassId) : null),
    [newClassId, book]
  );
  const askNewSubclass = !!newCls && needsSubclass(newCls, 1, null);
  const prereqError = useMemo(
    () => (newClassId ? checkMulticlassPrereqs(newClassId, scores, classes.map((c) => c.className)) : null),
    [newClassId, scores, classes]
  );
  const mcSkillRule = newClassId ? MULTICLASS_SKILL[newClassId] : undefined;
  const mcSkillOptions = useMemo(() => {
    if (!newCls || !mcSkillRule) return [];
    const have = new Set(ctx?.proficientSkills ?? []);
    return (mcSkillRule === "any" ? ALL_SKILLS : newCls.skillChoices).filter((sk) => !have.has(sk));
  }, [newCls, mcSkillRule, ctx]);
  const newClsSpellCfg = newClassId ? SPELLCASTING[newClassId] : null;


  // Magias da nova classe (multiclasse "known")
  const known = useMemo(
    () => new Set(knownSpellNames.map((n) => n.toLowerCase())),
    [knownSpellNames]
  );
  const newCantripOptions = useMemo(() => {
    if (!newClassId || !newClsSpellCfg) return [];
    const ck = spellClassKey(newClassId);
    return allSpells.filter((s) => s.level === 0 && s.classes.includes(ck) && !known.has(s.name.toLowerCase()));
  }, [newClassId, newClsSpellCfg, known, allSpells]);
  const newSpellOptions = useMemo(() => {
    if (!newClassId || !newClsSpellCfg || newClsSpellCfg.type !== "known") return [];
    const ck = spellClassKey(newClassId);
    return allSpells.filter(
      (s) => s.level >= 1 && s.level <= 1 && s.classes.includes(ck) && !known.has(s.name.toLowerCase())
    ).sort((a, b) => a.name.localeCompare(b.name));
  }, [newClassId, newClsSpellCfg, known, allSpells]);

  // Magias da classe existente (subida normal)
  const choices = useMemo(
    () => (plan && targetCls ? spellChoicesOnLevelUp(caster, plan.newLevel) : { cantrips: 0, spells: 0 }),
    [plan, targetCls, caster]
  );
  const existingClassKey = spellClassKey(caster);
  const maxSpellLv = plan && targetCls ? maxSpellLevelAt(caster, plan.newLevel) : 0;
  const cantripOptions = useMemo(
    () => allSpells.filter((s) => s.level === 0 && s.classes.includes(existingClassKey) && !known.has(s.name.toLowerCase())),
    [existingClassKey, known, allSpells]
  );
  const spellOptions = useMemo(
    () =>
      allSpells.filter(
        (s) => s.level >= 1 && s.level <= maxSpellLv && s.classes.includes(existingClassKey) && !known.has(s.name.toLowerCase())
      ).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name)),
    [existingClassKey, known, maxSpellLv, allSpells]
  );

  function rollHitDie() {
    const die = isMulticlassMode ? (newCls?.hitDie ?? 8) : (targetCls?.hitDie ?? 8);
    setHpRoll(rollDie(die));
  }

  // ── Bruxo: pacto e invocações ──
  const isWarlockUp = !isMulticlassMode && targetCls?.id === "bruxo" && !!plan;
  const needPact = isWarlockUp && plan!.newLevel === PACT_BOON_LEVEL && !ctx?.pactBoon;
  const needInv = isWarlockUp ? Math.max(0, invocationsKnownAt(plan!.newLevel) - invocationsKnownAt(plan!.fromLevel)) : 0;
  const pickedSpellNames = allSpells.filter((sp) => pickedCantrips.has(sp.id) || pickedSpells.has(sp.id)).map((sp) => sp.name);
  const invCtx = {
    warlockLevel: plan?.newLevel ?? 0,
    pactBoon: ctx?.pactBoon ?? pactBoon,
    knowsEldritchBlast: knowsEldritchBlast([...knownSpellNames, ...pickedSpellNames]),
  };
  const invOptions = INVOCATIONS.filter((inv) => !(ctx?.invocations ?? []).includes(inv.id));

  const useFeat = !!plan?.asi && asiOrFeat === "feat";
  const feat = useFeat ? book.feats.find((x) => x.id === featId) : undefined;
  const featBonus = feat ? featIncrease(feat, scores, featAttr ? { [featAttr]: 1 } : undefined) : null;
  const asiIncreases: Partial<Record<AbilityKey, number>> = { ...featBonus?.increase };
  if (plan?.asi && !useFeat) {
    if (asiMode === "two" && asiPick) asiIncreases[asiPick] = 2;
    if (asiMode === "oneone" && asiPick && asiPick2 && asiPick !== asiPick2) {
      asiIncreases[asiPick] = 1;
      asiIncreases[asiPick2] = 1;
    }
  }

  // O catálogo pode ter menos opções do que a regra concede: exige só o que existe,
  // senão o botão nunca liberaria.
  const multiKnown = isMulticlassMode && newClsSpellCfg?.type === "known";
  const needCantrips = isMulticlassMode
    ? (multiKnown ? Math.min(newClsSpellCfg?.cantripsKnown ?? 0, newCantripOptions.length) : 0)
    : Math.min(choices.cantrips, cantripOptions.length);
  const needSpells = isMulticlassMode
    ? (multiKnown ? Math.min(newClsSpellCfg?.spellsKnown ?? 0, newSpellOptions.length) : 0)
    : Math.min(choices.spells, spellOptions.length);

  const pending =
    !ctx ? "carregar os dados da ficha"
    : isMulticlassMode && !newClassId ? "qual classe você vai começar"
    : isMulticlassMode && mcSkillRule && mcSkillOptions.length > 0 && !mcSkill ? "a perícia que a nova classe ensina"
    : !isMulticlassMode && useFeat && !featId ? "o talento"
    : !isMulticlassMode && plan?.asi && !useFeat && Object.keys(asiIncreases).length === 0 ? (asiMode === "two" ? "o atributo que recebe +2" : "os dois atributos que recebem +1")
    : featBonus?.error ? "o atributo que o talento aumenta"
    : (askSubclass || askNewSubclass) && !subclassId ? "a subclasse"
    : needPact && !pactBoon ? "a Dádiva do Pacto"
    : pickedInv.size < needInv ? "as invocações"
    : pickedCantrips.size < needCantrips ? "os truques"
    : pickedSpells.size < needSpells ? "as magias"
    : hpMode === "roll" && hpRoll === null ? "rolar o dado de vida"
    : null;
  const canConfirm = pending === null && !prereqError && !submitting;

  async function confirm() {
    if (!canConfirm) return;
    setSubmitting(true);
    setError(null);
    try {
      const bodyData: Record<string, unknown> = {
        hpMode,
        ...(hpMode === "roll" ? { hpRoll } : {}),
      };
      if (isMulticlassMode) {
        bodyData.newClassId = newClassId;
        bodyData.newSpells  = [...pickedCantrips, ...pickedSpells];
        if (mcSkill) bodyData.multiclassSkill = mcSkill;
        if (askNewSubclass) bodyData.subclass = subclassId;
      } else {
        bodyData.targetClassId = targetEntry?.id;
        if (plan?.asi && !useFeat) bodyData.asi = asiIncreases;
        if (useFeat && featId) { bodyData.feat = featId; bodyData.asi = asiIncreases; }
        if (askSubclass) bodyData.subclass = subclassId;
        if (needPact && pactBoon) bodyData.pactBoon = pactBoon;
        if (needInv > 0) bodyData.invocations = [...pickedInv];
        bodyData.newSpells = [...pickedCantrips, ...pickedSpells];
      }
      const res  = await fetch(`/api/dnd/characters/${characterId}/levelup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyData),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Não foi possível evoluir agora. Tente de novo.");
        return;
      }
      setSummary(data.summary);
    } catch {
      setError("Sem conexão com o servidor. Confira a internet e tente de novo.");
    } finally {
      setSubmitting(false);
    }
  }

  // ── Tela de resumo ─────────────────────────────────────────────────────────
  if (summary) {
    const gains: LevelGain[] = [
      { label: "PV máximo", value: summary.newHpMax, delta: `+${summary.hpGain + summary.conRetroactive}`, tone: "hp" },
      { label: "Bônus de proficiência", value: `+${summary.profBonusAfter}`, delta: summary.profBonusAfter !== summary.profBonusBefore ? `antes +${summary.profBonusBefore}` : undefined },
    ];
    const lines: [string, string][] = [];
    if (Object.keys(summary.asiApplied).length > 0) {
      lines.push(["Atributos que subiram", Object.entries(summary.asiApplied).map(([k, v]) => `${ABILITY_NAME[k as AbilityKey]} +${v}`).join(", ")]);
    }
    if (Object.keys(summary.slotsGained).length > 0) lines.push(["Novos espaços de magia", slotsText(summary.slotsGained)]);
    if (summary.spellsLearned.length > 0) lines.push(["Magias que você aprendeu", summary.spellsLearned.join(", ")]);
    if (summary.featTaken) lines.push(["Talento escolhido", summary.featTaken]);
    return (
      <LevelUpDone
        system="dnd"
        kicker={summary.newClassName ? "Você aprendeu um novo ofício" : "Você evoluiu"}
        value={String(summary.newLevel)}
        title={summary.newClassName ? `Primeiro nível de ${summary.newClassName}` : `Agora você é nível ${summary.newLevel}`}
        gains={gains}
        onClose={() => onClose(true)}
      >
        {(lines.length > 0 || summary.features.length > 0) && (
          <ul className="lv-feats">
            {lines.map(([k, v]) => <LvFeature key={k} name={k}>{v}</LvFeature>)}
            {summary.features.map((f) => <LvFeature key={f.name} name={f.name}>{f.description}</LvFeature>)}
          </ul>
        )}
      </LevelUpDone>
    );
  }

  const hitDie = isMulticlassMode ? (newCls?.hitDie ?? 8) : (targetCls?.hitDie ?? 8);
  // Mesma conta do servidor: CON que sobe agora já vale, inclusive nos níveis antigos.
  const conBefore = modifier(scores.con);
  const conAfter = modifier(scores.con + (asiIncreases.con ?? 0));
  const retro = plan && !isMulticlassMode ? (conAfter - conBefore) * plan.fromLevel : 0;
  // Talento de PV por nível: o já escolhido soma um nível; o novo conta todos.
  const featHp = featHpPerLevel(book.feats, ctx?.feats) + (feat?.hpPerLevel ?? 0) * (currentLevel + 1);
  const gainWith = (die: number) => Math.max(1, die + conAfter) + retro + featHp;
  const hpGain = hpMode === "roll" ? (hpRoll === null ? null : gainWith(hpRoll)) : gainWith(averageHpGain(hitDie));
  const profBefore = proficiencyBonus(currentLevel);
  const profAfter = proficiencyBonus(currentLevel + 1);

  const gains: LevelGain[] = [
    { label: "PV ganhos", value: hpGain === null ? "—" : `+${hpGain}`, tone: "hp" },
    { label: "Bônus de proficiência", value: `+${profAfter}`, delta: profAfter !== profBefore ? `antes +${profBefore}` : undefined },
  ];

  function toggle(set: Set<string>, id: string, max: number, apply: (s: Set<string>) => void) {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else if (next.size < max) next.add(id);
    apply(next);
  }

  function resetPicks() {
    setHpMode("average"); setHpRoll(null);
    setAsiPick(null); setAsiPick2(null);
    setPickedCantrips(new Set()); setPickedSpells(new Set());
    setAsiOrFeat("asi"); setFeatId(null); setFeatAttr(null); setSubclassId(null); setPactBoon(null); setPickedInv(new Set()); setMcSkill(null);
  }

  function pickAbility(k: AbilityKey) {
    if (asiMode === "two") setAsiPick(asiPick === k ? null : k);
    else if (asiPick === k) { setAsiPick(asiPick2); setAsiPick2(null); }
    else if (asiPick2 === k) setAsiPick2(null);
    else if (!asiPick) setAsiPick(k);
    else if (!asiPick2) setAsiPick2(k);
  }

  const spellPicker = (title: string, options: typeof SPELLS, picked: Set<string>, need: number, apply: (s: Set<string>) => void) =>
    need > 0 && (
      <LvSection title={title} count={[picked.size, need]} picked={options.filter((o) => picked.has(o.id)).map((o) => o.name).join(", ") || undefined}>
        <div className="lv-grid lv-grid--scroll">
          {options.map((o) => (
            <LvOption
              key={o.id}
              on={picked.has(o.id)}
              disabled={!picked.has(o.id) && picked.size >= need}
              onClick={() => toggle(picked, o.id, need, apply)}
              name={o.name}
              tag={o.level === 0 ? o.school : `${o.level}º · ${o.school}`}
            >
              {o.description}
            </LvOption>
          ))}
        </div>
      </LvSection>
    );

  const classLabel = isMulticlassMode ? (newCls?.name ?? "Nova classe") : targetCls?.name;
  const automatic = plan && !isMulticlassMode ? [...plan.classFeatures, ...plan.raceFeatures] : [];

  // ── Tela de configuração ───────────────────────────────────────────────────
  return (
    <LevelUpShell
      system="dnd"
      kicker={`Evoluir${classLabel ? ` · ${classLabel}` : ""}`}
      from={`Nível ${currentLevel}`}
      to={String(currentLevel + 1)}
      gains={gains}
      pending={pending}
      confirmLabel={isMulticlassMode ? "Começar nova classe" : `Evoluir para o nível ${currentLevel + 1}`}
      canConfirm={canConfirm}
      saving={submitting}
      error={error}
      onConfirm={confirm}
      onClose={() => onClose(false)}
    >
      <LvSection title="Qual classe evolui?" hint="O nível novo vai para a classe que você marcar.">
        <div className="lv-chips">
          {classes.map((c) => (
            <LvChip key={c.id} on={targetClassEntryId === c.id} onClick={() => { setTargetClassEntryId(c.id); setNewClassId(null); resetPicks(); }}>
              {book.classes.find((x) => x.id === c.className)?.name ?? c.className} <small>nível {c.level}</small>
            </LvChip>
          ))}
          <LvChip on={isMulticlassMode} onClick={() => { setTargetClassEntryId(null); setNewClassId(null); resetPicks(); }}>
            <Icon name="plus" size={16} />Começar outra classe
          </LvChip>
        </div>
      </LvSection>

      {(automatic.length > 0 || (!isMulticlassMode && plan && Object.keys(plan.slotsGained).length > 0)) && (
        <LvSection title="Já vem com o nível" hint="Ganhos automáticos, sem escolha.">
          <ul className="lv-feats">
            {plan && !isMulticlassMode && Object.keys(plan.slotsGained).length > 0 && <LvFeature name="Espaços de magia">{slotsText(plan.slotsGained)}</LvFeature>}
            {automatic.map((f) => <LvFeature key={f.name} name={f.name}>{f.description}</LvFeature>)}
          </ul>
        </LvSection>
      )}

      {isMulticlassMode && (
        <LvSection title="Escolha a nova classe" hint="Cada classe exige atributos mínimos para a multiclasse.">
          <div className="lv-grid">
            {book.classes.filter((cl) => !classes.some((c) => c.className === cl.id)).map((cl) => {
              const prereq = checkMulticlassPrereqs(cl.id, scores, classes.map((c) => c.className));
              return (
                <LvOption
                  key={cl.id}
                  on={newClassId === cl.id}
                  disabled={!!prereq}
                  onClick={() => { setNewClassId(newClassId === cl.id ? null : cl.id); resetPicks(); }}
                  name={cl.name}
                  tag={`d${cl.hitDie}`}
                  locked={prereq ?? undefined}
                >
                  {newClassId === cl.id ? `Ao entrar você recebe: ${MULTICLASS_PROFICIENCIES[cl.id] ?? "nenhuma proficiência extra"}` : undefined}
                </LvOption>
              );
            })}
          </div>
        </LvSection>
      )}

      {(askSubclass || askNewSubclass) && (
        <LvSection title="Subclasse" hint="O caminho que a classe segue daqui em diante." count={[subclassId ? 1 : 0, 1]}>
          <div className="lv-grid">
            {(askNewSubclass ? newCls! : targetCls!).subclasses.map((s) => (
              <LvOption
                key={s.id}
                on={subclassId === s.id}
                onClick={() => { setSubclassId(subclassId === s.id ? null : s.id); setPickedCantrips(new Set()); setPickedSpells(new Set()); }}
                name={s.name}
              >
                {s.description}
              </LvOption>
            ))}
          </div>
        </LvSection>
      )}

      {isMulticlassMode && newCls && mcSkillRule && mcSkillOptions.length > 0 && (
        <LvSection title={`Perícia treinada por ${newCls.name}`} count={[mcSkill ? 1 : 0, 1]} picked={mcSkill ?? undefined}>
          <div className="lv-chips">
            {mcSkillOptions.map((sk) => (
              <LvChip key={sk} on={mcSkill === sk} onClick={() => setMcSkill(mcSkill === sk ? null : sk)}>{sk}</LvChip>
            ))}
          </div>
        </LvSection>
      )}

      {isMulticlassMode && newCls && (
        <>
          {spellPicker(`Truques iniciais de ${newCls.name}`, newCantripOptions, pickedCantrips, needCantrips, setPickedCantrips)}
          {spellPicker(`Magias iniciais de ${newCls.name}`, newSpellOptions, pickedSpells, needSpells, setPickedSpells)}
        </>
      )}

      {!isMulticlassMode && plan?.asi && (
        <LvSection title="Atributo ou talento?" hint="Regra opcional da mesa: no lugar do aumento de atributo, você pode pegar um talento.">
          <div className="lv-chips">
            <LvChip on={asiOrFeat === "asi"} onClick={() => { setAsiOrFeat("asi"); setFeatId(null); }}>Aumentar atributo</LvChip>
            <LvChip on={asiOrFeat === "feat"} onClick={() => { setAsiOrFeat("feat"); setAsiPick(null); setAsiPick2(null); }}>Talento</LvChip>
          </div>
        </LvSection>
      )}

      {!isMulticlassMode && useFeat && (
        <LvSection title="Talento" count={[featId ? 1 : 0, 1]}>
          <div className={`lv-grid${book.feats.length > 8 ? " lv-grid--scroll" : ""}`}>
            {book.feats.map((ft) => {
              const err = checkFeatPrereq(ft, scores, ctx?.feats ?? []);
              const req = featPrereqLabel(ft);
              return (
                <LvOption
                  key={ft.id}
                  on={featId === ft.id}
                  disabled={!!err}
                  onClick={() => { setFeatId(featId === ft.id ? null : ft.id); setFeatAttr(null); }}
                  name={ft.name}
                  note={req ? `Requer ${req}` : undefined}
                  locked={err ?? undefined}
                >
                  {ft.benefits.join(" ")}
                </LvOption>
              );
            })}
          </div>
        </LvSection>
      )}

      {feat && (feat.abilityBonus?.length ?? 0) > 1 && (
        <LvSection title={`${feat.name}: +1 em qual atributo?`} count={[featAttr ? 1 : 0, 1]}>
          <div className="lv-attrs">
            {feat.abilityBonus!.map((k) => (
              <LvAttr
                key={k}
                on={featAttr === k}
                disabled={scores[k] >= ABILITY_MAX}
                onClick={() => setFeatAttr(featAttr === k ? null : k)}
                abbr={ABILITY_LABELS[k]}
                name={ABILITY_NAME[k]}
                value={scores[k]}
                next={scores[k] + 1}
              />
            ))}
          </div>
        </LvSection>
      )}

      {needPact && (
        <LvSection title="Dádiva do Pacto" count={[pactBoon ? 1 : 0, 1]}>
          <div className="lv-grid">
            {PACT_BOONS.map((b) => (
              <LvOption key={b.id} on={pactBoon === b.id} onClick={() => { setPactBoon(pactBoon === b.id ? null : b.id); setPickedInv(new Set()); }} name={b.name}>
                {b.description}
              </LvOption>
            ))}
          </div>
        </LvSection>
      )}

      {needInv > 0 && (
        <LvSection
          title="Invocações místicas"
          count={[pickedInv.size, needInv]}
          picked={INVOCATIONS.filter((i) => pickedInv.has(i.id)).map((i) => i.name).join(", ") || undefined}
        >
          <div className="lv-grid lv-grid--scroll">
            {invOptions.map((inv) => {
              const err = checkInvocationPrereq(inv, invCtx);
              const on = pickedInv.has(inv.id);
              const req = invocationPrereqLabel(inv);
              return (
                <LvOption
                  key={inv.id}
                  on={on}
                  disabled={(!!err && !on) || (!on && pickedInv.size >= needInv)}
                  onClick={() => toggle(pickedInv, inv.id, needInv, setPickedInv)}
                  name={inv.name}
                  tag={req || undefined}
                  locked={err ?? undefined}
                >
                  {inv.description}
                </LvOption>
              );
            })}
          </div>
        </LvSection>
      )}

      {!isMulticlassMode && plan?.asi && !useFeat && (
        <LvSection title="Aumento de atributo" hint={`Nenhum atributo passa de ${ABILITY_MAX}.`}>
          <div className="lv-chips">
            <LvChip on={asiMode === "two"} onClick={() => { setAsiMode("two"); setAsiPick(null); setAsiPick2(null); }}>+2 em um só</LvChip>
            <LvChip on={asiMode === "oneone"} onClick={() => { setAsiMode("oneone"); setAsiPick(null); setAsiPick2(null); }}>+1 em dois</LvChip>
          </div>
          <div className="lv-attrs">
            {ABILITIES.map((k) => {
              const inc = asiMode === "two" ? 2 : 1;
              const on = asiPick === k || asiPick2 === k;
              const capped = scores[k] + inc > ABILITY_MAX;
              return (
                <LvAttr
                  key={k}
                  on={on}
                  disabled={capped && !on}
                  onClick={() => pickAbility(k)}
                  abbr={ABILITY_LABELS[k]}
                  name={ABILITY_NAME[k]}
                  value={scores[k]}
                  next={scores[k] + inc}
                  tooltip={capped ? `${ABILITY_NAME[k]} passaria de ${ABILITY_MAX}` : undefined}
                />
              );
            })}
          </div>
        </LvSection>
      )}

      {!isMulticlassMode && (
        <>
          {spellPicker("Truques novos", cantripOptions, pickedCantrips, needCantrips, setPickedCantrips)}
          {spellPicker(targetCls?.id === "mago" ? "Magias para o grimório" : "Magias novas", spellOptions, pickedSpells, needSpells, setPickedSpells)}
        </>
      )}

      {(!isMulticlassMode || newCls) && (
        <LvSection title="Vida do nível" hint={`Dado de vida d${hitDie}${conAfter !== 0 ? `, ${conAfter > 0 ? "+" : "−"}${Math.abs(conAfter)} de Constituição` : ""}.`}>
          <div className="lv-grid">
            <LvOption on={hpMode === "average"} onClick={() => setHpMode("average")} name="Média fixa" tag={`+${gainWith(averageHpGain(hitDie))}`}>
              O valor médio do dado, sem surpresa.
            </LvOption>
            <LvOption
              on={hpMode === "roll"}
              onClick={() => { setHpMode("roll"); if (hpRoll === null) rollHitDie(); }}
              name={`Rolar d${hitDie}`}
              tag={hpRoll !== null ? `+${gainWith(hpRoll)}` : undefined}
            >
              {hpRoll !== null ? `Saiu ${hpRoll}. O resultado fica valendo.` : "Rola agora, uma vez só."}
            </LvOption>
          </div>
        </LvSection>
      )}

    </LevelUpShell>
  );
}
