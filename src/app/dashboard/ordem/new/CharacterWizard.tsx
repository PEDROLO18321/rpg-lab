"use client";

import { useState, useMemo, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Loader2, Swords } from "lucide-react";
import { BattleBalloon } from "@/components/backdrop/BattleBalloon";
import { Page, PageHead, Button, Note } from "@/components/kit";
import "./ordem-forge.css";
import {
  attrsValid, computeSkillPlan, buildTrainedSkills,
  type OrdemWizardData,
} from "@/lib/ordem/creation";
import { CLASS_BY_ID } from "@/lib/ordem/data";
import { ORIGIN_BY_ID } from "@/lib/ordem/origins";
import { StepAttrs }       from "./steps/StepAttrs";
import { StepOrigin }      from "./steps/StepOrigin";
import { StepClass }       from "./steps/StepClass";
import { StepRituals }     from "./steps/StepRituals";
import { StepSkills }      from "./steps/StepSkills";
import { StepEquipment }   from "./steps/StepEquipment";
import { StepBackground }  from "./steps/StepBackground";
import { StepReview }      from "./steps/StepReview";

type StepDef = { id: string; label: string };

const STEPS_BASE: StepDef[] = [
  { id: "attrs",      label: "Identidade"  },
  { id: "origin",     label: "Origem"      },
  { id: "class",      label: "Classe"      },
  { id: "skills",     label: "Perícias"    },
  { id: "equipment",  label: "Equipamento" },
  { id: "background", label: "Conceito"    },
  { id: "review",     label: "Resumo"      },
];

const STEP_RITUAIS: StepDef = { id: "rituais", label: "Rituais" };

export type { OrdemWizardData };

const EMPTY_ATTRS: OrdemWizardData["attrs"] = { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };

/**
 * O que ainda falta no passo (texto do rodapé) ou null quando dá para avançar.
 * É a regra de avanço: o botão Avançar só libera com null.
 */
function missing(stepId: string, data: OrdemWizardData): string | null {
  if (stepId === "attrs") {
    if (!data.name.trim()) return "dar um nome ao agente";
    if (!attrsValid(data.attrs)) return "gastar todos os pontos de atributo";
    return null;
  }
  if (stepId === "origin") {
    const o = ORIGIN_BY_ID[data.originId];
    if (!o) return "escolher uma origem";
    if (o.chooseAny && data.originSkills.length !== o.chooseAny) return "marcar as perícias da origem";
    if (o.id === "cultista-arrependido" && !data.paranormalPowerId) return "escolher o poder paranormal";
    return null;
  }
  if (stepId === "class") {
    if (!data.classId) return "escolher uma classe";
    const c = CLASS_BY_ID[data.classId];
    const ok = c.fixedSkills
      .filter((f) => f.includes("|"))
      .every((f) => !!data.fixedChoices[f]);
    return ok ? null : "resolver as perícias da classe";
  }
  if (stepId === "rituais") {
    return data.startingRituals.length === 3 ? null : "escolher os 3 rituais";
  }
  if (stepId === "skills") {
    if (!data.classId) return "escolher uma classe";
    return data.trainedSkills.length === computeSkillPlan(data).need ? null : "completar as perícias treinadas";
  }
  return null;
}

export function CharacterWizard() {
  const router = useRouter();
  const [step,      setStep]      = useState(0);
  const [data,      setData]      = useState<OrdemWizardData>({
    name: "",
    attrs: { ...EMPTY_ATTRS },
    originId: "",
    originSkills: [],
    paranormalPowerId: "",
    classId: "",
    fixedChoices: {},
    trainedSkills: [],
    startingRituals: [],
    weapons: [],
    protections: [],
    generalItems: [],
    background: { appearance: "", personality: "", history: "", objective: "" },
  });
  const [saving,    setSaving]    = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  function patch(partial: Partial<OrdemWizardData>) {
    setData((prev) => ({ ...prev, ...partial }));
  }

  // A etapa de rituais só existe para ocultistas, logo depois da classe.
  const steps = useMemo<StepDef[]>(() => {
    if (data.classId === "ocultista") {
      return [
        ...STEPS_BASE.slice(0, 3),
        STEP_RITUAIS,
        ...STEPS_BASE.slice(3),
      ];
    }
    return STEPS_BASE;
  }, [data.classId]);

  // Trocar a classe adiciona/remove a etapa de rituais: o índice precisa caber na lista nova.
  const prevStepsLen = useRef(steps.length);
  useEffect(() => {
    if (steps.length !== prevStepsLen.current) {
      setStep((s) => Math.min(s, steps.length - 1));
      prevStepsLen.current = steps.length;
    }
  }, [steps.length]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [step]);

  const currentId = steps[step]?.id ?? "";

  const pending = useMemo(() => missing(currentId, data), [currentId, data]);
  const canAdvance = pending === null;

  function next() { setStep((s) => Math.min(s + 1, steps.length - 1)); }
  function back() { setStep((s) => Math.max(s - 1, 0)); }

  async function finish() {
    if (!data.name.trim() || !data.classId) return;
    setSaving(true);
    setSaveError(null);

    try {
      const inventory = [
        ...data.protections.map((c) => ({ kind: "protection", id: c.id, mods: c.mods, curses: c.curses })),
        ...data.generalItems.map((c) => ({ kind: "general", id: c.id, mods: c.mods, curses: c.curses })),
      ];

      const res = await fetch("/api/ordem/characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name:      data.name.trim(),
          origin:    data.originId || null,
          className: data.classId,
          nex:       5,
          attrs:     data.attrs,
          skills:    buildTrainedSkills(data),
          weapons:   data.weapons, // ConfiguredItem[] { id, mods, curses }
          inventory,
          rituals:   data.classId === "ocultista" && data.startingRituals.length
                       ? data.startingRituals
                       : null,
          paranormalPower: data.paranormalPowerId || null,
          background: data.background,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "A ficha não foi salva. Veja sua conexão e tente de novo.");
      router.push(`/dashboard/ordem/${json.id}`);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "A ficha não foi salva. Veja sua conexão e tente de novo.");
      setSaving(false);
    }
  }

  const last = step === steps.length - 1;
  const nextLabel = steps[step + 1]?.label;

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Forja · Ordem Paranormal"
        title="Forjar um agente"
        lead="Siga as etapas na ordem; as já visitadas ficam abertas para você voltar. A ficha só nasce no último passo."
      />

      <nav aria-label="Etapas da Forja">
        <ol className="of-rail">
          {steps.map((s, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <li key={s.id} data-state={state}>
                <button
                  type="button"
                  className="of-rail__btn"
                  disabled={i > step}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => setStep(i)}
                >
                  <span className="of-rail__dot">{state === "done" ? <Check aria-hidden /> : i + 1}</span>
                  <span className="of-rail__label">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div key={step} className="of-stage">
        {currentId === "attrs"      && <StepAttrs      data={data} onChange={patch} />}
        {currentId === "origin"     && <StepOrigin     data={data} onChange={patch} />}
        {currentId === "class"      && <StepClass      data={data} onChange={patch} />}
        {currentId === "rituais"    && <StepRituals    data={data} onChange={patch} />}
        {currentId === "skills"     && <StepSkills     data={data} onChange={patch} />}
        {currentId === "equipment"  && <StepEquipment  data={data} onChange={patch} />}
        {currentId === "background" && <StepBackground data={data} onChange={patch} />}
        {currentId === "review"     && <StepReview     data={data} onEdit={(id) => setStep(Math.max(0, steps.findIndex((s) => s.id === id)))} />}
      </div>

      {saveError && <Note tone="bad">{saveError}</Note>}

      <div className="k-dock of-dock">
        <Button variant="secondary" icon={<ArrowLeft />} onClick={back} disabled={step === 0 || saving}>Etapa anterior</Button>
        <span className="k-small of-dock__hint" aria-live="polite">
          {last
            ? "Tudo certo. Confira o resumo e crie a ficha."
            : canAdvance
              ? <>Próxima etapa: <b>{nextLabel}</b></>
              : <>Para seguir, falta {pending}.</>}
        </span>
        {!last ? (
          <Button variant="primary" iconEnd={<ArrowRight />} onClick={next} disabled={!canAdvance}>Avançar</Button>
        ) : (
          <Button variant="brand" icon={saving ? <Loader2 className="of-spin" /> : <Swords />} onClick={finish} disabled={saving}>
            {saving ? "Criando a ficha…" : "Criar agente"}
          </Button>
        )}
      </div>
      {saving && <BattleBalloon system="ordem" float />}
    </Page>
  );
}
