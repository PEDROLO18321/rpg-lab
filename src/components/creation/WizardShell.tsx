"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART, SYSTEM_NAME } from "@/components/ui/systemArt";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useScrolled } from "@/components/ui/useScrolled";
import "./creation.css";

export interface WizardStep {
  id: string;
  label: string;
}

// Moldura dos seis assistentes de criação: cabeçalho com a arte do sistema,
// trilha de etapas numerada, conteúdo com transição entre passos e rodapé fixo
// com anterior / próximo / criar. Cada assistente só cuida das suas regras.
export function WizardShell({
  system, title, steps, step, onStep, canAdvance, pending, wide, onBack, onNext,
  finishLabel, savingLabel = "Salvando…", saving, saveError, finishDisabled, onFinish, children,
}: {
  system: PlaySystem;
  /** "Novo Herói", "Novo Agente"... */
  title: string;
  steps: readonly WizardStep[];
  step: number;
  onStep: (i: number) => void;
  canAdvance: boolean;
  /** O que ainda falta neste passo ("o nome do personagem"); vai no rodapé. */
  pending?: string | null;
  /** Conteúdo mais largo, para passos com grade e detalhe lado a lado. */
  wide?: boolean;
  onBack: () => void;
  onNext: () => void;
  finishLabel: string;
  savingLabel?: string;
  saving: boolean;
  saveError: string | null;
  finishDisabled?: boolean;
  onFinish: () => void;
  children: ReactNode;
}) {
  const router = useRouter();
  const scrolled = useScrolled();
  const last = step === steps.length - 1;
  const progress = ((step + 1) / steps.length) * 100;
  const nextLabel = steps[step + 1]?.label;

  // Altura real do cabeçalho e do rodapé fixos em variáveis CSS: a grade que
  // acompanha a rolagem para logo abaixo do cabeçalho e acima do rodapé.
  const rootRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLElement>(null);
  const footRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = rootRef.current;
    const top = topRef.current;
    const foot = footRef.current;
    if (!root || !top || !foot) return;
    const measure = () => {
      root.style.setProperty("--wz-top-h", `${top.offsetHeight}px`);
      root.style.setProperty("--wz-foot-h", `${foot.offsetHeight}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(top);
    ro.observe(foot);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={rootRef} className="wz" data-wide={wide || undefined} style={systemVars(system)}>
      <header ref={topRef} className="wz-top" data-scrolled={scrolled || undefined}>
        <div className="wz-top__art" aria-hidden>
          <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="100vw" className="wz-top__img" />
        </div>
        <div className="wz-top__inner">
          <Button variant="ghost" size="sm" icon="arrowLeft" onClick={() => router.back()} className="wz-top__cancel">
            Cancelar
          </Button>
          <div className="wz-top__title">
            <span className="wz-top__sys">{SYSTEM_NAME[system]}</span>
            <strong>{title}</strong>
          </div>
          <span className="wz-top__count" aria-label={`Etapa ${step + 1} de ${steps.length}`}>
            <b>{String(step + 1).padStart(2, "0")}</b>
            <span>/{String(steps.length).padStart(2, "0")}</span>
          </span>
        </div>
        <div className="wz-progress" aria-hidden><span style={{ width: `${progress}%` }} /></div>

        <nav className="wz-steps" aria-label="Etapas da criação">
          <ol>
            {steps.map((s, i) => {
              const state = i < step ? "done" : i === step ? "current" : "todo";
              return (
                <li key={s.id} data-state={state}>
                  <button
                    type="button"
                    className="wz-step"
                    onClick={() => i < step && onStep(i)}
                    disabled={i > step}
                    aria-current={i === step ? "step" : undefined}
                  >
                    <span className="wz-step__dot">{state === "done" ? <Icon name="check" size={16} /> : i + 1}</span>
                    <span className="wz-step__label">{s.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </header>

      <main id="conteudo" className="wz-main">
        <div key={step} className="wz-panel">{children}</div>
      </main>

      <footer ref={footRef} className="wz-foot">
        <div className="wz-foot__inner">
          <Button variant="secondary" icon="arrowLeft" onClick={onBack} disabled={step === 0}>
            Anterior
          </Button>

          <span className="wz-foot__hint" aria-live="polite">
            {last
              ? "Tudo pronto. Confira e crie a ficha."
              : canAdvance
                ? <>A seguir: <b>{nextLabel}</b></>
                : pending
                  ? <>Falta <b>{pending}</b></>
                  : "Complete esta etapa para avançar"}
          </span>

          {!last ? (
            <Button iconRight="arrowRight" onClick={onNext} disabled={!canAdvance} className="wz-foot__next">
              Próximo
            </Button>
          ) : (
            <div className="wz-foot__finish">
              {saveError && <p className="wz-foot__error" role="alert">{saveError}</p>}
              <Button icon="sparkles" onClick={onFinish} disabled={finishDisabled} loading={saving} className="wz-foot__next">
                {saving ? savingLabel : finishLabel}
              </Button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}

/** Título de cada passo: etiqueta, título com destaque e texto de apoio. */
export function StepHeading({ kicker, title, lead, aside }: { kicker: string; title: ReactNode; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="wz-head">
      <div className="wz-head__text">
        <span className="wz-head__kicker">{kicker}</span>
        <h2 className="wz-head__title">{title}</h2>
        {lead && <p className="wz-head__lead">{lead}</p>}
      </div>
      {aside && <div className="wz-head__aside">{aside}</div>}
    </div>
  );
}
