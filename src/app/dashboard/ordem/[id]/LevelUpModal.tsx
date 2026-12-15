"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Chip, Dialog, Note, Pick } from "@/components/kit";
import {
  ATTR_KEYS, ATTR_ABBR, ATTR_LABEL, ATTR_MAX,
  SKILLS, TRAIN_LABEL,
  CLASS_BY_ID, computeVitals, computeDefense,
  type AttrKey, type TrainDegree, type ClassId, type OrdemAttrs, type Element,
} from "@/lib/ordem/data";
import { parseJsonField } from "@/lib/characterTransfer";
import {
  CLASS_POWERS_BY_CLASS, TRAILS_BY_CLASS, PARANORMAL_POWERS,
} from "@/lib/ordem/abilities";
import {
  RITUALS, RITUAL_COST, ELEMENT_LABEL_PT, maxRitualCircle,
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

  // Fechar no meio da gravação deixaria a ficha mostrando os valores antigos.
  // Estável de propósito: o Dialog refaz o foco quando onClose muda.
  const close = useCallback(() => { if (!saving) onClose(); }, [saving, onClose]);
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
  const gains = [
    { label: "Pontos de Vida", value: vitAfter.pvMax, delta: delta(dPv) },
    { label: "Pontos de Esforço", value: vitAfter.peMax, delta: delta(dPe) },
    { label: "Sanidade", value: vitAfter.sanMax, delta: delta(dSan) },
  ];

  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const section = (title: string, children: ReactNode, opts: { hint?: string; count?: [number, number]; picked?: string } = {}) => (
    <section className="ox-lv-sec">
      <div className="k-row k-row--between">
        <h3 className="k-h3">{title}</h3>
        {opts.count && <Badge tone={opts.count[0] >= opts.count[1] ? "good" : "accent"}>{opts.count[0]} de {opts.count[1]}</Badge>}
      </div>
      {opts.hint && <p className="k-small">{opts.hint}</p>}
      {children}
      {opts.picked && <p className="k-small">Escolhido: {opts.picked}</p>}
    </section>
  );

  const gainGrid = (
    <dl className="ox-lv-gains">
      {gains.map((g) => (
        <div key={g.label} className="ox-lv-gain">
          <dt>{g.label}</dt>
          <dd><span className="k-num">{g.value}</span>{g.delta && <small>{g.delta}</small>}</dd>
        </div>
      ))}
    </dl>
  );

  if (done) {
    const names = (list: { id: string; name: string }[], picks: string[]) => list.filter((x) => picks.includes(x.id)).map((x) => x.name).join(", ");
    const powers = transcenderChosen ? PARANORMAL_POWERS.filter((p) => paraPicks.includes(p.id)) : availablePowers.filter((p) => powerPicks.includes(p.id));
    return (
      <Dialog open onClose={finish} title={`NEX ${plan.toNex}% alcançado`} footer={<Button variant="primary" onClick={finish}>Voltar à ficha</Button>}>
        <div className="k-stack">
          <p className="k-text">O agente foi mais fundo no Outro Lado. Veja o que mudou:</p>
          {gainGrid}
          <ul className="ox-lv-feats">
            {plan.needsTrail && trailId && <li><b>Trilha:</b> {TRAILS_BY_CLASS[classId].find((t) => t.id === trailId)?.name}</li>}
            {grantedTrailPower && <li><b>{grantedTrailPower.name}:</b> {grantedTrailPower.description}</li>}
            {attrPicks.map((k) => <li key={k}><b>{ATTR_LABEL[k]}:</b> {baseAttrs[k]} → {newAttrs[k]}</li>)}
            {powers.map((p) => <li key={p.id}><b>{p.name}:</b> {p.description}</li>)}
            {trainPicks.length > 0 && plan.trainingTarget && <li><b>Perícias em {TRAIN_LABEL[plan.trainingTarget]}:</b> {names(SKILLS, trainPicks)}</li>}
            {ritualPicks.length > 0 && <li><b>Rituais aprendidos:</b> {names(RITUALS, ritualPicks)}</li>}
          </ul>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog
      open
      size="lg"
      onClose={close}
      title={`Evoluir ${cls.name}: NEX ${plan.fromNex}% para ${plan.toNex}%`}
      footer={
        <>
          <span className="k-small ox-lv-pending" aria-live="polite">{pending ? `Falta ${pending}.` : "Tudo escolhido."}</span>
          <Button variant="ghost" onClick={close} disabled={saving}>Agora não</Button>
          <Button variant="brand" onClick={confirm} disabled={!canConfirm}>{saving ? "Aplicando…" : `Evoluir para o NEX ${plan.toNex}%`}</Button>
        </>
      }
    >
      <div className="k-stack">
        {error && <Note tone="bad">{error}</Note>}
        {gainGrid}
        {plan.featureText && <Note><b>NEX {plan.toNex}%:</b> {plan.featureText}</Note>}

        {plan.needsTrail && section("Escolha a trilha", (
          <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
            {TRAILS_BY_CLASS[classId].map((t) => {
              const first = t.powers.find((p) => p.nex === 10);
              return (
                <Pick key={t.id} selected={trailId === t.id} onClick={() => setTrailId(trailId === t.id ? null : t.id)}>
                  <span className="k-h3">{t.name}</span>
                  <span className="k-small">{t.description}</span>
                  {first && <span className="k-small"><b>{first.name}:</b> {first.description}</span>}
                </Pick>
              );
            })}
          </div>
        ), { hint: "Rende um poder agora e outros nos NEX 40%, 65% e 99%.", count: [trailId ? 1 : 0, 1] })}

        {!plan.needsTrail && grantedTrailPower && section("Poder da trilha", (
          <p className="k-text"><b>{grantedTrailPower.name}:</b> {grantedTrailPower.description}</p>
        ))}
        {!plan.needsTrail && plan.trailPowerNex && !trailId && (
          <Note tone="bad">Este agente não tem trilha. Defina uma no modo Editar para receber os poderes dela.</Note>
        )}

        {needAttr > 0 && section("Atributo que sobe", (
          <div className="ox-lv-attrs">
            {ATTR_KEYS.map((k) => {
              const on = attrPicks.includes(k);
              const atMax = baseAttrs[k] >= ATTR_MAX;
              return (
                <Pick key={k} selected={on} disabled={atMax || (!on && attrPicks.length >= needAttr)} title={atMax ? `${ATTR_LABEL[k]} já está no máximo` : undefined}
                  onClick={() => setAttrPicks(on ? attrPicks.filter((x) => x !== k) : [...attrPicks, k])}>
                  <span className="k-eyebrow">{ATTR_ABBR[k]}</span>
                  <span className="k-num">{baseAttrs[k]} → {baseAttrs[k] + 1}</span>
                  <span className="k-small">{ATTR_LABEL[k]}</span>
                </Pick>
              );
            })}
          </div>
        ), { hint: `Nenhum atributo passa de ${ATTR_MAX}.`, count: [attrPicks.length, needAttr] })}

        {plan.powerChoices > 0 && section(plan.powerChoices > 1 ? "Novos poderes" : "Novo poder", (
          <div className="k-stack">
            <div className="k-grid" style={{ "--k-min": "240px" } as React.CSSProperties}>
              <Pick selected={powerMode === "normal"} onClick={() => setPowerMode("normal")}>
                <span className="k-h3">Poder de {cls.name}</span><span className="k-small">A Sanidade sobe normalmente.</span>
              </Pick>
              <Pick selected={powerMode === "transcender"} onClick={() => setPowerMode("transcender")}>
                <span className="k-h3">Transcender</span><span className="k-small">Um poder paranormal no lugar da Sanidade deste NEX.</span>
              </Pick>
            </div>
            <div className="k-grid ox-scroll" style={{ "--k-min": "240px" } as React.CSSProperties}>
              {powerMode === "normal"
                ? availablePowers.map((p) => {
                  const on = powerPicks.includes(p.id);
                  return (
                    <Pick key={p.id} selected={on} disabled={!on && powerPicks.length >= needPower} onClick={() => setPowerPicks(toggle(powerPicks, p.id))}>
                      <span className="k-h3">{p.name}</span>
                      {p.prerequisite && <span className="k-small">Pré-requisito: {p.prerequisite}</span>}
                      <span className="k-small">{p.description}</span>
                    </Pick>
                  );
                })
                : PARANORMAL_POWERS.map((p) => {
                  const on = paraPicks.includes(p.id);
                  const owned = progression.paranormalPowers.includes(p.id);
                  return (
                    <Pick key={p.id} selected={on} disabled={owned || (!on && paraPicks.length >= needPower)} onClick={() => setParaPicks(toggle(paraPicks, p.id))}>
                      <span className="k-h3">{p.name}</span>
                      <span className="k-eyebrow">{owned ? "Você já tem" : p.element}</span>
                      {p.prerequisite && <span className="k-small">Pré-requisito: {p.prerequisite}</span>}
                      <span className="k-small">{p.description}</span>
                      <span className="k-small"><b>Afinidade:</b> {p.affinity}</span>
                    </Pick>
                  );
                })}
            </div>
          </div>
        ), {
          hint: plan.toNex === 50 ? "O NEX 50% inclui Versatilidade: um poder a mais." : undefined,
          count: [powerCount, needPower],
          picked: (transcenderChosen ? PARANORMAL_POWERS.filter((p) => paraPicks.includes(p.id)) : availablePowers.filter((p) => powerPicks.includes(p.id))).map((p) => p.name).join(", ") || undefined,
        })}

        {plan.trainingCount > 0 && plan.trainingTarget && section(`Perícias que viram ${TRAIN_LABEL[plan.trainingTarget]}`, (
          eligibleTrainSkills.length === 0 ? <p className="k-small">Nenhuma perícia pode subir de grau agora.</p> : (
            <div className="ox-lv-chips">
              {eligibleTrainSkills.map((s) => (
                <Chip key={s.id} on={trainPicks.includes(s.id)} disabled={!trainPicks.includes(s.id) && trainPicks.length >= needTrain} onClick={() => setTrainPicks(toggle(trainPicks, s.id))}>{s.name}</Chip>
              ))}
            </div>
          )
        ), { count: needTrain > 0 ? [trainPicks.length, needTrain] : undefined })}

        {classId === "ocultista" && section(plan.ritualCircleUnlocked ? `Rituais · ${plan.ritualCircleUnlocked}º círculo liberado` : "Rituais", (
          learnableRituals.length === 0 ? <p className="k-small">O agente já conhece todos os rituais disponíveis.</p> : (
            <div className="k-stack">
              <div className="ox-lv-chips" role="group" aria-label="Filtrar por elemento">
                <Chip on={element === "all"} onClick={() => setElement("all")}>Todos</Chip>
                {ELEMENTS.map((e) => <Chip key={e} on={element === e} onClick={() => setElement(e)}>{ELEMENT_LABEL_PT[e]}</Chip>)}
              </div>
              <div className="k-grid ox-scroll" style={{ "--k-min": "230px" } as React.CSSProperties}>
                {learnableRituals.filter((r) => element === "all" || r.element === element).map((r) => (
                  <Pick key={r.id} selected={ritualPicks.includes(r.id)} onClick={() => setRitualPicks(toggle(ritualPicks, r.id))}>
                    <span className="k-h3">{r.name}</span>
                    <span className="k-small">{r.circle}º círculo · {RITUAL_COST[r.circle as RitualCircle]} PE</span>
                    <span className="k-small">{ELEMENT_LABEL_PT[r.element]} · {r.execution}</span>
                  </Pick>
                ))}
              </div>
            </div>
          )
        ), { hint: `Opcional. Até o ${newMaxCircle}º círculo.`, picked: RITUALS.filter((r) => ritualPicks.includes(r.id)).map((r) => r.name).join(", ") || undefined })}
      </div>
    </Dialog>
  );
}
