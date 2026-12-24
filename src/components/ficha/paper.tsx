"use client";

import type { CSSProperties, ReactNode } from "react";
import { Monogram } from "@/components/kit";
import "./paper.css";

// Papel da ficha: um documento só, dividido por linhas. As seis fichas usam estas
// peças; cada sistema decide os blocos, a ordem e as contas. O mesmo papel aparece
// na aba Ficha (personagem salvo) e na Forja (ao vivo, ver `Live`).

/** Na Forja: a ficha mostra os espaços vazios e acende a parte em edição. */
export interface Live<P extends string> { part: P | null; canEdit: (p: P) => boolean; onEdit: (p: P) => void }

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** `system` escolhe a cor da tinta do papel (ver paper.css). */
export function Paper({ live, system, className, children }: { live?: boolean; system?: string; className?: string; children: ReactNode }) {
  return (
    <article className={className ? `fx ${className}` : "fx"} data-sys={system} data-live={live || undefined} aria-label={live ? "Ficha sendo preenchida" : "Ficha do personagem"}>
      {children}
    </article>
  );
}

/** Cabeçalho: retrato, nome e os campos de identificação (`Line`). */
export function PaperHead({ live, name, portraitUrl, nameLabel = "Nome do personagem", children }: {
  live?: boolean; name: string; portraitUrl?: string | null; nameLabel?: string; children: ReactNode;
}) {
  const Name = live ? "h2" : "h1";
  return (
    <header className="fx-head">
      <Monogram name={name || "?"} src={portraitUrl} size={72} />
      <div className="fx-head__name">
        <Name className="fx-name" data-empty={!name || undefined}>{name || "Sem nome"}</Name>
        <span className="fx-label">{nameLabel}</span>
      </div>
      <dl className="fx-fields">{children}</dl>
    </header>
  );
}

/** Bloco da ficha. Vazio, some da ficha salva e vira um aviso na Forja. */
export function Sec<P extends string>({ title, part, live, empty, waiting, children }: {
  title: string; part?: P; live?: Live<P>; empty?: boolean; waiting?: string; children: ReactNode;
}) {
  if (empty && !live) return null;
  // Na ficha salva o nome é h1, então a seção é h2; na Forja o nome já é h2.
  const SecTitle = live ? "h3" : "h2";
  return (
    <section className="fx-sec" data-part={part} data-now={(part && live?.part === part) || undefined}>
      <header className="fx-sec__head">
        <SecTitle>{title}</SecTitle>
        {live && part && live.part !== part && live.canEdit(part) && (
          <button type="button" className="fx-edit" aria-label={`Mudar: ${title}`} onClick={() => live.onEdit(part)}>Mudar</button>
        )}
      </header>
      {empty ? <p className="fx-wait">{waiting}</p> : children}
    </section>
  );
}

/** O valor remonta quando muda, e a remontagem acende o número na Forja. */
export function Value({ v, className }: { v: string; className?: string }) {
  return <span key={v} className={`fx-v${className ? ` ${className}` : ""}`} data-empty={!v || undefined}>{v || "–"}</span>;
}

export function Line({ label, value, now }: { label: string; value: string; now?: boolean }) {
  return <div className="fx-line" data-now={now || undefined}><dt className="fx-label">{label}</dt><dd><Value v={value} /></dd></div>;
}

export function Vital({ label, value, big }: { label: string; value: string; big?: boolean }) {
  return <div className="fx-vital" data-big={big || undefined}><dt className="fx-label">{label}</dt><dd><Value v={value} /></dd></div>;
}

export function Words({ label, items }: { label: string; items: string[] }) {
  return <p className="fx-words"><span className="fx-label">{label}</span><Value v={items.map(cap).join(", ")} /></p>;
}

export interface Trait { name: string; text?: string }

/** Grupo de habilidades: nome que abre para o texto. Na Forja começam fechadas. */
export function Traits({ label, items, closed }: { label?: string; items: Trait[]; closed?: boolean }) {
  return (
    <div className="fx-traits">
      {label && <p className="fx-label">{label}</p>}
      {items.map((t, i) => t.text ? (
        <details key={i} open={!closed}>
          <summary>{t.name}</summary>
          <p>{cap(t.text)}</p>
        </details>
      ) : <p key={i} className="fx-trait">{t.name}</p>)}
    </div>
  );
}

/** Textos corridos da ficha (personalidade, história, notas), só os preenchidos. */
export function Prose({ items }: { items: [label: string, text: string][] }) {
  return (
    <div className="fx-persona">
      {items.map(([l, v]) => <div key={l} data-wide={v.length > 320 || undefined}><p className="fx-label">{l}</p><p>{v}</p></div>)}
    </div>
  );
}

/** Atributos lado a lado: o número em destaque e o detalhe embaixo. */
export function Attrs({ items }: { items: { label: string; value: string; sub?: string }[] }) {
  return (
    <dl className="fx-attrs">
      {items.map((a) => (
        <div key={a.label}>
          <dt>{a.label}</dt>
          <dd><Value v={a.value} className="fx-attrs__v" /></dd>
          {a.sub !== undefined && <dd className="fx-label">{a.sub}</dd>}
        </div>
      ))}
    </dl>
  );
}

export interface SkillLine { id: string; name: ReactNode; on?: boolean; cells: string[] }

/** Perícias em tabela: bolinha cheia = treinada; a primeira coluna é o total. */
export function SkillTable({ head, rows, trained = "treinada" }: { head: string[]; rows: SkillLine[]; trained?: string }) {
  return (
    <table className="fx-skills">
      <thead><tr><th scope="col">Perícia</th>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} data-on={r.on || undefined}>
            <th scope="row"><i aria-hidden />{r.name}{r.on && <span className="sr-only"> ({trained})</span>}</th>
            {r.cells.map((c, i) => <td key={i}><Value v={c} /></td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Mochila: um item por linha, com o detalhe à direita. */
export function Gear({ items }: { items: { id: string; name: string; note?: string; on?: boolean }[] }) {
  return (
    <ul className="fx-gear">
      {items.map((g) => <li key={g.id} data-on={g.on || undefined}>{cap(g.name)}{g.note && <small>{g.note}</small>}</li>)}
    </ul>
  );
}

/**
 * Perícias em colunas, como nas fichas de muitas perícias: caixa, nome e valores.
 * `mark` liga a caixa (na falta dela, `on` faz esse papel); `head` nomeia os números.
 */
export function SkillList({ title, head, legend, rows, trained = "treinada" }: {
  title?: string; head: string[]; /** Texto no lugar da lista de `head`, quando a legenda vale para todas as colunas. */ legend?: string; rows: (SkillLine & { mark?: boolean })[]; trained?: string;
}) {
  return (
    <div className="fx-list" style={{ "--fx-cells": head.length } as CSSProperties}>
      <p className="fx-list__head"><b>{title ?? "Perícia"}</b> {legend ?? head.join(" · ")}</p>
      <ul>
        {rows.map((r) => (
          <li key={r.id} data-on={r.on || undefined} data-mark={(r.mark ?? r.on) || undefined}>
            <i aria-hidden /><span>{r.name}{r.on && <span className="sr-only"> ({trained})</span>}</span>
            {r.cells.map((c, i) => <Value key={i} v={c} />)}
          </li>
        ))}
      </ul>
    </div>
  );
}
