"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, Hammer } from "lucide-react";
import { Button, Meter, Page } from "@/components/kit";
import "./forge.css";

export interface ForgeStep { id: string; label: string }

interface Props {
  steps: readonly ForgeStep[];
  step: number;
  onStep: (i: number) => void;
  canAdvance: boolean;
  /** O que falta para liberar "Seguir" ("o nome do edgerunner"). */
  pending: string | null;
  onBack: () => void;
  onNext: () => void;
  finishLabel: string;
  finishDisabled: boolean;
  saving: boolean;
  saveError: string | null;
  onFinish: () => void;
  children: ReactNode;
}

/**
 * Moldura da Forja: trilha de etapas à esquerda (faixa horizontal no celular),
 * palco com a etapa atual e uma barra fixa embaixo com voltar / seguir / criar.
 * Só se pode voltar para etapas já visitadas; avançar passa pela regra de cada etapa.
 */
export function ForgeFrame({
  steps, step, onStep, canAdvance, pending, onBack, onNext,
  finishLabel, finishDisabled, saving, saveError, onFinish, children,
}: Props) {
  const last = step === steps.length - 1;

  return (
    <Page width="wide">
      <header className="cpf-top">
        <div className="cpf-top__text">
          <span className="k-eyebrow">Forja · Cyberpunk RED</span>
          <h1 className="k-h1">Montar um edgerunner</h1>
          <div style={{ maxWidth: 420 }}>
            <Meter label={`Etapa ${step + 1} de ${steps.length}`} value={step + 1} max={steps.length} display={steps[step].label} />
          </div>
        </div>
      </header>

      <div className="cpf-body">
        <nav aria-label="Etapas da Forja">
          <ol className="cpf-rail">
            {steps.map((s, i) => {
              const state = i < step ? "done" : i === step ? "now" : "todo";
              return (
                <li key={s.id}>
                  <button
                    type="button" className="cpf-rail__btn" data-state={state}
                    aria-current={i === step ? "step" : undefined}
                    disabled={i > step} onClick={() => i < step && onStep(i)}
                  >
                    <span className="cpf-rail__dot">{state === "done" ? <Check aria-hidden /> : i + 1}</span>
                    <span className="cpf-rail__label">{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <main id="conteudo" key={step} className="cpf-stage">{children}</main>
      </div>

      <div className="k-dock">
        <Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={step === 0}>Voltar</Button>
        <span className="cpf-dock__hint" aria-live="polite">
          {last
            ? "Tudo conferido? Então é só forjar."
            : canAdvance
              ? <>Próxima etapa: <b>{steps[step + 1].label}</b></>
              : pending ? <>Ainda falta <b>{pending}</b></> : "Termine esta etapa para seguir"}
        </span>
        {last ? (
          <div className="cpf-dock__end">
            {saveError && <p className="cpf-dock__err" role="alert">{saveError}</p>}
            <Button variant="primary" icon={<Hammer />} onClick={onFinish} disabled={finishDisabled || saving}>
              {saving ? "Forjando…" : finishLabel}
            </Button>
          </div>
        ) : (
          <Button variant="primary" iconEnd={<ArrowRight />} onClick={onNext} disabled={!canAdvance}>Seguir</Button>
        )}
      </div>
    </Page>
  );
}

/** Título de cada etapa: número, nome e uma linha do que fazer ali. */
export function StepHead({ n, title, lead, aside }: { n: number; title: string; lead: ReactNode; aside?: ReactNode }) {
  return (
    <div className="cpf-stephead">
      <span className="k-eyebrow">Etapa {n}</span>
      <div className="cpf-stephead__row">
        <h2 className="k-h1" style={{ fontSize: "clamp(1.3rem, 2.6vw, 1.9rem)" }}>{title}</h2>
        {aside}
      </div>
      <p className="k-lead">{lead}</p>
    </div>
  );
}
