"use client";

import type { ReactNode, RefObject } from "react";
import { ArrowLeft, ArrowRight, Check, Hammer, type LucideIcon } from "lucide-react";
import { Badge, Button, Note, Page, Panel, Pick, Segmented } from "@/components/kit";
import "./forge-ui.css";

// Peças da Forja de personagem, as mesmas nos seis sistemas: a moldura (escolhas à
// esquerda, ficha à direita) e os blocos que as etapas repetem; cada etapa só
// decide o que mostrar dentro deles.

export interface ForgeStep { id: string; label: string }
export type ForgeView = "escolhas" | "ficha";

export function ForgeFrame({
  steps, step, reach, onStep, canAdvance, pending, onBack, onNext,
  finishLabel, saving, saveError, onFinish, view, onView, sheet, sheetRef, children,
}: {
  steps: readonly ForgeStep[];
  step: number;
  /** Última etapa que já pode ser aberta. */
  reach: number;
  onStep: (i: number) => void;
  canAdvance: boolean;
  /** O que falta nesta etapa; aparece na barra de ações. */
  pending: string | null;
  onBack: () => void;
  onNext: () => void;
  finishLabel: string;
  saving: boolean;
  saveError: string | null;
  onFinish: () => void;
  /** Em telas estreitas só cabe um lado por vez. */
  view: ForgeView;
  onView: (v: ForgeView) => void;
  sheet: ReactNode;
  sheetRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
}) {
  const last = step === steps.length - 1;
  return (
    <Page width="wide" className="dfg-page">
      <div className="dfg-switch">
        <Segmented<ForgeView>
          label="O que ver"
          value={view}
          onChange={onView}
          options={[{ id: "escolhas", label: "Escolhas" }, { id: "ficha", label: "Ficha" }]}
        />
      </div>
      <div className="dfg-work" data-view={view}>
        <div className="dfg-choices">
          <nav aria-label="Etapas da Forja">
            <ol className="dfg-rail">
              {steps.map((s, i) => {
                const state = i === step ? "now" : i <= reach ? "done" : "todo";
                return (
                  <li key={s.id} className="dfg-rail__li">
                    <button
                      type="button"
                      className="dfg-rail__btn"
                      data-state={state}
                      disabled={i > reach}
                      aria-label={`${i + 1}. ${s.label}`}
                      aria-current={i === step ? "step" : undefined}
                      onClick={() => onStep(i)}
                    >
                      <span className="dfg-rail__n">{state === "done" ? <Check aria-hidden /> : i + 1}</span>
                      <span className="dfg-rail__label">{s.label}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <div key={step} className="dfg-stage">{children}</div>

          {saveError && <Note tone="bad">{saveError}</Note>}

          <div className="k-dock dfg-dock">
            <Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={step === 0 || saving}>
              Etapa anterior
            </Button>
            <span className="dfg-dock__hint" aria-live="polite">
              {pending ? <>Falta: <strong>{pending}</strong></> : last ? "Tudo pronto para criar." : "Etapa completa."}
            </span>
            {last ? (
              <Button variant="brand" icon={<Hammer />} onClick={onFinish} disabled={!canAdvance || saving}>
                {saving ? "Forjando…" : finishLabel}
              </Button>
            ) : (
              <Button variant="primary" iconEnd={<ArrowRight />} onClick={onNext} disabled={!canAdvance}>
                Próxima etapa
              </Button>
            )}
          </div>
        </div>

        <aside ref={sheetRef} className="dfg-sheet" aria-label="Ficha ao vivo">{sheet}</aside>
      </div>
    </Page>
  );
}

/** Abertura de cada etapa: o que se decide aqui e por quê. */
export function StepIntro({ title, lead }: { title: ReactNode; lead: ReactNode }) {
  return (
    <div className="dfg-intro">
      <h1 className="k-h1">{title}</h1>
      <p className="k-text">{lead}</p>
    </div>
  );
}

/** Painel de uma decisão dentro da etapa. */
export function Block({ title, badge, aside, note, children }: {
  title: ReactNode; badge?: string; aside?: ReactNode; note?: ReactNode; children: ReactNode;
}) {
  return (
    <Panel pad="tight" title={title} eyebrow={badge} actions={aside}>
      <div className="k-stack">
        {note && <p className="k-small">{note}</p>}
        {children}
      </div>
    </Panel>
  );
}

/** Contador "2/3" que fica verde quando a cota fecha. */
export function Counter({ n, of, label }: { n: number; of: number; label?: string }) {
  return <Badge tone={n >= of ? "good" : "neutral"}>{n}/{of}{label ? ` ${label}` : ""}</Badge>;
}

export function Facts({ items }: { items: { k: string; v: ReactNode; accent?: boolean }[] }) {
  return (
    <dl className="dfg-facts">
      {items.map((f) => (
        <div key={f.k} className="dfg-fact" data-accent={f.accent || undefined}>
          <dt>{f.k}</dt>
          <dd>{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Cabeçalho da opção escolhida: emblema, nome, descrição e números-chave. */
export function Hero({ icon: Icon, emblem, kicker, name, desc, facts }: {
  icon: LucideIcon; /** Substitui o ícone (ex.: o dado 3D da classe). */ emblem?: ReactNode; kicker: string; name: string; desc?: string; facts?: { k: string; v: ReactNode; accent?: boolean }[];
}) {
  return (
    <Panel tone="glow" className="dfg-hero">
      <div className="dfg-hero__top">
        <span className="dfg-hero__icon" aria-hidden={emblem ? undefined : true}>{emblem ?? <Icon />}</span>
        <div className="k-stack" style={{ "--k-gap": "6px" } as React.CSSProperties}>
          <span className="k-eyebrow">{kicker}</span>
          <h2 className="k-h1 dfg-hero__name">{name}</h2>
          {desc && <p className="k-text">{desc}</p>}
        </div>
      </div>
      {facts && facts.length > 0 && <Facts items={facts} />}
    </Panel>
  );
}

/** Traços e habilidades: título em destaque, efeito em texto corrido. */
export function Feats({ items }: { items: { key?: string; name: string; text?: string | null; tag?: string }[] }) {
  return (
    <ul className="dfg-feats">
      {items.map((f, i) => (
        <li key={f.key ?? `${f.name}-${i}`} className="dfg-feat">
          {f.tag && <span className="dfg-feat__tag">{f.tag}</span>}
          <div>
            <b>{f.name}</b>
            {f.text && <span>{f.text}</span>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Tags({ items, tone }: { items: string[]; tone?: "accent" }) {
  if (items.length === 0) return <span className="k-small">Nenhuma</span>;
  return (
    <span className="dfg-tags">
      {items.map((t) => <Badge key={t} tone={tone}>{t}</Badge>)}
    </span>
  );
}

/** Estado "ainda não escolheu": convida a escolher em vez de mostrar página vazia. */
export function Waiting({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="dfg-wait">
      <span className="dfg-wait__icon" aria-hidden>{icon}</span>
      <h3 className="k-h3">{title}</h3>
      <p className="k-text">{children}</p>
    </div>
  );
}

/** Grade de opções de uma etapa (raças, classes, antecedentes). */
export function OptionGrid({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="k-grid fg-optgrid" style={{ "--k-min": "148px", "--k-gap": "var(--sp-3)" } as React.CSSProperties} role="group" aria-label={label}>
      {children}
    </div>
  );
}

export function Opt({ icon: Icon, name, meta, selected, onSelect }: {
  icon: LucideIcon; name: string; meta?: ReactNode; selected: boolean; onSelect: () => void;
}) {
  return (
    <Pick selected={selected} onClick={onSelect} className="dfg-opt">
      <span className="dfg-opt__icon" aria-hidden><Icon /></span>
      <span className="dfg-opt__name">{name}</span>
      {meta && <span className="dfg-opt__meta">{meta}</span>}
    </Pick>
  );
}

/** No celular a página da opção abre abaixo da grade; leva o olhar até ela. */
export function revealDetail(el: HTMLElement | null) {
  if (!el || window.innerWidth >= 900) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/** Última etapa: a ficha ao lado já é o resultado; aqui fica o resumo das escolhas. */
export function ReviewList({ name, rows, finish, onEdit }: {
  name: string;
  /** Resumo de cada etapa e o índice dela na trilha. */
  rows: [label: string, value: string, step: number][];
  finish: string;
  onEdit: (step: number) => void;
}) {
  return (
    <div className="dfg-step">
      <StepIntro
        title={<>Tudo certo com <span className="k-hl">{name}</span>?</>}
        lead="Confira a ficha. Se algo não combina, volte à etapa e mude; o resto fica como está."
      />
      <ul className="dfg-review">
        {rows.map(([label, value, step]) => (
          <li key={label}>
            <div><b>{label}</b><span>{value || "Nada escolhido"}</span></div>
            <Button variant="ghost" size="sm" aria-label={`Mudar ${label.toLowerCase()}`} onClick={() => onEdit(step)}>Mudar</Button>
          </li>
        ))}
      </ul>
      <Note tone="good">“{finish}” grava a ficha na sua conta.</Note>
    </div>
  );
}
