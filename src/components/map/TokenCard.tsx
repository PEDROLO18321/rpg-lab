"use client";

// Cartão da peça selecionada: vida, tamanho, cor e a ficha de origem.
import type { CSSProperties, KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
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
    <section className="mapa-card" aria-label={`Peça ${t.name}`} style={{ "--token": t.color } as CSSProperties}>
      <header>
        <span className="mapa-face" data-kind={t.kind}><Face name={t.name} portrait={entry?.portrait} icon={entry?.icon} /></span>
        <div>
          {hero ? <h2>{t.name}</h2> : (
            <input
              key={t.name} aria-label="Nome da peça" defaultValue={t.name} maxLength={80} onKeyDown={commitOnEnter}
              onBlur={(e) => { const name = e.target.value.trim(); if (name && name !== t.name) onEdit({ name }); }}
            />
          )}
          {detail && <p>{detail}</p>}
        </div>
        <button type="button" className="mapa-icon" aria-label="Fechar" onClick={onClose}><Icon name="close" size={16} /></button>
      </header>

      {live && <p className="mapa-card__live"><b>{entry.hp}/{entry.hpMax}</b> de vida, direto da ficha</p>}
      {ownLife && (
        <div className="mapa-card__life">
          <span>Vida</span>
          <button type="button" className="mapa-icon" aria-label="Perder 1 de vida" disabled={t.hp === null} onClick={() => onEdit({ hp: (t.hp ?? 0) - 1 })}><Icon name="minus" size={16} /></button>
          <input
            key={`hp${t.hp}`} type="number" aria-label="Vida atual" defaultValue={t.hp ?? ""} onKeyDown={commitOnEnter}
            onBlur={(e) => { const hp = toLife(e.target.value); if (hp !== t.hp) onEdit({ hp, hpMax: t.hpMax ?? hp }); }}
          />
          <span aria-hidden>/</span>
          <input
            key={`max${t.hpMax}`} type="number" aria-label="Vida máxima" defaultValue={t.hpMax ?? ""} onKeyDown={commitOnEnter}
            onBlur={(e) => { const hpMax = toLife(e.target.value); if (hpMax !== t.hpMax) onEdit({ hpMax, hp: t.hp ?? hpMax }); }}
          />
          <button type="button" className="mapa-icon" aria-label="Ganhar 1 de vida" disabled={t.hp === null} onClick={() => onEdit({ hp: (t.hp ?? 0) + 1 })}><Icon name="plus" size={16} /></button>
        </div>
      )}

      {entry?.text && <p className="mapa-card__text">{entry.text}</p>}

      <div className="mapa-card__row">
        <Colors value={t.color} onChange={(color) => onEdit({ color })} />
        <label>
          <span className="sr-only">Tamanho em quadrados</span>
          <select value={t.size} onChange={(e) => onEdit({ size: Number(e.target.value) })}>
            {[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}×{n}</option>)}
          </select>
        </label>
      </div>

      <footer>
        {entry?.href && <Button href={entry.href} target="_blank" variant="secondary" size="sm" icon="scroll">Ficha</Button>}
        {!hero && <Button variant="secondary" size="sm" icon="copy" onClick={onDuplicate}>Duplicar</Button>}
        <Button variant="danger" size="sm" icon="trash" onClick={onRemove}>Tirar</Button>
      </footer>
    </section>
  );
}
