"use client";

import type { ReactNode } from "react";
import { Dices, Swords } from "lucide-react";
import { Button } from "@/components/kit";
import "./rows.css";

// Modo Jogar em linhas: faixas de ponta a ponta, nunca lado a lado.

/** Uma faixa da mesa: o nome à esquerda e o conteúdo correndo para a direita. */
export function Line({ label, hint, tone, children }: { label: string; hint?: ReactNode; tone?: "bad"; children: ReactNode }) {
  return (
    <section className="dl-line" data-tone={tone}>
      <div className="dl-line__label"><h3>{label}</h3>{hint && <small>{hint}</small>}</div>
      <div className="dl-line__body">{children}</div>
    </section>
  );
}

/** Lista com uma rolagem por linha. */
export function Rows({ title, hint = "Clique ou toque na linha para rolar", children }: { title: string; hint?: ReactNode; children: ReactNode }) {
  return (
    <section className="dl">
      <div className="dl-head"><h3>{title}</h3><small>{hint}</small></div>
      <ul className="dl-rows">{children}</ul>
    </section>
  );
}

export function RollRow({ bonus, name, meta, on, onRoll, disabled, title, damage, onDamage, children }: {
  /** Número vira "+3"; texto (porcentagem, "2d20+5") entra como está. */
  bonus: number | ReactNode; name: ReactNode; meta: ReactNode; on?: boolean; onRoll: () => void;
  disabled?: boolean; title?: string;
  /** Dano já com o modificador; ganha um botão próprio no fim da linha. */
  damage?: string; onDamage?: () => void;
  /** Botões extras no fim da linha. */
  children?: ReactNode;
}) {
  return (
    <li className="dl-roll" data-on={on || undefined}>
      <button type="button" className="dl-roll__main" onClick={onRoll} disabled={disabled} title={title}>
        <b className="dl-roll__bonus">{typeof bonus === "number" ? `${bonus >= 0 ? "+" : ""}${bonus}` : bonus}</b>
        <span className="dl-roll__name">{name}</span>
        <span className="dl-roll__meta">{meta}</span>
        <Dices className="dl-roll__die" aria-hidden />
      </button>
      {damage && <Button size="sm" variant="secondary" icon={<Swords />} title="Rolar dano" onClick={onDamage}>Dano {damage}</Button>}
      {children}
    </li>
  );
}

/** Linha sem rolagem (item, poder, magia): nome, texto e ações à direita. */
export function InfoRow({ name, meta, on, children }: { name: ReactNode; meta?: ReactNode; on?: boolean; children?: ReactNode }) {
  return (
    <li className="dl-info" data-on={on || undefined}>
      <div className="dl-info__text"><b>{name}</b>{meta && <span>{meta}</span>}</div>
      {children && <div className="dl-info__acts">{children}</div>}
    </li>
  );
}
