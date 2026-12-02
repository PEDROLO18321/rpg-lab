"use client";

import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { smoothScrollTo } from "@/lib/smoothScroll";

// Peças do "códice" dos assistentes: a grade de opções fica fixa à esquerda e a
// página da opção escolhida abre ao lado (classes cx-* em creation.css).

/** Medalhão redondo com o ícone de uma opção. */
export function Glyph({ name, size = 40, on }: { name: IconName; size?: number; on?: boolean }) {
  return (
    <span className="wz-glyph" data-on={on || undefined} style={{ "--g": `${size}px` } as CSSProperties} aria-hidden>
      <Icon name={name} size={24} />
    </span>
  );
}

/** Anel ornamental em volta do brasão do cabeçalho. */
export function EmblemRing() {
  return (
    <svg className="cx-ring" viewBox="0 0 120 120" aria-hidden>
      <circle className="cx-ring__outer" cx="60" cy="60" r="58" />
      <circle className="cx-ring__inner" cx="60" cy="60" r="50" />
      {[0, 90, 180, 270].map((a) => (
        <rect key={a} className="cx-ring__gem" x="57.5" y="-0.5" width="5" height="5" transform={`rotate(${a} 60 60) rotate(45 60 2)`} />
      ))}
    </svg>
  );
}

/** Grade de opções (fixa ao rolar) + área da página. */
export function Codex({ label, count, options, children }: { label: string; count?: number; options: ReactNode; children: ReactNode }) {
  return (
    <div className="cx">
      <div className="cx__aside">
        <p className="cx__label">
          <span>{label}</span>
          {count !== undefined && <b>{count}</b>}
        </p>
        <div className="cx__grid" role="group" aria-label={label}>{options}</div>
      </div>
      <div className="cx__main">{children}</div>
    </div>
  );
}

export function CodexOption({ glyph, name, meta, selected, onSelect }: {
  glyph: IconName;
  name: string;
  meta?: ReactNode;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" className="cx-opt" aria-pressed={selected} onClick={onSelect}>
      <Glyph name={glyph} size={40} on={selected} />
      <span className="cx-opt__text">
        <span className="cx-opt__name">{name}</span>
        {meta && <span className="cx-opt__meta">{meta}</span>}
      </span>
    </button>
  );
}

export interface CodexFact {
  k: string;
  v: ReactNode;
  accent?: boolean;
}

/** Cabeçalho da página: brasão, nome, descrição e ficha técnica. */
export function CodexHero({ emblem, kicker, name, desc, facts }: {
  emblem: ReactNode;
  kicker: string;
  name: string;
  desc?: ReactNode;
  facts?: CodexFact[];
}) {
  return (
    <header className="cx-hero">
      <div className="cx-hero__emblem">
        <EmblemRing />
        {emblem}
      </div>
      <div className="cx-hero__text">
        <span className="cx-hero__kicker">{kicker}</span>
        <h3 className="cx-hero__name">{name}</h3>
        {desc && <p className="cx-hero__desc">{desc}</p>}
      </div>
      {facts && facts.length > 0 && (
        <dl className="cx-facts">
          {facts.map((f) => (
            <div key={f.k} className="cx-fact" data-accent={f.accent || undefined}>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  );
}

/** Seção da página. `act` destaca blocos de decisão (o que falta escolher). */
export function CodexSection({ title, badge, aside, note, act, children }: {
  title: string;
  badge?: string;
  aside?: ReactNode;
  note?: ReactNode;
  act?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className={act ? "cx-sec cx-sec--act" : "cx-sec"}>
      <div className="cx-sec__head">
        <h4 className="cx-sec__title">
          {title}
          {badge && <small>{badge}</small>}
        </h4>
        {aside}
      </div>
      {note && <p className="cx-sec__note">{note}</p>}
      {children}
    </section>
  );
}

/** Página vazia antes da primeira escolha. */
export function CodexEmpty({ glyph, title, children }: { glyph: IconName; title: string; children: ReactNode }) {
  return (
    <div className="cx-empty">
      <div className="cx-empty__emblem">
        <EmblemRing />
        <Glyph name={glyph} size={72} />
      </div>
      <p className="cx-empty__title">{title}</p>
      <div className="cx-empty__text">{children}</div>
    </div>
  );
}

/**
 * Leva a página recém-aberta à vista. No celular ela fica abaixo da grade; no
 * desktop só rola se o topo dela ficou escondido sob o cabeçalho fixo.
 */
export function revealPage(el: HTMLElement | null) {
  if (!el) return;
  const head = document.querySelector<HTMLElement>(".wz-top")?.offsetHeight ?? 0;
  const narrow = window.matchMedia("(max-width: 1080px)").matches;
  const top = el.getBoundingClientRect().top;
  if (!narrow && top >= head) return;
  smoothScrollTo(el, { duration: 420, topOffset: head + 16 });
}
