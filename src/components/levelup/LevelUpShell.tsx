"use client";

import Image from "next/image";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { PlaySystem } from "@/components/play/theme";
import { ArrowUp, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/kit";
import { Icon, type IconName } from "@/components/ui/Icon";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import { useEscapeKey } from "@/lib/useEscapeKey";
import "./levelup.css";

// Moldura única da progressão dos seis sistemas (subir de nível, subir NEX, fase
// de desenvolvimento, gastar pontos de melhoria). Cada sistema entra só com as
// escolhas da própria regra.

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), a[href], [tabindex="0"]';

/**
 * Janela no fim do <body>. O cabeçalho da ficha usa `isolation: isolate`, então
 * uma janela montada dentro dele ficava atrás dos cartões, com qualquer z-index.
 */
function LevelFrame({ system, labelledBy, done, onClose, children }: {
  system: PlaySystem;
  labelledBy: string;
  /** Tela final: entra no lugar da escolha, sem refazer o escurecimento do fundo. */
  done?: boolean;
  onClose: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useEscapeKey(true, onClose);

  // Foco entra na janela e volta para o botão que a abriu; a página atrás não rola.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const root = document.documentElement;
    const gap = window.innerWidth - root.clientWidth;
    const before = { overflow: root.style.overflow, padding: document.body.style.paddingRight };
    root.style.overflow = "hidden";
    if (gap > 0) document.body.style.paddingRight = `${gap}px`;
    return () => {
      root.style.overflow = before.overflow;
      document.body.style.paddingRight = before.padding;
      opener?.focus();
    };
  }, []);

  function trapTab(e: React.KeyboardEvent<HTMLDivElement>) {
    if (e.key !== "Tab" || !panelRef.current) return;
    const items = panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE);
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (e.shiftKey && (active === first || active === panelRef.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  }

  return createPortal(
    <div
      className="lv"
      data-done={done || undefined}
      role="presentation"
      style={systemVars(system)}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={trapTab}
    >
      <div ref={panelRef} className="lv__panel" role="dialog" aria-modal="true" aria-labelledby={labelledBy} tabIndex={-1}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export interface LevelGain {
  label: string;
  value: ReactNode;
  /** "+8", "+2 → +3". */
  delta?: string;
  tone?: "hp" | "energy" | "mind";
}

function Gains({ gains }: { gains: LevelGain[] }) {
  return (
    <dl className="lv-gains">
      {gains.map((g) => (
        <div key={g.label} className="lv-gain" data-tone={g.tone}>
          <dt>{g.label}</dt>
          <dd>{g.value}{g.delta && <small>{g.delta}</small>}</dd>
        </div>
      ))}
    </dl>
  );
}

function Crest({ value, icon }: { value?: string; icon?: IconName }) {
  return (
    <span className="lv-crest" data-long={(value?.length ?? 0) > 2 || undefined} aria-hidden>
      {icon ? <Icon name={icon} size={32} /> : value}
    </span>
  );
}

export function LevelUpShell({
  system, kicker, title, from, to, icon, gains, pending, confirmLabel, savingLabel = "Aplicando…",
  canConfirm, saving = false, error, onConfirm, onClose, children,
}: {
  system: PlaySystem;
  /** "Guerreiro · subir de nível". */
  kicker: string;
  /** Título livre; sem ele, mostra "from → to". */
  title?: string;
  from?: string;
  to?: string;
  /** Símbolo no lugar do número (progressão sem nível). */
  icon?: IconName;
  gains?: LevelGain[];
  /** O que ainda falta escolher ("um poder"). */
  pending?: string | null;
  confirmLabel: string;
  savingLabel?: string;
  canConfirm: boolean;
  saving?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const id = useId();
  // Fechar no meio da gravação deixaria a ficha aberta com os valores antigos.
  const close = () => { if (!saving) onClose(); };
  return (
    <LevelFrame system={system} labelledBy={id} onClose={close}>
      <aside className="lv__rail">
        <div className="lv__art" aria-hidden>
          <Image src={SYSTEM_ART[system]} alt="" fill sizes="340px" />
        </div>
        <Crest value={to} icon={icon} />
        <div className="lv__id">
          <span className="lv__kicker">{kicker}</span>
          <h2 id={id} className="lv__title">
            {title ?? <>{from} <Icon name="arrowRight" size={20} label="para" /> <em>{to}</em></>}
          </h2>
        </div>
        {gains && gains.length > 0 && (
          <div className="lv__prev">
            <span className="lv__prev-label">O que muda na ficha</span>
            <Gains gains={gains} />
          </div>
        )}
      </aside>

      <div className="lv__main">
        <header className="lv__bar">
          <span className="lv__bar-title">Suas escolhas</span>
          <button type="button" className="lv__close" onClick={close} aria-label="Fechar sem evoluir"><Icon name="close" size={20} /></button>
        </header>

        <div className="lv__body">{children}</div>

        <footer className="lv__foot">
          <div className="lv__hint" aria-live="polite">
            {error
              ? <p className="lv__error" role="alert"><Icon name="alert" size={16} />{error}</p>
              : pending ? <>Ainda falta <b>{pending}</b></> : <span className="lv__ready"><Check aria-hidden />Tudo escolhido. É só confirmar.</span>}
          </div>
          <Button variant="ghost" onClick={close} disabled={saving}>Agora não</Button>
          <Button
            variant="primary"
            size="lg"
            icon={saving ? <LoaderCircle className="lv-spin" /> : <ArrowUp />}
            onClick={onConfirm}
            disabled={!canConfirm}
            aria-busy={saving || undefined}
          >
            {saving ? savingLabel : confirmLabel}
          </Button>
        </footer>
      </div>
    </LevelFrame>
  );
}

/** Tela final: a celebração e o que mudou na ficha, igual nos seis sistemas. */
export function LevelUpDone({ system, kicker, value, icon, title, gains, onClose, children }: {
  system: PlaySystem;
  kicker: string;
  /** Número no brasão. */
  value?: string;
  icon?: IconName;
  title: string;
  gains?: LevelGain[];
  onClose: () => void;
  children?: ReactNode;
}) {
  const id = useId();
  return (
    <LevelFrame system={system} labelledBy={id} done onClose={onClose}>
      <header className="lv-done">
        <div className="lv__art" aria-hidden><Image src={SYSTEM_ART[system]} alt="" fill sizes="620px" /></div>
        <span className="lv-done__rays" aria-hidden />
        <span className="lv-sparks" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ "--a": `${i * 30}deg`, "--d": `${(i % 3) * 0.06}s` } as CSSProperties} />)}
        </span>
        <Crest value={value} icon={icon} />
        <span className="lv__kicker">{kicker}</span>
        <h2 id={id} className="lv__title">{title}</h2>
      </header>
      <div className="lv__body">
        {gains && gains.length > 0 && <Gains gains={gains} />}
        {children}
      </div>
      <footer className="lv__foot lv__foot--done">
        <Button variant="primary" size="lg" icon={<Check />} onClick={onClose}>Voltar à ficha</Button>
      </footer>
    </LevelFrame>
  );
}

/* ── Peças das escolhas ─────────────────────────────────────────────────── */

export function LvSection({ title, hint, count, picked, children }: {
  title: string;
  hint?: ReactNode;
  /** [escolhidos, necessários]: vira contador e fica verde ao completar. */
  count?: [number, number];
  /** Nome do que já foi escolhido, para não sumir numa lista longa. */
  picked?: string;
  children: ReactNode;
}) {
  return (
    <section className="lv-sec">
      <div className="lv-sec__head">
        <h3>{title}</h3>
        {count && <span className="lv-count" data-done={count[0] >= count[1] || undefined}>{count[0]}/{count[1]}</span>}
      </div>
      {hint && <p className="lv-sec__hint">{hint}</p>}
      {picked && <p className="lv-sec__picked"><Icon name="check" size={16} />{picked}</p>}
      {children}
    </section>
  );
}

/** Cartão de escolha: poder, trilha, magia, classe. */
export function LvOption({ on, disabled, onClick, name, tag, note, locked, tooltip, children }: {
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
  name: string;
  /** Etiqueta à direita do nome ("2º círculo", "3 PE"). */
  tag?: ReactNode;
  /** Linha de pré-requisito. */
  note?: string;
  /** O que impede a escolha. */
  locked?: string;
  tooltip?: string;
  children?: ReactNode;
}) {
  return (
    <button type="button" className="lv-opt" aria-pressed={on} disabled={disabled} onClick={onClick} title={tooltip}>
      <span className="lv-opt__top">
        <span className="lv-opt__name">{name}</span>
        {tag && <span className="lv-opt__tag">{tag}</span>}
        <span className="lv-opt__check" aria-hidden><Icon name="check" size={16} /></span>
      </span>
      {note && <span className="lv-opt__note">{note}</span>}
      {locked && <span className="lv-opt__locked"><Icon name="lock" size={16} />{locked}</span>}
      {children && <span className="lv-opt__desc">{children}</span>}
    </button>
  );
}

/** Pílula de escolha curta ou de filtro. */
export function LvChip({ on, disabled, onClick, tooltip, children }: {
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
  tooltip?: string;
  children: ReactNode;
}) {
  return (
    <button type="button" className="lv-chip" aria-pressed={on} disabled={disabled} onClick={onClick} title={tooltip}>
      {children}
    </button>
  );
}

/** Atributo que pode subir: valor atual e, escolhido, o valor novo. */
export function LvAttr({ on, disabled, onClick, abbr, name, value, next, tooltip }: {
  on: boolean;
  disabled?: boolean;
  onClick: () => void;
  abbr: string;
  name?: string;
  value: number;
  next: number;
  tooltip?: string;
}) {
  return (
    <button type="button" className="lv-attr" aria-pressed={on} disabled={disabled} onClick={onClick} title={tooltip}>
      <span className="lv-attr__k">{abbr}</span>
      <span className="lv-attr__v">{on ? next : value}</span>
      <span className="lv-attr__n">{on ? `${value} → ${next}` : name ?? `+${next - value}`}</span>
    </button>
  );
}

/** Ganho automático do nível, sem escolha. `muted`: o que não mudou. */
export function LvFeature({ name, muted, children }: { name: string; muted?: boolean; children?: ReactNode }) {
  return (
    <li className="lv-feat" data-muted={muted || undefined}>
      <b>{name}</b>
      {children && <span>{children}</span>}
    </li>
  );
}
