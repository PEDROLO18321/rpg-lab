"use client";

// Ficha rápida da peça escolhida: vida, tamanho, cor e atalho para a ficha de origem.
import type { CSSProperties, KeyboardEvent } from "react";
import { Copy, Minus, Plus, ScrollText, Trash2, X } from "lucide-react";
import { Button, ButtonLink, IconButton, Meter, Select } from "@/components/kit";
import { type MapToken } from "@/lib/map/board";
import { Colors } from "./Colors";
import type { Entry } from "./content";
import { Face } from "./Face";

interface Props {
  token: MapToken;
  entry: Entry | undefined;
  onEdit: (data: Partial<MapToken>) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onClose: () => void;
}

const toLife = (value: string) => (value.trim() === "" || !Number.isFinite(Number(value)) ? null : Math.round(Number(value)));
const commitOnEnter = (e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") e.currentTarget.blur(); };

export function TokenCard({ token: t, entry, onEdit, onDuplicate, onRemove, onClose }: Props) {
  const hero = t.kind === "hero";
  const live = hero && !!entry?.hpMax;
  const ownLife = !live && (hero || t.kind === "npc" || t.kind === "beast");
  const detail = entry?.detail || t.detail;

  return (
    <section className="k-stack" aria-label={`Peça ${t.name}`} style={{ "--token": t.color } as CSSProperties}>
      <div className="mt-piece__id">
        <span className="mt-face" data-kind={t.kind}><Face name={t.name} portrait={entry?.portrait} icon={entry?.icon} /></span>
        <div>
          {hero ? <p className="mt-piece__title">{t.name}</p> : (
            <input
              key={t.name} className="mt-piece__name" aria-label="Nome da peça" defaultValue={t.name} maxLength={80} onKeyDown={commitOnEnter}
              onBlur={(e) => { const name = e.target.value.trim(); if (name && name !== t.name) onEdit({ name }); }}
            />
          )}
          {detail && <p className="k-small">{detail}</p>}
        </div>
        <IconButton label="Soltar a peça" size="sm" onClick={onClose}><X /></IconButton>
      </div>

      {live && <Meter label="Vida (da ficha)" value={entry.hp ?? 0} max={entry.hpMax ?? 0} tone="auto" />}
      {ownLife && (
        <div className="k-stack" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
          {!!t.hpMax && <Meter label="Vida" value={t.hp ?? 0} max={t.hpMax} tone="auto" />}
          <div className="mt-piece__life">
            <span>{t.hpMax ? "Ajustar" : "Definir vida"}</span>
            <IconButton label="Perder 1 de vida" size="sm" disabled={t.hp === null} onClick={() => onEdit({ hp: (t.hp ?? 0) - 1 })}><Minus /></IconButton>
            <input
              key={`hp${t.hp}`} type="number" className="k-input k-input--num" aria-label="Vida atual" defaultValue={t.hp ?? ""} onKeyDown={commitOnEnter}
              onBlur={(e) => { const hp = toLife(e.target.value); if (hp !== t.hp) onEdit({ hp, hpMax: t.hpMax ?? hp }); }}
            />
            <span aria-hidden>/</span>
            <input
              key={`max${t.hpMax}`} type="number" className="k-input k-input--num" aria-label="Vida máxima" defaultValue={t.hpMax ?? ""} onKeyDown={commitOnEnter}
              onBlur={(e) => { const hpMax = toLife(e.target.value); if (hpMax !== t.hpMax) onEdit({ hpMax, hp: t.hp ?? hpMax }); }}
            />
            <IconButton label="Ganhar 1 de vida" size="sm" disabled={t.hp === null} onClick={() => onEdit({ hp: (t.hp ?? 0) + 1 })}><Plus /></IconButton>
          </div>
        </div>
      )}

      {entry?.text && <p className="k-text mt-piece__text">{entry.text}</p>}

      <div className="k-row k-row--between">
        <Colors value={t.color} onChange={(color) => onEdit({ color })} />
        <label>
          <span className="sr-only">Tamanho em quadrados</span>
          <Select value={t.size} onChange={(e) => onEdit({ size: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}×{n}</option>)}
          </Select>
        </label>
      </div>

      <div className="k-row">
        {entry?.href && <ButtonLink href={entry.href} target="_blank" size="sm" icon={<ScrollText />}>Abrir ficha</ButtonLink>}
        {!hero && <Button size="sm" icon={<Copy />} onClick={onDuplicate}>Duplicar</Button>}
        <Button variant="danger" size="sm" icon={<Trash2 />} onClick={onRemove}>Tirar do mapa</Button>
      </div>
    </section>
  );
}
