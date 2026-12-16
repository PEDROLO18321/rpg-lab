"use client";

// Cartão do objeto de cenário escolhido: girar, mudar o tamanho, copiar e tirar.
import { Copy, Minus, Plus, RotateCw, Trash2, X } from "lucide-react";
import { Button, IconButton } from "@/components/kit";
import type { MapToken } from "@/lib/map/board";
import { angleOf, artSides, MAX_SIDE, objectId, OBJECTS, turnTo, type MapObject } from "@/lib/map/objects";
import { ObjectArt } from "./objectArt";

interface Props {
  token: MapToken;
  onEdit: (data: Partial<MapToken>) => void;
  onDuplicate: () => void;
  onRemove: () => void;
  onClose: () => void;
}

interface SizerProps { label: string; value: number; text?: string; min?: number; max?: number; step?: number; onChange: (n: number) => void }

function Sizer({ label, value, text = String(value), min = 1, max = MAX_SIDE, step = 1, onChange }: SizerProps) {
  return (
    <div className="mt-sizer" role="group" aria-label={label}>
      <span>{label}</span>
      <IconButton label={`Diminuir ${label.toLowerCase()}`} size="sm" disabled={value <= min} onClick={() => onChange(value - step)}><Minus /></IconButton>
      <output>{text}</output>
      <IconButton label={`Aumentar ${label.toLowerCase()}`} size="sm" disabled={value >= max} onClick={() => onChange(value + step)}><Plus /></IconButton>
    </div>
  );
}

export function ObjectCard({ token: t, onEdit, onDuplicate, onRemove, onClose }: Props) {
  const id = objectId(t.ref);
  if (!id) return null;
  const base: MapObject = OBJECTS[id];
  const { w, h } = artSides(t);
  /** Recebe o tamanho antes do giro e grava o espaço ocupado. */
  const resize = (nw: number, nh: number) => onEdit(t.turn % 2 ? { size: nh, h: nw } : { size: nw, h: nh });
  const angle = angleOf(t);
  const scale = Math.max(1, Math.round(w / base.w));

  return (
    <section className="k-stack" aria-label={`Objeto ${t.name}`}>
      <div className="mt-piece__id">
        <div><p className="mt-piece__title">{t.name}</p></div>
        <IconButton label="Soltar o objeto" size="sm" onClick={onClose}><X /></IconButton>
      </div>
      <div className="mt-preview"><ObjectArt id={id} w={w} h={h} /></div>

      {base.stretch === "both" && (
        <>
          <Sizer label="Largura" value={t.size} onChange={(size) => onEdit({ size })} />
          <Sizer label="Altura" value={t.h} onChange={(n) => onEdit({ h: n })} />
        </>
      )}
      {base.stretch === "length" && <Sizer label="Comprimento" value={w} onChange={(n) => resize(n, h)} />}
      {!base.stretch && (
        <Sizer
          label="Tamanho" value={scale} text={`${t.size}×${t.h}`} max={Math.floor(8 / Math.max(base.w, base.h))}
          onChange={(n) => resize(base.w * n, base.h * n)}
        />
      )}

      <Sizer label="Ângulo" value={angle} text={`${angle}°`} min={-Infinity} max={Infinity} step={15} onChange={(n) => onEdit(turnTo(t, n))} />

      <div className="k-row">
        <Button size="sm" icon={<RotateCw />} title="Tecla R" onClick={() => onEdit(turnTo(t, angle + 90))}>Girar 90°</Button>
        <Button size="sm" icon={<Copy />} onClick={onDuplicate}>Duplicar</Button>
        <Button variant="danger" size="sm" icon={<Trash2 />} onClick={onRemove}>Tirar do mapa</Button>
      </div>
    </section>
  );
}
