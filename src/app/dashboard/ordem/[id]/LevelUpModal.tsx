"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, ATTR_MAX,
  SKILLS, TRAIN_LABEL,
  CLASS_BY_ID, computeVitals, computeDefense,
  type AttrKey, type TrainDegree, type ClassId, type OrdemAttrs, type Element,
} from "@/lib/ordem/data";
import { parseJsonField } from "@/lib/characterTransfer";
import {
  LevelUpDone, LevelUpShell, LvAttr, LvChip, LvFeature, LvOption, LvSection, type LevelGain,
} from "@/components/levelup/LevelUpShell";
import {
  CLASS_POWERS_BY_CLASS, TRAILS_BY_CLASS, PARANORMAL_POWERS,
} from "@/lib/ordem/abilities";
import {
  RITUALS, RITUAL_COST, ELEMENT_LABEL_PT, ELEMENT_COLOR_UI, maxRitualCircle,
  type RitualCircle,
} from "@/lib/ordem/rituals";
import {
  buildNexPlan, trailPowerAt, recomputeVitals, normalizeProgression,
  type OrdemProgression,
} from "@/lib/ordem/leveling";

const ELEMENTS: Element[] = ["conhecimento", "energia", "morte", "sangue", "medo"];

/* eslint-disable @typescript-eslint/no-explicit-any */
type AnyChar = any;

function parse<T>(raw: unknown, fallback: T): T {
  return parseJsonField<T>(raw, fallback);
}

interface Props {
  character: AnyChar;
  /** Valores da mesa agora: os do `character` são de quando a página abriu. */
  current: { pv: number; pe: number; san: number };
  onClose: () => void;
}

export function LevelUpModal({ character, current, onClose }: Props) {
  const router = useRouter();
  const sheet = character.ordemSheet;
  const classId = sheet.className as ClassId;
  const origin: string | undefined = sheet.origin ?? undefined;

  const baseAttrs: OrdemAttrs = {
    agi: sheet.agi, for: sheet.forca, int: sheet.int, pre: sheet.pre, vig: sheet.vig,
  };
  const progression = useMemo<OrdemProgression>(
    () => normalizeProgression(parse<unknown>(sheet.abilities, null), sheet.trail),
    [sheet.abilities, sheet.trail],
  );
  const knownRituals = useMemo<string[]>(() => parse<string[]>(sheet.rituals, []), [sheet.rituals]);
  const knownSkills = useMemo<Record<string, TrainDegree>>(
    () => parse<Record<string, TrainDegree>>(sheet.skills, {}), [sheet.skills],
  );

  const plan = useMemo(() => buildNexPlan(classId, sheet.nex, baseAttrs.int), [classId, sheet.nex, baseAttrs.int]);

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

  const eligibleTrainSkills = SKILLS.filter((s) => {
    const cur = knownSkills[s.id] ?? "destreinado";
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
      const res = await fetch(`/api/ordem/characters/${character.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nex: plan.toNex,
          agi: newAttrs.agi, forca: newAttrs.for, int: newAttrs.int, pre: newAttrs.pre, vig: newAttrs.vig,
          defense: computeDefense(newAttrs.agi),
          pvMax: newPvMax, pvCurrent: current.pv + Math.max(0, dPv),
          peMax: newPeMax, peCurrent: current.pe + Math.max(0, dPe),
          sanMax: newSanMax, sanCurrent: current.san + Math.max(0, dSan),
          trail: nextProg.trailId,
          abilities: nextProg,
          skills: nextSkills,
          rituals: nextRituals.length ? nextRituals : null,
        }),
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error ?? "Não deu para subir o NEX agora. Confira sua conexão e tente de novo.");
      }
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não deu para subir o NEX agora. Confira sua conexão e tente de novo.");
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

  if (done) {
    const names = (list: { id: string; name: string }[], picks: string[]) => list.filter((x) => picks.includes(x.id)).map((x) => x.name).join(", ");
    const powers = transcenderChosen ? PARANORMAL_POWERS.filter((p) => paraPicks.includes(p.id)) : availablePowers.filter((p) => powerPicks.includes(p.id));
    return (
      <LevelUpDone
        system="ordem"
        kicker="Exposição paranormal"
        value={`${plan.toNex}%`}
        title={`NEX ${plan.toNex}%`}
        gains={gains}
        onClose={() => { onClose(); router.refresh(); }}
      >
        <ul className="lv-feats">
          {plan.needsTrail && trailId && <LvFeature name="Trilha">{TRAILS_BY_CLASS[classId].find((t) => t.id === trailId)?.name}</LvFeature>}
          {grantedTrailPower && <LvFeature name={grantedTrailPower.name}>{grantedTrailPower.description}</LvFeature>}
          {attrPicks.map((k) => <LvFeature key={k} name={ATTR_LABEL[k]}>{baseAttrs[k]} → {newAttrs[k]}</LvFeature>)}
          {powers.map((p) => <LvFeature key={p.id} name={p.name}>{p.description}</LvFeature>)}
          {trainPicks.length > 0 && plan.trainingTarget && <LvFeature name={`Perícias em ${TRAIN_LABEL[plan.trainingTarget]}`}>{names(SKILLS, trainPicks)}</LvFeature>}
          {ritualPicks.length > 0 && <LvFeature name="Rituais aprendidos">{names(RITUALS, ritualPicks)}</LvFeature>}
        </ul>
      </LevelUpDone>
    );
  }

  return (
    <LevelUpShell
      system="ordem"
      kicker={`Subir NEX · ${cls.name}`}
      from={`NEX ${plan.fromNex}%`}
      to={`${plan.toNex}%`}
      gains={gains}
      pending={pending}
      confirmLabel={`Subir para ${plan.toNex}%`}
      canConfirm={canConfirm}
      saving={saving}
      error={error}
      onConfirm={confirm}
      onClose={onClose}
    >
      {plan.featureText && <p className="lv-note"><b>NEX {plan.toNex}%:</b> {plan.featureText}</p>}

      {plan.needsTrail && (
        <LvSection title="Escolha sua trilha" hint="Dá um poder agora e outros nos NEX 40%, 65% e 99%." count={[trailId ? 1 : 0, 1]}>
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

      {!plan.needsTrail && grantedTrailPower && (
        <LvSection title="Poder da sua trilha">
          <ul className="lv-feats"><LvFeature name={grantedTrailPower.name}>{grantedTrailPower.description}</LvFeature></ul>
        </LvSection>
      )}
      {!plan.needsTrail && plan.trailPowerNex && !trailId && (
        <p className="lv-note" data-warn>Este agente não tem trilha. Defina uma na aba Editar para receber os poderes dela.</p>
      )}

      {needAttr > 0 && (
        <LvSection title="Atributo que sobe" hint={`Nenhum atributo passa de ${ATTR_MAX}.`} count={[attrPicks.length, needAttr]}>
          <div className="lv-attrs" style={{ "--n": ATTR_KEYS.length } as React.CSSProperties}>
            {ATTR_KEYS.map((k) => {
              const on = attrPicks.includes(k);
              const atMax = baseAttrs[k] >= ATTR_MAX;
              return (
                <LvAttr
                  key={k}
                  on={on}
                  disabled={atMax || (!on && attrPicks.length >= needAttr)}
                  onClick={() => setAttrPicks(on ? attrPicks.filter((x) => x !== k) : [...attrPicks, k])}
                  abbr={ATTR_ABBR[k]}
                  name={ATTR_LABEL[k]}
                  value={baseAttrs[k]}
                  next={baseAttrs[k] + 1}
                  tooltip={atMax ? `${ATTR_LABEL[k]} já está no máximo` : undefined}
                />
              );
            })}
          </div>
        </LvSection>
      )}

      {plan.powerChoices > 0 && (
        <LvSection
          title={plan.powerChoices > 1 ? "Novos poderes" : "Novo poder"}
          hint={plan.toNex === 50 ? "NEX 50% inclui Versatilidade: um poder a mais." : undefined}
          count={[powerCount, needPower]}
          picked={(transcenderChosen ? PARANORMAL_POWERS.filter((p) => paraPicks.includes(p.id)) : availablePowers.filter((p) => powerPicks.includes(p.id))).map((p) => p.name).join(", ") || undefined}
        >
          <div className="lv-grid">
            <LvOption on={powerMode === "normal"} onClick={() => setPowerMode("normal")} name={`Poder de ${cls.name}`}>A Sanidade sobe normalmente.</LvOption>
            <LvOption on={powerMode === "transcender"} onClick={() => setPowerMode("transcender")} name="Transcender">Um poder paranormal no lugar da Sanidade deste NEX.</LvOption>
          </div>
          <div className="lv-grid lv-grid--scroll">
            {powerMode === "normal"
              ? availablePowers.map((p) => {
                const on = powerPicks.includes(p.id);
                return (
                  <LvOption
                    key={p.id}
                    on={on}
                    disabled={!on && powerPicks.length >= needPower}
                    onClick={() => setPowerPicks(toggle(powerPicks, p.id))}
                    name={p.name}
                    note={p.prerequisite ? `Pré-requisito: ${p.prerequisite}` : undefined}
                  >
                    {p.description}
                  </LvOption>
                );
              })
              : PARANORMAL_POWERS.map((p) => {
                const on = paraPicks.includes(p.id);
                const owned = progression.paranormalPowers.includes(p.id);
                return (
                  <LvOption
                    key={p.id}
                    on={on}
                    disabled={owned || (!on && paraPicks.length >= needPower)}
                    onClick={() => setParaPicks(toggle(paraPicks, p.id))}
                    name={p.name}
                    tag={owned ? "Você já tem" : p.element}
                    note={p.prerequisite ? `Pré-requisito: ${p.prerequisite}` : undefined}
                  >
                    {p.description}<br /><b>Afinidade:</b> {p.affinity}
                  </LvOption>
                );
              })}
          </div>
        </LvSection>
      )}

      {plan.trainingCount > 0 && plan.trainingTarget && (
        <LvSection title={`Perícias que viram ${TRAIN_LABEL[plan.trainingTarget]}`} count={needTrain > 0 ? [trainPicks.length, needTrain] : undefined}>
          {eligibleTrainSkills.length === 0 ? <p className="lv-note">Nenhuma perícia pode subir de grau agora.</p> : (
            <div className="lv-chips">
              {eligibleTrainSkills.map((s) => (
                <LvChip
                  key={s.id}
                  on={trainPicks.includes(s.id)}
                  disabled={!trainPicks.includes(s.id) && trainPicks.length >= needTrain}
                  onClick={() => setTrainPicks(toggle(trainPicks, s.id))}
                >
                  {s.name}
                </LvChip>
              ))}
            </div>
          )}
        </LvSection>
      )}

      {classId === "ocultista" && (
        <LvSection
          title={plan.ritualCircleUnlocked ? `Rituais · ${plan.ritualCircleUnlocked}º círculo liberado` : "Rituais"}
          hint={`Opcional. Até o ${newMaxCircle}º círculo.`}
          picked={RITUALS.filter((r) => ritualPicks.includes(r.id)).map((r) => r.name).join(", ") || undefined}
        >
          {learnableRituals.length === 0 ? <p className="lv-note">Você já conhece todos os rituais disponíveis.</p> : (
            <>
              <div className="lv-chips">
                <LvChip on={element === "all"} onClick={() => setElement("all")}>Todos</LvChip>
                {ELEMENTS.map((e) => <LvChip key={e} on={element === e} onClick={() => setElement(e)}>{ELEMENT_LABEL_PT[e]}</LvChip>)}
              </div>
              <div className="lv-grid lv-grid--scroll">
                {learnableRituals.filter((r) => element === "all" || r.element === element).map((r) => (
                  <LvOption
                    key={r.id}
                    on={ritualPicks.includes(r.id)}
                    onClick={() => setRitualPicks(toggle(ritualPicks, r.id))}
                    name={r.name}
                    tag={`${r.circle}º · ${RITUAL_COST[r.circle as RitualCircle]} PE`}
                  >
                    <span style={{ color: ELEMENT_COLOR_UI[r.element] }}>{ELEMENT_LABEL_PT[r.element]}</span> · {r.execution}
                  </LvOption>
                ))}
              </div>
            </>
          )}
        </LvSection>
      )}
    </LevelUpShell>
  );
}
