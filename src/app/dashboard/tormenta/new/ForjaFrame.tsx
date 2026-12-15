"use client";

import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Hammer } from "lucide-react";
import { Button, Meter, Note, Page, Panel, Tabs } from "@/components/kit";
import "./forja.css";

export interface ResumoLinha { k: string; v: string | null }

// Moldura da Forja: trilha de etapas no topo, o conteúdo da etapa, um resumo do
// herói que vai se formando ao lado e a barra de ações presa ao rodapé.
export function ForjaFrame({
  steps, step, onStep, canAdvance, pending, onBack, onNext, finishLabel, saving, saveError, onFinish, resumo, children,
}: {
  steps: readonly { id: string; label: string }[];
  step: number;
  onStep: (i: number) => void;
  canAdvance: boolean;
  /** O que ainda falta na etapa; vazio quando já dá para avançar. */
  pending: string | null;
  onBack: () => void;
  onNext: () => void;
  finishLabel: string;
  saving: boolean;
  saveError: string | null;
  onFinish: () => void;
  resumo: ResumoLinha[];
  children: ReactNode;
}) {
  const last = step === steps.length - 1;
  const proxima = steps[step + 1]?.label;

  return (
    <Page width="wide">
      <div className="tf-progress">
        <Meter
          label={`Etapa ${step + 1} de ${steps.length} · ${steps[step].label}`}
          value={step + 1}
          max={steps.length}
          display={`${Math.round(((step + 1) / steps.length) * 100)}%`}
        />
        <div className="tf-progress__tabs">
          <Tabs
            label="Etapas da Forja"
            value={steps[step].id}
            onChange={(id) => onStep(steps.findIndex((s) => s.id === id))}
            items={steps.map((s, i) => ({ id: s.id, label: `${i + 1}. ${s.label}` }))}
          />
        </div>
      </div>

      <div className="tf-frame">
        <div className="tf-main" key={steps[step].id}>
          {children}
          {saveError && <Note tone="bad">{saveError} Confira a ficha e tente forjar de novo.</Note>}
        </div>

        <aside className="tf-side" aria-label="Resumo do herói">
          <Panel title="Seu herói até aqui" pad="tight">
            <ul className="tf-sum">
              {resumo.map((r) => (
                <li key={r.k}>
                  <span>{r.k}</span>
                  <b data-empty={r.v ? undefined : ""}>{r.v ?? "a definir"}</b>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>

      <div className="k-dock">
        <Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={step === 0 || saving}>Voltar</Button>
        <p className="tf-dock__hint" aria-live="polite">
          {canAdvance
            ? last ? "Tudo pronto. Falta só forjar o herói." : <>Etapa completa. Próxima: <b>{proxima}</b>.</>
            : <>Falta: <b>{pending}</b>.</>}
        </p>
        <div className="tf-dock__acts">
          {last ? (
            <Button variant="brand" icon={<Hammer />} onClick={onFinish} disabled={saving || !canAdvance}>
              {saving ? "Forjando…" : finishLabel}
            </Button>
          ) : (
            <Button variant="primary" iconEnd={<ArrowRight />} onClick={onNext} disabled={!canAdvance}>Próxima etapa</Button>
          )}
        </div>
      </div>
    </Page>
  );
}
