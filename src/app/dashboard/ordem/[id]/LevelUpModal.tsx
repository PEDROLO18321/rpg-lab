"use client";

import { useCallback, useMemo, useState, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import { Note } from "@/components/kit";
import { LevelUpDone, LevelUpShell, LvAttr, LvChip, LvFeature, LvOption, LvSection, type LevelGain } from "@/components/levelup/LevelUpShell";
import {
  ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, ATTR_MAX,
  SKILLS, TRAIN_LABEL,
  CLASS_BY_ID, computeVitals, computeDefense,
  type AttrKey, type ClassId, type OrdemAttrs, type Element,
} from "@/lib/ordem/data";
import {
  CLASS_POWERS_BY_CLASS, TRAILS_BY_CLASS, PARANORMAL_POWERS,
} from "@/lib/ordem/abilities";
import {
  RITUALS, RITUAL_COST, ELEMENT_LABEL_PT, maxRitualCircle,
} from "@/lib/ordem/rituals";
import {
  buildNexPlan, trailPowerAt, recomputeVitals,
  type OrdemProgression,
} from "@/lib/ordem/leveling";
import { attrsOf, type SheetState } from "../_ficha/state";

const ELEMENTS: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];

interface Props {
  characterId: string;
  s: SheetState;
  onClose: () => void;
}

export function LevelUpModal({ characterId, s, onClose }: Props) {
  const router = useRouter();
  const classId = s.className as ClassId;
  const origin = s.origin ?? undefined;
  const baseAttrs = attrsOf(s);
  const progression = s.abilities;
  const knownRituals = s.rituals;
  const knownSkills = s.skills;

  const plan = useMemo(() => buildNexPlan(classId, s.nex, baseAttrs.int), [classId, s.nex, baseAttrs.int]);

  // ── Estado de escolhas ───────────────────────────────────────────────────────
  const [trailId, setTrailId]       = useState<string | null>(progression.trailId);
  const [attrPicks, setAttrPicks]   = useState<AttrKey[]>([]);          // atributos +1
  const [powerMode, setPowerMode]   = useState<"normal" | "transcender">("normal"); // avanço de poder
  const [powerPicks, setPowerPicks] = useState<string[]>([]);          // ids de poder de classe
  const [paraPicks, setParaPicks]   = useState<string[]>([]);          // poderes paranormais (Transcender)
  const [trainPicks, setTrainPicks] = useState<string[]>([]);          // perícias melhoradas
  const [ritualPicks, setRitualPicks] = useState<string[]>([]);        // rituais aprendidos
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState<string | null>(null);
  const [element, setElement]       = useState<Element | "all">("all"); // filtro dos rituais
  const [done, setDone]             = useState(false);

  const finish = useCallback(() => { onClose(); router.refresh(); }, [onClose, router]);

  // Em NEX 99% a ficha nem mostra o botão.
  if (!plan) return null;

  // ── Atributos finais (com aumentos aplicados) ────────────────────────────────
  const newAttrs: OrdemAttrs = { ...baseAttrs };
  for (const k of attrPicks) newAttrs[k] = Math.min(ATTR_MAX, newAttrs[k] + 1);

  // Transcender é o poder de classe "{c|e|o}_transcender" — troca o ganho de
  // Sanidade do NEX por um poder paranormal à escolha.
  const transcendId = `${classId[0]}_transcender`;
  const transcenderChosen = plan.powerChoices > 0 && powerMode === "transcender";

  const vitBefore = computeVitals(classId, plan.fromNex, baseAttrs.vig, baseAttrs.pre, origin);
  const vitAfter  = recomputeVitals(classId, plan.toNex, newAttrs, origin, transcenderChosen);
  const dPv  = vitAfter.pvMax  - vitBefore.pvMax;
  const dPe  = vitAfter.peMax  - vitBefore.peMax;
  const dSan = vitAfter.sanMax - vitBefore.sanMax;

  // Poder de trilha concedido neste passo (após a trilha estar definida).
  const grantedTrailPower = trailPowerAt(trailId, plan.trailPowerNex ?? -1);

  // ── Validação ────────────────────────────────────────────────────────────────
  const ownedPowers = new Set(progression.classPowers);
  const availablePowers = CLASS_POWERS_BY_CLASS[classId].filter((p) => {
    if (p.id === transcendId) return false; // Transcender tem modo próprio
    if (ownedPowers.has(p.id)) return p.description.includes("várias vezes"); // repetíveis
    return true;
  });

  const eligibleTrainSkills = SKILLS.filter((sk) => {
    const cur = knownSkills[sk.id] ?? "destreinado";
    if (plan.trainingTarget === "veterano") return cur === "treinado";
    if (plan.trainingTarget === "expert")   return cur === "veterano";
    return false;
  });

  const newMaxCircle = maxRitualCircle(plan.toNex) ?? 1;
  const learnableRituals = RITUALS.filter(
    (r) => r.circle <= newMaxCircle && !knownRituals.includes(r.id),
  );

  // Exige só o que existe para escolher, senão o botão nunca liberaria.
  const needAttr  = Math.min(plan.attrIncreases, ATTR_KEYS.filter((k) => baseAttrs[k] < ATTR_MAX).length);
  const needPower = Math.min(plan.powerChoices, powerMode === "transcender"
    ? PARANORMAL_POWERS.filter((p) => !progression.paranormalPowers.includes(p.id)).length
    : availablePowers.length);
  const needTrain = Math.min(plan.trainingCount, eligibleTrainSkills.length);
  const powerCount = powerMode === "transcender" ? paraPicks.length : powerPicks.length;

  const pending =
    plan.needsTrail && !trailId ? "escolher a trilha"
    : attrPicks.length < needAttr ? "escolher o atributo que sobe"
    : powerCount < needPower ? (powerMode === "transcender" ? "escolher o poder paranormal" : "escolher o poder")
    : trainPicks.length < needTrain ? "escolher as perícias"
    : null;
  const canConfirm = pending === null && !saving;

  // ── Aplicar ──────────────────────────────────────────────────────────────────
  async function confirm() {
    if (!plan) return;
    setSaving(true);
    setError(null);

    // Poder de classe vs Transcender
    const gainedClassPowers = plan.powerChoices === 0
      ? []
      : powerMode === "transcender" ? [transcendId] : powerPicks;
    const gainedParanormal = plan.powerChoices > 0 && powerMode === "transcender" ? paraPicks : [];

    // Progressão atualizada
    const nextProg: OrdemProgression = {
      trailId: trailId ?? progression.trailId,
      classPowers: [...progression.classPowers, ...gainedClassPowers],
      paranormalPowers: [...progression.paranormalPowers, ...gainedParanormal],
      features: [...progression.features],
    };
    if (plan.featureText) nextProg.features.push({ nex: plan.toNex, text: plan.featureText });
    if (grantedTrailPower) {
      nextProg.features.push({ nex: plan.toNex, text: `Trilha · ${grantedTrailPower.name}: ${grantedTrailPower.description}` });
    }

    // Perícias atualizadas
    const nextSkills = { ...knownSkills };
    for (const id of trainPicks) nextSkills[id] = plan.trainingTarget ?? nextSkills[id];

    // Rituais atualizados
    const nextRituals = [...knownRituals, ...ritualPicks];

    const newPvMax = vitAfter.pvMax, newPeMax = vitAfter.peMax, newSanMax = vitAfter.sanMax;

    try {
      const res = await fetch(`/api/ordem/characters/${characterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nex: plan.toNex,
          agi: newAttrs.agi, forca: newAttrs.for, int: newAttrs.int, pre: newAttrs.pre, vig: newAttrs.vig,
          defense: computeDefense(newAttrs.agi),
          pvMax: newPvMax, pvCurrent: s.pvCurrent + Math.max(0, dPv),
          peMax: newPeMax, peCurrent: s.peCurrent + Math.max(0, dPe),
          sanMax: newSanMax, sanCurrent: s.sanCurrent + Math.max(0, dSan),
          trail: nextProg.trailId,
          abilities: nextProg,
          skills: nextSkills,
          rituals: nextRituals.length ? nextRituals : null,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "A evolução não foi salva. Veja sua conexão e tente de novo.");
      }
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "A evolução não foi salva. Veja sua conexão e tente de novo.");
      setSaving(false);
    }
  }

  const cls = CLASS_BY_ID[classId];
  const delta = (n: number) => (n === 0 ? undefined : `${n > 0 ? "+" : "−"}${Math.abs(n)}`);
  const gains: LevelGain[] = [
    { label: "Pontos de Vida", value: vitAfter.pvMax, delta: delta(dPv), tone: "hp" },
    { label: "Pontos de Esforço", value: vitAfter.peMax, delta: delta(dPe), tone: "energy" },
    { label: "Sanidade", value: vitAfter.sanMax, delta: delta(dSan), tone: "mind" },
  ];

  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const names = (list: { id: string; name: string }[], picks: string[]) => list.filter((x) => picks.includes(x.id)).map((x) => x.name).join(", ");
  const powerList = transcenderChosen ? PARANORMAL_POWERS.filter((p) => paraPicks.includes(p.id)) : availablePowers.filter((p) => powerPicks.includes(p.id));

  if (done) {
    return (
      <LevelUpDone system="ordem" kicker={cls.name} value={`${plan.toNex}%`} title={`NEX ${plan.toNex}% alcançado`} gains={gains} onClose={finish}>
        <ul className="lv-feats">
          {plan.needsTrail && trailId && <LvFeature name="Trilha">{TRAILS_BY_CLASS[classId].find((t) => t.id === trailId)?.name}</LvFeature>}
          {grantedTrailPower && <LvFeature name={grantedTrailPower.name}>{grantedTrailPower.description}</LvFeature>}
          {attrPicks.map((k) => <LvFeature key={k} name={ATTR_LABEL[k]}>{baseAttrs[k]} → {newAttrs[k]}</LvFeature>)}
          {powerList.map((p) => <LvFeature key={p.id} name={p.name}>{p.description}</LvFeature>)}
          {trainPicks.length > 0 && plan.trainingTarget && <LvFeature name={`Perícias em ${TRAIN_LABEL[plan.trainingTarget]}`}>{names(SKILLS, trainPicks)}</LvFeature>}
          {ritualPicks.length > 0 && <LvFeature name="Rituais aprendidos">{names(RITUALS, ritualPicks)}</LvFeature>}
        </ul>
      </LevelUpDone>
    );
  }

  return (
    <LevelUpShell
      system="ordem"
      kicker={`${cls.name} · subir NEX`}
      from={`${plan.fromNex}%`}
      to={`${plan.toNex}%`}
      gains={gains}
      pending={pending}
      confirmLabel={`Evoluir para NEX ${plan.toNex}%`}
      canConfirm={canConfirm}
      saving={saving}
      error={error}
      onConfirm={confirm}
      onClose={onClose}
    >
      {(plan.featureText || (!plan.needsTrail && grantedTrailPower)) && (
        <LvSection title="Você ganha" hint="Entra na ficha sem escolha.">
          <ul className="lv-feats">
            {plan.featureText && <LvFeature name={`NEX ${plan.toNex}%`}>{plan.featureText}</LvFeature>}
            {!plan.needsTrail && grantedTrailPower && <LvFeature name={`Trilha: ${grantedTrailPower.name}`}>{grantedTrailPower.description}</LvFeature>}
          </ul>
        </LvSection>
      )}
      {!plan.needsTrail && plan.trailPowerNex && !trailId && (
        <Note tone="bad">Este agente não tem trilha, então o poder dela neste NEX não entra.</Note>
      )}

      {plan.needsTrail && (
        <LvSection title="Escolha a trilha" hint="Rende um poder agora e outros nos NEX 40%, 65% e 99%." count={[trailId ? 1 : 0, 1]}>
          <div className="lv-grid">
            {TRAILS_BY_CLASS[classId].map((t) => {
              const first = t.powers.find((p) => p.nex === 10);
              return (
                <LvOption key={t.id} on={trailId === t.id} onClick={() => setTrailId(trailId === t.id ? null : t.id)} name={t.name}>
                  {t.description}{first && <><br /><b>{first.name}:</b> {first.description}</>}
                </LvOption>
              );
            })}
          </div>
        </LvSection>
      )}

      {needAttr > 0 && (
        <LvSection title="Atributo que sobe" hint={`Nenhum atributo passa de ${ATTR_MAX}.`} count={[attrPicks.length, needAttr]}>
          <div className="lv-attrs" style={{ "--n": ATTR_KEYS.length } as CSSProperties}>
            {ATTR_KEYS.map((k) => {
              const on = attrPicks.includes(k);
              const atMax = baseAttrs[k] >= ATTR_MAX;
              return (
                <LvAttr
                  key={k} on={on} abbr={ATTR_ABBR[k]} name={ATTR_LABEL[k]} value={baseAttrs[k]} next={baseAttrs[k] + 1}
                  disabled={atMax || (!on && attrPicks.length >= needAttr)} tooltip={atMax ? `${ATTR_LABEL[k]} já está no máximo` : undefined}
                  onClick={() => setAttrPicks(on ? attrPicks.filter((x) => x !== k) : [...attrPicks, k])}
                />
              );
            })}
          </div>
        </LvSection>
      )}

      {plan.powerChoices > 0 && (
        <LvSection
          title={plan.powerChoices > 1 ? "Novos poderes" : "Novo poder"}
          hint={`${plan.toNex === 50 ? "O NEX 50% inclui Versatilidade: um poder a mais. " : ""}Transcender troca a Sanidade deste NEX por um poder paranormal.`}
          count={[powerCount, needPower]}
          picked={powerList.map((p) => p.name).join(", ") || undefined}
        >
          <div className="lv-chips">
            <LvChip on={powerMode === "normal"} onClick={() => setPowerMode("normal")}>Poder de {cls.name}</LvChip>
            <LvChip on={powerMode === "transcender"} onClick={() => setPowerMode("transcender")}>Transcender</LvChip>
          </div>
          <div className="lv-grid lv-grid--scroll">
            {powerMode === "normal"
              ? availablePowers.map((p) => {
                const on = powerPicks.includes(p.id);
                return (
                  <LvOption key={p.id} on={on} disabled={!on && powerPicks.length >= needPower} onClick={() => setPowerPicks(toggle(powerPicks, p.id))} name={p.name} note={p.prerequisite && `Pré-requisito: ${p.prerequisite}`}>
                    {p.description}
                  </LvOption>
                );
              })
              : PARANORMAL_POWERS.map((p) => {
                const on = paraPicks.includes(p.id);
                const owned = progression.paranormalPowers.includes(p.id);
                return (
                  <LvOption
                    key={p.id} on={on} disabled={owned || (!on && paraPicks.length >= needPower)} onClick={() => setParaPicks(toggle(paraPicks, p.id))}
                    name={p.name} tag={ELEMENT_LABEL_PT[p.element]} note={p.prerequisite && `Pré-requisito: ${p.prerequisite}`} locked={owned ? "Você já tem" : undefined}
                  >
                    {p.description}<br /><b>Afinidade:</b> {p.affinity}
                  </LvOption>
                );
              })}
          </div>
        </LvSection>
      )}

      {plan.trainingCount > 0 && plan.trainingTarget && (
        <LvSection title={`Perícias que viram ${TRAIN_LABEL[plan.trainingTarget]}`} count={needTrain > 0 ? [trainPicks.length, needTrain] : undefined} hint={eligibleTrainSkills.length === 0 ? "Nenhuma perícia pode subir de grau agora." : undefined}>
          <div className="lv-chips">
            {eligibleTrainSkills.map((sk) => (
              <LvChip key={sk.id} on={trainPicks.includes(sk.id)} disabled={!trainPicks.includes(sk.id) && trainPicks.length >= needTrain} onClick={() => setTrainPicks(toggle(trainPicks, sk.id))}>{sk.name}</LvChip>
            ))}
          </div>
        </LvSection>
      )}

      {classId === "ocultista" && learnableRituals.length > 0 && (
        <LvSection
          title={plan.ritualCircleUnlocked ? `Rituais: ${plan.ritualCircleUnlocked}º círculo liberado` : "Rituais"}
          hint={`Opcional. Até o ${newMaxCircle}º círculo.`}
          picked={names(RITUALS, ritualPicks) || undefined}
        >
          <div className="lv-chips" role="group" aria-label="Filtrar por elemento">
            <LvChip on={element === "all"} onClick={() => setElement("all")}>Todos</LvChip>
            {ELEMENTS.map((e) => <LvChip key={e} on={element === e} onClick={() => setElement(e)}>{ELEMENT_LABEL_PT[e]}</LvChip>)}
          </div>
          <div className="lv-grid lv-grid--scroll">
            {learnableRituals.filter((r) => element === "all" || r.element === element).map((r) => (
              <LvOption
                key={r.id} on={ritualPicks.includes(r.id)} onClick={() => setRitualPicks(toggle(ritualPicks, r.id))}
                name={r.name} tag={`${r.circle}º círculo`} note={`${ELEMENT_LABEL_PT[r.element]} · ${RITUAL_COST[r.circle]} PE · ${r.execution}`}
              >
                {r.description}
              </LvOption>
            ))}
          </div>
        </LvSection>
      )}
    </LevelUpShell>
  );
}
