"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Sparkles } from "lucide-react";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_NAME } from "@/components/ui/systemArt";
import { Button, Monogram, Page } from "@/components/kit";
import "./forge.css";

export interface WizardStep {
  id: string;
  label: string;
}

// Moldura da Forja nos seis sistemas. A casca do app já está em modo foco, então
// aqui entram só: trilha de etapas fixa, o palco da etapa, o resumo vivo do
// personagem (opcional) e a doca de ações. Cada assistente cuida das próprias regras.
export function WizardShell({
  system, title, steps, step, onStep, canAdvance, pending, wide, onBack, onNext,
  finishLabel, savingLabel = "Salvando…", saving, saveError, finishDisabled, onFinish, summary, children,
}: {
  system: PlaySystem;
  /** "Novo Herói", "Novo Agente"... */
  title: string;
  steps: readonly WizardStep[];
  step: number;
  onStep: (i: number) => void;
  canAdvance: boolean;
  /** O que ainda falta neste passo ("o nome do personagem"); vai na doca. */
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
  /** Resumo vivo do personagem (ver ForgeSummary); aparece ao lado da etapa. */
  summary?: ReactNode;
  children: ReactNode;
}) {
  const last = step === steps.length - 1;
  const progress = ((step + 1) / steps.length) * 100;
  const nextLabel = steps[step + 1]?.label;

  const trailRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);

  // Altura real da trilha em variável CSS: o resumo e a grade do códice grudam
  // logo abaixo dela, e ela muda de altura entre celular e desktop.
  useEffect(() => {
    const trail = trailRef.current;
    const root = trail?.parentElement;
    if (!root || !trail) return;
    const measure = () => root.style.setProperty("--fg-trail-h", `${trail.offsetHeight}px`);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(trail);
    return () => ro.disconnect();
  }, []);

  // Ao trocar de etapa: volta ao topo, leva o foco ao palco (leitor de tela
  // anuncia a etapa nova) e centraliza a etapa atual na trilha rolável.
  useEffect(() => {
    const list = listRef.current;
    const li = list?.children[step] as HTMLElement | undefined;
    if (list && li) list.scrollTo({ left: li.offsetLeft - list.clientWidth / 2 + li.clientWidth / 2, behavior: "smooth" });
    if (firstRender.current) { firstRender.current = false; return; }
    window.scrollTo({ top: 0 });
    stageRef.current?.focus({ preventScroll: true });
  }, [step]);

  return (
    <Page width={wide ? "wide" : "normal"} className="fg" style={systemVars(system)}>
      <header className="fg-intro">
        <span className="k-eyebrow">{SYSTEM_NAME[system]} · Forja</span>
        <h1 className="fg-title">{title}</h1>
      </header>

      <nav ref={trailRef} className="fg-trail" aria-label="Etapas da Forja">
        <div className="fg-trail__meta">
          <span>Etapa <b>{step + 1}</b> de {steps.length}</span>
          <span aria-hidden>{Math.round(progress)}%</span>
        </div>
        <div className="fg-trail__bar" aria-hidden><span style={{ width: `${progress}%` }} /></div>
        <ol ref={listRef}>
          {steps.map((s, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <li key={s.id} data-state={state}>
                <button
                  type="button"
                  className="fg-step"
                  onClick={() => onStep(i)}
                  disabled={i >= step}
                  aria-current={i === step ? "step" : undefined}
                >
                  <span className="fg-step__n">{state === "done" ? <Check aria-hidden /> : i + 1}</span>
                  <span className="fg-step__label">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="fg-body" data-aside={summary ? true : undefined}>
        <div className="fg-main">
          <div key={step} ref={stageRef} className="fg-stage" data-wide={wide || undefined} tabIndex={-1}>
            {children}
          </div>

          {last && steps.length > 1 && (
            <section className="fg-recheck" aria-label="Revisar etapas">
              <p>Quer mudar algo antes de criar? Volte direto à etapa:</p>
              <div className="k-row">
                {steps.slice(0, -1).map((s, i) => (
                  <Button key={s.id} size="sm" variant="secondary" onClick={() => onStep(i)}>{s.label}</Button>
                ))}
              </div>
            </section>
          )}
        </div>

        {summary && <aside className="fg-aside" aria-label="Resumo do personagem">{summary}</aside>}
      </div>

      <div className="k-dock fg-dock">
        <Button variant="secondary" icon={<ArrowLeft />} onClick={onBack} disabled={step === 0}>
          Voltar
        </Button>

        <span className="fg-dock__hint" aria-live="polite">
          {last
            ? "Tudo certo por aqui. Revise e crie a ficha."
            : canAdvance
              ? <>Próxima etapa: <b>{nextLabel}</b></>
              : pending
                ? <>Ainda falta <b>{pending}</b></>
                : "Termine esta etapa para seguir."}
        </span>

        {!last ? (
          <Button variant="primary" iconEnd={<ArrowRight />} onClick={onNext} disabled={!canAdvance}>
            Continuar
          </Button>
        ) : (
          <div className="fg-dock__end">
            {saveError && <p className="fg-dock__error" role="alert">{saveError}</p>}
            <Button variant="primary" size="lg" icon={saving ? <LoaderCircle className="fg-spin" /> : <Sparkles />} onClick={onFinish} disabled={finishDisabled || saving} aria-busy={saving || undefined}>
              {saving ? savingLabel : finishLabel}
            </Button>
          </div>
        )}
      </div>
    </Page>
  );
}

/** Título de cada etapa: etiqueta, título e texto de apoio. */
export function StepHeading({ kicker, title, lead, aside }: { kicker: string; title: ReactNode; lead?: ReactNode; aside?: ReactNode }) {
  return (
    <div className="fg-head">
      <div className="fg-head__text">
        <span className="k-eyebrow">{kicker}</span>
        <h2 className="fg-head__title">{title}</h2>
        {lead && <p className="fg-head__lead">{lead}</p>}
      </div>
      {aside && <div className="fg-head__aside">{aside}</div>}
    </div>
  );
}

/**
 * Conteúdo do resumo vivo: quem monta o assistente passa o que já foi decidido
 * (`rows` com valor vazio aparece como "—", para o jogador ver o que falta).
 */
export function ForgeSummary({ name, subtitle, rows }: {
  name?: string;
  subtitle?: string;
  rows: { k: string; v?: ReactNode }[];
}) {
  return (
    <>
      <div className="fg-aside__head">
        <Monogram name={name || "?"} size={44} />
        <div style={{ minWidth: 0 }}>
          <div className="fg-aside__name">{name || "Sem nome ainda"}</div>
          {subtitle && <div className="fg-aside__sub">{subtitle}</div>}
        </div>
      </div>
      <dl className="fg-aside__rows">
        {rows.map((r) => (
          <div key={r.k} className="fg-aside__row">
            <dt>{r.k}</dt>
            <dd data-empty={r.v == null || r.v === "" ? true : undefined}>{r.v == null || r.v === "" ? "—" : r.v}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
